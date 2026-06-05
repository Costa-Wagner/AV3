// ========================= ConfirmModal.tsx =========================

import styles from './ConfirmModal.module.css'

interface ConfirmModalProps {
  mensagem: string
  onConfirmar: () => void
  onCancelar: () => void
}

export default function ConfirmModal({ mensagem, onConfirmar, onCancelar }: ConfirmModalProps) {
  return (
    <div className={styles.overlay}>
      <div className={styles.modal}>
        <div className={styles.icone}>⚠</div>
        <p className={styles.mensagem}>{mensagem}</p>
        <div className={styles.botoes}>
          <button className={styles.btnCancelar} onClick={onCancelar}>Cancelar</button>
          <button className={styles.btnConfirmar} onClick={onConfirmar}>Confirmar</button>
        </div>
      </div>
    </div>
  )
}