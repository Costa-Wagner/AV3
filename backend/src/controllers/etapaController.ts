// ========================= etapaController.ts ==========================
// CRUD de etapas
// ======================================================================

import { Request, Response } from 'express'
import prisma from '../config/prisma'

// ─── Listar por aeronave ────────────────────────────────────────────────

export async function listar(req: Request, res: Response) {
  const codigo = String(req.params.codigo)
  const etapas = await prisma.etapa.findMany({
    where: { codigoAeronave: codigo },
    include: { funcionarios: true },
    orderBy: { id: 'asc' },
  })
  res.json(etapas)
}

// ─── Criar ──────────────────────────────────────────────────────────────

export async function criar(req: Request, res: Response) {
  const codigo = String(req.params.codigo)
  const { nome, prazo, status, funcionariosIds } = req.body

  if (!nome || !prazo || !status) {
    res.status(400).json({ erro: 'Nome, prazo e status são obrigatórios.' })
    return
  }

  // ─── Validação de ordem lógica ──────────────────────────────────────
  if (status === 'ANDAMENTO') {
    const etapas = await prisma.etapa.findMany({
      where: { codigoAeronave: codigo },
      orderBy: { id: 'asc' },
    })
    const ultima = etapas[etapas.length - 1]
    if (ultima && ultima.status !== 'CONCLUIDA') {
      res.status(400).json({ erro: 'A etapa anterior deve estar CONCLUIDA antes de iniciar uma nova.' })
      return
    }
  }

  const etapa = await prisma.etapa.create({
    data: {
      nome,
      prazo: new Date(prazo),
      status,
      codigoAeronave: codigo,
      funcionarios: {
        connect: (funcionariosIds ?? []).map((id: number) => ({ id })),
      },
    },
    include: { funcionarios: true },
  })

  res.status(201).json(etapa)
}

// ─── Editar ─────────────────────────────────────────────────────────────

export async function editar(req: Request, res: Response) {
  const id = Number(req.params.id)
  const { nome, prazo, status, funcionariosIds } = req.body

  // ─── Validação de ordem lógica ──────────────────────────────────────
  if (status === 'ANDAMENTO') {
    const etapaAtual = await prisma.etapa.findUnique({ where: { id } })
    if (etapaAtual) {
      const etapas = await prisma.etapa.findMany({
        where: { codigoAeronave: etapaAtual.codigoAeronave },
        orderBy: { id: 'asc' },
      })
      const index = etapas.findIndex((e) => e.id === id)
      if (index > 0 && etapas[index - 1].status !== 'CONCLUIDA') {
        res.status(400).json({ erro: 'A etapa anterior deve estar CONCLUIDA antes de iniciar esta.' })
        return
      }
    }
  }

  const etapa = await prisma.etapa.update({
    where: { id },
    data: {
      nome,
      prazo: prazo ? new Date(prazo) : undefined,
      status,
      funcionarios: {
        set: (funcionariosIds ?? []).map((fid: number) => ({ id: fid })),
      },
    },
    include: { funcionarios: true },
  })

  res.json(etapa)
}