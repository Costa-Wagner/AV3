// ================================ Navbar.tsx ================================

import { useNavigate } from 'react-router-dom'
import { useApp } from '../../src/context/AppContext'
import styles from './Navbar.module.css'
import logo from '../../src/assets/Logo.png'

export default function Navbar() {
  const navigate = useNavigate()
  const { usuarioLogado, isAdmin, logout } = useApp()

  function handleLogout() {
    logout()
    navigate('/login')
  }

  return (
    <nav className={styles.navbar}>
      <img
        src={logo}
        alt="Aerocode"
        className={styles.logo}
        onClick={() => navigate('/dashboard')}
      />

      <div className={styles.links}>
        <button onClick={() => navigate('/dashboard')}>Dashboard</button>
        <button onClick={() => navigate('/aeronaves')}>Aeronaves</button>
        {isAdmin() && (
          <button onClick={() => navigate('/funcionarios')}>Funcionários</button>
        )}
      </div>

      <div className={styles.usuario}>
        <span>{usuarioLogado?.nome}</span>
        <small>{usuarioLogado?.nivelPermissao}</small>
        <button onClick={handleLogout}>Sair</button>
      </div>
    </nav>
  )
}