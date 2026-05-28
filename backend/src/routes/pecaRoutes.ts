// ========================= pecaRoutes.ts ===============================
// Rotas de peças (aninhadas sob aeronave)
// ======================================================================

import { Router } from 'express'
import { listar, criar, editar } from '../controllers/pecaController'
import { autenticar } from '../middlewares/auth'

const router = Router({ mergeParams: true })

router.get('/', autenticar, listar)
router.post('/', autenticar, criar)
router.put('/:id', autenticar, editar)

export default router