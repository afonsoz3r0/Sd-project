# Explicação Completa do Projeto SD Project API

Este documento explica detalhadamente cada parte do projeto, ficheiro a ficheiro, com foco em compreensão e aprendizagem.

---

## 1. VISÃO GERAL DO PROJETO

### O que é este projeto?

Este é uma **REST API** (Application Programming Interface) construída com Node.js e Express. Uma API REST é uma forma de comunicação entre sistemas onde o cliente (frontend, mobile app, etc.) faz pedidos HTTP (GET, POST, PUT, DELETE) e recebe respostas em JSON.

**Porquê REST?**
- Padrão amplamente usado e compreendido
- Stateless (cada pedido é independente)
- Escalável e fácil de manter
- Compatível com qualquer cliente HTTP

### Stack Tecnológica

**Node.js + Express**: Framework web para criar servidores HTTP
- **Node.js**: Runtime JavaScript no servidor
- **Express**: Framework minimalista que facilita criar rotas, middlewares, etc.

**PostgreSQL**: Base de dados relacional
- Escolhida por ser robusta, open-source, e suportar relacionamentos complexos

**Knex.js**: Query builder e sistema de migrations
- Facilita escrever queries SQL de forma mais legível
- Migrations permitem versionar mudanças na base de dados

**JWT (JSON Web Tokens)**: Sistema de autenticação
- Tokens stateless (não precisam de sessões no servidor)
- Seguro e escalável

**Swagger**: Documentação automática da API
- Gera interface visual para testar endpoints
- Mantém documentação sincronizada com o código

**Docker**: Containerização
- Isola o ambiente de desenvolvimento/produção
- Facilita deployment e colaboração

---

## 2. ESTRUTURA DO PROJETO (RAIZ)

Vamos começar pelos ficheiros na raiz do projeto:

### `package.json`

Este é o ficheiro que define o projeto Node.js. É como um "índice" do projeto.

```json
{
  "name": "sd-project",
  "version": "1.0.0",
  "main": "src/server.js",
  "scripts": { ... },
  "dependencies": { ... }
}
```

**O que faz:**
- Define nome, versão, e ponto de entrada (`src/server.js`)
- Lista todas as dependências (bibliotecas externas)
- Define scripts NPM que podemos executar

**Scripts importantes:**
- `npm run dev`: Inicia servidor com nodemon (reinicia automaticamente quando há mudanças)
- `npm start`: Inicia servidor em produção
- `npm run migrate:latest`: Executa migrations pendentes
- `npm run seed`: Preenche base de dados com dados de teste

**Dependências principais:**
- `express`: Framework web
- `pg`: Driver PostgreSQL para Node.js
- `knex`: Query builder
- `jsonwebtoken`: Geração/validação de JWT
- `express-validator`: Validação de inputs
- `swagger-ui-express`: Interface Swagger
- `cors`: Permite pedidos de outros domínios
- `helmet`: Adiciona headers de segurança HTTP

**Porquê estas dependências?**
- Cada uma resolve um problema específico
- Express-validator previne dados inválidos antes de chegar à lógica de negócio
- Helmet protege contra vulnerabilidades comuns (XSS, clickjacking, etc.)

---

### `knexfile.js`

Este ficheiro configura o Knex para diferentes ambientes (development, production).

**O que faz:**
- Define como o Knex se conecta à base de dados
- Especifica onde estão as migrations e seeds
- Configura pool de conexões (min: 2, max: 10)

**Porquê dois ambientes?**
- **Development**: Pode ter valores padrão, logging mais verboso
- **Production**: Deve usar variáveis de ambiente obrigatórias, sem valores padrão inseguros

**Pool de conexões:**
- Mantém 2-10 conexões abertas com a base de dados
- Evita criar/fechar conexões constantemente (mais eficiente)
- PostgreSQL tem limite de conexões, por isso controlamos o máximo

---

### `Dockerfile` e `Dockerfile.dev`

**Dockerfile (Produção):**
```dockerfile
FROM node:18-alpine
WORKDIR /app
RUN npm install --omit=dev
CMD ["npm", "start"]
```

**O que faz:**
- Cria uma imagem Docker com Node.js 18
- Instala apenas dependências de produção (`--omit=dev`)
- Expõe porta 3000
- Define comando para iniciar a aplicação

**Porquê Alpine?**
- Imagem Linux muito pequena (~5MB vs ~150MB)
- Reduz tamanho da imagem final
- Mais rápido para fazer pull/push

**Dockerfile.dev (Desenvolvimento):**
- Similar, mas instala TODAS as dependências (incluindo dev)
- Usado para desenvolvimento com hot-reload

---

### `docker-compose.yml`

Define os serviços (containers) que compõem a aplicação.

**Serviços:**
1. **db**: PostgreSQL
   - Imagem: `postgres:15-alpine`
   - Volume persistente: `postgres_data`
   - Healthcheck: Verifica se está pronto antes de iniciar API

2. **api**: Aplicação Node.js
   - Build a partir do Dockerfile
   - Depende de `db` estar healthy
   - Executa migrations e seeds automaticamente antes de iniciar

3. **pgadmin**: Interface web para gerir PostgreSQL
   - Opcional, mas útil para desenvolvimento

**Porquê healthcheck?**
- Garante que a base de dados está pronta antes da API tentar conectar
- Evita erros de conexão no startup

**Comando automático:**
```yaml
command: >
  sh -c "
    pg_isready -h db -p 5432 -U postgres &&
    npm run migrate:latest &&
    npm run seed &&
    npm start
  "
```

Isto garante que:
1. Base de dados está pronta
2. Migrations são aplicadas
3. Seeds são executados
4. API inicia

**Tudo automático!** Não precisas de fazer nada manualmente.

---

## 3. ESTRUTURA `src/` - CÓDIGO DA APLICAÇÃO

### 3.1. Ponto de Entrada: `src/server.js`

```javascript
require('dotenv').config();
const env = require('./config/env');
const app = require('./app');

app.listen(env.port, () => {
  console.log(`Server is running on port ${env.port}`);
});
```

**O que faz:**
1. Carrega variáveis de ambiente (`.env`)
2. Importa configuração centralizada
3. Importa a aplicação Express
4. Inicia o servidor HTTP na porta definida

**Porquê separar `server.js` de `app.js`?**
- `app.js`: Configuração da aplicação (middlewares, rotas)
- `server.js`: Inicia o servidor (pode ser usado para testes, diferentes portas, etc.)
- Facilita testes (podes importar `app` sem iniciar servidor)

---

### 3.2. Configuração: `src/app.js`

Este é o "coração" da aplicação Express. Configura todos os middlewares e rotas.

```javascript
const app = express();

// Security middleware
app.use(helmet());
app.use(cors());

// Body parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Swagger
app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// API routes
app.use('/api', routes);

// Error handler (must be last)
app.use(errorHandler);
```

**Ordem dos middlewares é CRUCIAL:**

1. **Helmet**: Adiciona headers de segurança (deve ser primeiro)
2. **CORS**: Permite pedidos cross-origin
3. **Body parser**: Converte JSON/URL-encoded para objetos JavaScript
4. **Rotas**: Processa pedidos HTTP
5. **Error handler**: Captura erros (deve ser último)

**Porquê esta ordem?**
- Helmet primeiro: protege desde o início
- Body parser antes das rotas: rotas precisam de `req.body`
- Error handler último: captura erros de qualquer middleware/rota anterior

**Exemplo prático:**
Quando fazes `POST /api/auth/login` com `{ "email": "...", "password": "..." }`:
1. Helmet adiciona headers de segurança
2. CORS verifica se o domínio é permitido
3. Body parser converte JSON para `req.body = { email: "...", password: "..." }`
4. Rota `/api/auth/login` processa o pedido
5. Se houver erro, error handler captura e retorna resposta apropriada

---

### 3.3. Configuração: `src/config/env.js`

Centraliza todas as variáveis de ambiente.

```javascript
module.exports = {
  port: process.env.PORT || 3000,
  jwt: {
    secret: process.env.JWT_SECRET || 'default-secret',
    expiresIn: process.env.JWT_EXPIRES_IN || '24h',
  },
  db: { ... }
};
```

**Porquê centralizar?**
- Um único lugar para ver todas as configurações
- Valores padrão definidos claramente
- Fácil de testar (podes mockar este módulo)

**Variáveis de ambiente:**
- Separam configuração do código
- Diferentes valores para dev/prod
- Nunca commitar secrets no código (usar `.env`)

---

### 3.4. Base de Dados: `src/db/knex.js`

Cria e exporta uma instância do Knex configurada.

```javascript
const knex = require('knex');
const knexConfig = require('../../knexfile');

const environment = process.env.NODE_ENV || 'development';
const config = knexConfig[environment];

const db = knex(config);

module.exports = db;
```

**O que faz:**
- Lê configuração do `knexfile.js`
- Seleciona ambiente (development/production)
- Cria instância do Knex com essa configuração
- Exporta para ser usado em toda a aplicação

**Porquê singleton?**
- Uma única instância partilhada
- Reutiliza pool de conexões
- Mais eficiente que criar múltiplas instâncias

**Uso em services:**
```javascript
const db = require('../db/knex');

// Em vez de SQL direto:
// SELECT * FROM users WHERE id = ?

// Usamos Knex:
const user = await db('users').where({ id }).first();
```

---

## 4. MIGRATIONS E SCHEMA DA BASE DE DADOS

### 4.1. O que são Migrations?

Migrations são ficheiros que definem mudanças no schema da base de dados de forma versionada e reversível.

**Porquê migrations?**
- Versionamento: Sabes exatamente que mudanças foram feitas e quando
- Reversível: Podes fazer rollback se algo correr mal
- Colaboração: Todos têm o mesmo schema
- Produção: Aplicas as mesmas mudanças em todos os ambientes

### 4.2. Migration: `001_enable_uuid_extension.js`

```javascript
exports.up = async function(knex) {
  await knex.raw('CREATE EXTENSION IF NOT EXISTS "uuid-ossp"');
};
```

**O que faz:**
- Habilita extensão PostgreSQL para gerar UUIDs
- `IF NOT EXISTS`: Idempotente (podes executar múltiplas vezes sem erro)

**Porquê UUID?**
- Identificadores únicos globais
- Não revelam informação (sequenciais revelam quantidade de registos)
- Úteis em sistemas distribuídos
- Evitam conflitos quando há múltiplas bases de dados

### 4.3. Migration: `002_create_users.js`

```javascript
exports.up = async function(knex) {
  await knex.schema.createTable('users', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.string('name').notNullable();
    table.string('email').notNullable().unique();
    table.string('password_sha256').notNullable();
    table.string('role').notNullable().defaultTo('VIEW');
    table.timestamps(true, true);
  });
  
  // Constraint para validar role
  await knex.raw(`
    ALTER TABLE users 
    ADD CONSTRAINT users_role_check 
    CHECK (role IN ('VIEW', 'EDIT', 'ADMIN'))
  `);
};
```

**Análise passo a passo:**

1. **`table.uuid('id').primary()`**: Chave primária UUID
   - `defaultTo(knex.raw('uuid_generate_v4()'))`: Gera UUID automaticamente

2. **`table.string('email').unique()`**: Email único
   - Previne duplicados a nível de base de dados
   - Índice automático para busca rápida

3. **`table.string('password_sha256')`**: Hash da password
   - Nunca guardar passwords em texto plano!
   - SHA-256: Hash unidirecional (não pode ser revertido)

4. **`table.string('role').defaultTo('VIEW')`**: Role com valor padrão
   - Novos utilizadores começam com VIEW (menos permissões)

5. **`table.timestamps(true, true)`**: Cria `created_at` e `updated_at`
   - Primeiro `true`: `created_at`
   - Segundo `true`: `updated_at` com auto-update

6. **Constraint CHECK**: Validação a nível de base de dados
   - Mesmo que o código permita outro valor, a BD rejeita
   - Defesa em profundidade (defense in depth)

**Porquê SHA-256 e não bcrypt?**
- SHA-256 é mais rápido (importante para APIs com muitos logins)
- Para este projeto académico, SHA-256 é suficiente
- Em produção, bcrypt seria melhor (mais lento = mais difícil de fazer brute force)

### 4.4. Migration: `006_create_tasks.js` (Exemplo de Relacionamentos)

```javascript
exports.up = async function(knex) {
  await knex.schema.createTable('tasks', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.uuid('project_id').notNullable()
      .references('id').inTable('projects')
      .onDelete('CASCADE');
    table.uuid('assigned_user_id').nullable()
      .references('id').inTable('users')
      .onDelete('SET NULL');
    // ...
  });
};
```

**Relacionamentos e ON DELETE:**

1. **`project_id` com `CASCADE`**:
   - Se projeto for deletado, tarefas são deletadas automaticamente
   - Faz sentido: sem projeto, não há tarefas

2. **`assigned_user_id` com `SET NULL`**:
   - Se utilizador for deletado, tarefa fica sem assign
   - Mas a tarefa continua a existir (pode ser reassignada)

**Porquê estas escolhas?**
- **CASCADE**: Para relações fortes (tarefa não existe sem projeto)
- **SET NULL**: Para relações opcionais (tarefa pode existir sem assign)

**Integridade referencial:**
- PostgreSQL garante que `project_id` existe na tabela `projects`
- Previne dados inconsistentes
- Erro se tentares criar tarefa com `project_id` inválido

---

## 5. SEEDS - DADOS DE TESTE

### `src/db/seeds/001_users.js`

```javascript
exports.seed = async function(knex) {
  // Deleta dados existentes (ordem correta devido a foreign keys)
  await knex('tasks').del();
  await knex('projects').del();
  // ...
  await knex('users').del();
  
  // Insere novos dados
  await knex('users').insert([
    {
      id: '550e8400-e29b-41d4-a716-446655440001',
      email: 'view@example.com',
      password_sha256: hashPassword('password123'),
      name: 'View User',
      role: 'VIEW',
    },
    // ...
  ]);
};
```

**O que faz:**
- Limpa dados existentes (ordem inversa das foreign keys)
- Insere dados de teste com UUIDs fixos

**Porquê UUIDs fixos?**
- Permite referenciar nos outros seeds
- Testes mais previsíveis
- Podes fazer `GET /api/users/550e8400-...` e saber que existe

**Ordem de deleção:**
- Deves deletar na ordem inversa das dependências
- `tasks` → `projects` → `teams` → `users`
- Evita erros de foreign key constraint

---

## 6. UTILITÁRIOS

### `src/utils/password.js`

```javascript
function hashPassword(password) {
  return crypto.createHash('sha256').update(password).digest('hex');
}

function verifyPassword(password, hash) {
  const passwordHash = hashPassword(password);
  return passwordHash === hash;
}
```

**Como funciona:**
1. `hashPassword`: Recebe password em texto, retorna hash hexadecimal
2. `verifyPassword`: Compara hash da password fornecida com hash guardado

**Exemplo prático:**
```javascript
// Registo
const hash = hashPassword('password123');
// hash = "ef92b778bafe771e89245b89ecbc08a44a4e166c06659911881f383d4473e94f"

// Login
const isValid = verifyPassword('password123', hash);
// isValid = true
```

**Porquê SHA-256?**
- Hash unidirecional: não podes reverter para obter password original
- Determinístico: mesma password = mesmo hash
- Rápido: importante para APIs com muitos logins

**Nota de segurança:**
- SHA-256 não é ideal para passwords (falta salt)
- Para produção, usar bcrypt ou argon2
- Para este projeto académico, SHA-256 é suficiente

---

### `src/utils/jwt.js`

```javascript
function generateToken(payload) {
  return jwt.sign(payload, env.jwt.secret, { expiresIn: env.jwt.expiresIn });
}

function verifyToken(token) {
  return jwt.verify(token, env.jwt.secret);
}
```

**O que é JWT?**
- JSON Web Token: formato padrão para tokens de autenticação
- Contém payload (dados) + assinatura (garante autenticidade)
- Stateless: servidor não precisa guardar sessões

**Estrutura de um JWT:**
```
header.payload.signature

Exemplo:
eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiIxMjM0In0.abc123...
```

1. **Header**: Tipo de token e algoritmo
2. **Payload**: Dados (userId, role, email)
3. **Signature**: Assinatura usando secret (garante que não foi alterado)

**Como funciona:**
1. **Login**: Servidor gera token com `userId`, `role`, `email`
2. **Cliente guarda token** (localStorage, cookie, etc.)
3. **Pedidos seguintes**: Cliente envia token no header `Authorization: Bearer <token>`
4. **Servidor valida**: Verifica assinatura e extrai dados

**Porquê JWT?**
- Stateless: escalável (não precisa de sessões no servidor)
- Padrão: amplamente suportado
- Seguro: assinatura previne alterações
- Expiração automática: tokens expiram após 24h (configurável)

**Exemplo prático:**
```javascript
// Login
const token = generateToken({ userId: '123', role: 'ADMIN', email: 'admin@example.com' });
// Cliente guarda: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."

// Pedido seguinte
GET /api/users
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

// Servidor valida
const decoded = verifyToken(token);
// decoded = { userId: '123', role: 'ADMIN', email: 'admin@example.com' }
```

---

## 7. MIDDLEWARES

### 7.1. `src/middlewares/auth.js`

```javascript
async function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'No token provided' });
  }
  
  const token = authHeader.substring(7); // Remove "Bearer "
  const decoded = verifyToken(token);
  
  const user = await db('users').where({ id: decoded.userId }).first();
  
  if (!user) {
    return res.status(401).json({ error: 'User not found' });
  }
  
  req.user = user;
  next();
}
```

**O que faz:**
1. Extrai token do header `Authorization: Bearer <token>`
2. Valida token (verifica assinatura e expiração)
3. Busca utilizador na base de dados
4. Anexa utilizador a `req.user`
5. Chama `next()` para continuar para próximo middleware/rota

**Porquê buscar utilizador na BD?**
- Token pode estar válido mas utilizador pode ter sido deletado
- Permite verificar se role mudou desde o login
- Garante que utilizador ainda existe

**Fluxo prático:**
```
Cliente: GET /api/users
         Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

Servidor:
  1. auth.js extrai token
  2. Valida token → decoded = { userId: '123', role: 'ADMIN' }
  3. Busca user na BD → user = { id: '123', name: 'Admin', role: 'ADMIN' }
  4. req.user = user
  5. Continua para rota /api/users
  6. Rota pode aceder req.user
```

**Erros possíveis:**
- Sem token: 401 "No token provided"
- Token inválido: 401 "Invalid token"
- Utilizador não existe: 401 "User not found"

---

### 7.2. `src/middlewares/requireRole.js`

Este middleware implementa a hierarquia de permissões: VIEW < EDIT < ADMIN.

```javascript
function requireRole(...requiredRoles) {
  return async (req, res, next) => {
    const userRole = req.user.role;
    const method = req.method.toUpperCase();
    const path = req.path;
    
    // Hierarquia: ADMIN > EDIT > VIEW
    const roleHierarchy = { VIEW: 1, EDIT: 2, ADMIN: 3 };
    const userRoleLevel = roleHierarchy[userRole] || 0;
    
    // Verifica se tem role suficiente
    const hasRequiredRole = requiredRoles.some(requiredRole => {
      const requiredRoleLevel = roleHierarchy[requiredRole] || 0;
      return userRoleLevel >= requiredRoleLevel;
    });
    
    // VIEW: apenas GET
    if (userRole === 'VIEW' && method !== 'GET') {
      return res.status(403).json({ error: 'VIEW role can only perform GET requests' });
    }
    
    // EDIT: GET + POST/PUT/DELETE em teams/projects/tasks (mas NÃO users)
    if (userRole === 'EDIT') {
      if (path.includes('/users') && method !== 'GET') {
        return res.status(403).json({ error: 'EDIT role cannot modify users' });
      }
    }
    
    next();
  };
}
```

**Lógica da hierarquia:**

1. **Verifica role mínima:**
   ```javascript
   // Se rota requer ['VIEW', 'EDIT', 'ADMIN']
   // ADMIN (nível 3) >= VIEW (nível 1) ✅
   // EDIT (nível 2) >= VIEW (nível 1) ✅
   // VIEW (nível 1) >= VIEW (nível 1) ✅
   ```

2. **VIEW: apenas leitura**
   - Qualquer método que não seja GET é bloqueado
   - Exemplo: `POST /api/teams` → 403

3. **EDIT: pode modificar teams/projects/tasks, mas não users**
   - GET em qualquer recurso: ✅
   - POST/PUT/DELETE em `/users`: ❌
   - POST/PUT/DELETE em `/teams`, `/projects`, `/tasks`: ✅

4. **ADMIN: acesso completo**
   - Sem restrições adicionais

**Exemplos práticos:**

```javascript
// Utilizador com role VIEW
GET /api/users → ✅ (VIEW pode fazer GET)
POST /api/teams → ❌ 403 (VIEW não pode fazer POST)
PUT /api/users/123 → ❌ 403 (VIEW não pode fazer PUT)

// Utilizador com role EDIT
GET /api/users → ✅ (EDIT pode fazer GET)
POST /api/teams → ✅ (EDIT pode criar teams)
PUT /api/users/123 → ❌ 403 (EDIT não pode modificar users)
DELETE /api/tasks/456 → ✅ (EDIT pode deletar tasks)

// Utilizador com role ADMIN
GET /api/users → ✅
POST /api/teams → ✅
PUT /api/users/123 → ✅ (ADMIN pode tudo)
DELETE /api/users/456 → ✅
```

**Porquê esta hierarquia?**
- **VIEW**: Utilizadores que só precisam de ver dados (relatórios, dashboards)
- **EDIT**: Utilizadores que gerem conteúdo (criar projetos, tarefas)
- **ADMIN**: Administradores que gerem utilizadores e sistema

---

### 7.3. `src/middlewares/validation.js`

```javascript
function handleValidationErrors(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      error: 'Validation failed',
      details: errors.array(),
    });
  }
  next();
}
```

**O que faz:**
- Verifica se há erros de validação (de `express-validator`)
- Se houver erros, retorna 400 com detalhes
- Se não houver erros, continua

**Porquê validação?**
- Previne dados inválidos de chegar à lógica de negócio
- Respostas de erro mais claras para o cliente
- Segurança: previne SQL injection, XSS, etc.

---

### 7.4. `src/middlewares/errorHandler.js`

```javascript
function errorHandler(err, req, res, next) {
  // Validation errors
  if (err.name === 'ValidationError') {
    return res.status(400).json({ error: 'Validation error' });
  }
  
  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({ error: 'Invalid token' });
  }
  
  // Database errors
  if (err.code === '23505') { // Unique violation
    return res.status(409).json({ error: 'Duplicate entry' });
  }
  
  // Default
  res.status(err.status || 500).json({
    error: err.message || 'Internal server error',
  });
}
```

**O que faz:**
- Captura todos os erros não tratados
- Classifica erros por tipo
- Retorna resposta HTTP apropriada

**Códigos de erro PostgreSQL:**
- `23505`: Violação de unique constraint (email duplicado)
- `23503`: Violação de foreign key (project_id inválido)

**Porquê centralizar tratamento de erros?**
- Consistência: todos os erros são formatados da mesma forma
- Segurança: não expõe stack traces em produção
- Manutenibilidade: um único lugar para ajustar respostas de erro

---

## 8. VALIDATORS

### `src/validators/users.validator.js`

```javascript
const updateUserValidator = [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2 })
    .withMessage('Name must be at least 2 characters long'),
  body('email')
    .optional()
    .isEmail()
    .withMessage('Email must be valid')
    .normalizeEmail(),
  body('role')
    .optional()
    .isIn(['VIEW', 'EDIT', 'ADMIN'])
    .withMessage('Role must be one of: VIEW, EDIT, ADMIN'),
];
```

**O que faz:**
- Define regras de validação para cada campo
- `optional()`: Campo não é obrigatório
- `trim()`: Remove espaços no início/fim
- `isEmail()`: Valida formato de email
- `normalizeEmail()`: Normaliza email (lowercase, etc.)
- `isIn()`: Valida que valor está na lista permitida

**Uso nas rotas:**
```javascript
router.put('/:id', 
  userIdValidator,           // Valida ID
  updateUserValidator,       // Valida body
  handleValidationErrors,    // Verifica se há erros
  requireRole('ADMIN'),      // Verifica permissões
  usersController.update     // Executa controller
);
```

**Porquê validação?**
- Previne dados inválidos antes de chegar ao service
- Respostas de erro mais claras
- Segurança: sanitiza inputs (previne XSS, SQL injection)

---

## 9. SERVICES - LÓGICA DE NEGÓCIO

### `src/services/users.service.js`

```javascript
class UsersService {
  async getAll() {
    return await db('users')
      .select('id', 'email', 'name', 'role', 'created_at', 'updated_at')
      .orderBy('created_at', 'desc');
  }
  
  async getById(id) {
    const user = await db('users').where({ id }).first();
    if (!user) {
      throw new Error('User not found');
    }
    return user;
  }
  
  async update(id, data) {
    const [user] = await db('users')
      .where({ id })
      .update({ ...data, updated_at: db.fn.now() })
      .returning(['id', 'email', 'name', 'role']);
    
    if (!user) {
      throw new Error('User not found');
    }
    return user;
  }
}
```

**O que faz:**
- Contém toda a lógica de negócio relacionada com utilizadores
- Interage com a base de dados através do Knex
- Lança erros que são capturados pelo error handler

**Porquê separar services de controllers?**
- **Controllers**: Lidam com HTTP (req, res)
- **Services**: Lógica de negócio pura (pode ser reutilizada)
- **Testabilidade**: Podes testar services sem HTTP
- **Reutilização**: Mesmo service pode ser usado por API, CLI, etc.

**Exemplo prático:**
```javascript
// Controller recebe pedido HTTP
async getById(req, res, next) {
  const { id } = req.params;  // Extrai ID da URL
  const user = await usersService.getById(id);  // Chama service
  res.json(user);  // Retorna JSON
}

// Service faz lógica de negócio
async getById(id) {
  const user = await db('users').where({ id }).first();
  if (!user) throw new Error('User not found');
  return user;
}
```

**Nota importante:**
- Service NUNCA retorna `res.json()` (isso é responsabilidade do controller)
- Service retorna dados ou lança erros
- Controller decide como responder ao cliente

---

## 10. CONTROLLERS - INTERFACE HTTP

### `src/controllers/users.controller.js`

```javascript
class UsersController {
  async getAll(req, res, next) {
    try {
      const users = await usersService.getAll();
      res.json(users);
    } catch (error) {
      next(error);  // Passa erro para error handler
    }
  }
  
  async getById(req, res, next) {
    try {
      const { id } = req.params;
      const user = await usersService.getById(id);
      res.json(user);
    } catch (error) {
      next(error);
    }
  }
}
```

**O que faz:**
- Recebe pedidos HTTP (`req`)
- Extrai dados (params, body, query)
- Chama service apropriado
- Retorna resposta HTTP (`res.json()`)
- Trata erros (passa para `next(error)`)

**Padrão try/catch:**
- Captura erros do service
- Passa para `next(error)` → error handler
- Garante que todos os erros são tratados

**Fluxo completo:**
```
Cliente: GET /api/users/123
         Authorization: Bearer <token>

1. app.js → routes/index.js
2. routes/index.js → routes/users.routes.js
3. users.routes.js:
   - authenticate middleware → valida token, anexa req.user
   - requireRole('VIEW', 'EDIT', 'ADMIN') → verifica permissões
   - userIdValidator → valida ID é UUID
   - handleValidationErrors → verifica se validação passou
   - usersController.getById → executa controller
4. usersController.getById:
   - Extrai id de req.params
   - Chama usersService.getById(id)
5. usersService.getById:
   - Busca na BD
   - Retorna user ou lança erro
6. usersController.getById:
   - Retorna res.json(user)
7. Cliente recebe JSON com dados do utilizador
```

---

## 11. ROTAS

### `src/routes/index.js`

```javascript
router.get('/health', async (req, res) => {
  await db.raw('SELECT 1');
  res.json({ status: 'ok', database: 'connected' });
});

router.use('/auth', authRoutes);
router.use('/users', usersRoutes);
router.use('/teams', teamsRoutes);
// ...
```

**O que faz:**
- Define rota pública `/health` (sem autenticação)
- Monta sub-rotas para cada recurso
- Centraliza todas as rotas da API

**Porquê `/health` público?**
- Ferramentas de monitorização precisam verificar se API está online
- Não deve requerer autenticação
- Retorna status da API e conexão com BD

---

### `src/routes/users.routes.js`

```javascript
// Todas as rotas requerem autenticação
router.use(authenticate);

router.get('/', requireRole('VIEW', 'EDIT', 'ADMIN'), (req, res, next) => {
  usersController.getAll(req, res, next);
});

router.put('/:id', 
  userIdValidator,
  updateUserValidator,
  handleValidationErrors,
  requireRole('ADMIN'),  // Apenas ADMIN pode atualizar
  usersController.update
);
```

**Ordem dos middlewares:**
1. `authenticate`: Valida token (deve ser primeiro)
2. `userIdValidator`: Valida formato do ID
3. `updateUserValidator`: Valida body
4. `handleValidationErrors`: Verifica se validação passou
5. `requireRole('ADMIN')`: Verifica permissões
6. `usersController.update`: Executa lógica

**Porquê esta ordem?**
- Autenticação primeiro: precisa saber quem é o utilizador
- Validação antes de permissões: evita processar dados inválidos
- Permissões antes do controller: bloqueia acesso não autorizado
- Controller por último: só executa se tudo passou

---

## 12. AUTENTICAÇÃO - FLUXO COMPLETO

### 12.1. Registo: `POST /api/auth/register`

```javascript
// 1. Cliente envia
POST /api/auth/register
{
  "email": "novo@example.com",
  "password": "senha123",
  "name": "Novo Utilizador"
}

// 2. auth.routes.js
router.post('/register', 
  registerValidator,        // Valida email, password, name
  handleValidationErrors,
  authController.register
);

// 3. auth.controller.js
async register(req, res, next) {
  const { email, password, name } = req.body;
  const user = await authService.register(email, password, name);
  res.status(201).json({ message: 'User registered', user });
}

// 4. auth.service.js
async register(email, password, name) {
  // Verifica se já existe
  const existing = await db('users').where({ email }).first();
  if (existing) throw new Error('User already exists');
  
  // Hash password
  const hashedPassword = hashPassword(password);
  
  // Cria utilizador com role VIEW
  const [user] = await db('users').insert({
    email,
    password_sha256: hashedPassword,
    name,
    role: 'VIEW',
  }).returning(['id', 'email', 'name']);
  
  return user;
}
```

**Fluxo:**
1. Validação → verifica formato de email, tamanho de password
2. Service verifica se email já existe
3. Hash da password (SHA-256)
4. Insere na BD com role VIEW (padrão, menos permissões)
5. Retorna dados do utilizador (sem password!)

---

### 12.2. Login: `POST /api/auth/login`

```javascript
// 1. Cliente envia
POST /api/auth/login
{
  "email": "admin@example.com",
  "password": "password123"
}

// 2. auth.service.js
async login(email, password) {
  // Busca utilizador
  const user = await db('users').where({ email }).first();
  if (!user) throw new Error('Invalid credentials');
  
  // Verifica password
  if (!verifyPassword(password, user.password_sha256)) {
    throw new Error('Invalid credentials');
  }
  
  // Gera token JWT
  const token = generateToken({ 
    userId: user.id, 
    role: user.role,
    email: user.email 
  });
  
  return { token, user };
}
```

**Fluxo:**
1. Busca utilizador por email
2. Compara hash da password fornecida com hash guardado
3. Se válido, gera token JWT com `userId`, `role`, `email`
4. Retorna token e dados do utilizador

**Segurança:**
- Mensagem genérica "Invalid credentials" (não revela se email existe)
- Password nunca é comparada em texto plano
- Token expira após 24h (configurável)

---

### 12.3. Pedido Autenticado: `GET /api/users`

```javascript
// 1. Cliente envia
GET /api/users
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

// 2. users.routes.js
router.use(authenticate);  // Todas as rotas requerem autenticação

router.get('/', 
  requireRole('VIEW', 'EDIT', 'ADMIN'),
  usersController.getAll
);

// 3. authenticate middleware
const token = authHeader.substring(7);  // Remove "Bearer "
const decoded = verifyToken(token);      // { userId: '123', role: 'ADMIN' }
const user = await db('users').where({ id: decoded.userId }).first();
req.user = user;  // Anexa utilizador ao request

// 4. requireRole middleware
const userRole = req.user.role;  // 'ADMIN'
// Verifica se ADMIN >= VIEW ✅

// 5. usersController.getAll
const users = await usersService.getAll();
res.json(users);
```

**Fluxo completo:**
1. Cliente envia token no header
2. `authenticate` valida token e busca utilizador
3. `requireRole` verifica permissões
4. Controller executa e retorna dados

---

## 13. SWAGGER - DOCUMENTAÇÃO

### `src/docs/swagger.js`

```javascript
const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'SD Project API',
      version: '1.0.0',
    },
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
      schemas: {
        User: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            email: { type: 'string', format: 'email' },
            role: { type: 'string', enum: ['VIEW', 'EDIT', 'ADMIN'] },
          },
        },
      },
    },
  },
  apis: ['./src/routes/*.js'],
};
```

**O que faz:**
- Define esquemas (User, Team, Project, Task)
- Define esquema de segurança (JWT Bearer)
- Swagger JSDoc lê comentários `@swagger` nos ficheiros de rotas
- Gera documentação interativa em `/docs`

**Comentários JSDoc nas rotas:**
```javascript
/**
 * @swagger
 * /api/users:
 *   get:
 *     summary: Get all users
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of users
 */
router.get('/users', ...);
```

**Porquê Swagger?**
- Documentação automática (não precisa manter manualmente)
- Interface para testar endpoints
- Esquemas reutilizáveis (User, Team, etc.)
- Padrão OpenAPI 3.0 (compatível com muitas ferramentas)

---

## 14. DOCKER - CONTAINERIZAÇÃO

### Porquê Docker?

**Problemas que resolve:**
- "Funciona na minha máquina": ambiente idêntico para todos
- Dependências complexas: PostgreSQL, Node.js, etc.
- Deployment: mesma imagem funciona em dev/prod

### `docker-compose.yml`

**Serviço `db` (PostgreSQL):**
```yaml
db:
  image: postgres:15-alpine
  environment:
    POSTGRES_USER: postgres
    POSTGRES_PASSWORD: postgres
    POSTGRES_DB: sd_project
  volumes:
    - postgres_data:/var/lib/postgresql/data
  healthcheck:
    test: ["CMD-SHELL", "pg_isready -U postgres"]
```

**O que faz:**
- Cria container PostgreSQL 15
- Define credenciais e nome da base de dados
- Volume persistente: dados sobrevivem a reinícios
- Healthcheck: verifica se está pronto

**Serviço `api` (Node.js):**
```yaml
api:
  build:
    context: .
    dockerfile: Dockerfile
  depends_on:
    db:
      condition: service_healthy
  command: >
    sh -c "
      pg_isready -h db -p 5432 &&
      npm run migrate:latest &&
      npm run seed &&
      npm start
    "
```

**O que faz:**
- Build a partir do Dockerfile
- Espera que `db` esteja healthy
- Executa migrations e seeds antes de iniciar
- Inicia servidor Node.js

**Porquê `depends_on` com `condition: service_healthy`?**
- Garante que base de dados está pronta
- Evita erros de conexão no startup
- Migrations só executam quando BD está disponível

**Networks:**
```yaml
networks:
  sd-project-network:
    driver: bridge
```

- Containers na mesma network podem comunicar
- API acessa BD através do hostname `db` (não `localhost`)

---

## 15. RESUMO POR SECÇÃO

### 15.1. Configuração Inicial

**Ficheiros:**
- `package.json`: Define projeto e dependências
- `knexfile.js`: Configura Knex para diferentes ambientes
- `src/config/env.js`: Centraliza variáveis de ambiente
- `src/server.js`: Ponto de entrada da aplicação
- `src/app.js`: Configura Express (middlewares, rotas)

**Conceitos:**
- Variáveis de ambiente separam configuração do código
- Knex facilita queries e migrations
- Express é framework minimalista para APIs REST

---

### 15.2. Base de Dados e Migrations

**Ficheiros:**
- `src/db/knex.js`: Instância do Knex
- `src/db/migrations/*.js`: Definem schema da BD
- `src/db/seeds/*.js`: Dados de teste

**Conceitos:**
- Migrations versionam mudanças no schema
- UUIDs para identificadores únicos
- Foreign keys garantem integridade referencial
- ON DELETE CASCADE/SET NULL define comportamento ao deletar

---

### 15.3. Autenticação e Autorização

**Ficheiros:**
- `src/utils/password.js`: Hash e verificação de passwords
- `src/utils/jwt.js`: Geração e validação de tokens
- `src/middlewares/auth.js`: Valida tokens JWT
- `src/middlewares/requireRole.js`: Implementa hierarquia de permissões

**Conceitos:**
- JWT: tokens stateless para autenticação
- SHA-256: hash unidirecional para passwords
- Hierarquia: VIEW < EDIT < ADMIN
- Middlewares executam antes das rotas

---

### 15.4. Arquitetura em Camadas

**Camadas:**
1. **Routes**: Definem endpoints e aplicam middlewares
2. **Controllers**: Interface HTTP (req, res)
3. **Services**: Lógica de negócio e acesso à BD
4. **Validators**: Validação de inputs
5. **Middlewares**: Autenticação, autorização, erros

**Fluxo:**
```
Request → Routes → Middlewares → Controllers → Services → Database
                                                      ↓
Response ← Routes ← Controllers ← Services ← Database
```

**Vantagens:**
- Separação de responsabilidades
- Fácil de testar (cada camada isoladamente)
- Reutilização (services podem ser usados por diferentes controllers)

---

### 15.5. Docker e Deployment

**Ficheiros:**
- `Dockerfile`: Imagem de produção
- `Dockerfile.dev`: Imagem de desenvolvimento
- `docker-compose.yml`: Orquestra serviços

**Conceitos:**
- Containerização isola ambiente
- Docker Compose orquestra múltiplos serviços
- Volumes persistem dados
- Healthchecks garantem serviços prontos

---

## 16. BOAS PRÁTICAS IMPLEMENTADAS

### Segurança
- ✅ Passwords nunca em texto plano (SHA-256)
- ✅ JWT com expiração
- ✅ Helmet para headers de segurança
- ✅ Validação de inputs (express-validator)
- ✅ CORS configurado
- ✅ Error handler não expõe stack traces em produção

### Escalabilidade
- ✅ Arquitetura stateless (JWT)
- ✅ Pool de conexões (Knex)
- ✅ Separação de responsabilidades
- ✅ Services reutilizáveis

### Manutenibilidade
- ✅ Código organizado em camadas
- ✅ Migrations versionam schema
- ✅ Documentação Swagger automática
- ✅ Error handling centralizado

### Testabilidade
- ✅ Services isolados (fácil de testar)
- ✅ Controllers separados de lógica de negócio
- ✅ Validação separada da lógica

---

## 17. CONCLUSÃO

Este projeto implementa uma API REST completa com:
- Autenticação JWT
- Sistema de permissões hierárquico
- Base de dados PostgreSQL com migrations
- Validação de inputs
- Documentação Swagger
- Containerização Docker

A arquitetura em camadas facilita manutenção, testes e escalabilidade. Cada componente tem uma responsabilidade clara, seguindo princípios SOLID e boas práticas de desenvolvimento.

---

**Notas finais:**
- Este documento explica o "como" e "porquê" de cada decisão
- Adapta os resumos para o teu relatório académico
- Foca nos conceitos que queres destacar
- Usa exemplos práticos para ilustrar pontos técnicos





