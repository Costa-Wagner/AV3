import { useState, useEffect, useRef } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useApp } from '../../src/context/AppContext'
import styles from './Navbar.module.css'
import logo from '../../src/assets/Logo_nome.png'

export default function Navbar() {
  const navigate = useNavigate()
  const location = useLocation()
  const { usuarioLogado, isAdmin, logout } = useApp()
  const [menuAberto, setMenuAberto] = useState(false)
  const navRef = useRef<HTMLDivElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      const dentroNav = navRef.current?.contains(e.target as Node)
      const dentroMenu = menuRef.current?.contains(e.target as Node)
      if (!dentroNav && !dentroMenu) {
        setMenuAberto(false)
      }
    }
    if (menuAberto) document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [menuAberto])

  function handleLogout() {
    logout()
    navigate('/login')
  }

  function ativo(path: string) {
    return location.pathname === path
      ? `${styles.linkBtn} ${styles.ativo}`
      : styles.linkBtn
  }

  function navegar(path: string) {
    navigate(path)
    setMenuAberto(false)
  }

  return (
    <>
      <link
        href="https://fonts.googleapis.com/css2?family=Rajdhani:wght@400;500;600;700&display=swap"
        rel="stylesheet"
      />
      <nav ref={navRef} className={styles.navbar}>
        <img
          src={logo}
          alt="Aerocode"
          className={styles.logo}
          onClick={() => navegar('/dashboard')}
        />

        <div className={styles.links}>
          <button className={ativo('/dashboard')}   onClick={() => navegar('/dashboard')}>DASHBOARD</button>
          <button className={ativo('/aeronaves')}   onClick={() => navegar('/aeronaves')}>AERONAVES</button>
          {isAdmin() && (
            <button className={ativo('/funcionarios')} onClick={() => navegar('/funcionarios')}>FUNCIONÁRIOS</button>
          )}
        </div>

        <div className={styles.usuario}>
          <span>{usuarioLogado?.nome}</span>
          <small>{usuarioLogado?.nivelPermissao}</small>
          <button onClick={handleLogout}>Sair</button>
        </div>

        <button
          className={styles.hamburguer}
          onClick={() => setMenuAberto((v) => !v)}
          aria-label="Menu"
        >
          <span className={`${styles.barra} ${menuAberto ? styles.barraAberta1 : ''}`} />
          <span className={`${styles.barra} ${menuAberto ? styles.barraAberta2 : ''}`} />
          <span className={`${styles.barra} ${menuAberto ? styles.barraAberta3 : ''}`} />
        </button>
      </nav>

      {menuAberto && (
        <div ref={menuRef} className={styles.menuMobile}>
          <button className={ativo('/dashboard')}   onClick={() => navegar('/dashboard')}>DASHBOARD</button>
          <button className={ativo('/aeronaves')}   onClick={() => navegar('/aeronaves')}>AERONAVES</button>
          {isAdmin() && (
            <button className={ativo('/funcionarios')} onClick={() => navegar('/funcionarios')}>FUNCIONÁRIOS</button>
          )}
          <div className={styles.menuMobileUsuario}>
            <span>{usuarioLogado?.nome}</span>
            <small>{usuarioLogado?.nivelPermissao}</small>
            <button onClick={handleLogout}>Sair</button>
          </div>
        </div>
      )}
    </>
  )
}