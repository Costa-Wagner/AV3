// =============================== Login.tsx ================================

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../../context/AppContext'
import styles from './Login.module.css'
import logo from '../../assets/Logo.png'
import api from '../../services/api'

export default function Login() {
  const navigate = useNavigate()
  const { setUsuarioLogado, setToken } = useApp()

  const [username, setUsername] = useState('')
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState('')
  const [carregando, setCarregando] = useState(false)

  async function handleLogin() {
    if (!username || !senha) {
      setErro('Preencha todos os campos.')
      return
    }

    try {
      setCarregando(true)
      const res = await api.post('/funcionarios/login', { username, senha })
      const { token, usuario } = res.data

      localStorage.setItem('token', token)
      setToken(token)
      setUsuarioLogado(usuario)
      navigate('/dashboard')
    } catch (e: any) {
      setErro(e.response?.data?.erro ?? 'Erro ao fazer login.')
    } finally {
      setCarregando(false)
    }
  }

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <img src={logo} alt="Aerocode" className={styles.logo} />

        <div className={styles.campo}>
          <label>Usuário</label>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Nome de usuário"
          />
        </div>
        <div className={styles.campo}>
          <label>Senha</label>
          <input
            type="password"
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            placeholder="Senha"
          />
        </div>

        {erro && <p className={styles.erro}>{erro}</p>}

        <button onClick={handleLogin} disabled={carregando}>
          {carregando ? 'Entrando...' : 'Entrar'}
        </button>
      </div>
    </div>
  )
}