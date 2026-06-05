// ========================= AeronaveForm.tsx ===========================

import { useState } from 'react'
import type { Aeronave } from '../../types'
import { TipoAeronave, SubtipoAeronave } from '../../types'
import styles from './AeronaveForm.module.css'
import api from '../../services/api'

interface AeronaveFormProps {
  aeronave: Aeronave | null
  onFechar: () => void
}

export default function AeronaveForm({ aeronave, onFechar }: AeronaveFormProps) {
  const [modelo, setModelo] = useState(aeronave?.modelo ?? '')
  const [tipo, setTipo] = useState<TipoAeronave>(aeronave?.tipo ?? TipoAeronave.COMERCIAL)
  
  const [subtipo, setSubtipo] = useState<SubtipoAeronave | ''>( aeronave?.subtipo ?? '')
  
  const subtiposComercial = [
    { value: SubtipoAeronave.AVIAO_LINHA, label: 'Avião de Linha' },
    { value: SubtipoAeronave.JATO_CORPORATIVO, label: 'Jato Corporativo' },
  ]

  const subtiposMilitar = [
    { value: SubtipoAeronave.AVIAO_COMBATE, label: 'Avião de Combate' },
    { value: SubtipoAeronave.CARGUEIRO_MILITAR, label: 'Cargueiro Militar' },
  ]

  const subtiposDisponiveis = tipo === TipoAeronave.COMERCIAL ? subtiposComercial : subtiposMilitar
  const [capacidade, setCapacidade] = useState(aeronave?.capacidade?.toString() ?? '')
  const [alcance, setAlcance] = useState(aeronave?.alcance?.toString() ?? '')
  const [cliente, setCliente] = useState(aeronave?.cliente ?? '')
  const [dataEntrega, setDataEntrega] = useState(
    aeronave?.dataEntrega ? new Date(aeronave.dataEntrega).toISOString().split('T')[0] : ''
  )
  const [erro, setErro] = useState('')
  const [carregando, setCarregando] = useState(false)
  

  async function handleSalvar() {
    if (!modelo || !cliente || !dataEntrega || !capacidade || !alcance) {
      setErro('Preencha todos os campos.')
      return
    }

    try {
      setCarregando(true)

      const body = { modelo, tipo, subtipo: subtipo || undefined, capacidade, alcance, cliente, dataEntrega }
      
      if (aeronave) {
        await api.put(`/aeronaves/${aeronave.codigo}`, body)
      } else {
        await api.post('/aeronaves', body)
      }

      onFechar()
    } catch (e: any) {
      setErro(e.response?.data?.erro ?? 'Erro ao salvar aeronave.')
    } finally {
      setCarregando(false)
    }
  }

  return (
    <div className={styles.overlay} onClick={onFechar}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <h3 className={styles.titulo}>
          {aeronave ? 'Editar Aeronave' : 'Nova Aeronave'}
        </h3>

        {aeronave && (
          <div className={styles.campo}>
            <label>Código</label>
            <input value={aeronave.codigo} disabled />
          </div>
        )}
        <div className={styles.campo}>
          <label>Modelo</label>
          <input value={modelo} onChange={(e) => setModelo(e.target.value)} />
        </div>
        <div className={styles.campo}>
          <label>Tipo</label>
          <select value={tipo} onChange={(e) => setTipo(e.target.value as TipoAeronave)}>
            <option value={TipoAeronave.COMERCIAL}>Comercial</option>
            <option value={TipoAeronave.MILITAR}>Militar</option>
          </select>
        </div>

        <div className={styles.campo}>
          <label>Subtipo</label>
          <select value={subtipo} onChange={(e) => setSubtipo(e.target.value as SubtipoAeronave)}>
            <option value="">Selecione...</option>
            {subtiposDisponiveis.map((s) => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>
        </div>

        <div className={styles.campo}>
          <label>Capacidade</label>
          <input
            type="number"
            value={capacidade}
            onChange={(e) => setCapacidade(e.target.value)}
            placeholder="Número de passageiros"
          />
        </div>
        <div className={styles.campo}>
          <label>Alcance (km)</label>
          <input
            type="number"
            value={alcance}
            onChange={(e) => setAlcance(e.target.value)}
            placeholder="Alcance em km"
          />
        </div>
        <div className={styles.campo}>
          <label>Cliente</label>
          <input value={cliente} onChange={(e) => setCliente(e.target.value)} />
        </div>
        <div className={styles.campo}>
          <label>Data de Entrega</label>
          <input
            type="date"
            value={dataEntrega}
            onChange={(e) => setDataEntrega(e.target.value)}
          />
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