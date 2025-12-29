# SD Project API

REST API construída com Node.js, Express, PostgreSQL, Knex, Swagger UI, JWT, validação de inputs, passwords em SHA-256 e sistema de permissões (View/Edit/Admin).

## Stack Tecnológica

- **Node.js** + **Express** - Framework web
- **PostgreSQL** - Banco de dados
- **Knex.js** - Query builder e migrations
- **Swagger UI** - Documentação da API
- **JWT** - Autenticação
- **express-validator** - Validação de inputs
- **SHA-256** - Hash de senhas
- **Docker** + **Docker Compose** - Containerização

## Estrutura do Projeto

```
.
├── src/
│   ├── config/          # Configurações (database, environment)
│   ├── db/              # Knex instance, migrations e seeds
│   ├── controllers/     # Controllers (lógica de requisição/resposta)
│   ├── services/        # Services (lógica de negócio)
│   ├── middlewares/     # Middlewares (auth, roles, errors, validation)
│   ├── routes/          # Definição de rotas
│   ├── validators/      # Validadores de input
│   ├── docs/            # Documentação Swagger
│   ├── utils/           # Utilitários (JWT, password)
│   ├── app.js           # Configuração do Express
│   └── server.js        # Entry point
├── docs/                # Documentação adicional
├── docker-compose.yml   # Docker Compose (produção)
├── docker-compose.dev.yml # Docker Compose (desenvolvimento)
├── Dockerfile           # Dockerfile (produção)
├── Dockerfile.dev       # Dockerfile (desenvolvimento)
├── knexfile.js          # Configuração do Knex
└── package.json         # Dependências e scripts
```

## Arquitetura em Camadas

O projeto segue uma arquitetura em camadas bem definida:

- **Routes**: Definem os endpoints e aplicam middlewares
- **Controllers**: Recebem requisições, chamam services e retornam respostas
- **Services**: Contêm a lógica de negócio e interação com banco de dados
- **Validators**: Validam e sanitizam inputs
- **Middlewares**: Autenticação, autorização, tratamento de erros

## Pré-requisitos

- Docker e Docker Compose instalados

## Como Executar

### Com Docker (Recomendado)

#### Produção

```bash
docker compose up --build
```

Ou usando o script npm:

```bash
npm run docker:up
```

#### Desenvolvimento

```bash
docker compose -f docker-compose.dev.yml up --build
```

Ou usando o script npm:

```bash
npm run docker:dev
```

O Docker Compose irá automaticamente:
- ✅ Criar e iniciar o container do PostgreSQL
- ✅ Aguardar o banco estar pronto (healthcheck)
- ✅ Executar as migrations automaticamente
- ✅ Executar os seeds automaticamente
- ✅ Iniciar o servidor

**Nenhum passo manual é necessário!**

### Variáveis de Ambiente

O projeto usa variáveis de ambiente. Você pode criar um arquivo `.env` na raiz (baseado no `.env.example`) ou usar os valores padrão do `docker-compose.yml`.

Variáveis disponíveis:
- `PORT` - Porta da API (padrão: 3000)
- `NODE_ENV` - Ambiente (development/production)
- `DB_HOST` - Host do banco (padrão: db no Docker)
- `DB_PORT` - Porta do banco (padrão: 5432)
- `DB_USER` - Usuário do banco (padrão: postgres)
- `DB_PASSWORD` - Senha do banco (padrão: postgres)
- `DB_NAME` - Nome do banco (padrão: sd_project)
- `JWT_SECRET` - Chave secreta JWT
- `JWT_EXPIRES_IN` - Expiração do token (padrão: 24h)

### Sem Docker

1. Instale as dependências:
```bash
npm install
```

2. Configure o arquivo `.env` (copie de `.env.example`)

3. Execute as migrations:
```bash
npm run migrate:latest
```

4. Execute os seeds:
```bash
npm run seed
```

5. Inicie o servidor:
```bash
npm run dev  # Desenvolvimento
# ou
npm start    # Produção
```

## Endpoints

### Públicos

- `GET /` - Informações da API
- `GET /api/health` - Health check (público)
- `GET /docs` - Swagger UI
- `POST /api/auth/register` - Registrar novo usuário
- `POST /api/auth/login` - Login (retorna JWT Bearer token)

### Protegidos (requerem JWT)

#### Auth
- `GET /api/auth/me` - Obter usuário autenticado (qualquer role)

#### Users
- `GET /api/users` - Listar usuários (view/edit/admin)
- `GET /api/users/:id` - Obter usuário (view/edit/admin)
- `PUT /api/users/:id` - Atualizar usuário (edit/admin)
- `DELETE /api/users/:id` - Deletar usuário (admin)

#### Teams
- `GET /api/teams` - Listar equipes (view/edit/admin)
- `POST /api/teams` - Criar equipe (edit/admin)
- `GET /api/teams/:id` - Obter equipe (view/edit/admin)
- `PUT /api/teams/:id` - Atualizar equipe (edit/admin)
- `DELETE /api/teams/:id` - Deletar equipe (admin)
- `POST /api/teams/:id/members` - Adicionar membro (edit/admin)
- `DELETE /api/teams/:id/members/:userId` - Remover membro (edit/admin)

#### Projects
- `GET /api/projects?team_id=X` - Listar projetos (view/edit/admin)
- `POST /api/projects` - Criar projeto (edit/admin)
- `GET /api/projects/:id` - Obter projeto (view/edit/admin)
- `PUT /api/projects/:id` - Atualizar projeto (edit/admin)
- `DELETE /api/projects/:id` - Deletar projeto (admin)

#### Tasks
- `GET /api/tasks?project_id=X` - Listar tarefas (view/edit/admin)
- `POST /api/tasks` - Criar tarefa (edit/admin)
- `GET /api/tasks/:id` - Obter tarefa (view/edit/admin)
- `PUT /api/tasks/:id` - Atualizar tarefa (edit/admin)
- `DELETE /api/tasks/:id` - Deletar tarefa (admin)

## Autenticação

### Login

Faça login para obter o token JWT:

```bash
POST /api/auth/login
{
  "email": "admin@example.com",
  "password": "password123"
}
```

Resposta:
```json
{
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "...",
    "email": "admin@example.com",
    "name": "Admin User",
    "role": "ADMIN"
  }
}
```

### Usar o Token

Para acessar rotas protegidas, inclua o token JWT no header:

```
Authorization: Bearer <seu-token-jwt>
```

### Obter Usuário Atual

```bash
GET /api/auth/me
Authorization: Bearer <seu-token-jwt>
```

### Hierarquia de Permissões

- **VIEW**: Apenas GET (read-only)
- **EDIT**: GET + POST/PUT/DELETE em teams/projects/tasks (mas NÃO users)
- **ADMIN**: Acesso completo, incluindo CRUD de users

## Estrutura do Banco de Dados

### Tabelas

- **users**: Usuários do sistema com UUID, role (VIEW/EDIT/ADMIN), password_sha256
- **teams**: Equipes
- **team_members**: Relação N-N entre teams e users (chave primária composta)
- **projects**: Projetos vinculados a equipes
- **tasks**: Tarefas vinculadas a projetos com status (TODO/DOING/DONE) e priority (1-5)

### Relacionamentos

- `teams` → `projects`: CASCADE (deletar equipe deleta projetos)
- `projects` → `tasks`: CASCADE (deletar projeto deleta tarefas)
- `users` → `tasks`: SET NULL (deletar usuário mantém tarefa sem assign)
- `teams` ↔ `users`: N-N via `team_members` (CASCADE)

### Migrations

As migrations são executadas automaticamente pelo Docker Compose. Para executar manualmente:

```bash
# Aplicar todas as migrations
npm run migrate:latest

# Reverter última migration
npm run migrate:rollback
```

### Seeds

Os seeds criam dados de teste automaticamente. Para executar manualmente:

```bash
npm run seed
```

## Usuários de Teste (Seeds)

Após executar os seeds, você terá 3 usuários de teste:

1. **View User**
   - Email: `view@example.com`
   - Password: `password123`
   - Role: `VIEW`

2. **Edit User**
   - Email: `edit@example.com`
   - Password: `password123`
   - Role: `EDIT`

3. **Admin User**
   - Email: `admin@example.com`
   - Password: `password123`
   - Role: `ADMIN`

## Dados de Teste

Os seeds também criam:
- 1 equipe (Development Team) com 3 membros
- 1 projeto (API Development Project)
- 5 tarefas com diferentes status e prioridades

## Scripts Disponíveis

### NPM Scripts
- `npm run dev` - Inicia servidor em modo desenvolvimento (com nodemon)
- `npm start` - Inicia servidor em modo produção
- `npm run migrate:latest` - Executa todas as migrations pendentes
- `npm run migrate:rollback` - Reverte a última migration
- `npm run seed` - Executa todos os seeds
- `npm run lint` - Executa o linter

### Docker Scripts
- `npm run docker:up` - Inicia containers em produção
- `npm run docker:down` - Para e remove containers
- `npm run docker:dev` - Inicia containers em desenvolvimento

## Documentação da API

Acesse a documentação Swagger em: `http://localhost:3000/docs`

## Permissões e Roles

O sistema possui 3 níveis de role (hierarquia):

- **VIEW**: Permissão de visualização (nível 1)
- **EDIT**: Permissão de visualização e edição (nível 2) - pode acessar rotas VIEW e EDIT
- **ADMIN**: Acesso completo (nível 3) - pode acessar todas as rotas

**Hierarquia**: ADMIN > EDIT > VIEW

Um usuário com role `ADMIN` pode acessar rotas que requerem `VIEW`, `EDIT` ou `ADMIN`.
Um usuário com role `EDIT` pode acessar rotas que requerem `VIEW` ou `EDIT`.
Um usuário com role `VIEW` pode acessar apenas rotas que requerem `VIEW`.

## Docker

### Estrutura Docker

- **Dockerfile**: Imagem de produção otimizada
- **Dockerfile.dev**: Imagem de desenvolvimento com hot-reload
- **docker-compose.yml**: Configuração para produção
- **docker-compose.dev.yml**: Configuração para desenvolvimento

### Volumes

- `postgres_data`: Volume persistente para dados do PostgreSQL (produção)
- `postgres_data_dev`: Volume persistente para dados do PostgreSQL (desenvolvimento)

### Networks

- Containers se comunicam através de uma rede Docker isolada
- API acessa o banco através do hostname `db`

## Variáveis de Ambiente

Veja o arquivo `.env.example` para todas as variáveis disponíveis e seus valores padrão.

## Portas

- API: `3000`
- PostgreSQL: `5432`
- pgAdmin: `5050` (acesse em `http://localhost:5050`)

## Acessar a Base de Dados

### pgAdmin (Recomendado - Já Incluído)

O pgAdmin está incluído no Docker Compose e pode ser acessado via navegador:

1. **Acesse**: `http://localhost:5050`
2. **Login**:
   - Email: `admin@admin.com`
   - Password: `admin`

3. **Adicionar Servidor**:
   - Clique em "Add New Server"
   - Na aba **General**:
     - Name: `SD Project DB`
   - Na aba **Connection**:
     - Host name/address: `db` (ou `localhost` se acessar de fora do Docker)
     - Port: `5432`
     - Maintenance database: `sd_project`
     - Username: `postgres`
     - Password: `postgres`
   - Clique em "Save"

### Credenciais do Banco de Dados
- **Host**: `db` (dentro do Docker) ou `localhost` (fora do Docker)
- **Porta**: `5432`
- **Usuário**: `postgres`
- **Senha**: `postgres`
- **Database**: `sd_project`

### Outros Métodos de Acesso

#### Via Docker Exec
```bash
docker exec -it sd-project-db psql -U postgres -d sd_project
```

#### Via psql (se instalado localmente)
```bash
psql -h localhost -p 5432 -U postgres -d sd_project
```

#### Via Outras Ferramentas GUI
- **DBeaver**: Nova conexão PostgreSQL → `localhost:5432`
- **TablePlus**: Nova conexão PostgreSQL → `localhost:5432`

**String de Conexão:**
```
postgresql://postgres:postgres@localhost:5432/sd_project
```

Para mais detalhes, veja `docs/database-access.md`

## Documentação Adicional

- `docs/notes.md` - Detalhes sobre arquitetura e desenvolvimento
- `docs/database-access.md` - Guia completo de acesso ao banco de dados
