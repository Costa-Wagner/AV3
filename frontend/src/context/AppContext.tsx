// ============================= AppContext.tsx =============================
// Contexto global da aplicação
// Gerencia: usuário logado e token JWT
// =========================================================================

import { createContext, useContext, useState, useEffect } from 'react'
import type { ReactNode } from 'react'
import type { Funcionario } from '../types'
import api from '../services/api'

// ─── Tipos do contexto ────────────────────────────────────────────────────

interface AppContextType {
  usuarioLogado: Funcionario | null
  token: string | null
  setUsuarioLogado: (f: Funcionario | null) => void
  setToken: (t: string | null) => void
  isAdmin: () => boolean
  isEngenheiro: () => boolean
  isOperador: () => boolean
  logout: () => void
}

// ─── Criação do contexto ──────────────────────────────────────────────────

const AppContext = createContext<AppContextType | null>(null)

// ─── Provider ─────────────────────────────────────────────────────────────

export function AppProvider({ children }: { children: ReactNode }) {
  const [usuarioLogado, setUsuarioLogado] = useState<Funcionario | null>(null)
  const [token, setTokenState] = useState<string | null>(
    localStorage.getItem('token')
  )

  // ─── Sincroniza header do axios com o token ──────────────
  useEffect(() => {
    if (token) {
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`
    } else {
      delete api.defaults.headers.common['Authorization']
    }
  }, [token])

  // ─── setToken: sincroniza estado React + localStorage ────────────────
  function setToken(t: string | null) {
    if (t) {
      localStorage.setItem('token', t)
    } else {
      localStorage.removeItem('token')
    }
    setTokenState(t)
  }

  function logout() {
    setUsuarioLogado(null)
    setToken(null)
  }

  function isAdmin() {
    return usuarioLogado?.nivelPermissao === 'ADMINISTRADOR'
  }

  function isEngenheiro() {
    return ['ENGENHEIRO', 'ADMINISTRADOR'].includes(
      usuarioLogado?.nivelPermissao ?? ''
    )
  }

  function isOperador() {
    return usuarioLogado !== null
  }

  return (
    <AppContext.Provider value={{
      usuarioLogado, token,
      setUsuarioLogado, setToken,
      isAdmin, isEngenheiro, isOperador,
      logout,
    }}>
      {children}
    </AppContext.Provider>
  )
}

// ─── Hook personalizado ───────────────────────────────────────────────────

// eslint-disable-next-line react-refresh/only-export-components
export function useApp() {
  const context = useContext(AppContext)
  if (!context) throw new Error('useApp deve ser usado dentro do AppProvider')
  return context
}