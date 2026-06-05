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
import { SubtipoAeronave } from '../../types'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'

type Aba = 'pecas' | 'etapas' | 'testes' | 'relatorio'

const SubtipoLabel: Record<string, string> = {
  [SubtipoAeronave.AVIAO_LINHA]:       'Avião de Linha',
  [SubtipoAeronave.JATO_CORPORATIVO]:  'Jato Corporativo',
  [SubtipoAeronave.AVIAO_COMBATE]:     'Avião de Combate',
  [SubtipoAeronave.CARGUEIRO_MILITAR]: 'Cargueiro Militar',
}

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

  function gerarPDF() {
    if (!aeronave) return
    const doc = new jsPDF()
    const dataHoje = new Date().toLocaleDateString('pt-BR')

    // Cabeçalho
    doc.setFillColor(10, 15, 30)
    doc.rect(0, 0, 210, 30, 'F')
    doc.setTextColor(77, 184, 255)
    doc.setFontSize(16)
    doc.setFont('helvetica', 'bold')
    doc.text('AEROCODE', 14, 12)
    doc.setFontSize(10)
    doc.setFont('helvetica', 'normal')
    doc.setTextColor(200, 223, 240)
    doc.text('Relatório de Aeronave', 14, 20)
    doc.text(`Gerado em: ${dataHoje}`, 150, 20)

    // Info geral
    doc.setTextColor(10, 15, 30)
    doc.setFontSize(13)
    doc.setFont('helvetica', 'bold')
    doc.text('Informações Gerais', 14, 42)

    autoTable(doc, {
      startY: 46,
      head: [],
      body: [
        ['Código', aeronave.codigo],
        ['Modelo', aeronave.modelo],
        ['Tipo', aeronave.tipo],
        ['Subtipo', SubtipoLabel[aeronave.subtipo ?? ''] ?? '—'],
        ['Cliente', aeronave.cliente],
        ['Capacidade', `${aeronave.capacidade} pax`],
        ['Alcance', `${aeronave.alcance} km`],
        ['Entrega', new Date(aeronave.dataEntrega).toLocaleDateString('pt-BR')],
      ],
      columnStyles: { 0: { fontStyle: 'bold', cellWidth: 40 } },
      styles: { fontSize: 10 },
      theme: 'striped',
    })

    // Peças
    const y1 = (doc as any).lastAutoTable.finalY + 10
    doc.setFontSize(13)
    doc.setFont('helvetica', 'bold')
    doc.setTextColor(10, 15, 30)
    doc.text(`Peças (${pecas.length})`, 14, y1)

    autoTable(doc, {
      startY: y1 + 4,
      head: [['Nome', 'Tipo', 'Fornecedor', 'Status']],
      body: pecas.map((p) => [p.nome, p.tipo, p.fornecedor, p.status]),
      styles: { fontSize: 9 },
      theme: 'striped',
    })

    // Etapas
    const y2 = (doc as any).lastAutoTable.finalY + 10
    doc.setFontSize(13)
    doc.setFont('helvetica', 'bold')
    doc.setTextColor(10, 15, 30)
    doc.text(`Etapas (${etapas.length})`, 14, y2)

    autoTable(doc, {
      startY: y2 + 4,
      head: [['Nome', 'Status', 'Prazo', 'Funcionários']],
      body: etapas.map((e) => [
        e.nome,
        e.status,
        new Date(e.prazo).toLocaleDateString('pt-BR'),
        e.funcionarios?.map((f: any) => f.nome).join(', ') || '—',
      ]),
      styles: { fontSize: 9 },
      theme: 'striped',
    })

    // Testes
    const y3 = (doc as any).lastAutoTable.finalY + 10
    doc.setFontSize(13)
    doc.setFont('helvetica', 'bold')
    doc.setTextColor(10, 15, 30)
    doc.text(`Testes (${testes.length})`, 14, y3)

    autoTable(doc, {
      startY: y3 + 4,
      head: [['Tipo', 'Resultado', 'Data']],
      body: testes.map((t) => [t.tipo, t.resultado, new Date(t.data).toLocaleDateString('pt-BR')]),
      styles: { fontSize: 9 },
      theme: 'striped',
    })

    doc.save(`relatorio_${aeronave.codigo}_${dataHoje.replace(/\//g, '-')}.pdf`)
  }

  if (!aeronave) return (
    <div>
      <link href="https://fonts.googleapis.com/css2?family=Rajdhani:wght@400;500;600;700&display=swap" rel="stylesheet" />
      <Navbar />
      <p style={{ padding: 24, color: '#7aafd4', fontFamily: 'Rajdhani, sans-serif' }}>Carregando...</p>
    </div>
  )

  return (
    <div>
      <link
        href="https://fonts.googleapis.com/css2?family=Rajdhani:wght@400;500;600;700&display=swap"
        rel="stylesheet"
      />
      <Navbar />
      <div className={styles.pagina}>

        {/* ─── Header ──────────────────────────────────── */}
        <div className={styles.header}>
          <button className={styles.btnVoltar} onClick={() => navigate('/aeronaves')}>
            ← Voltar
          </button>
          <div className={styles.headerTitulo}>
            <h2 className={styles.titulo}>{aeronave.modelo}</h2>
            <span className={styles.subtitulo}>
              {aeronave.codigo} — {aeronave.tipo}
              {aeronave.subtipo ? ` · ${SubtipoLabel[aeronave.subtipo]}` : ''}
            </span>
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
              <span className={styles.infoLabel}>Subtipo</span>
              <span className={styles.infoValor}>{SubtipoLabel[aeronave.subtipo ?? ''] ?? '—'}</span>
            </div>
            <div className={styles.infoItem}>
              <span className={styles.infoLabel}>Entrega</span>
              <span className={styles.infoValor}>{new Date(aeronave.dataEntrega).toLocaleDateString('pt-BR')}</span>
            </div>
          </div>
        </div>

        {/* ─── Abas ────────────────────────────────────── */}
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

        {/* ─── Conteúdo ────────────────────────────────── */}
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
                <PecaForm codigoAeronave={codigo!} peca={pecaEditando} onFechar={fecharForms} />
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
                <EtapaForm codigoAeronave={codigo!} etapa={etapaEditando} onFechar={fecharForms} />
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
            <>
              <div className={styles.abaHeader}>
                <h3>Relatório</h3>
                <button className={styles.btnAdicionar} onClick={gerarPDF}>
                  ⬇ Exportar PDF
                </button>
              </div>
              <div className={styles.relatorio}>
                <div className={styles.relatorioSecao}>
                  <h4>Aeronave</h4>
                  <div className={styles.relatorioLinha}><span className={styles.relatorioLabel}>Código:</span>{aeronave.codigo}</div>
                  <div className={styles.relatorioLinha}><span className={styles.relatorioLabel}>Modelo:</span>{aeronave.modelo}</div>
                  <div className={styles.relatorioLinha}><span className={styles.relatorioLabel}>Tipo:</span>{aeronave.tipo}</div>
                  <div className={styles.relatorioLinha}><span className={styles.relatorioLabel}>Subtipo:</span>{SubtipoLabel[aeronave.subtipo ?? ''] ?? '—'}</div>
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
            </>
          )}

        </div>
      </div>
    </div>
  )
}