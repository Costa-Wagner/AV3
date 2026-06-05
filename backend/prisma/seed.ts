// =============================== prisma/seed.ts ========================
// Popula o banco com dados realistas para demonstração
// Executar: npx prisma db seed
// ======================================================================

import { PrismaClient, NivelPermissao, TipoAeronave, SubtipoAeronave, TipoPeca, StatusPeca, StatusEtapa, TipoTeste, ResultadoTeste } from '@prisma/client'
import { PrismaMariaDb } from '@prisma/adapter-mariadb'
import bcrypt from 'bcryptjs'
import dotenv from 'dotenv'
dotenv.config()

const adapter = new PrismaMariaDb(process.env.DATABASE_URL!)
const prisma = new PrismaClient({ adapter })

async function main() {
  console.log('🌱 Iniciando seed...')

  // ─── Limpar banco na ordem correta (respeitar FK) ──────────────────
  await prisma.teste.deleteMany()
  await prisma.etapa.deleteMany()
  await prisma.peca.deleteMany()
  await prisma.aeronave.deleteMany()
  await prisma.funcionario.deleteMany()

  // ─── Funcionários ─────────────────────────────────────────────────
  const senhaHash = await bcrypt.hash('123', 10)

  const admin = await prisma.funcionario.create({
    data: {
      nome: 'Carlos Eduardo Mendes',
      username: 'admin',
      senhaHash,
      nivelPermissao: NivelPermissao.ADMINISTRADOR,
      telefone: '(12) 99876-5432',
      endereco: 'Av. Brigadeiro Faria Lima, 1234 — São José dos Campos/SP',
    },
  })

  const engenheiro1 = await prisma.funcionario.create({
    data: {
      nome: 'Bruno Moreira Carvalho',
      username: 'eng.bruno',
      senhaHash,
      nivelPermissao: NivelPermissao.ENGENHEIRO,
      telefone: '(12) 98765-4321',
      endereco: 'Rua Santos Dumont, 456 — São José dos Campos/SP',
    },
  })

  const engenheiro2 = await prisma.funcionario.create({
    data: {
      nome: 'Fernanda Oliveira Souza',
      username: 'eng.fernanda',
      senhaHash,
      nivelPermissao: NivelPermissao.ENGENHEIRO,
      telefone: '(12) 97654-3210',
      endereco: 'Rua Cel. José Dias Aguiar, 789 — São José dos Campos/SP',
    },
  })

  const operador1 = await prisma.funcionario.create({
    data: {
      nome: 'Carlos Alberto Camargo Filho',
      username: 'ope.carlos',
      senhaHash,
      nivelPermissao: NivelPermissao.OPERADOR,
      telefone: '(12) 98765-4321',
      endereco: 'Rua XV de Novembro, 321 — Jacareí/SP',
    },
  })

  const operador2 = await prisma.funcionario.create({
    data: {
      nome: 'Marcos Vinícius Pereira',
      username: 'ope.marcos',
      senhaHash,
      nivelPermissao: NivelPermissao.OPERADOR,
      telefone: '(12) 96543-2109',
      endereco: 'Av. Dr. João Guilhermino, 654 — Taubaté/SP',
    },
  })

  console.log('✅ Funcionários criados')

  // ─── Aeronave 1 — Aviação Comercial ───────────────────────────────
  const ae001 = await prisma.aeronave.create({
    data: {
      codigo: 'AE-001',
      modelo: 'Aerocode E195-E2',
      tipo: TipoAeronave.COMERCIAL,
      subtipo: SubtipoAeronave.AVIAO_LINHA,
      capacidade: 146,
      alcance: 4350,
      cliente: 'LATAM Airlines Brasil',
      dataEntrega: new Date('2025-08-15'),
    },
  })

  await prisma.peca.createMany({
    data: [
      { nome: 'Motor PW1900G', tipo: TipoPeca.IMPORTADA, fornecedor: 'Pratt & Whitney', status: StatusPeca.PRONTA, codigoAeronave: 'AE-001' },
      { nome: 'Trem de Pouso Principal', tipo: TipoPeca.IMPORTADA, fornecedor: 'Safran Landing Systems', status: StatusPeca.PRONTA, codigoAeronave: 'AE-001' },
      { nome: 'Winglet Sharklet', tipo: TipoPeca.NACIONAL, fornecedor: 'Embraer Componentes', status: StatusPeca.PRONTA, codigoAeronave: 'AE-001' },
      { nome: 'Painel Aviónico', tipo: TipoPeca.IMPORTADA, fornecedor: 'Honeywell Aerospace', status: StatusPeca.EM_TRANSPORTE, codigoAeronave: 'AE-001' },
      { nome: 'Sistema Hidráulico', tipo: TipoPeca.NACIONAL, fornecedor: 'Parker Hannifin Brasil', status: StatusPeca.PRONTA, codigoAeronave: 'AE-001' },
    ],
  })

  const etapa1a = await prisma.etapa.create({
    data: {
      nome: 'Montagem da Fuselagem',
      prazo: new Date('2025-03-01'),
      status: StatusEtapa.CONCLUIDA,
      codigoAeronave: 'AE-001',
      funcionarios: { connect: [{ id: engenheiro1.id }, { id: operador1.id }] },
    },
  })

  const etapa1b = await prisma.etapa.create({
    data: {
      nome: 'Instalação dos Motores',
      prazo: new Date('2025-05-15'),
      status: StatusEtapa.CONCLUIDA,
      codigoAeronave: 'AE-001',
      funcionarios: { connect: [{ id: engenheiro1.id }, { id: operador2.id }] },
    },
  })

  const etapa1c = await prisma.etapa.create({
    data: {
      nome: 'Instalação Aviônica',
      prazo: new Date('2025-07-01'),
      status: StatusEtapa.ANDAMENTO,
      codigoAeronave: 'AE-001',
      funcionarios: { connect: [{ id: engenheiro2.id }] },
    },
  })

  await prisma.teste.createMany({
    data: [
      { tipo: TipoTeste.HIDRAULICO, resultado: ResultadoTeste.APROVADO, codigoAeronave: 'AE-001', data: new Date('2025-04-10') },
      { tipo: TipoTeste.ELETRICO, resultado: ResultadoTeste.APROVADO, codigoAeronave: 'AE-001', data: new Date('2025-05-20') },
      { tipo: TipoTeste.AERODINAMICO, resultado: ResultadoTeste.REPROVADO, codigoAeronave: 'AE-001', data: new Date('2025-06-05') },
      { tipo: TipoTeste.AERODINAMICO, resultado: ResultadoTeste.APROVADO, codigoAeronave: 'AE-001', data: new Date('2025-06-18') },
    ],
  })

  // ─── Aeronave 2 — Jato Executivo ──────────────────────────────────
  const ae002 = await prisma.aeronave.create({
    data: {
      codigo: 'AE-002',
      modelo: 'Aerocode Praetor 600',
      tipo: TipoAeronave.COMERCIAL,
      subtipo: SubtipoAeronave.JATO_CORPORATIVO,
      capacidade: 12,
      alcance: 7500,
      cliente: 'NetJets Brasil',
      dataEntrega: new Date('2025-10-30'),
    },
  })

  await prisma.peca.createMany({
    data: [
      { nome: 'Motor Honeywell HTF7500E', tipo: TipoPeca.IMPORTADA, fornecedor: 'Honeywell Aerospace', status: StatusPeca.PRONTA, codigoAeronave: 'AE-002' },
      { nome: 'Winglet Ativo', tipo: TipoPeca.NACIONAL, fornecedor: 'Embraer Componentes', status: StatusPeca.EM_PRODUCAO, codigoAeronave: 'AE-002' },
      { nome: 'Sistema de Entretenimento Cabine', tipo: TipoPeca.IMPORTADA, fornecedor: 'Panasonic Avionics', status: StatusPeca.EM_TRANSPORTE, codigoAeronave: 'AE-002' },
      { nome: 'Trem de Pouso Retrátil', tipo: TipoPeca.IMPORTADA, fornecedor: 'Safran Landing Systems', status: StatusPeca.PRONTA, codigoAeronave: 'AE-002' },
    ],
  })

  await prisma.etapa.create({
    data: {
      nome: 'Montagem Estrutural',
      prazo: new Date('2025-07-20'),
      status: StatusEtapa.CONCLUIDA,
      codigoAeronave: 'AE-002',
      funcionarios: { connect: [{ id: engenheiro2.id }, { id: operador1.id }] },
    },
  })

  await prisma.etapa.create({
    data: {
      nome: 'Instalação Elétrica e Aviônica',
      prazo: new Date('2025-09-15'),
      status: StatusEtapa.ANDAMENTO,
      codigoAeronave: 'AE-002',
      funcionarios: { connect: [{ id: engenheiro1.id }] },
    },
  })

  await prisma.etapa.create({
    data: {
      nome: 'Acabamento Interior Premium',
      prazo: new Date('2025-10-10'),
      status: StatusEtapa.PENDENTE,
      codigoAeronave: 'AE-002',
      funcionarios: { connect: [{ id: operador2.id }] },
    },
  })

  await prisma.teste.createMany({
    data: [
      { tipo: TipoTeste.ELETRICO, resultado: ResultadoTeste.APROVADO, codigoAeronave: 'AE-002', data: new Date('2025-08-01') },
      { tipo: TipoTeste.HIDRAULICO, resultado: ResultadoTeste.APROVADO, codigoAeronave: 'AE-002', data: new Date('2025-08-15') },
    ],
  })

  // ─── Aeronave 3 — Caça ────────────────────────────────────────────
  const ae003 = await prisma.aeronave.create({
    data: {
      codigo: 'AE-003',
      modelo: 'Aerocode A-29 Super Tucano',
      tipo: TipoAeronave.MILITAR,
      subtipo: SubtipoAeronave.AVIAO_COMBATE,
      capacidade: 2,
      alcance: 1330,
      cliente: 'Força Aérea Brasileira',
      dataEntrega: new Date('2025-12-20'),
    },
  })

  await prisma.peca.createMany({
    data: [
      { nome: 'Motor PT6A-68C', tipo: TipoPeca.IMPORTADA, fornecedor: 'Pratt & Whitney Canada', status: StatusPeca.PRONTA, codigoAeronave: 'AE-003' },
      { nome: 'Sistema de Armas Integrado', tipo: TipoPeca.NACIONAL, fornecedor: 'Avibras Indústria Aeroespacial', status: StatusPeca.EM_PRODUCAO, codigoAeronave: 'AE-003' },
      { nome: 'Cockpit Blindado', tipo: TipoPeca.NACIONAL, fornecedor: 'Embraer Defesa', status: StatusPeca.PRONTA, codigoAeronave: 'AE-003' },
      { nome: 'Sistema de Navegação FLIR', tipo: TipoPeca.IMPORTADA, fornecedor: 'Elbit Systems', status: StatusPeca.EM_TRANSPORTE, codigoAeronave: 'AE-003' },
      { nome: 'Ejector de Contramedidas', tipo: TipoPeca.NACIONAL, fornecedor: 'Embraer Defesa', status: StatusPeca.EM_PRODUCAO, codigoAeronave: 'AE-003' },
    ],
  })

  await prisma.etapa.create({
    data: {
      nome: 'Fabricação da Célula',
      prazo: new Date('2025-08-30'),
      status: StatusEtapa.CONCLUIDA,
      codigoAeronave: 'AE-003',
      funcionarios: { connect: [{ id: engenheiro1.id }, { id: operador1.id }, { id: operador2.id }] },
    },
  })

  await prisma.etapa.create({
    data: {
      nome: 'Integração de Sistemas Militares',
      prazo: new Date('2025-10-30'),
      status: StatusEtapa.ANDAMENTO,
      codigoAeronave: 'AE-003',
      funcionarios: { connect: [{ id: engenheiro2.id }] },
    },
  })

  await prisma.etapa.create({
    data: {
      nome: 'Testes de Voo e Certificação',
      prazo: new Date('2025-12-01'),
      status: StatusEtapa.PENDENTE,
      codigoAeronave: 'AE-003',
      funcionarios: { connect: [{ id: engenheiro1.id }, { id: engenheiro2.id }] },
    },
  })

  await prisma.teste.createMany({
    data: [
      { tipo: TipoTeste.ELETRICO, resultado: ResultadoTeste.APROVADO, codigoAeronave: 'AE-003', data: new Date('2025-09-10') },
      { tipo: TipoTeste.HIDRAULICO, resultado: ResultadoTeste.REPROVADO, codigoAeronave: 'AE-003', data: new Date('2025-09-20') },
      { tipo: TipoTeste.HIDRAULICO, resultado: ResultadoTeste.APROVADO, codigoAeronave: 'AE-003', data: new Date('2025-10-01') },
    ],
  })

  // ─── Aeronave 4 — Transporte Militar ──────────────────────────────
  const ae004 = await prisma.aeronave.create({
    data: {
      codigo: 'AE-004',
      modelo: 'Aerocode C-390 Millennium',
      tipo: TipoAeronave.MILITAR,
      subtipo: SubtipoAeronave.CARGUEIRO_MILITAR,
      capacidade: 80,
      alcance: 4815,
      cliente: 'Força Aérea Brasileira',
      dataEntrega: new Date('2026-03-10'),
    },
  })

  await prisma.peca.createMany({
    data: [
      { nome: 'Motor CFM LEAP-1A', tipo: TipoPeca.IMPORTADA, fornecedor: 'CFM International', status: StatusPeca.PRONTA, codigoAeronave: 'AE-004' },
      { nome: 'Rampa de Carga Traseira', tipo: TipoPeca.NACIONAL, fornecedor: 'Embraer Defesa', status: StatusPeca.EM_PRODUCAO, codigoAeronave: 'AE-004' },
      { nome: 'Sistema de Reabastecimento em Voo', tipo: TipoPeca.NACIONAL, fornecedor: 'Embraer Defesa', status: StatusPeca.EM_PRODUCAO, codigoAeronave: 'AE-004' },
      { nome: 'Aviónica de Missão', tipo: TipoPeca.IMPORTADA, fornecedor: 'Leonardo S.p.A.', status: StatusPeca.EM_TRANSPORTE, codigoAeronave: 'AE-004' },
      { nome: 'Trem de Pouso Reforçado', tipo: TipoPeca.IMPORTADA, fornecedor: 'Safran Landing Systems', status: StatusPeca.PRONTA, codigoAeronave: 'AE-004' },
      { nome: 'Sistema de Guerra Eletrônica', tipo: TipoPeca.NACIONAL, fornecedor: 'Atech Negócios em Tecnologia', status: StatusPeca.EM_PRODUCAO, codigoAeronave: 'AE-004' },
    ],
  })

  await prisma.etapa.create({
    data: {
      nome: 'Montagem da Fuselagem e Asa',
      prazo: new Date('2025-09-30'),
      status: StatusEtapa.CONCLUIDA,
      codigoAeronave: 'AE-004',
      funcionarios: { connect: [{ id: engenheiro1.id }, { id: operador1.id }, { id: operador2.id }] },
    },
  })

  await prisma.etapa.create({
    data: {
      nome: 'Instalação de Motores e Sistemas',
      prazo: new Date('2025-12-15'),
      status: StatusEtapa.ANDAMENTO,
      codigoAeronave: 'AE-004',
      funcionarios: { connect: [{ id: engenheiro2.id }, { id: operador2.id }] },
    },
  })

  await prisma.etapa.create({
    data: {
      nome: 'Integração de Sistemas de Missão',
      prazo: new Date('2026-01-30'),
      status: StatusEtapa.PENDENTE,
      codigoAeronave: 'AE-004',
      funcionarios: { connect: [{ id: engenheiro1.id }, { id: engenheiro2.id }] },
    },
  })

  await prisma.etapa.create({
    data: {
      nome: 'Certificação e Entrega',
      prazo: new Date('2026-03-01'),
      status: StatusEtapa.PENDENTE,
      codigoAeronave: 'AE-004',
      funcionarios: { connect: [{ id: admin.id }] },
    },
  })

  await prisma.teste.createMany({
    data: [
      { tipo: TipoTeste.HIDRAULICO, resultado: ResultadoTeste.APROVADO, codigoAeronave: 'AE-004', data: new Date('2025-10-15') },
      { tipo: TipoTeste.ELETRICO, resultado: ResultadoTeste.APROVADO, codigoAeronave: 'AE-004', data: new Date('2025-11-01') },
    ],
  })

  console.log('✅ Aeronaves, peças, etapas e testes criados')
  console.log('')
  console.log('─────────────────────────────────────────────')
  console.log('  Seed concluído com sucesso!')
  console.log('  Credenciais de acesso:')
  console.log('  Admin:      admin       / 123')
  console.log('  Engenheiro: eng.bruno   / 123')
  console.log('  Engenheiro: eng.fernanda / 123')
  console.log('  Operador:   ope.carlos  / 123')
  console.log('  Operador:   ope.marcos  / 123')
  console.log('─────────────────────────────────────────────')
}

main()
  .catch((e) => {
    console.error('❌ Erro no seed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })