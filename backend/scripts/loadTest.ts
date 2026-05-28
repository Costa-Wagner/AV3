// =============================== loadTest.ts ===========================
// Script de teste de carga
// Simula 1, 5 e 10 usuários simultâneos e coleta métricas
// ======================================================================

import axios from 'axios'

const BASE_URL = 'http://localhost:3333'
const TOKEN = process.env.TEST_TOKEN ?? ''

interface Resultado {
  latencia: number
  processamento: number
  resposta: number
}

async function fazerRequisicao(): Promise<Resultado> {
  const inicioCliente = Date.now()

  const res = await axios.get(`${BASE_URL}/aeronaves`, {
    headers: { Authorization: `Bearer ${TOKEN}` },
  })

  const fimCliente = Date.now()
  const resposta = fimCliente - inicioCliente
  const processamento = Number(res.headers['x-processing-time'] ?? 0)
  const latencia = Math.max(0, resposta - processamento)

  return { latencia, processamento, resposta }
}

async function simularUsuarios(quantidade: number): Promise<void> {
  console.log(`\n─── ${quantidade} usuário(s) simultâneo(s) ───`)

  const resultados: Resultado[] = []

  await Promise.allSettled(
    Array.from({ length: quantidade }, () =>
      fazerRequisicao().then((r) => resultados.push(r)).catch(() => {})
    )
  )

  if (resultados.length === 0) {
    console.log('Nenhuma requisição bem-sucedida.')
    return
  }

  const media = (arr: number[]) => arr.reduce((a, b) => a + b, 0) / arr.length

  console.log(`Requisições bem-sucedidas: ${resultados.length}/${quantidade}`)
  console.log(`Latência média:            ${media(resultados.map((r) => r.latencia)).toFixed(2)} ms`)
  console.log(`Processamento médio:       ${media(resultados.map((r) => r.processamento)).toFixed(2)} ms`)
  console.log(`Tempo de resposta médio:   ${media(resultados.map((r) => r.resposta)).toFixed(2)} ms`)
}

async function main() {
  console.log('Iniciando testes de carga...')
  await simularUsuarios(1)
  await simularUsuarios(5)
  await simularUsuarios(10)
  console.log('\nTeste concluído.')
}

main().catch(console.error)