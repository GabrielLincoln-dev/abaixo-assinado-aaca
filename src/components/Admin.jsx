
import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import './Admin.css'

function Admin() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [code, setCode] = useState('')
  const [search, setSearch] = useState('')

  const [user, setUser] = useState(null)
  const [signatures, setSignatures] = useState([])
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  const [factorId, setFactorId] = useState('')
  const [qrCode, setQrCode] = useState('')
  const [secret, setSecret] = useState('')
  const [mfaMode, setMfaMode] = useState('')

  async function loadSignatures() {
    setLoading(true)
    setMessage('')

    let allSignatures = []
    let from = 0
    const pageSize = 1000

    while (true) {
      const { data, error } = await supabase
        .from('signatures')
        .select('id, full_name, cpf, neighborhood, created_at')
        .order('created_at', { ascending: false })
        .order('id', { ascending: true })
        .range(from, from + pageSize - 1)

      if (error) {
        console.error(error)
        setMessage('Não foi possível carregar as manifestações.')
        setLoading(false)
        return
      }

      const page = data || []
      allSignatures = [...allSignatures, ...page]

      if (page.length < pageSize) break

      from += pageSize
    }

    setSignatures(allSignatures)
    setLoading(false)
  }

  async function prepareMFA(currentUser) {
    if (currentUser?.app_metadata?.role !== 'admin') {
      setMessage('Este usuário não tem permissão de administrador.')
      await supabase.auth.signOut()
      setUser(null)
      return
    }

    setUser(currentUser)

    const { data: factorsData, error } =
      await supabase.auth.mfa.listFactors()

    if (error) {
      console.error(error)
      setMessage('Erro ao consultar autenticação em duas etapas.')
      setMfaMode('error')
      return
    }

    const factors = factorsData.totp || []

    const verifiedFactor = factors.find(
      (factor) => factor.status === 'verified'
    )

    if (verifiedFactor) {
      setFactorId(verifiedFactor.id)

      const { data: assurance, error: assuranceError } =
        await supabase.auth.mfa.getAuthenticatorAssuranceLevel()

      if (assuranceError) {
        setMessage('Erro ao verificar o nível de autenticação.')
        setMfaMode('error')
        return
      }

      if (assurance.currentLevel === 'aal2') {
        setMfaMode('')
        await loadSignatures()
      } else {
        setMfaMode('verify')
      }

      return
    }

    // Remove um cadastro TOTP pendente, se houver
    const pendingFactor = factors.find(
      (factor) => factor.status !== 'verified'
    )

    if (pendingFactor) {
      const { error: removeError } =
        await supabase.auth.mfa.unenroll({
          factorId: pendingFactor.id
        })

      if (removeError) {
        console.error(removeError)
        setMessage('Não foi possível reiniciar a configuração MFA.')
        setMfaMode('error')
        return
      }
    }

    const { data, error: enrollError } =
      await supabase.auth.mfa.enroll({
        factorType: 'totp',
        friendlyName: 'AACA - Painel administrativo'
      })

    if (enrollError) {
      console.error(enrollError)
      setMessage('Erro ao configurar autenticação em duas etapas.')
      setMfaMode('error')
      return
    }

    setFactorId(data.id)
    setQrCode(data.totp.qr_code)
    setSecret(data.totp.secret)
    setMfaMode('enroll')
  }

  async function handleLogin(event) {
    event.preventDefault()

    setLoading(true)
    setMessage('')

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    })

    setLoading(false)

    if (error) {
      setMessage('E-mail ou senha inválidos.')
      return
    }

    await prepareMFA(data.user)
  }

  async function handleMFA(event) {
    event.preventDefault()

    if (!factorId || code.length !== 6) {
      setMessage('Digite o código de seis números.')
      return
    }

    setLoading(true)
    setMessage('')

    const { error } = await supabase.auth.mfa.challengeAndVerify({
      factorId,
      code
    })

    setLoading(false)

    if (error) {
      setMessage('Código inválido. Confira seu aplicativo autenticador.')
      return
    }

    const { data: assurance } =
      await supabase.auth.mfa.getAuthenticatorAssuranceLevel()

    if (assurance?.currentLevel !== 'aal2') {
      setMessage('A autenticação em duas etapas não foi confirmada.')
      return
    }

    setCode('')
    setQrCode('')
    setSecret('')
    setMfaMode('')

    await loadSignatures()
  }

  async function handleLogout() {
    await supabase.auth.signOut()

    setUser(null)
    setSignatures([])
    setFactorId('')
    setQrCode('')
    setSecret('')
    setMfaMode('')
    setMessage('')
    setEmail('')
    setPassword('')
  }

  useEffect(() => {
    async function checkSession() {
      const { data } = await supabase.auth.getSession()

      if (data.session) {
        await prepareMFA(data.session.user)
      }
    }

    checkSession()
  }, [])

  const filteredSignatures = signatures.filter((item) => {
    const term = search.toLowerCase()

    return (
      String(item.full_name || '').toLowerCase().includes(term) ||
      String(item.cpf || '').includes(term) ||
      String(item.neighborhood || '').toLowerCase().includes(term)
    )
  })

  function exportCSV() {
    const header = [
      'Nome completo',
      'CPF',
      'Bairro',
      'Data'
    ]

    function csvValue(value) {
      let text = String(value ?? '')

      // Evita que planilhas interpretem os dados como fórmulas
      if (/^[\s]*[=+\-@]/.test(text)) {
        text = "'" + text
      }

      return `"${text.replace(/"/g, '""')}"`
    }

    const rows = filteredSignatures.map((item) => [
      item.full_name,
      item.cpf || '',
      item.neighborhood,
      new Date(item.created_at).toLocaleString('pt-BR')
    ])

    const csv = [header, ...rows]
      .map((row) => row.map(csvValue).join(';'))
      .join('\n')

    const blob = new Blob(
      ['\uFEFF' + csv],
      { type: 'text/csv;charset=utf-8;' }
    )

    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.href = url
    link.download = 'assinaturas-aaca.csv'
    link.click()

    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  if (!user) {
    return (
      <main className="admin-page">
        <section className="admin-login">
          <h1>Painel administrativo</h1>
          <p>Acesso restrito à administração da AACA.</p>

          <form onSubmit={handleLogin}>
            <input
              type="email"
              placeholder="E-mail"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <input
              type="password"
              placeholder="Senha"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            <button disabled={loading}>
              {loading ? 'Entrando...' : 'Entrar'}
            </button>
          </form>

          {message && <p className="admin-message">{message}</p>}
        </section>
      </main>
    )
  }

  if (mfaMode === 'error') {
    return (
      <main className="admin-page">
        <section className="admin-login">
          <h1>Erro de autenticação</h1>
          <p className="admin-message">{message}</p>
          <button onClick={handleLogout}>Sair</button>
        </section>
      </main>
    )
  }

  if (mfaMode === 'enroll' || mfaMode === 'verify') {
    return (
      <main className="admin-page">
        <section className="admin-login">
          <h1>Verificação em duas etapas</h1>

          {mfaMode === 'enroll' && (
            <>
              <p>
                Escaneie o QR Code com seu aplicativo autenticador.
                Depois, informe o código gerado.
              </p>

              {qrCode && (
                <img
                  src={qrCode}
                  alt="QR Code de autenticação"
                  className="admin-qr"
                />
              )}

              <p className="admin-secret">
                Chave de configuração: {secret}
              </p>

              <p>
                Não compartilhe o QR Code nem a chave com outras pessoas.
              </p>
            </>
          )}

          {mfaMode === 'verify' && (
            <p>
              Abra seu aplicativo autenticador e informe o código
              de seis números.
            </p>
          )}

          <form onSubmit={handleMFA}>
            <input
              type="text"
              inputMode="numeric"
              placeholder="Código de 6 dígitos"
              value={code}
              onChange={(e) =>
                setCode(e.target.value.replace(/\D/g, '').slice(0, 6))
              }
              maxLength={6}
              required
            />

            <button disabled={loading}>
              {loading ? 'Verificando...' : 'Verificar código'}
            </button>
          </form>

          {message && <p className="admin-message">{message}</p>}

          <button className="admin-secondary" onClick={handleLogout}>
            Sair
          </button>
        </section>
      </main>
    )
  }

  return (
    <main className="admin-dashboard">
      <header className="admin-topbar">
        <div>
          <h1>Administração AACA</h1>
          <p>Gerenciamento de manifestações</p>
        </div>

        <button onClick={handleLogout}>Sair</button>
      </header>

      <section className="admin-summary">
        <div>
          <span>Total de manifestações</span>
          <strong>{signatures.length}</strong>
        </div>
      </section>

      <section className="admin-records">
        <div className="admin-records-header">
          <h2>Manifestações registradas</h2>

          <button
            onClick={exportCSV}
            disabled={filteredSignatures.length === 0}
          >
            Exportar CSV
          </button>
        </div>

        <input
          type="search"
          placeholder="Pesquisar nome, CPF ou bairro..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        {loading ? (
          <p>Carregando manifestações...</p>
        ) : (
          <div className="admin-table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Nome</th>
                  <th>CPF</th>
                  <th>Bairro</th>
                  <th>Data</th>
                </tr>
              </thead>

              <tbody>
                {filteredSignatures.map((item) => (
                  <tr key={item.id}>
                    <td>{item.full_name}</td>
                    <td>{item.cpf || '—'}</td>
                    <td>{item.neighborhood}</td>
                    <td>
                      {new Date(item.created_at).toLocaleString('pt-BR')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {filteredSignatures.length === 0 && (
              <p>Nenhuma manifestação encontrada.</p>
            )}
          </div>
        )}
      </section>

      {message && <p className="admin-message">{message}</p>}
    </main>
  )
}

export default Admin
