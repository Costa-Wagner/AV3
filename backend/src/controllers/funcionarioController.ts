// ========================= funcionarioController.ts ====================
// CRUD de funcionários + autenticação
// ======================================================================

import { Request, Response } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import prisma from '../config/prisma'
import type { TokenPayload } from '../middlewares/auth'

// ─── Setup inicial ─────────────────────────────────────────────────────
// Cria o primeiro administrador — executado apenas uma vez

export async function setup(req: Request, res: Response) {
  const total = await prisma.funcionario.count()
  if (total > 0) {
    res.status(400).json({ erro: 'Setup já realizado.' })
    return
  }

  const { nome, username, senha, telefone, endereco } = req.body

  if (!nome || !username || !senha) {
    res.status(400).json({ erro: 'Nome, usuário e senha são obrigatórios.' })
    return
  }

  const senhaHash = await bcrypt.hash(senha, 10)

  const admin = await prisma.funcionario.create({
    data: {
      nome,
      username,
      senhaHash,
      telefone: telefone ?? '',
      endereco: endereco ?? '',
      nivelPermissao: 'ADMINISTRADOR',
    },
  })

  res.status(201).json({ id: admin.id, nome: admin.nome, nivelPermissao: admin.nivelPermissao })
}

// ─── Login ──────────────────────────────────────────────────────────────

export async function login(req: Request, res: Response) {
  const { username, senha } = req.body

  const funcionario = await prisma.funcionario.findUnique({ where: { username } })

  if (!funcionario || !(await bcrypt.compare(senha, funcionario.senhaHash))) {
    res.status(401).json({ erro: 'Usuário ou senha inválidos.' })
    return
  }

  const payload: TokenPayload = {
    id: funcionario.id,
    nivelPermissao: funcionario.nivelPermissao,
  }

  const token = jwt.sign(payload, process.env.JWT_SECRET!, { expiresIn: '8h' })

  res.json({
    token,
    usuario: {
      id: funcionario.id,
      nome: funcionario.nome,
      username: funcionario.username,
      nivelPermissao: funcionario.nivelPermissao,
    },
  })
}

// ─── Listar ─────────────────────────────────────────────────────────────

export async function listar(req: Request, res: Response) {
  const funcionarios = await prisma.funcionario.findMany({
    select: {
      id: true,
      nome: true,
      username: true,
      telefone: true,
      endereco: true,
      nivelPermissao: true,
    },
  })
  res.json(funcionarios)
}

// ─── Criar ──────────────────────────────────────────────────────────────

export async function criar(req: Request, res: Response) {
  const { nome, username, senha, telefone, endereco, nivelPermissao } = req.body

  if (!nome || !username || !senha || !nivelPermissao) {
    res.status(400).json({ erro: 'Nome, usuário, senha e nível são obrigatórios.' })
    return
  }

  const jaExiste = await prisma.funcionario.findUnique({ where: { username } })
  if (jaExiste) {
    res.status(400).json({ erro: 'Username já cadastrado.' })
    return
  }

  const senhaHash = await bcrypt.hash(senha, 10)

  const funcionario = await prisma.funcionario.create({
    data: { nome, username, senhaHash, telefone, endereco, nivelPermissao },
    select: { id: true, nome: true, username: true, nivelPermissao: true },
  })

  res.status(201).json(funcionario)
}

// ─── Editar ─────────────────────────────────────────────────────────────

export async function editar(req: Request, res: Response) {
  const id = Number(req.params.id)
  const { nome, username, senha, telefone, endereco, nivelPermissao } = req.body

  const jaExiste = await prisma.funcionario.findFirst({
    where: { username, NOT: { id } },
  })
  if (jaExiste) {
    res.status(400).json({ erro: 'Username já cadastrado.' })
    return
  }

  const data: any = { nome, username, telefone, endereco, nivelPermissao }
  if (senha) data.senhaHash = await bcrypt.hash(senha, 10)

  const funcionario = await prisma.funcionario.update({
    where: { id },
    data,
    select: { id: true, nome: true, username: true, nivelPermissao: true },
  })

  res.json(funcionario)
}

// ─── Excluir ────────────────────────────────────────────────────────────

export async function excluir(req: Request, res: Response) {
  const id = Number(req.params.id)
  await prisma.funcionario.delete({ where: { id } })
  res.status(204).send()
}

// ─── Setup Status ───────────────────────────────────────────────────────

export async function setupStatus(req: Request, res: Response) {
  const total = await prisma.funcionario.count()
  res.json({ setupFeito: total > 0 })
}