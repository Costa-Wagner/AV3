// =============================== metrics.ts ============================
// Middleware de coleta de métricas de performance
// Registra tempo de processamento e injeta header X-Request-Start
// ======================================================================

import { Request, Response, NextFunction } from 'express'

export function metricsMiddleware(req: Request, res: Response, next: NextFunction) {
  const inicio = process.hrtime.bigint()
  res.setHeader('X-Request-Start', Date.now().toString())

  const originalJson = res.json.bind(res)
  res.json = function (body) {
    const fim = process.hrtime.bigint()
    const processamento = Number(fim - inicio) / 1_000_000
    res.setHeader('X-Processing-Time', processamento.toFixed(2))
    return originalJson(body)
  }

  next()
}