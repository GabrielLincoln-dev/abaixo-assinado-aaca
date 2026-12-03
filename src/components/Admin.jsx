
import { useEffect, useState } from 'react'
import { Turnstile } from '@marsidev/react-turnstile'
import { supabase } from '../lib/supabase'
import './Admin.css'

function Admin() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [search, setSearch] = useState('')

  const [user, setUser] = useState(null)
  const [signatures, setSignatures] = useState([])
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  const [captchaToken, setCaptchaToken] = useState('')
  const [captchaKey, setCaptchaKey] = useState(0)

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

  async function checkAdmin(currentUser) {
    if (currentUser?.app_metadata?.role !== 'admin') {
      setMessage('Este usuário não tem permissão de administrador.')
      await supabase.auth.signOut()
      setUser(null)
      return
    }

    setUser(currentUser)
    await loadSignatures()
  }

  async function handleLogin(event) {
    event.preventDefault()

    if (!captchaToken) {
      setMessage('Complete a verificação CAPTCHA.')
      return
    }

    setLoading(true)
    setMessage('')

    const { data, error } = await supabase.auth.signInWithPassword(
      {
        email,
        password
      },
      {
        captchaToken
      }
    )

    setLoading(false)
    setCaptchaToken('')
    setCaptchaKey((prev) => prev + 1)

    if (error) {
      console.error(error)
      setMessage('E-mail, senha ou CAPTCHA inválidos.')
      return
    }

    await checkAdmin(data.user)
  }

  async function handleLogout() {
    await supabase.auth.signOut()

    setUser(null)
    setSignatures([])
    setMessage('')
    setEmail('')
    setPassword('')
    setCaptchaToken('')
    setCaptchaKey((prev) => prev + 1)
  }

  useEffect(() => {
    async function checkSession() {
      const { data } = await supabase.auth.getSession()

      if (data.session) {
        await checkAdmin(data.session.user)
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

            <Turnstile
              key={captchaKey}
              siteKey={import.meta.env.VITE_TURNSTILE_SITE_KEY}
              onSuccess={(token) => {
                setCaptchaToken(token)
                setMessage('')
              }}
              onExpire={() => setCaptchaToken('')}
              onError={() => {
                setCaptchaToken('')
                setMessage('Erro ao carregar o CAPTCHA.')
              }}
            />

            <button disabled={loading || !captchaToken}>
              {loading ? 'Entrando...' : 'Entrar'}
            </button>
          </form>

          {message && <p className="admin-message">{message}</p>}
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


