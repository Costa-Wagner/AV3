// ========================= aeronaveController.ts =======================
// CRUD de aeronaves
// ======================================================================

import { Request, Response } from 'express'
import prisma from '../config/prisma'

// ─── Helper: gerar código sequencial ───────────────────────────────────

async function gerarCodigo(): Promise<string> {
  const ultima = await prisma.aeronave.findFirst({
    orderBy: { id: 'desc' },
  })

  if (!ultima) return 'AE-001'

  const num = parseInt(ultima.codigo.replace('AE-', ''))
  return `AE-${String(num + 1).padStart(3, '0')}`
}

// ─── Listar ─────────────────────────────────────────────────────────────

export async function listar(req: Request, res: Response) {
  const aeronaves = await prisma.aeronave.findMany({
    orderBy: { id: 'asc' },
  })
  res.json(aeronaves)
}

// ─── Buscar por código ──────────────────────────────────────────────────

export async function buscar(req: Request, res: Response) {
  const codigo = String(req.params.codigo)

  const aeronave = await prisma.aeronave.findUnique({
    where: { codigo },
    include: {
      pecas: true,
      etapas: {
        include: { funcionarios: true },
      },
      testes: { orderBy: { data: 'asc' } },
    },
  })

  if (!aeronave) {
    res.status(404).json({ erro: 'Aeronave não encontrada.' })
    return
  }

  res.json(aeronave)
}

// ─── Criar ──────────────────────────────────────────────────────────────

export async function criar(req: Request, res: Response) {
  const { modelo, tipo, subtipo, capacidade, alcance, cliente, dataEntrega } = req.body

  if (!modelo || !tipo || !capacidade || !alcance || !cliente || !dataEntrega) {
    res.status(400).json({ erro: 'Todos os campos são obrigatórios.' })
    return
  }

  const codigo = await gerarCodigo()

  const aeronave = await prisma.aeronave.create({
    data: {
      codigo,
      modelo,
      tipo,
      subtipo: subtipo || null,
      capacidade: Number(capacidade),
      alcance: Number(alcance),
      cliente,
      dataEntrega: new Date(dataEntrega),
    },
  })

  res.status(201).json(aeronave)
}

// ─── Editar ─────────────────────────────────────────────────────────────

export async function editar(req: Request, res: Response) {
  const { modelo, tipo, subtipo, capacidade, alcance, cliente, dataEntrega } = req.body
  const codigo = String(req.params.codigo)

  const aeronave = await prisma.aeronave.update({
    where: { codigo },
    data: {
      modelo,
      tipo,
      subtipo: subtipo || null,
      capacidade: Number(capacidade),
      alcance: Number(alcance),
      cliente,
      dataEntrega: new Date(dataEntrega),
    },
  })

  res.json(aeronave)
}

// ─── Excluir ────────────────────────────────────────────────────────────

export async function excluir(req: Request, res: Response) {
  const codigo = String(req.params.codigo)
  await prisma.aeronave.delete({ where: { codigo } })
  res.status(204).send()
}