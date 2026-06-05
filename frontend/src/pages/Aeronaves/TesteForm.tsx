// ========================= TesteForm.tsx ===========================

import { useState } from 'react'
import { TipoTeste, ResultadoTeste } from '../../types'
import styles from './AeronaveForm.module.css'
import api from '../../services/api'

interface TesteFormProps {
  codigoAeronave: string
  onFechar: () => void
}

export default function TesteForm({ codigoAeronave, onFechar }: TesteFormProps) {
  const [tipo, setTipo] = useState<TipoTeste>(TipoTeste.ELETRICO)
  const [resultado, setResultado] = useState<ResultadoTeste>(ResultadoTeste.APROVADO)
  const [erro, setErro] = useState('')
  const [carregando, setCarregando] = useState(false)

  async function handleSalvar() {
    try {
      setCarregando(true)
      await api.post(`/aeronaves/${codigoAeronave}/testes`, { tipo, resultado })
      onFechar()
    } catch (e: any) {
      setErro(e.response?.data?.erro ?? 'Erro ao salvar teste.')
    } finally {
      setCarregando(false)
    }
  }

  return (
    <div className={styles.overlay} onClick={onFechar}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <h3 className={styles.titulo}>Novo Teste</h3>

        <div className={styles.campo}>
          <label>Tipo</label>
          <select value={tipo} onChange={(e) => setTipo(e.target.value as TipoTeste)}>
            <option value={TipoTeste.ELETRICO}>Elétrico</option>
            <option value={TipoTeste.HIDRAULICO}>Hidráulico</option>
            <option value={TipoTeste.AERODINAMICO}>Aerodinâmico</option>
          </select>
        </div>
        <div className={styles.campo}>
          <label>Resultado</label>
          <select value={resultado} onChange={(e) => setResultado(e.target.value as ResultadoTeste)}>
            <option value={ResultadoTeste.APROVADO}>Aprovado</option>
            <option value={ResultadoTeste.REPROVADO}>Reprovado</option>
          </select>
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