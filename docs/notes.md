# SD Project - Notas de Desenvolvimento

## Estrutura do Projeto

O projeto segue uma arquitetura em camadas bem definida:

```
/src
  /config          - Configurações (database, environment)
  /db              - Knex instance e migrations/seeds
  /middlewares     - Middlewares (auth, roles, errors, validation)
  /routes          - Definição de rotas
  /controllers     - Controllers (lógica de requisição/resposta)
  /services        - Services (lógica de negócio)
  /validators      - Validadores de input
  /docs            - Documentação Swagger
  /utils           - Utilitários (JWT, password)
  app.js           - Configuração Express
  server.js        - Entry point
```

## Camadas

### Controllers
Responsáveis por:
- Receber requisições HTTP
- Chamar services apropriados
- Retornar respostas HTTP
- Tratar erros básicos

### Services
Responsáveis por:
- Lógica de negócio
- Interação com banco de dados
- Validações de negócio
- Transformações de dados

### Validators
Responsáveis por:
- Validação de inputs usando express-validator
- Sanitização de dados
- Regras de validação específicas por endpoint

### Middlewares
- **auth.js**: Autenticação JWT
- **requireRole.js**: Verificação de permissões/roles
- **errorHandler.js**: Tratamento global de erros
- **validation.js**: Handler de erros de validação

## Banco de Dados

### Tabelas

1. **permissions**: Permissões do sistema (view, edit, admin)
2. **users**: Usuários do sistema
3. **user_permissions**: Relação usuário-permissão
4. **teams**: Equipes
5. **team_members**: Membros de equipes
6. **projects**: Projetos
7. **tasks**: Tarefas

### Relacionamentos

- Users ↔ Permissions: Many-to-Many (via user_permissions)
- Teams ↔ Users: Many-to-Many (via team_members)
- Teams → Projects: One-to-Many
- Projects → Tasks: One-to-Many
- Users → Tasks: One-to-Many (assigned_to)

## Autenticação e Autorização

### Autenticação
- JWT tokens
- Endpoint: `POST /api/auth/login`
- Token enviado no header: `Authorization: Bearer <token>`

### Autorização
- Sistema de permissões: view, edit, admin
- Middleware `requireRole` verifica permissões
- Usuários podem ter múltiplas permissões

## Endpoints Principais

### Auth (Público)
- `POST /api/auth/register` - Registrar usuário
- `POST /api/auth/login` - Login

### Users (Protegido)
- `GET /api/users` - Listar usuários (view/edit/admin)
- `GET /api/users/:id` - Obter usuário (view/edit/admin)
- `PUT /api/users/:id` - Atualizar usuário (edit/admin)
- `DELETE /api/users/:id` - Deletar usuário (admin)

### Teams (Protegido)
- `GET /api/teams` - Listar equipes (view/edit/admin)
- `POST /api/teams` - Criar equipe (edit/admin)
- `GET /api/teams/:id` - Obter equipe (view/edit/admin)
- `PUT /api/teams/:id` - Atualizar equipe (edit/admin)
- `DELETE /api/teams/:id` - Deletar equipe (admin)
- `POST /api/teams/:id/members` - Adicionar membro (edit/admin)
- `DELETE /api/teams/:id/members/:userId` - Remover membro (edit/admin)

### Projects (Protegido)
- `GET /api/projects?team_id=X` - Listar projetos (view/edit/admin)
- `POST /api/projects` - Criar projeto (edit/admin)
- `GET /api/projects/:id` - Obter projeto (view/edit/admin)
- `PUT /api/projects/:id` - Atualizar projeto (edit/admin)
- `DELETE /api/projects/:id` - Deletar projeto (admin)

### Tasks (Protegido)
- `GET /api/tasks?project_id=X` - Listar tarefas (view/edit/admin)
- `POST /api/tasks` - Criar tarefa (edit/admin)
- `GET /api/tasks/:id` - Obter tarefa (view/edit/admin)
- `PUT /api/tasks/:id` - Atualizar tarefa (edit/admin)
- `DELETE /api/tasks/:id` - Deletar tarefa (admin)

## Segurança

- Passwords: SHA-256 hash
- JWT: Tokens com expiração configurável
- Helmet: Headers de segurança
- CORS: Configurado
- Validação: express-validator em todos os inputs

## Desenvolvimento

### Scripts
- `npm run dev` - Desenvolvimento com nodemon
- `npm start` - Produção
- `npm run migrate:latest` - Aplicar migrations
- `npm run migrate:rollback` - Reverter migration
- `npm run seed` - Executar seeds

### Docker
- `docker compose up --build` - Iniciar todos os serviços
- Migrations e seeds executados automaticamente

## Próximos Passos

- [ ] Adicionar testes unitários
- [ ] Adicionar testes de integração
- [ ] Implementar paginação
- [ ] Adicionar filtros avançados
- [ ] Implementar busca/filtros
- [ ] Adicionar upload de arquivos
- [ ] Implementar notificações
- [ ] Adicionar logs estruturados

