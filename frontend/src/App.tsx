// ================================ App.tsx ================================

import { useEffect, useState } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { useApp } from './context/AppContext'
import api from './services/api'

import Setup from './pages/Setup/Setup'
import Login from './pages/Login/Login'
import Dashboard from './pages/Dashboard/Dashboard'
import Funcionarios from './pages/Funcionarios/Funcionarios'
import Aeronaves from './pages/Aeronaves/Aeronaves'
import AeronaveDetalhe from './pages/Aeronaves/AeronaveDetalhe'

// ─── Rota protegida ───────────────────────────────────────────────────
function RotaProtegida({ children }: { children: React.ReactNode }) {
  const { token } = useApp()
  if (!token) return <Navigate to="/login" replace />
  return <>{children}</>
}

// ─── Roteador inicial: detecta se setup foi feito ─────────────────────
function RoteadorInicial() {
  const [destino, setDestino] = useState<string | null>(null)

  useEffect(() => {
    api.get('/funcionarios/setup-status')
      .then((r) => setDestino(r.data.setupFeito ? '/login' : '/setup'))
      .catch(() => setDestino('/login'))
  }, [])

  if (!destino) return null
  return <Navigate to={destino} replace />
}

function App() {
  return (
    <Routes>
      <Route path="/setup" element={<Setup />} />
      <Route path="/login" element={<Login />} />
      <Route path="/" element={<RoteadorInicial />} />
      <Route path="/dashboard" element={
        <RotaProtegida><Dashboard /></RotaProtegida>
      } />
      <Route path="/funcionarios" element={
        <RotaProtegida><Funcionarios /></RotaProtegida>
      } />
      <Route path="/aeronaves" element={
        <RotaProtegida><Aeronaves /></RotaProtegida>
      } />
      <Route path="/aeronaves/:codigo" element={
        <RotaProtegida><AeronaveDetalhe /></RotaProtegida>
      } />
      <Route path="*" element={<RoteadorInicial />} />
    </Routes>
  )
}

export default App