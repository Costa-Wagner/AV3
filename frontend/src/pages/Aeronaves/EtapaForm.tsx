// ========================= EtapaForm.tsx ===========================

import { useEffect, useState } from 'react'
import { StatusEtapa } from '../../types'
import styles from './AeronaveForm.module.css'
import api from '../../services/api'
import type { Funcionario, Etapa } from '../../types'

interface EtapaFormProps {
  codigoAeronave: string
  etapa?: Etapa | null
  onFechar: () => void
}

export default function EtapaForm({ codigoAeronave, etapa, onFechar }: EtapaFormProps) {
  const [nome, setNome] = useState(etapa?.nome ?? '')
  const [prazo, setPrazo] = useState(
    etapa?.prazo ? new Date(etapa.prazo).toISOString().split('T')[0] : '' )
  const [status, setStatus] = useState<StatusEtapa>(etapa?.status ?? StatusEtapa.PENDENTE)
  const [funcionarios, setFuncionarios] = useState<Funcionario[]>([])
  const [selecionados, setSelecionados] = useState<number[]>(
    etapa?.funcionarios?.map((f: { id: string; nome: string }) => Number(f.id)) ?? [] )
  const [erro, setErro] = useState('')
  const [carregando, setCarregando] = useState(false)

  useEffect(() => {
    api.get('/funcionarios').then((r) => setFuncionarios(r.data))
  }, [])

  function toggleFuncionario(id: number) {
    setSelecionados((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    )
  }

  async function handleSalvar() {
    if (!nome || !prazo) {
      setErro('Nome e prazo são obrigatórios.')
      return
    }

    try {
      setCarregando(true)
      if (etapa) {
        await api.put(`/aeronaves/${codigoAeronave}/etapas/${etapa.id}`, {
          nome, prazo, status, funcionariosIds: selecionados,
        })
      } else {
        await api.post(`/aeronaves/${codigoAeronave}/etapas`, {
          nome, prazo, status, funcionariosIds: selecionados,
        })
      }
      onFechar()
    } catch (e: any) {
      setErro(e.response?.data?.erro ?? 'Erro ao salvar etapa.')
    } finally {
      setCarregando(false)
    }
  }

  return (
    <div className={styles.overlay} onClick={onFechar}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <h3 className={styles.titulo}>Nova Etapa</h3>

        <div className={styles.campo}>
          <label>Nome</label>
          <input value={nome} onChange={(e) => setNome(e.target.value)} />
        </div>
        <div className={styles.campo}>
          <label>Prazo</label>
          <input type="date" value={prazo} onChange={(e) => setPrazo(e.target.value)} />
        </div>
        <div className={styles.campo}>
          <label>Status</label>
          <select value={status} onChange={(e) => setStatus(e.target.value as StatusEtapa)}>
            <option value={StatusEtapa.PENDENTE}>Pendente</option>
            <option value={StatusEtapa.ANDAMENTO}>Andamento</option>
            <option value={StatusEtapa.CONCLUIDA}>Concluída</option>
          </select>
        </div>
        <div className={styles.campo}>
          <label>Funcionários Associados</label>
          {funcionarios.map((f) => (
            <label key={f.id} style={{ display: 'flex', gap: 8, alignItems: 'center', fontWeight: 'normal', color: '#0d1b2e' }}>
              <input
                type="checkbox"
                checked={selecionados.includes(Number(f.id))}
                onChange={() => toggleFuncionario(Number(f.id))}
              />
              {f.nome} — {f.nivelPermissao}
            </label>
          ))}
        </div>

        {erro && <p className={styles.erro}>{erro}</p>}

        <div className={styles.botoes}>
          <button className={styles.btnCancelar} onClick={onFechar}>Cancelar</button>
          <button className={styles.btnSalvar} onClick={handleSalvar} disabled={carregando}>
            {carregando ? 'Salvando...' : 'Salvar'}
          </button>
        </div>
      </div>
    </div>
  )
}