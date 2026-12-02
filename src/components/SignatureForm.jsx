
import { useState } from 'react'
import { supabase } from '../lib/supabase'

function validarCPF(cpf) {
  cpf = cpf.replace(/\D/g, '')

  if (cpf.length !== 11 || /^(\d)\1{10}$/.test(cpf)) {
    return false
  }

  let soma = 0

  for (let i = 0; i < 9; i++) {
    soma += Number(cpf[i]) * (10 - i)
  }

  let digito = (soma * 10) % 11
  if (digito === 10) digito = 0

  if (digito !== Number(cpf[9])) return false

  soma = 0

  for (let i = 0; i < 10; i++) {
    soma += Number(cpf[i]) * (11 - i)
  }

  digito = (soma * 10) % 11
  if (digito === 10) digito = 0

  return digito === Number(cpf[10])
}

function SignatureForm({ onSubmit }) {
  const [name, setName] = useState('')
  const [cpf, setCpf] = useState('')
  const [neighborhood, setNeighborhood] = useState('')
  const [consent, setConsent] = useState(false)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()

    setMessage('')

    const cleanCpf = cpf.replace(/\D/g, '')

    if (!validarCPF(cleanCpf)) {
      setMessage('Informe um CPF válido.')
      return
    }

    if (!consent) {
      setMessage('Você precisa confirmar sua declaração.')
      return
    }

    setLoading(true)

    try {
      const { error } = await supabase
        .from('signatures')
        .insert([{
          full_name: name.trim(),
          cpf: cleanCpf,
          neighborhood: neighborhood.trim(),
          consent: true
        }])

      if (error) {
        console.error(error)

        if (error.code === '23505') {
          setMessage('Este CPF já possui uma manifestação registrada.')
        } else {
          setMessage('Erro ao registrar. Tente novamente.')
        }

        return
      }

      onSubmit?.({
        full_name: name,
        neighborhood
      })

      setName('')
      setCpf('')
      setNeighborhood('')
      setConsent(false)

      setMessage('Sua manifestação foi registrada com sucesso!')

    } catch (error) {
      console.error(error)
      setMessage('Erro de conexão. Tente novamente.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="text"
        placeholder="Nome completo"
        value={name}
        onChange={(event) => setName(event.target.value)}
        maxLength={120}
        required
      />

      <input
        type="text"
        placeholder="CPF (somente números)"
        value={cpf}
        onChange={(event) =>
          setCpf(event.target.value.replace(/\D/g, '').slice(0, 11))
        }
        inputMode="numeric"
        maxLength={11}
        required
      />

      <input
        type="text"
        placeholder="Bairro"
        value={neighborhood}
        onChange={(event) => setNeighborhood(event.target.value)}
        maxLength={100}
        required
      />

      <label>
        <input
          type="checkbox"
          checked={consent}
          onChange={(event) => setConsent(event.target.checked)}
          required
        />

        Declaro que as informações fornecidas são verdadeiras e manifesto
        meu apoio à solicitação apresentada pela AACA.
      </label>

      <button type="submit" disabled={loading}>
        {loading ? 'Enviando...' : 'Confirmar meu apoio'}
      </button>

      {message && <p aria-live="polite">{message}</p>}
    </form>
  )
}

export default SignatureForm
