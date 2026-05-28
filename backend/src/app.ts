// =============================== app.ts ===============================
// Configuração principal do Express
// Define middlewares globais e registra as rotas da aplicação
// ======================================================================

import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'

import funcionarioRoutes from './routes/funcionarioRoutes'
import aeronaveRoutes from './routes/aeronaveRoutes'
import pecaRoutes from './routes/pecaRoutes'
import etapaRoutes from './routes/etapaRoutes'
import testeRoutes from './routes/testeRoutes'
import { metricsMiddleware } from './middlewares/metrics'

dotenv.config()

const app = express()

// ─── Middlewares globais ────────────────────────────────────────────────
app.use(cors())
app.use(express.json())
app.use(metricsMiddleware)

// ─── Rotas ─────────────────────────────────────────────────────────────
app.use('/funcionarios', funcionarioRoutes)
app.use('/aeronaves', aeronaveRoutes)
app.use('/aeronaves/:codigo/pecas', pecaRoutes)
app.use('/aeronaves/:codigo/etapas', etapaRoutes)
app.use('/aeronaves/:codigo/testes', testeRoutes)

export default app