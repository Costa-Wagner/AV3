// ========================= testeController.ts ==========================
// CRUD de testes
// ======================================================================

import { Request, Response } from 'express'
import prisma from '../config/prisma'

// ─── Listar por aeronave ────────────────────────────────────────────────

export async function listar(req: Request, res: Response) {
  const codigo = String(req.params.codigo)
  const testes = await prisma.teste.findMany({
    where: { codigoAeronave: codigo },
    orderBy: { data: 'asc' },
  })
  res.json(testes)
}

// ─── Criar ──────────────────────────────────────────────────────────────

export async function criar(req: Request, res: Response) {
  const codigo = String(req.params.codigo)
  const { tipo, resultado } = req.body

  if (!tipo || !resultado) {
    res.status(400).json({ erro: 'Tipo e resultado são obrigatórios.' })
    return
  }

  const teste = await prisma.teste.create({
    data: { tipo, resultado, codigoAeronave: codigo },
  })

  res.status(201).json(teste)
}