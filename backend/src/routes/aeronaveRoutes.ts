// ========================= aeronaveRoutes.ts ===========================
// Rotas de aeronaves
// ======================================================================

import { Router } from 'express'
import { listar, buscar, criar, editar, excluir } from '../controllers/aeronaveController'
import { autenticar, exigirAdmin } from '../middlewares/auth'

const router = Router()

router.get('/', autenticar, listar)
router.get('/:codigo', autenticar, buscar)
router.post('/', autenticar, exigirAdmin, criar)
router.put('/:codigo', autenticar, exigirAdmin, editar)
router.delete('/:codigo', autenticar, exigirAdmin, excluir)

export default router