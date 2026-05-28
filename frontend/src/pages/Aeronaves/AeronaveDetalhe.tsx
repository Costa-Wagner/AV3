// ========================= AeronaveDetalhe.tsx ===========================

import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useApp } from '../../context/AppContext'
import Navbar from '../../components/Navbar'
import PecaForm from './PecaForm'
import EtapaForm from './EtapaForm'
import TesteForm from './TesteForm'
import styles from './AeronaveDetalhe.module.css'
import api from '../../services/api'
import type { Aeronave, Peca, Etapa, Teste } from '../../types'

type Aba = 'pecas' | 'etapas' | 'testes' | 'relatorio'

export default function AeronaveDetalhe() {
  const { codigo } = useParams<{ codigo: string }>()
  const navigate = useNavigate()
  const { isEngenheiro } = useApp()

  const [aeronave, setAeronave] = useState<Aeronave | null>(null)
  const [pecas, setPecas] = useState<Peca[]>([])
  const [etapas, setEtapas] = useState<Etapa[]>([])
  const [testes, setTestes] = useState<Teste[]>([])
  const [abaAtiva, setAbaAtiva] = useState<Aba>('pecas')
  const [pecaFormAberto, setPecaFormAberto] = useState(false)
  const [etapaFormAberto, setEtapaFormAberto] = useState(false)
  const [testeFormAberto, setTesteFormAberto] = useState(false)
  const [pecaEditando, setPecaEditando] = useState<Peca | null>(null)
  const [etapaEditando, setEtapaEditando] = useState<Etapa | null>(null)

  useEffect(() => {
    carregarDados()
  }, [codigo])

  async function carregarDados() {
    const res = await api.get(`/aeronaves/${codigo}`)
    const data = res.data
    setAeronave(data)
    setPecas(data.pecas ?? [])
    setEtapas(data.etapas ?? [])
    setTestes(data.testes ?? [])
  }

  function fecharForms() {
    setPecaFormAberto(false)
    setEtapaFormAberto(false)
    setTesteFormAberto(false)
    setPecaEditando(null)
    setEtapaEditando(null)
    carregarDados()
  }

  if (!aeronave) return <div><Navbar /><p style={{ padding: 24 }}>Carregando...</p></div>

  return (
    <div>
      <Navbar />
      <div className={styles.pagina}>

        <div className={styles.header}>
          <button className={styles.btnVoltar} onClick={() => navigate('/aeronaves')}>
            ← Voltar
          </button>
          <div>
            <h2 className={styles.titulo}>{aeronave.modelo}</h2>
            <span className={styles.subtitulo}>{aeronave.codigo} — {aeronave.tipo}</span>
          </div>
        </div>

        <div className={styles.info}>
          <div className={styles.infoItem}>
            <span className={styles.infoLabel}>Cliente</span>
            <span className={styles.infoValor}>{aeronave.cliente}</span>
          </div>
          <div className={styles.infoItem}>
            <span className={styles.infoLabel}>Capacidade</span>
            <span className={styles.infoValor}>{aeronave.capacidade} pax</span>
          </div>
          <div className={styles.infoItem}>
            <span className={styles.infoLabel}>Alcance</span>
            <span className={styles.infoValor}>{aeronave.alcance} km</span>
          </div>
          <div className={styles.infoItem}>
            <span className={styles.infoLabel}>Entrega</span>
            <span className={styles.infoValor}>
              {new Date(aeronave.dataEntrega).toLocaleDateString('pt-BR')}
            </span>
          </div>
        </div>

        <div className={styles.abas}>
          {(['pecas', 'etapas', 'testes', 'relatorio'] as Aba[]).map((aba) => (
            <button
              key={aba}
              className={`${styles.aba} ${abaAtiva === aba ? styles.abaAtiva : ''}`}
              onClick={() => setAbaAtiva(aba)}
            >
              {aba.charAt(0).toUpperCase() + aba.slice(1)}
            </button>
          ))}
        </div>

        <div className={styles.conteudo}>

          {/* PEÇAS */}
          {abaAtiva === 'pecas' && (
            <>
              <div className={styles.abaHeader}>
                <h3>Peças</h3>
                <button className={styles.btnAdicionar} onClick={() => { setPecaEditando(null); setPecaFormAberto(true) }}>
                  + Adicionar Peça
                </button>
              </div>
              {pecaFormAberto && (
                <PecaForm
                  codigoAeronave={codigo!}
                  peca={pecaEditando}
                  onFechar={fecharForms}
                />
              )}
              {pecas.length === 0 ? (
                <p className={styles.vazio}>Nenhuma peça cadastrada.</p>
              ) : (
                <table className={styles.tabela}>
                  <thead>
                    <tr>
                      <th>Nome</th>
                      <th>Tipo</th>
                      <th>Fornecedor</th>
                      <th>Status</th>
                      <th>Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pecas.map((p) => (
                      <tr key={p.id}>
                        <td>{p.nome}</td>
                        <td>{p.tipo}</td>
                        <td>{p.fornecedor}</td>
                        <td>
                          <span className={`${styles.badge} ${styles[`badge${p.status}`]}`}>
                            {p.status}
                          </span>
                        </td>
                        <td>
                          <button
                            className={styles.btnAdicionar}
                            style={{ fontSize: 12, padding: '4px 10px' }}
                            onClick={() => { setPecaEditando(p); setPecaFormAberto(true) }}
                          >
                            Editar
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </>
          )}

          {/* ETAPAS */}
          {abaAtiva === 'etapas' && (
            <>
              <div className={styles.abaHeader}>
                <h3>Etapas</h3>
                {isEngenheiro() && (
                  <button className={styles.btnAdicionar} onClick={() => { setEtapaEditando(null); setEtapaFormAberto(true) }}>
                    + Adicionar Etapa
                  </button>
                )}
              </div>
              {etapaFormAberto && (
                <EtapaForm
                  codigoAeronave={codigo!}
                  etapa={etapaEditando}
                  onFechar={fecharForms}
                />
              )}
              {etapas.length === 0 ? (
                <p className={styles.vazio}>Nenhuma etapa cadastrada.</p>
              ) : (
                <table className={styles.tabela}>
                  <thead>
                    <tr>
                      <th>Nome</th>
                      <th>Prazo</th>
                      <th>Status</th>
                      <th>Funcionários</th>
                      <th>Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {etapas.map((e) => (
                      <tr key={e.id}>
                        <td>{e.nome}</td>
                        <td>{new Date(e.prazo).toLocaleDateString('pt-BR')}</td>
                        <td>
                          <span className={`${styles.badge} ${styles[`badge${e.status}`]}`}>
                            {e.status}
                          </span>
                        </td>
                        <td>{e.funcionarios?.map((f: any) => f.nome).join(', ') || '—'}</td>
                        <td>
                          {isEngenheiro() && (
                            <button
                              className={styles.btnAdicionar}
                              style={{ fontSize: 12, padding: '4px 10px' }}
                              onClick={() => { setEtapaEditando(e); setEtapaFormAberto(true) }}
                            >
                              Editar
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </>
          )}

          {/* TESTES */}
          {abaAtiva === 'testes' && (
            <>
              <div className={styles.abaHeader}>
                <h3>Testes</h3>
                {isEngenheiro() && (
                  <button className={styles.btnAdicionar} onClick={() => setTesteFormAberto(true)}>
                    + Adicionar Teste
                  </button>
                )}
              </div>
              {testeFormAberto && (
                <TesteForm codigoAeronave={codigo!} onFechar={fecharForms} />
              )}
              {testes.length === 0 ? (
                <p className={styles.vazio}>Nenhum teste cadastrado.</p>
              ) : (
                <table className={styles.tabela}>
                  <thead>
                    <tr>
                      <th>Tipo</th>
                      <th>Resultado</th>
                      <th>Data</th>
                    </tr>
                  </thead>
                  <tbody>
                    {testes.map((t) => {
                      const mesmoTipo = testes.filter((x) => x.tipo === t.tipo)
                      const numero = mesmoTipo.findIndex((x) => x.id === t.id) + 1
                      const label = mesmoTipo.length > 1 ? `Teste ${numero} — ${t.tipo}` : t.tipo
                      return (
                        <tr key={t.id}>
                          <td>{label}</td>
                          <td>
                            <span className={`${styles.badge} ${styles[`badge${t.resultado}`]}`}>
                              {t.resultado}
                            </span>
                          </td>
                          <td>{new Date(t.data).toLocaleDateString('pt-BR')}</td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              )}
            </>
          )}

          {/* RELATÓRIO */}
          {abaAtiva === 'relatorio' && (
            <div className={styles.relatorio}>
              <div className={styles.relatorioSecao}>
                <h4>Aeronave</h4>
                <div className={styles.relatorioLinha}><span className={styles.relatorioLabel}>Código:</span>{aeronave.codigo}</div>
                <div className={styles.relatorioLinha}><span className={styles.relatorioLabel}>Modelo:</span>{aeronave.modelo}</div>
                <div className={styles.relatorioLinha}><span className={styles.relatorioLabel}>Tipo:</span>{aeronave.tipo}</div>
                <div className={styles.relatorioLinha}><span className={styles.relatorioLabel}>Cliente:</span>{aeronave.cliente}</div>
                <div className={styles.relatorioLinha}><span className={styles.relatorioLabel}>Entrega:</span>{new Date(aeronave.dataEntrega).toLocaleDateString('pt-BR')}</div>
              </div>
              <div className={styles.relatorioSecao}>
                <h4>Peças ({pecas.length})</h4>
                {pecas.map((p) => (
                  <div key={p.id} className={styles.relatorioLinha}>
                    <span className={styles.relatorioLabel}>{p.nome}</span>{p.tipo} — {p.fornecedor} — {p.status}
                  </div>
                ))}
              </div>
              <div className={styles.relatorioSecao}>
                <h4>Etapas ({etapas.length})</h4>
                {etapas.map((e) => (
                  <div key={e.id} className={styles.relatorioLinha}>
                    <span className={styles.relatorioLabel}>{e.nome}</span>{e.status} — Prazo: {new Date(e.prazo).toLocaleDateString('pt-BR')}
                  </div>
                ))}
              </div>
              <div className={styles.relatorioSecao}>
                <h4>Testes ({testes.length})</h4>
                {testes.map((t) => (
                  <div key={t.id} className={styles.relatorioLinha}>
                    <span className={styles.relatorioLabel}>{t.tipo}</span>{t.resultado}
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  )
}