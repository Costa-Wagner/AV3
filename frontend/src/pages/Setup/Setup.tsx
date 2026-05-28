// =============================== Setup.tsx ===============================

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import styles from './Setup.module.css'
import logo from '../../assets/Logo.png'
import api from '../../services/api'

export default function Setup() {
  const navigate = useNavigate()

  const [nome, setNome] = useState('')
  const [username, setUsername] = useState('')
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState('')
  const [carregando, setCarregando] = useState(false)

  async function handleSubmit() {
    if (!nome || !username || !senha) {
      setErro('Preencha todos os campos.')
      return
    }

    try {
      setCarregando(true)
      await api.post('/funcionarios/setup', { nome, username, senha })
      navigate('/login')
    } catch (e: any) {
      setErro(e.response?.data?.erro ?? 'Erro ao criar administrador.')
    } finally {
      setCarregando(false)
    }
  }

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <img src={logo} alt="Aerocode" className={styles.logo} />
        <h2>Primeiro Acesso ao Sistema</h2>
        <p>Crie o perfil de Administrador para continuar.</p>

        <div className={styles.campo}>
          <label>Nome</label>
          <input
            type="text"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            placeholder="Nome completo"
          />
        </div>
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

        <button onClick={handleSubmit} disabled={carregando}>
          {carregando ? 'Criando...' : 'Criar Administrador'}
        </button>
      </div>
    </div>
  )
}