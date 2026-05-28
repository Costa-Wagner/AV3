// =============================== api.ts ================================
// Configuração base do axios
// Injeta o token JWT em todas as requisições autenticadas
// ======================================================================

import axios from 'axios'

const api = axios.create({
  baseURL: 'http://localhost:3333',
})

// ─── Interceptor: injeta token em todas as requisições ─────────────────

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

export default api