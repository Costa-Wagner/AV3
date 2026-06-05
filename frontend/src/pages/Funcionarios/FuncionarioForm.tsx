// ========================= FuncionarioForm.tsx ===========================

import { useState } from 'react'
import type { Funcionario } from '../../types'
import { NivelPermissao } from '../../types'
import styles from './FuncionarioForm.module.css'
import api from '../../services/api'

interface FuncionarioFormProps {
  funcionario: Funcionario | null
  onFechar: () => void
  onSucesso: () => void
}

export default function FuncionarioForm({ funcionario, onFechar, onSucesso }: FuncionarioFormProps) {
  const [nome, setNome] = useState(funcionario?.nome ?? '')
  const [username, setUsername] = useState(funcionario?.username ?? '')
  const [senha, setSenha] = useState('')
  const [telefone, setTelefone] = useState(funcionario?.telefone ?? '')
  const [endereco, setEndereco] = useState(funcionario?.endereco ?? '')
  const [nivel, setNivel] = useState<NivelPermissao>(funcionario?.nivelPermissao ?? NivelPermissao.OPERADOR)
  const [erro, setErro] = useState('')
  const [carregando, setCarregando] = useState(false)

  async function handleSalvar() {
    if (!nome || !username || (!funcionario && !senha)) {
      setErro('Nome, usuário e senha são obrigatórios.')
      return
    }

    try {
      setCarregando(true)

      const body: any = { nome, username, telefone, endereco, nivelPermissao: nivel }
      if (senha) body.senha = senha

      if (funcionario) {
        await api.put(`/funcionarios/${funcionario.id}`, body)
      } else {
        await api.post('/funcionarios', body)
      }

      onSucesso()
      onFechar()
    } catch (e: any) {
      setErro(e.response?.data?.erro ?? 'Erro ao salvar funcionário.')
    } finally {
      setCarregando(false)
    }
  }

  return (
    <div className={styles.overlay} onClick={onFechar}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <h3 className={styles.titulo}>
          {funcionario ? 'Editar Funcionário' : 'Novo Funcionário'}
        </h3>

        <div className={styles.campo}>
          <label>Nome</label>
          <input value={nome} onChange={(e) => setNome(e.target.value)} />
        </div>
        <div className={styles.campo}>
          <label>Usuário</label>
          <input value={username} onChange={(e) => setUsername(e.target.value)} />
        </div>
        <div className={styles.campo}>
          <label>Senha {funcionario && '(deixe em branco para manter)'}</label>
          <input type="password" value={senha} onChange={(e) => setSenha(e.target.value)} />
        </div>
        <div className={styles.campo}>
          <label>Telefone</label>
          <input value={telefone} onChange={(e) => setTelefone(e.target.value)} />
        </div>
        <div className={styles.campo}>
          <label>Endereço</label>
          <input value={endereco} onChange={(e) => setEndereco(e.target.value)} />
        </div>
        <div className={styles.campo}>
          <label>Nível de Permissão</label>
          <select value={nivel} onChange={(e) => setNivel(e.target.value as NivelPermissao)}>
            <option value={NivelPermissao.OPERADOR}>Operador</option>
            <option value={NivelPermissao.ENGENHEIRO}>Engenheiro</option>
            <option value={NivelPermissao.ADMINISTRADOR}>Administrador</option>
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