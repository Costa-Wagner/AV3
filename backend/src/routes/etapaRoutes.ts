// ========================= etapaRoutes.ts ==============================
// Rotas de etapas (aninhadas sob aeronave)
// ======================================================================

import { Router } from 'express'
import { listar, criar, editar } from '../controllers/etapaController'
import { autenticar, exigirEngenheiro } from '../middlewares/auth'

const router = Router({ mergeParams: true })

router.get('/', autenticar, listar)
router.post('/', autenticar, exigirEngenheiro, criar)
router.put('/:id', autenticar, exigirEngenheiro, editar)

export default router