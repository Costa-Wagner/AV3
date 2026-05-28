// ========================= pecaController.ts ===========================
// CRUD de peças
// ======================================================================

import { Request, Response } from 'express'
import prisma from '../config/prisma'

// ─── Listar por aeronave ────────────────────────────────────────────────

export async function listar(req: Request, res: Response) {
  const codigo = String(req.params.codigo)
  const pecas = await prisma.peca.findMany({
    where: { codigoAeronave: codigo },
    orderBy: { id: 'asc' },
  })
  res.json(pecas)
}

// ─── Criar ──────────────────────────────────────────────────────────────

export async function criar(req: Request, res: Response) {
  const codigo = String(req.params.codigo)
  const { nome, tipo, fornecedor, status } = req.body

  if (!nome || !tipo || !fornecedor || !status) {
    res.status(400).json({ erro: 'Todos os campos são obrigatórios.' })
    return
  }

  const peca = await prisma.peca.create({
    data: { nome, tipo, fornecedor, status, codigoAeronave: codigo },
  })

  res.status(201).json(peca)
}

// ─── Editar ─────────────────────────────────────────────────────────────

export async function editar(req: Request, res: Response) {
  const id = Number(req.params.id)
  const { nome, tipo, fornecedor, status } = req.body

  const peca = await prisma.peca.update({
    where: { id },
    data: { nome, tipo, fornecedor, status },
  })

  res.json(peca)
}