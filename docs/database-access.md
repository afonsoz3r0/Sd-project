# Como Acessar a Base de Dados PostgreSQL

## Credenciais Padrão

- **Host**: `localhost` (ou `127.0.0.1`)
- **Porta**: `5432`
- **Usuário**: `postgres`
- **Senha**: `postgres`
- **Database**: `sd_project`

## Métodos de Acesso

### 1. pgAdmin (Recomendado - Incluído no Docker)

O pgAdmin está incluído no Docker Compose e pode ser acessado via navegador:

1. **Acesse**: `http://localhost:5050`
2. **Login**:
   - Email: `admin@admin.com`
   - Password: `admin`

3. **Adicionar Servidor PostgreSQL**:
   - Clique em "Add New Server" ou "Adicionar Novo Servidor"
   - Na aba **General**:
     - Name: `SD Project DB` (ou qualquer nome)
   - Na aba **Connection**:
     - Host name/address: `db` (use `db` se estiver dentro da rede Docker, ou `localhost` se acessar de fora)
     - Port: `5432`
     - Maintenance database: `sd_project`
     - Username: `postgres`
     - Password: `postgres`
     - Marque "Save password" se quiser salvar
   - Clique em "Save"

**Nota**: Se estiver acessando o pgAdmin de fora do Docker (navegador no seu PC), use `localhost` como host. Se estiver dentro do Docker, use `db`.

### 2. Usando psql (Linha de Comando)

Se você tem o PostgreSQL instalado localmente:

```bash
psql -h localhost -p 5432 -U postgres -d sd_project
```

Quando pedir a senha, digite: `postgres`

### 2. Usando Docker Exec

Acesse diretamente o container do banco:

```bash
# Entrar no container
docker exec -it sd-project-db psql -U postgres -d sd_project

# Ou executar comandos SQL diretamente
docker exec -it sd-project-db psql -U postgres -d sd_project -c "SELECT * FROM users;"
```

### 3. Usando Ferramentas GUI

#### DBeaver
1. Baixe e instale o [DBeaver](https://dbeaver.io/)
2. Crie uma nova conexão PostgreSQL
3. Configure:
   - Host: `localhost`
   - Port: `5432`
   - Database: `sd_project`
   - Username: `postgres`
   - Password: `postgres`

#### pgAdmin (Instalação Local - Opcional)
Se preferir instalar localmente em vez de usar o Docker:
1. Baixe e instale o [pgAdmin](https://www.pgadmin.org/)
2. Adicione um novo servidor:
   - Name: `SD Project DB`
   - Host: `localhost`
   - Port: `5432`
   - Database: `sd_project`
   - Username: `postgres`
   - Password: `postgres`

#### TablePlus
1. Baixe e instale o [TablePlus](https://tableplus.com/)
2. Crie nova conexão PostgreSQL:
   - Host: `localhost`
   - Port: `5432`
   - User: `postgres`
   - Password: `postgres`
   - Database: `sd_project`

#### DataGrip (JetBrains)
1. Abra o DataGrip
2. Crie nova Data Source → PostgreSQL
3. Configure:
   - Host: `localhost`
   - Port: `5432`
   - Database: `sd_project`
   - User: `postgres`
   - Password: `postgres`

### 4. Usando VS Code Extensions

#### PostgreSQL (por Chris Kolkman)
1. Instale a extensão "PostgreSQL" no VS Code
2. Adicione conexão:
   - Host: `localhost`
   - Port: `5432`
   - Database: `sd_project`
   - User: `postgres`
   - Password: `postgres`

#### SQLTools
1. Instale a extensão "SQLTools" e o driver "SQLTools PostgreSQL/Cockroach Driver"
2. Adicione nova conexão PostgreSQL com as credenciais acima

## Comandos Úteis

### Listar todas as tabelas
```sql
\dt
```

### Descrever estrutura de uma tabela
```sql
\d users
```

### Ver todas as databases
```sql
\l
```

### Conectar a outra database
```sql
\c nome_da_database
```

### Executar arquivo SQL
```sql
\i caminho/para/arquivo.sql
```

### Sair do psql
```sql
\q
```

## Verificar se o Banco está Rodando

```bash
# Verificar se o container está rodando
docker ps | grep sd-project-db

# Verificar logs do banco
docker logs sd-project-db

# Testar conexão
docker exec -it sd-project-db pg_isready -U postgres
```

## Troubleshooting

### Porta 5432 já está em uso

Se você já tem PostgreSQL rodando localmente na porta 5432, você pode:

1. **Parar o PostgreSQL local** (se não estiver usando)
2. **Mudar a porta no docker-compose.yml**:
   ```yaml
   ports:
     - "5433:5432"  # Usa porta 5433 no host
   ```
   Então acesse via `localhost:5433`

### Não consegue conectar

1. Verifique se o container está rodando:
   ```bash
   docker ps
   ```

2. Verifique os logs:
   ```bash
   docker logs sd-project-db
   ```

3. Teste a conexão:
   ```bash
   docker exec -it sd-project-db pg_isready -U postgres
   ```

## String de Conexão

Para usar em aplicações ou ferramentas:

```
postgresql://postgres:postgres@localhost:5432/sd_project
```

Ou:

```
Host=localhost;Port=5432;Database=sd_project;Username=postgres;Password=postgres
```

