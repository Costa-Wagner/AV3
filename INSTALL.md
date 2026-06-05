# Guia de Instalação — Aerocode AV3

## Pré-requisitos

Antes de começar, certifique-se de ter instalado:

- [Node.js 18+](https://nodejs.org/) — verificar com `node -v`
- [npm 9+](https://www.npmjs.com/) — verificar com `npm -v`
- [MySQL 8+](https://dev.mysql.com/downloads/) — verificar com `mysql --version`

---

## 1. Clonar o repositório

```bash
git clone https://github.com/seu-usuario/AV3.git
cd AV3
```

---

## 2. Configurar o back-end

### 2.1 Instalar dependências

```bash
cd backend
npm install
```

### 2.2 Configurar variáveis de ambiente

Crie o arquivo `.env` dentro da pasta `backend/`:

```env
DATABASE_URL="mysql://root:sua_senha@localhost:3306/aerocode"
JWT_SECRET="aerocode_secret_key"
```

> Substitua `sua_senha` pela senha do seu MySQL local.

### 2.3 Criar o banco de dados

Abra o MySQL e execute:

```sql
CREATE DATABASE aerocode;
```

### 2.4 Executar as migrations

Com o MySQL rodando, execute dentro de `backend/`:

```bash
npx prisma migrate dev --name init
```

Isso criará todas as tabelas necessárias no banco `aerocode`.

---

## 3. Configurar o front-end

```bash
cd ../frontend
npm install
```

---

## 4. Executar o sistema

O sistema precisa de **dois terminais abertos simultaneamente**.

### Terminal 1 — Back-end

```bash
cd AV3/backend
npm run dev
```

Aguarde a mensagem:
```
Servidor rodando em http://localhost:3333
```

### Terminal 2 — Front-end

```bash
cd AV3/frontend
npm run dev
```

Aguarde a mensagem:
```
VITE ready in Xms
➜ Local: http://localhost:5173/
```

Acesse o sistema em: **http://localhost:5173**

---

## 5. Primeiro acesso

Existem duas formas de começar a usar o sistema:

---

### Opção A — Setup Inicial (recomendado para primeiro uso)

Na primeira execução com o banco vazio, o sistema exibe automaticamente a tela de **Setup Inicial**.

1. Preencha nome, usuário e senha do Administrador
2. Clique em **Criar Administrador**
3. Faça login com as credenciais cadastradas

> O setup é executado apenas uma vez. Nas próximas execuções, o sistema abrirá diretamente na tela de login.

---

### Opção B — Seed de demonstração (banco pré-populado)

Para iniciar o sistema já com dados de demonstração — aeronaves, funcionários, peças, etapas e testes — execute o seed:

```bash
cd AV3/backend
npx prisma db seed
```

Saída esperada:
```
🌱 Iniciando seed...
✅ Funcionários criados
✅ Aeronaves, peças, etapas e testes criados
─────────────────────────────────────────────
  Seed concluído com sucesso!
  Credenciais de acesso:
  Admin:      admin        / 123
  Engenheiro: eng.bruno    / 123
  Engenheiro: eng.fernanda / 123
  Operador:   ope.carlos   / 123
  Operador:   ope.marcos   / 123
─────────────────────────────────────────────
```

Faça login com uma das credenciais acima:

| Usuário       | Senha | Nível         |
|---------------|-------|---------------|
| admin         | 123   | Administrador |
| eng.bruno     | 123   | Engenheiro    |
| eng.fernanda  | 123   | Engenheiro    |
| ope.carlos    | 123   | Operador      |
| ope.marcos    | 123   | Operador      |

> Como o banco já estará populado após o seed, a tela de Setup não será exibida.

---

### Resetar o banco (voltar ao estado inicial)

Para apagar todos os dados e recomeçar do zero:

```bash
cd AV3/backend
npx prisma migrate reset
```

Após o reset o banco estará vazio e o Setup Inicial será exibido novamente.
Para repopular com dados de demonstração, execute `npx prisma db seed` em seguida.

---

## 6. Testar a API via Thunder Client (opcional)

Para testar as rotas da API diretamente, instale a extensão **Thunder Client** no VSCode.

### 6.1 Login

**POST** `http://localhost:3333/funcionarios/login`

Body (JSON):
```json
{
  "username": "admin",
  "senha": "123"
}
```

Resposta esperada:
```json
{
  "token": "eyJhbGci...",
  "usuario": {
    "id": 1,
    "nome": "Carlos Eduardo Mendes",
    "username": "admin",
    "nivelPermissao": "ADMINISTRADOR"
  }
}
```

> Copie o valor do campo `token` — ele será necessário para todas as requisições autenticadas.

### 6.2 Rotas autenticadas

Para rotas protegidas, adicione o header em todas as requisições:

```
Authorization: Bearer seu_token_aqui
```

Principais endpoints:

| Método | Rota | Permissão |
|--------|------|-----------|
| GET | /aeronaves | todos |
| POST | /aeronaves | Admin |
| GET | /aeronaves/:codigo | todos |
| PUT | /aeronaves/:codigo | Admin |
| DELETE | /aeronaves/:codigo | Admin |
| GET | /aeronaves/:codigo/pecas | todos |
| POST | /aeronaves/:codigo/pecas | todos |
| PUT | /aeronaves/:codigo/pecas/:id | todos |
| GET | /aeronaves/:codigo/etapas | todos |
| POST | /aeronaves/:codigo/etapas | Engenheiro+ |
| PUT | /aeronaves/:codigo/etapas/:id | Engenheiro+ |
| GET | /aeronaves/:codigo/testes | todos |
| POST | /aeronaves/:codigo/testes | Engenheiro+ |
| GET | /funcionarios | Admin |
| POST | /funcionarios | Admin |
| PUT | /funcionarios/:id | Admin |
| DELETE | /funcionarios/:id | Admin |

---

## 7. Testar métricas de performance (opcional)

Com o back-end rodando, abra um terceiro terminal.

Faça login conforme item 6.1 e copie o token. Em seguida execute:

```bash
cd AV3/backend
TEST_TOKEN="seu_token_aqui" npm run loadtest
```

Resultado esperado:
```
Iniciando testes de carga...

─── 1 usuário(s) simultâneo(s) ───
Latência média:            90.52 ms
Processamento médio:       285.48 ms
Tempo de resposta médio:   376.00 ms

─── 5 usuário(s) simultâneo(s) ───
Latência média:            46.37 ms
Processamento médio:       22.63 ms
Tempo de resposta médio:   69.00 ms

─── 10 usuário(s) simultâneo(s) ───
Latência média:            42.71 ms
Processamento médio:       52.79 ms
Tempo de resposta médio:   95.50 ms

Teste concluído.
```

---

## Solução de problemas

**Erro `ECONNREFUSED` no loadtest:**
O back-end não está rodando. Verifique se o Terminal 1 está ativo.

**Erro `Access denied` no MySQL:**
Senha incorreta no `.env`. Verifique `DATABASE_URL`.

**Erro `prisma migrate dev` falha:**
O banco `aerocode` não existe. Execute `CREATE DATABASE aerocode;` no MySQL primeiro.

**Porta 3333 ou 5173 já em uso:**
Encerre o processo que está usando a porta ou altere no `.env` (back-end) ou `vite.config.ts` (front-end).

**Token expirado no loadtest:**
O token JWT expira em 8 horas. Faça login novamente via Thunder Client para obter um novo token.

**Seed falha com erro de conexão:**
Verifique se o MySQL está rodando e se o `.env` está configurado corretamente.

**Setup não aparece após migrate reset:**
Certifique-se de não ter rodado o seed após o reset. O Setup só aparece com o banco vazio.