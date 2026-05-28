// ================================ App.tsx ================================

import { Routes, Route, Navigate } from 'react-router-dom'
import { useApp } from './context/AppContext'

import Setup from './pages/Setup/Setup'
import Login from './pages/Login/Login'
import Dashboard from './pages/Dashboard/Dashboard'
import Funcionarios from './pages/Funcionarios/Funcionarios'
import Aeronaves from './pages/Aeronaves/Aeronaves'
import AeronaveDetalhe from './pages/Aeronaves/AeronaveDetalhe'

function App() {
  const { usuarioLogado, token } = useApp()

  // ─── Rotas protegidas ─────────────────────────────────────────────
  function RotaProtegida({ children }: { children: React.ReactNode }) {
    if (!token) return <Navigate to="/login" replace />
    return <>{children}</>
  }

  return (
    <Routes>
      <Route path="/setup" element={<Setup />} />
      <Route path="/login" element={<Login />} />
      <Route path="/" element={
        <RotaProtegida>
          <Dashboard />
        </RotaProtegida>
      } />
      <Route path="/dashboard" element={
        <RotaProtegida>
          <Dashboard />
        </RotaProtegida>
      } />
      <Route path="/funcionarios" element={
        <RotaProtegida>
          <Funcionarios />
        </RotaProtegida>
      } />
      <Route path="/aeronaves" element={
        <RotaProtegida>
          <Aeronaves />
        </RotaProtegida>
      } />
      <Route path="/aeronaves/:codigo" element={
        <RotaProtegida>
          <AeronaveDetalhe />
        </RotaProtegida>
      } />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  )
}

export default App