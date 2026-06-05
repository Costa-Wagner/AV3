// =============================== Login.tsx ================================

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../../context/AppContext'
import styles from './Login.module.css'
import logo from '../../assets/Logofundo.png'
import logoSo from '../../assets/Logo_nome_branco.png'
import hangarBg from '../../assets/hangar_bg.png'
import api from '../../services/api'

export default function Login() {
  const navigate = useNavigate()
  const { setUsuarioLogado, setToken } = useApp()

  const [username, setUsername] = useState('')
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState('')
  const [carregando, setCarregando] = useState(false)
  const [showSenha, setShowSenha] = useState(false)
  const [lembrar, setLembrar] = useState(true)

  async function handleLogin() {
    if (!username || !senha) {
      setErro('Preencha todos os campos.')
      return
    }

    if (username.toLowerCase() === 'paysandu') {
      setErro('⚽ Rivalidade ativada. TENTE OUTRA VEZ!!! 🔴Aqui é Nação Rubro-Negra!!!⚫')
      return
    }

    try {
      setCarregando(true)
      setErro('')
      const res = await api.post('/funcionarios/login', { username, senha })
      const { token, usuario } = res.data
      localStorage.setItem('token', token)
      setToken(token)
      setUsuarioLogado(usuario)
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

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter') handleLogin()
  }

  return (
    <div className={styles.container} style={{ backgroundImage: `url(${hangarBg})` }}>

      {/* ── Lado esquerdo: logo flutuando sobre o avião ── */}
      <div className={styles.leftHalf}>
        <div className={styles.brandOverlay}>
          <img src={logo} alt="Aerocode" className={styles.logoLeft} />
        </div>
      </div>

      {/* ── Lado direito: modal de login ── */}
      <div className={styles.rightHalf}>
        <div className={styles.card}>

          <div className={styles.cardLogo}>
            <img src={logoSo} alt="Aerocode" className={styles.logo} />
          </div>

          <div className={styles.divider}><span>+</span></div>

          <div className={styles.welcome}>
            <h2>Bem-vindo!</h2>
            <p>Acesse sua conta para continuar</p>
          </div>

          <div className={styles.campo}>
            <label>Usuário</label>
            <div className={styles.inputWrap}>
              <span className={styles.inputIcon}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                  <circle cx="12" cy="7" r="4"/>
                </svg>
              </span>
              <input
                type="text"
                value={username}
                onChange={e => setUsername(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Nome de usuário"
                autoComplete="username"
              />
            </div>
          </div>

          <div className={styles.campo}>
            <label>Senha</label>
            <div className={styles.inputWrap}>
              <span className={styles.inputIcon}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                  <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                </svg>
              </span>
              <input
                type={showSenha ? 'text' : 'password'}
                value={senha}
                onChange={e => setSenha(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Senha"
                autoComplete="current-password"
              />
              <button
                type="button"
                className={styles.eyeBtn}
                onClick={() => setShowSenha(v => !v)}
                aria-label="Mostrar senha"
              >
                {showSenha ? (
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/>
                    <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/>
                    <line x1="1" y1="1" x2="23" y2="23"/>
                  </svg>
                ) : (
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                    <circle cx="12" cy="12" r="3"/>
                  </svg>
                )}
              </button>
            </div>
          </div>

          <div className={styles.rowOptions}>
            <label className={styles.remember}>
              <input type="checkbox" checked={lembrar} onChange={e => setLembrar(e.target.checked)} />
              <span>Lembrar-me</span>
            </label>
            <a href="#" className={styles.forgot}>Esqueci minha senha</a>
          </div>

          {erro && <p className={styles.erro}>{erro}</p>}

          <button className={styles.btnLogin} onClick={handleLogin} disabled={carregando}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="22" y1="2" x2="11" y2="13"/>
              <polygon points="22 2 15 22 11 13 2 9 22 2"/>
            </svg>
            {carregando ? 'Entrando...' : 'Acessar Plataforma'}
            <span className={styles.btnArrow}>›</span>
          </button>

        </div>
      </div>

      <footer className={styles.footer}>
        © 2026 Aerocode. Todos os direitos reservados. &nbsp;|&nbsp; Versão 1.0.0
      </footer>
    </div>
  )
}