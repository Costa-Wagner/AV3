// =========================== Aeronaves.tsx ============================

import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../../context/AppContext'
import Navbar from '../../components/Navbar'
import AeronaveForm from './AeronaveForm'
import styles from './Aeronaves.module.css'
import api from '../../services/api'
import type { Aeronave } from '../../types'
import { TipoAeronave } from '../../types'

export default function Aeronaves() {
  const navigate = useNavigate()
  const { isAdmin } = useApp()

  const [aeronaves, setAeronaves] = useState<Aeronave[]>([])
  const [formAberto, setFormAberto] = useState(false)
  const [aeronaveEditando, setAeronaveEditando] = useState<Aeronave | null>(null)
  const [filtro, setFiltro] = useState('')

  useEffect(() => {
    carregarAeronaves()
  }, [])

  async function carregarAeronaves() {
    const res = await api.get('/aeronaves')
    setAeronaves(res.data)
  }

  const total = aeronaves.length
  const comerciais = aeronaves.filter((a) => a.tipo === TipoAeronave.COMERCIAL).length
  const militares = aeronaves.filter((a) => a.tipo === TipoAeronave.MILITAR).length

  const aeronavesFiltradas = aeronaves.filter((a) =>
    a.codigo.toLowerCase().includes(filtro.toLowerCase()) ||
    a.modelo.toLowerCase().includes(filtro.toLowerCase()) ||
    a.cliente.toLowerCase().includes(filtro.toLowerCase()) ||
    a.tipo.toLowerCase().includes(filtro.toLowerCase())
  )

  function abrirCadastro() {
    setAeronaveEditando(null)
    setFormAberto(true)
  }

  function abrirEdicao(a: Aeronave) {
    setAeronaveEditando(a)
    setFormAberto(true)
  }

  function fecharForm() {
    setFormAberto(false)
    setAeronaveEditando(null)
    carregarAeronaves()
  }

  async function handleExcluir(codigo: string) {
    if (confirm('Deseja excluir esta aeronave?')) {
      await api.delete(`/aeronaves/${codigo}`)
      carregarAeronaves()
    }
  }

  return (
    <div>
      <Navbar />
      <div className={styles.pagina}>

        <div className={styles.header}>
          <h2 className={styles.titulo}>Aeronaves</h2>
          <div className={styles.metricas}>
            <div className={styles.card}>
              <span className={styles.valor}>{total}</span>
              <span className={styles.rotulo}>total</span>
            </div>
            <div className={styles.card}>
              <span className={styles.valor}>{comerciais}</span>
              <span className={styles.rotulo}>comercial</span>
            </div>
            <div className={styles.card}>
              <span className={styles.valor}>{militares}</span>
              <span className={styles.rotulo}>militar</span>
            </div>
          </div>
          <div className={styles.acoesTopo}>
            <input
              className={styles.filtro}
              placeholder="Buscar por código, modelo, cliente ou tipo..."
              value={filtro}
              onChange={(e) => setFiltro(e.target.value)}
            />
            {isAdmin() && (
              <button className={styles.btnNovo} onClick={abrirCadastro}>
                + Nova Aeronave
              </button>
            )}
          </div>
        </div>

        {formAberto && (
          <AeronaveForm
            aeronave={aeronaveEditando}
            onFechar={fecharForm}
          />
        )}

        <table className={styles.tabela}>
          <thead>
            <tr>
              <th>Código</th>
              <th>Modelo</th>
              <th>Tipo</th>
              <th>Cliente</th>
              <th>Entrega</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            {aeronavesFiltradas.map((a) => (
              <tr key={a.codigo}>
                <td>{a.codigo}</td>
                <td>{a.modelo}</td>
                <td>
                  <span className={`${styles.tipo} ${styles[`tipo${a.tipo}`]}`}>
                    {a.tipo}
                  </span>
                </td>
                <td>{a.cliente}</td>
                <td>{new Date(a.dataEntrega).toLocaleDateString('pt-BR')}</td>
                <td>
                  <div className={styles.acoes}>
                    <button
                      className={styles.btnDetalhar}
                      onClick={() => navigate(`/aeronaves/${a.codigo}`)}
                    >
                      Detalhar
                    </button>
                    {isAdmin() && (
                      <>
                        <button className={styles.btnEditar} onClick={() => abrirEdicao(a)}>
                          Editar
                        </button>
                        <button className={styles.btnExcluir} onClick={() => handleExcluir(a.codigo)}>
                          Excluir
                        </button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}