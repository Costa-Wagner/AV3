// ========================= testeRoutes.ts ==============================
// Rotas de testes (aninhadas sob aeronave)
// ======================================================================

import { Router } from 'express'
import { listar, criar } from '../controllers/testeController'
import { autenticar, exigirEngenheiro } from '../middlewares/auth'

const router = Router({ mergeParams: true })

router.get('/', autenticar, listar)
router.post('/', autenticar, exigirEngenheiro, criar)

export default router