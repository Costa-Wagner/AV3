// =============================== auth.ts ================================
// Middleware de autenticação JWT
// Verifica o token e injeta o usuário na requisição
// ======================================================================

import { Request, Response, NextFunction } from 'express'
import jwt from 'jsonwebtoken'

export interface TokenPayload {
  id: number
  nivelPermissao: string
}

export function autenticar(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ erro: 'Token não fornecido.' })
    return
  }

  const token = authHeader.split(' ')[1]

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET!) as TokenPayload
    ;(req as any).usuario = payload
    next()
  } catch {
    res.status(401).json({ erro: 'Token inválido ou expirado.' })
  }
}

export function exigirAdmin(req: Request, res: Response, next: NextFunction) {
  const usuario = (req as any).usuario as TokenPayload
  if (usuario.nivelPermissao !== 'ADMINISTRADOR') {
    res.status(403).json({ erro: 'Acesso restrito ao Administrador.' })
    return
  }
  next()
}

export function exigirEngenheiro(req: Request, res: Response, next: NextFunction) {
  const usuario = (req as any).usuario as TokenPayload
  if (!['ENGENHEIRO', 'ADMINISTRADOR'].includes(usuario.nivelPermissao)) {
    res.status(403).json({ erro: 'Acesso restrito ao Engenheiro ou Administrador.' })
    return
  }
  next()
}