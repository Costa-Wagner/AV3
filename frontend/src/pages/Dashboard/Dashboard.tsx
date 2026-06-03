// ============================= Dashboard.tsx ==============================

import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../../context/AppContext'
import Navbar from '../../components/Navbar'
import styles from './Dashboard.module.css'
import api from '../../services/api'
import type { Aeronave, Funcionario } from '../../types'

export default function Dashboard() {
  const navigate = useNavigate()
  const { isAdmin, usuarioLogado } = useApp()
  const [aeronaves, setAeronaves] = useState<Aeronave[]>([])
  const [funcionarios, setFuncionarios] = useState<Funcionario[]>([])

  useEffect(() => {
    api.get('/aeronaves').then((r) => setAeronaves(r.data))
    if (isAdmin()) {
      api.get('/funcionarios').then((r) => setFuncionarios(r.data))
    }
  }, [])

  const comerciais = aeronaves.filter((a) => a.tipo === 'COMERCIAL').length
  const militares = aeronaves.filter((a) => a.tipo === 'MILITAR').length
  const operadores = funcionarios.filter((f) => f.nivelPermissao === 'OPERADOR').length
  const engenheiros = funcionarios.filter((f) => f.nivelPermissao === 'ENGENHEIRO').length
  const administradores = funcionarios.filter((f) => f.nivelPermissao === 'ADMINISTRADOR').length

  return (
    <div>
      <Navbar />
      <div className={styles.pagina}>

        {/* ─── Boas-vindas ─────────────────────────────────────────── */}
      <div className={styles.boasVindas}>
        <div>
          <h1 className={styles.boasVindasTitulo}>
            Bem-vindo, {usuarioLogado?.nome}
          </h1>
          <p className={styles.boasVindasData}>
            {new Date().toLocaleDateString('pt-BR', {
              weekday: 'long',
              day: '2-digit',
              month: 'long',
              year: 'numeric',
            })}
          </p>
        </div>
      </div>

        <section className={styles.secao}>
          <h2 className={styles.tituloSecao}>Aeronaves</h2>
          <div className={styles.cards}>
            <div className={styles.card} onClick={() => navigate('/aeronaves')}>
              <span className={styles.valor}>{aeronaves.length}</span>
              <span className={styles.rotulo}>total</span>
            </div>
            <div className={styles.card} onClick={() => navigate('/aeronaves')}>
              <span className={styles.valor}>{comerciais}</span>
              <span className={styles.rotulo}>comercial</span>
            </div>
            <div className={styles.card} onClick={() => navigate('/aeronaves')}>
              <span className={styles.valor}>{militares}</span>
              <span className={styles.rotulo}>militar</span>
            </div>
          </div>
        </section>

        {isAdmin() && (
          <section className={styles.secao}>
            <h2 className={styles.tituloSecao}>Funcionários</h2>
            <div className={styles.cards}>
              <div className={styles.card} onClick={() => navigate('/funcionarios')}>
                <span className={styles.valor}>{funcionarios.length}</span>
                <span className={styles.rotulo}>total</span>
              </div>
              <div className={styles.card} onClick={() => navigate('/funcionarios')}>
                <span className={styles.valor}>{operadores}</span>
                <span className={styles.rotulo}>operador</span>
              </div>
              <div className={styles.card} onClick={() => navigate('/funcionarios')}>
                <span className={styles.valor}>{engenheiros}</span>
                <span className={styles.rotulo}>engenheiro</span>
              </div>
              <div className={styles.card} onClick={() => navigate('/funcionarios')}>
                <span className={styles.valor}>{administradores}</span>
                <span className={styles.rotulo}>administrador</span>
              </div>
            </div>
          </section>
        )}

      </div>
    </div>
  )
}