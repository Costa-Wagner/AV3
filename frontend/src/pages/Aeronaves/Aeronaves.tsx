// =========================== Aeronaves.tsx ============================
// Lista de aeronaves com cards por subtipo e tabela filtrada
// ==========================================================================

import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../../context/AppContext'
import Navbar from '../../components/Navbar'
import AeronaveForm from './AeronaveForm'
import styles from './Aeronaves.module.css'
import api from '../../services/api'
import type { Aeronave } from '../../types'
import { TipoAeronave, SubtipoAeronave } from '../../types'
import ConfirmModal from '../../components/ConfirmModal'
import Toast from '../../components/Toast'

import bizjet from '../../assets/aeronave/bizjet.png'
import comercialAirliner from '../../assets/aeronave/comercial_airliner.png'
import fighterJet from '../../assets/aeronave/fighter_jet.png'
import militaryAircraft from '../../assets/aeronave/military_aircraft.png'

// ─── Mapa de labels legíveis ──────────────────────────────────────────────

const SubtipoLabel: Record<string, string> = {
  [SubtipoAeronave.AVIAO_LINHA]:       'Avião de Linha',
  [SubtipoAeronave.JATO_CORPORATIVO]:  'Jato Corporativo',
  [SubtipoAeronave.AVIAO_COMBATE]:     'Avião de Combate',
  [SubtipoAeronave.CARGUEIRO_MILITAR]: 'Cargueiro Militar',
}

// ─── Config dos cards de subtipo ─────────────────────────────────────────

const SUBTIPO_CARDS = [
  { subtipo: SubtipoAeronave.AVIAO_LINHA,       label: 'Avião de Linha',    imagem: comercialAirliner, tipo: TipoAeronave.COMERCIAL },
  { subtipo: SubtipoAeronave.JATO_CORPORATIVO,  label: 'Jato Corporativo',  imagem: bizjet,            tipo: TipoAeronave.COMERCIAL },
  { subtipo: SubtipoAeronave.AVIAO_COMBATE,     label: 'Avião de Combate',  imagem: fighterJet,        tipo: TipoAeronave.MILITAR   },
  { subtipo: SubtipoAeronave.CARGUEIRO_MILITAR, label: 'Cargueiro Militar', imagem: militaryAircraft,  tipo: TipoAeronave.MILITAR   },
]

type ColunaOrdem = 'codigo' | 'modelo' | 'tipo' | 'cliente' | 'dataEntrega'

// ─── Componente ──────────────────────────────────────────────────────────

export default function Aeronaves() {
  const navigate = useNavigate()
  const { isAdmin } = useApp()

  const [aeronaves, setAeronaves] = useState<Aeronave[]>([])
  const [formAberto, setFormAberto] = useState(false)
  const [aeronaveEditando, setAeronaveEditando] = useState<Aeronave | null>(null)
  const [filtroTexto, setFiltroTexto] = useState('')
  const [filtroSubtipo, setFiltroSubtipo] = useState<string | null>(null)
  const [ordemColuna, setOrdemColuna] = useState<ColunaOrdem | null>('dataEntrega')
  const [ordemDirecao, setOrdemDirecao] = useState<'asc' | 'desc'>('asc')
  const [confirmAberto, setConfirmAberto] = useState(false)
  const [codigoParaExcluir, setCodigoParaExcluir] = useState<string | null>(null)
  const [toast, setToast] = useState<string | null>(null)

  useEffect(() => {
    carregarAeronaves()
  }, [])

  async function carregarAeronaves() {
    const res = await api.get('/aeronaves')
    setAeronaves(res.data)
  }

  // ─── Métricas ────────────────────────────────────────────
  const total      = aeronaves.length
  const comerciais = aeronaves.filter((a) => a.tipo === TipoAeronave.COMERCIAL).length
  const militares  = aeronaves.filter((a) => a.tipo === TipoAeronave.MILITAR).length

  // ─── Filtro combinado: subtipo + texto ───────────────────
  const aeronavesFiltradas = aeronaves.filter((a) => {
    const matchSubtipo = filtroSubtipo ? a.subtipo === filtroSubtipo : true
    const q = filtroTexto.toLowerCase()
    const matchTexto = !filtroTexto || (
      a.codigo.toLowerCase().includes(q) ||
      a.modelo.toLowerCase().includes(q) ||
      a.cliente.toLowerCase().includes(q) ||
      a.tipo.toLowerCase().includes(q)
    )
    return matchSubtipo && matchTexto
  })

  // ─── Ordenação ───────────────────────────────────────────
  const aeronautasOrdenadas = ordemColuna
    ? [...aeronavesFiltradas].sort((a, b) => {
        const va = String(a[ordemColuna]).toLowerCase()
        const vb = String(b[ordemColuna]).toLowerCase()
        return ordemDirecao === 'asc' ? va.localeCompare(vb) : vb.localeCompare(va)
      })
    : aeronavesFiltradas

  function toggleOrdem(coluna: ColunaOrdem) {
    if (ordemColuna === coluna) {
      setOrdemDirecao(d => d === 'asc' ? 'desc' : 'asc')
    } else {
      setOrdemColuna(coluna)
      setOrdemDirecao('asc')
    }
  }

  function seta(coluna: ColunaOrdem) {
    if (ordemColuna !== coluna) return ' ↕'
    return ordemDirecao === 'asc' ? ' ↑' : ' ↓'
  }

  function toggleSubtipo(sub: string) {
    setFiltroSubtipo((prev) => (prev === sub ? null : sub))
  }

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

  function handleExcluir(codigo: string) {
    setCodigoParaExcluir(codigo)
    setConfirmAberto(true)
  }

  async function confirmarExclusao() {
    if (!codigoParaExcluir) return
    await api.delete(`/aeronaves/${codigoParaExcluir}`)
    setConfirmAberto(false)
    setCodigoParaExcluir(null)
    carregarAeronaves()
    setToast('Aeronave excluída com sucesso.')
  }

  function cancelarExclusao() {
    setConfirmAberto(false)
    setCodigoParaExcluir(null)
  }

  return (
    <div className={styles.root}>
      <link
        href="https://fonts.googleapis.com/css2?family=Rajdhani:wght@400;500;600;700&display=swap"
        rel="stylesheet"
      />
      <Navbar />
      <div className={styles.pagina}>

        {/* ─── Header ────────────────────────────────────── */}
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

          <div className={styles.headerDireita}>
            <div className={styles.acoesTopo}>
              <div className={styles.filtroWrap}>
                <span className={styles.filtroIcon}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
                  </svg>
                </span>
                <input
                  className={styles.filtro}
                  placeholder="Buscar por código, modelo, cliente..."
                  value={filtroTexto}
                  onChange={(e) => setFiltroTexto(e.target.value)}
                />
              </div>
              {isAdmin() && (
                <button className={styles.btnNovo} onClick={abrirCadastro}>
                  + Nova Aeronave
                </button>
              )}
            </div>

            {/* ─── Filtros rápidos por subtipo ──────────────────── */}
            <div className={styles.filtrosRapidos}>
              {SUBTIPO_CARDS.map((c) => (
                <button
                  key={c.subtipo}
                  className={`${styles.btnFiltro} ${filtroSubtipo === c.subtipo ? styles.btnFiltroAtivo : ''}`}
                  data-tipo={c.tipo === TipoAeronave.COMERCIAL ? 'comercial' : 'militar'}
                  onClick={() => toggleSubtipo(c.subtipo)}
                >
                  {c.label}
                </button>
              ))}
              <button
                className={styles.btnFiltroLimpar}
                onClick={() => setFiltroSubtipo(null)}
              >
                Todos
              </button>
            </div>
          </div>
        </div>

        {/* ─── Cards de subtipo ──────────────────────────── */}
        <div className={styles.subtiposGrid}>
          {SUBTIPO_CARDS.map((c) => {
            const qtd = aeronaves.filter((a) => a.subtipo === c.subtipo).length
            const ativo = filtroSubtipo === c.subtipo
            return (
              <div
                key={c.subtipo}
                className={`${styles.subtipoCard} ${ativo ? styles.subtipoAtivo : ''}`}
                onClick={() => toggleSubtipo(c.subtipo)}
                title={ativo ? 'Clique para remover filtro' : `Filtrar por ${c.label}`}
                data-tipo={c.tipo === TipoAeronave.COMERCIAL ? 'comercial' : 'militar'}
              >
                <div className={styles.subtipoImgWrap}>
                  <img src={c.imagem} alt={c.label} className={styles.subtipoImg} />
                  <div className={styles.subtipoGlow} />
                </div>
                <div className={styles.subtipoInfo}>
                  <span className={styles.subtipoQtd}>{qtd}</span>
                  <span className={styles.subtipoLabel}>{c.label}</span>
                </div>
                {ativo && <div className={styles.subtipoAtivoBar} />}
              </div>
            )
          })}
        </div>

        {/* ─── Indicador de filtro ativo ─────────────────── */}
        {filtroSubtipo && (
          <div className={styles.filtroAtivo}>
            <span>Filtrando: <strong>{SubtipoLabel[filtroSubtipo]}</strong></span>
            <button onClick={() => setFiltroSubtipo(null)}>✕ limpar</button>
          </div>
        )}

        {/* ─── Form ──────────────────────────────────────── */}
        {formAberto && (
          <AeronaveForm aeronave={aeronaveEditando} onFechar={fecharForm} />
        )}

        {/* ─── Tabela ────────────────────────────────────── */}
        <div className={styles.tabelaWrap}>
          <table className={styles.tabela}>
            <thead>
              <tr>
                {(['codigo', 'modelo', 'tipo', 'cliente', 'dataEntrega'] as ColunaOrdem[]).map((col) => (
                  <th
                    key={col}
                    onClick={() => toggleOrdem(col)}
                    style={{ cursor: 'pointer', userSelect: 'none' }}
                  >
                    {col === 'codigo' ? 'Código'
                      : col === 'modelo' ? 'Modelo'
                      : col === 'tipo' ? 'Tipo'
                      : col === 'cliente' ? 'Cliente'
                      : 'Entrega'}
                    {seta(col)}
                  </th>
                ))}
                <th>Subtipo</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {aeronautasOrdenadas.length === 0 ? (
                <tr>
                  <td colSpan={7} className={styles.empty}>Nenhuma aeronave encontrada.</td>
                </tr>
              ) : (
                aeronautasOrdenadas.map((a) => (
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
                    <td>{SubtipoLabel[a.subtipo ?? ''] ?? '—'}</td>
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
                ))
              )}
            </tbody>
          </table>
        </div>

      </div>
      {confirmAberto && (
        <ConfirmModal
          mensagem="Deseja excluir esta aeronave? Esta ação não pode ser desfeita."
          onConfirmar={confirmarExclusao}
          onCancelar={cancelarExclusao}
        />
      )}

      {toast && (
        <Toast mensagem={toast} onFechar={() => setToast(null)} />
      )}
    </div>
  )
}