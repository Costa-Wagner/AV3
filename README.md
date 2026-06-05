# 📚 DSM - Desenvolvimento de Software Multiplataforma – FATEC/SJC

AV3 – Avaliação Individual desenvolvida para fins acadêmicos na disciplina **Técnicas de Programação I – DSM FATEC/SJC**.

# ✈️ Aerocode — Sistema de Gestão de Produção de Aeronaves

Sistema full stack do Aerocode, desenvolvido como evolução da AV2 (SPA React). Integra front-end React + TypeScript com back-end Node.js + TypeScript, banco de dados MySQL via Prisma ORM e autenticação JWT.

A **Aerocode** simula o ambiente de uma empresa aeronáutica — inspirada em casos reais como a **Embraer** — permitindo o controle de aeronaves, peças, etapas de produção, testes, funcionários e geração de relatórios através de uma interface visual moderna conectada a uma API REST.

> Para instalar e executar o sistema, consulte o [INSTALL.md](./INSTALL.md).

---

## 🗂 Estrutura do projeto

```bash
AV3/
├── backend/
│   ├── prisma/
│   │   ├── schema/          # modelos Prisma por entidade
│   │   └── seed.ts          # seed de dados para demonstração
│   ├── scripts/
│   │   └── loadTest.ts      # script de teste de carga
│   ├── src/
│   │   ├── config/
│   │   │   └── prisma.ts    # instância global do PrismaClient
│   │   ├── controllers/     # lógica de negócio por entidade
│   │   ├── middlewares/
│   │   │   ├── auth.ts      # autenticação JWT e controle de permissão
│   │   │   └── metrics.ts   # coleta de métricas de performance
│   │   └── routes/          # rotas da API REST
│   ├── prisma.config.ts     # configuração do Prisma ORM
│   ├── .env                 # variáveis de ambiente
│   └── package.json
├── frontend/
│   └── src/
│       ├── assets/          # logo e imagens
│       ├── components/
│       │   ├── Navbar/      # barra de navegação com rota ativa
│       │   ├── ConfirmModal/ # modal de confirmação reutilizável
│       │   └── Toast/       # notificações de feedback
│       ├── context/
│       │   └── AppContext.tsx  # estado global (usuário e token JWT)
│       ├── pages/
│       │   ├── Setup/         # primeiro acesso (banco vazio)
│       │   ├── Login/         # autenticação
│       │   ├── Dashboard/     # painel principal com métricas por subtipo
│       │   ├── Aeronaves/     # gestão de aeronaves, peças, etapas, testes e relatório PDF
│       │   └── Funcionarios/  # gestão de funcionários
│       ├── services/
│       │   └── api.ts         # configuração axios + interceptor JWT
│       ├── types/
│       │   └── index.ts       # interfaces e enums
│       ├── App.tsx            # React Router DOM
│       └── main.tsx           # ponto de entrada
├── doc/
│   └── AV3.pdf
│   └── Contexto_AV3.docx
│   └── Grafico_metrica.png
│   └── Relatorio_Qualidade_AV3.docx
├── INSTALL.md
└── README.md
```

---

## 🖥 Fluxo de navegação

```bash
Setup Inicial (somente com banco vazio — primeiro acesso sem seed)
     ↓
Tela de Login
     ↓
Dashboard (métricas gerais por subtipo de aeronave)
     ↓
├── Gerenciar AERONAVES
│     ├── LISTAR aeronaves
│     ├── CADASTRAR aeronave        (Admin)
│     ├── EDITAR aeronave           (Admin)
│     ├── EXCLUIR aeronave          (Admin)
│     └── DETALHAR aeronave
│           ├── Aba PEÇAS           → adicionar / editar
│           ├── Aba ETAPAS          → adicionar / editar (Engenheiro+)
│           ├── Aba TESTES          → adicionar (Engenheiro+)
│           └── Aba RELATÓRIO       → visualizar + exportar PDF (Engenheiro+)
│
└── Gerenciar FUNCIONÁRIOS          (Admin)
      ├── LISTAR funcionários (com filtro por nível e busca)
      ├── CADASTRAR funcionário
      ├── EDITAR funcionário
      └── EXCLUIR funcionário
```

---

## 🔐 Níveis de acesso

| Funcionalidade              | Operador | Engenheiro | Administrador |
|-----------------------------|----------|------------|---------------|
| Listar aeronaves            |    X     |     X      |       X       |
| Detalhar aeronave           |    X     |     X      |       X       |
| Adicionar peça              |    X     |     X      |       X       |
| Editar peça                 |    X     |     X      |       X       |
| Adicionar etapa             |    -     |     X      |       X       |
| Editar etapa                |    -     |     X      |       X       |
| Adicionar teste             |    -     |     X      |       X       |
| Gerar relatório PDF         |    -     |     X      |       X       |
| Cadastrar/Editar aeronave   |    -     |     -      |       X       |
| Excluir aeronave            |    -     |     -      |       X       |
| Gerenciar funcionários      |    -     |     -      |       X       |

---

## 📐 Regras de negócio

- Código de aeronave é único e gerado automaticamente (AE-001, AE-002...)
- Etapas seguem ordem lógica — uma etapa só pode estar em ANDAMENTO se a anterior estiver CONCLUÍDA (aplicado tanto na criação quanto na edição)
- Funcionários podem ser associados a etapas
- Testes do mesmo tipo são numerados sequencialmente (Teste 1 — ELÉTRICO, Teste 2 — ELÉTRICO...)
- Testes ordenados cronologicamente por data
- Username de funcionário único
- Setup inicial executado apenas uma vez (somente se o banco estiver vazio)
- Todas as regras de negócio validadas no back-end

---

## 🎯 Conceitos aplicados

- React 18 com Hooks (useState, useContext, useEffect, useRef)
- TypeScript com tipagem estática (front e back)
- React Router DOM para navegação com rota ativa destacada no Navbar
- CSS Modules para estilização isolada por componente
- Context API para gerenciamento de estado global
- Node.js + Express para API REST
- Prisma ORM 7 com MySQL 8
- Autenticação JWT com bcryptjs
- Controle de acesso por nível de permissão (front e back)
- Enums como const (compatível com erasableSyntaxOnly)
- Middleware de métricas com process.hrtime.bigint()
- Geração de PDF no frontend com jsPDF + jspdf-autotable
- Seed de dados com Prisma para demonstração

---

## 📊 Métricas de qualidade

Testes realizados com 1, 5 e 10 usuários simultâneos via script `scripts/loadTest.ts`.

| Métrica | 1 usuário | 5 usuários | 10 usuários |
|---------|-----------|------------|-------------|
| Latência | 90,52 ms | 46,37 ms | 42,71 ms |
| Processamento | 285,48 ms | 22,63 ms | 52,79 ms |
| Tempo de resposta | 376,00 ms | 69,00 ms | 95,50 ms |

Detalhamento completo: `doc/Relatorio_Qualidade_AV3.docx`

---

## 🖥 Compatibilidade

- Windows 10 ou superior
- Ubuntu 24.04 ou superior