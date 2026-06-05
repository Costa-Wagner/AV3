import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../../context/AppContext'
import Navbar from '../../components/Navbar'
import FuncionarioForm from './FuncionarioForm'
import ConfirmModal from '../../components/ConfirmModal'
import Toast from '../../components/Toast'
import styles from './Funcionarios.module.css'
import api from '../../services/api'
import type { Funcionario } from '../../types'
import { NivelPermissao } from '../../types'

function getIniciais(nivel: NivelPermissao): string {
  if (nivel === NivelPermissao.ADMINISTRADOR) return 'ADM'
  if (nivel === NivelPermissao.ENGENHEIRO) return 'ENG'
  return 'OPE'
}

function getAvatarClass(nivel: NivelPermissao): string {
  if (nivel === NivelPermissao.ADMINISTRADOR) return styles.avatarAdmin
  if (nivel === NivelPermissao.ENGENHEIRO) return styles.avatarEngenheiro
  return styles.avatarOperador
}

const FILTROS_NIVEL = [
  { label: 'Todos',         value: null,                        classe: styles.btnFiltroTodos },
  { label: 'ADMINISTRADOR',           value: NivelPermissao.ADMINISTRADOR, classe: styles.btnFiltroAdm  },
  { label: 'ENGENHEIRO',           value: NivelPermissao.ENGENHEIRO,    classe: styles.btnFiltroEng  },
  { label: 'OPERADOR',           value: NivelPermissao.OPERADOR,      classe: styles.btnFiltroOpe  },
]

export default function Funcionarios() {
  const navigate = useNavigate()
  const { isAdmin } = useApp()

  const [funcionarios, setFuncionarios] = useState<Funcionario[]>([])
  const [formAberto, setFormAberto] = useState(false)
  const [funcionarioEditando, setFuncionarioEditando] = useState<Funcionario | null>(null)
  const [filtroInput, setFiltroInput] = useState('')
  const [filtro, setFiltro] = useState('')
  const [filtroNivel, setFiltroNivel] = useState<NivelPermissao | null>(null)
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const [confirmAberto, setConfirmAberto] = useState(false)
  const [idParaExcluir, setIdParaExcluir] = useState<string | null>(null)
  const [toast, setToast] = useState<string | null>(null)
  const [ordemColuna, setOrdemColuna] = useState<'nome' | 'username' | 'nivelPermissao' | null>(null)
  const [ordemDirecao, setOrdemDirecao] = useState<'asc' | 'desc'>('asc')
  const [funcionarioSelecionado, setFuncionarioSelecionado] = useState<Funcionario | null>(null)

  useEffect(() => {
    if (!isAdmin()) {
      navigate('/dashboard')
      return
    }
    carregarFuncionarios()
  }, [])

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      const drawer = document.querySelector('[class*="drawer"]')
      if (drawer && !drawer.contains(e.target as Node)) {
        setFuncionarioSelecionado(null)
      }
    }
    if (funcionarioSelecionado) document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [funcionarioSelecionado])

  async function carregarFuncionarios() {
    const res = await api.get('/funcionarios')
    setFuncionarios(res.data)
  }

  const total          = funcionarios.length
  const operadores     = funcionarios.filter((f) => f.nivelPermissao === NivelPermissao.OPERADOR).length
  const engenheiros    = funcionarios.filter((f) => f.nivelPermissao === NivelPermissao.ENGENHEIRO).length
  const administradores = funcionarios.filter((f) => f.nivelPermissao === NivelPermissao.ADMINISTRADOR).length

  const funcionariosFiltrados = funcionarios.filter((f) => {
    const matchTexto = !filtro || (
      f.nome.toLowerCase().includes(filtro.toLowerCase()) ||
      f.username.toLowerCase().includes(filtro.toLowerCase()) ||
      f.nivelPermissao.toLowerCase().includes(filtro.toLowerCase())
    )
    const matchNivel = !filtroNivel || f.nivelPermissao === filtroNivel
    return matchTexto && matchNivel
  })

  const funcionariosOrdenados = ordemColuna
    ? [...funcionariosFiltrados].sort((a, b) => {
        const va = a[ordemColuna].toLowerCase()
        const vb = b[ordemColuna].toLowerCase()
        return ordemDirecao === 'asc' ? va.localeCompare(vb) : vb.localeCompare(va)
      })
    : funcionariosFiltrados

  function abrirCadastro() {
    setFuncionarioEditando(null)
    setFormAberto(true)
  }

  function abrirEdicao(f: Funcionario) {
    setFuncionarioEditando(f)
    setFormAberto(true)
  }

  function fecharForm() {
    setFormAberto(false)
    setFuncionarioEditando(null)
    carregarFuncionarios()
  }

  function handleFiltroChange(e: React.ChangeEvent<HTMLInputElement>) {
    const valor = e.target.value
    setFiltroInput(valor)
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => setFiltro(valor), 300)
  }

  function handleExcluir(id: string) {
    setIdParaExcluir(id)
    setConfirmAberto(true)
  }

  function toggleOrdem(coluna: 'nome' | 'username' | 'nivelPermissao') {
    if (ordemColuna === coluna) {
      setOrdemDirecao(d => d === 'asc' ? 'desc' : 'asc')
    } else {
      setOrdemColuna(coluna)
      setOrdemDirecao('asc')
    }
  }

  async function confirmarExclusao() {
    if (!idParaExcluir) return
    await api.delete(`/funcionarios/${idParaExcluir}`)
    setConfirmAberto(false)
    setIdParaExcluir(null)
    carregarFuncionarios()
    setToast('Funcionário excluído com sucesso.')
  }

  function cancelarExclusao() {
    setConfirmAberto(false)
    setIdParaExcluir(null)
  }

  return (
    <div>
      <link
        href="https://fonts.googleapis.com/css2?family=Rajdhani:wght@400;500;600;700&display=swap"
        rel="stylesheet"
      />
      <Navbar />
      <div className={styles.pagina}>

        <div className={styles.header}>
          <h2 className={styles.titulo}>Funcionários</h2>

          <div className={styles.metricas}>
            <div className={styles.card}>
              <span className={styles.valor}>{total}</span>
              <span className={styles.rotulo}>total</span>
            </div>
            <div className={styles.card}>
              <span className={styles.valor}>{operadores}</span>
              <span className={styles.rotulo}>operador</span>
            </div>
            <div className={styles.card}>
              <span className={styles.valor}>{engenheiros}</span>
              <span className={styles.rotulo}>engenheiro</span>
            </div>
            <div className={styles.card}>
              <span className={styles.valor}>{administradores}</span>
              <span className={styles.rotulo}>admin</span>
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
                  placeholder="Buscar por nome, usuário ou nível..."
                  value={filtroInput}
                  onChange={handleFiltroChange}
                />
              </div>
              <button className={styles.btnNovo} onClick={abrirCadastro}>
                + Novo Funcionário
              </button>
            </div>

            {/* Botões de filtro rápido por nível */}
            <div className={styles.filtrosNivel}>
              {FILTROS_NIVEL.map((f) => (
                <button
                  key={f.label}
                  className={`${styles.btnFiltroNivel} ${f.classe} ${filtroNivel === f.value ? styles.btnFiltroAtivo : ''}`}
                  onClick={() => setFiltroNivel(f.value)}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {formAberto && (
          <FuncionarioForm
            funcionario={funcionarioEditando}
            onFechar={fecharForm}
            onSucesso={() => setToast(
              funcionarioEditando ? 'Funcionário atualizado com sucesso.' : 'Funcionário cadastrado com sucesso.'
            )}
          />
        )}

        <div className={styles.tabelaWrap}>
          <table className={styles.tabela}>
            <thead>
              <tr>
                {(['nome', 'username'] as const).map(col => (
                  <th key={col} onClick={() => toggleOrdem(col)} style={{ cursor: 'pointer', userSelect: 'none' }}>
                    {col === 'nome' ? 'Nome' : 'Usuário'}
                    {ordemColuna === col ? (ordemDirecao === 'asc' ? ' ↑' : ' ↓') : ' ↕'}
                  </th>
                ))}
                <th>Telefone</th>
                <th onClick={() => toggleOrdem('nivelPermissao')} style={{ cursor: 'pointer', userSelect: 'none' }}>
                  Nível {ordemColuna === 'nivelPermissao' ? (ordemDirecao === 'asc' ? '↑' : '↓') : '↕'}
                </th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {funcionariosFiltrados.length === 0 ? (
                <tr>
                  <td colSpan={5} className={styles.empty}>Nenhum funcionário encontrado.</td>
                </tr>
              ) : (
                funcionariosOrdenados.map((f) => (
                  <tr
                    key={f.id}
                    onClick={() => setFuncionarioSelecionado(f)}
                    className={`${styles.row} ${funcionarioSelecionado?.id === f.id ? styles.rowAtiva : ''}`}
                    style={{ cursor: 'pointer' }}
                  >
                    <td>
                      <div className={styles.avatarCell}>
                        <div className={`${styles.avatar} ${getAvatarClass(f.nivelPermissao)}`}>
                          {getIniciais(f.nivelPermissao)}
                        </div>
                        <span className={styles.nomeFuncionario}>{f.nome}</span>
                      </div>
                    </td>
                    <td>{f.username}</td>
                    <td>{f.telefone || '—'}</td>
                    <td>
                      <span className={`${styles.nivel} ${styles[`nivel${f.nivelPermissao}`]}`}>
                        {f.nivelPermissao}
                      </span>
                    </td>
                    <td>
                      <div className={styles.acoes}>
                        <button className={styles.btnEditar} onClick={(e) => { e.stopPropagation(); abrirEdicao(f) }}>
                          Editar
                        </button>
                        <button className={styles.btnExcluir} onClick={(e) => { e.stopPropagation(); handleExcluir(f.id) }}>
                          Excluir
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {funcionarioSelecionado && (
          <div className={styles.drawer}>
            <div className={styles.drawerHeader}>
              <span className={styles.drawerTitulo}>{funcionarioSelecionado.nome}</span>
              <button className={styles.drawerFechar} onClick={() => setFuncionarioSelecionado(null)}>✕</button>
            </div>
            <div className={styles.drawerSecao}>
              <span className={styles.drawerLabel}>Usuário</span>
              <span className={styles.drawerValor}>{funcionarioSelecionado.username}</span>
            </div>
            <div className={styles.drawerSecao}>
              <span className={styles.drawerLabel}>Nível</span>
              <span className={styles.drawerValor}>{funcionarioSelecionado.nivelPermissao}</span>
            </div>
            <div className={styles.drawerSecao}>
              <span className={styles.drawerLabel}>Telefone</span>
              <span className={styles.drawerValor}>{funcionarioSelecionado.telefone ?? '—'}</span>
            </div>
            <div className={styles.drawerSecao}>
              <span className={styles.drawerLabel}>Endereço</span>
              <span className={styles.drawerValor}>{funcionarioSelecionado.endereco ?? '—'}</span>
            </div>
            <div className={styles.drawerAcoes}>
              {isAdmin() && (
                <button className={styles.drawerBtnEditar} onClick={() => { abrirEdicao(funcionarioSelecionado); setFuncionarioSelecionado(null) }}>
                  Editar
                </button>
              )}
            </div>
          </div>
        )}

      </div>

      {confirmAberto && (
        <ConfirmModal
          mensagem="Deseja excluir este funcionário? Esta ação não pode ser desfeita."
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