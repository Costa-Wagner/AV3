// ========================= funcionarioRoutes.ts ========================
// Rotas de funcionários e autenticação
// ======================================================================

import { Router } from 'express'
import { setup, login, listar, criar, editar, excluir, setupStatus } from '../controllers/funcionarioController'
import { autenticar, exigirAdmin } from '../middlewares/auth'

const router = Router()

// ─── Públicas ───────────────────────────────────────────────────────────
router.post('/setup', setup)
router.post('/login', login)
router.get('/setup-status', setupStatus)

// ─── Protegidas ─────────────────────────────────────────────────────────
router.get('/', autenticar, exigirAdmin, listar)
router.post('/', autenticar, exigirAdmin, criar)
router.put('/:id', autenticar, exigirAdmin, editar)
router.delete('/:id', autenticar, exigirAdmin, excluir)

export default router