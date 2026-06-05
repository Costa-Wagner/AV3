// ========================= Toast.tsx =========================

import { useEffect } from 'react'
import styles from './Toast.module.css'

interface ToastProps {
  mensagem: string
  tipo?: 'sucesso' | 'erro'
  onFechar: () => void
  duracao?: number
}

export default function Toast({ mensagem, tipo = 'sucesso', onFechar, duracao = 3000 }: ToastProps) {
  useEffect(() => {
    const timer = setTimeout(onFechar, duracao)
    return () => clearTimeout(timer)
  }, [])

  return (
    <div className={`${styles.toast} ${styles[tipo]}`}>
      <span className={styles.icone}>{tipo === 'sucesso' ? '✓' : '✕'}</span>
      <span className={styles.mensagem}>{mensagem}</span>
      <button className={styles.fechar} onClick={onFechar}>×</button>
    </div>
  )
}