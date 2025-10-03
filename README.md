# Vertical Logistics

O Vertical Logistics é uma aplicação para processar dados desnormalizados, realizando a validação, normalização e registro para que possa ser consultado via API Rest. Os dados de Usuários, Pedidos e Produtos são armazenados em um banco de dados PostgreSQL

## Arquitetura

O projeto segue os princípios de Clean Architecture com:

- **Controllers**: Camada de apresentação (REST API)
- **Use Cases**: Lógica de negócio
- **Repositories**: Camada de acesso a dados
- **DTOs**: Objetos de transferência de dados

## Tecnologias

- **Backend**: NestJS 11.x
- **Database**: PostgreSQL com Prisma ORM
- **Testing**: Vitest
- **Language**: TypeScript
- **Container**: Docker

## Estrutura do Projeto

```
src/
├── controllers/          # Controladores REST
│   ├── data.controller.ts
│   └── user.controller.ts
├── use-cases/           # Casos de uso (lógica de negócio)
│   ├── data-process.ts
│   ├── data-parse.ts
│   ├── data-normalize.ts
│   ├── data-store.ts
│   ├── create-user-with-orders.ts
│   ├── update-user-with-orders.ts
│   └── fetch-orders-by-users.ts
├── repositories/        # Interfaces dos repositórios
├── database/           # Implementações dos repositórios
├── dto/               # Data Transfer Objects
└── main.ts           # Ponto de entrada da aplicação

test/
├── e2e/              # Testes end-to-end
└── repositories/     # Repositórios in-memory para testes

prisma/
└── schema.prisma     # Schema do banco de dados
```

## Modelagem de Dados

### User
- `id`: UUID (chave primária)
- `name`: Nome do usuário
- `externalUserId`: ID externo do usuário

### Order
- `id`: UUID (chave primária)
- `date`: Data do pedido
- `total`: Somatório do valor dos produtos (cálculado em tempo de execução)
- `externalOrderId`: ID externo do pedido

### Product
- `id`: UUID (chave primária)
- `value`: Valor do produto (em centavos)
- `externalProductId`: ID externo do produto

## Configuração e Instalação

### Pré-requisitos
- Node.js 18+
- Docker e Docker Compose
- PostgreSQL (via Docker)


### Configurações
```bash
# Instalação de dependências
npm install

# Banco de dados local
docker-compose up -d

# Valores exemplificativos
echo "DATABASE_URL=postgresql://postgres:docker@localhost:5432/vertical-logistics" > .env
```

### Execução de Migrations
```bash
npx prisma migrate dev
```

### Execução da aplicação
```bash
# Desenvolvimento
npm run start:dev

# Produção
npm run build
npm run start:prod
```


## Fluxo de Processamento

1. **Upload do Arquivo**: Arquivo é enviado via POST /data/process
2. **Parsing**: Dados são extraídos e validados
3. **Normalização**: Dados são agrupados por usuário
4. **Armazenamento**: 
   - Se usuário não existe: cria novo usuário com pedidos
   - Se usuário existe: adiciona novos pedidos/produtos


## API Endpoints

### POST /data/process
Processa um arquivo de dados logísticos.

**Request:**
- `Content-Type: multipart/form-data`
- `file`: Arquivo de texto com dados logísticos. 

O sistema processa arquivos de texto com o seguinte formato:

```
0000000070                              Palmer Prosacco00000007530000000003     1836.7420210308
```

[LINK DE EXEMPLO](/docs/files-example/data.txt)

**Response:**
```json
{
  "success": true,
  "message": "Data processed successfully",
  "data": null
}
```

### GET /users/orders
Busca pedidos de usuários com filtros opcionais.

**Query Parameters:**
- `page`: Número da página (padrão: 1)
- `orderId`: ID do pedido (opcional)
- `startDate`: Data de início (opcional)
- `endDate`: Data de fim (opcional)

**Response:**
```json
[
  {
    "user_id": 70,
    "name": "Palmer Prosacco",
    "orders": [
      {
        "order_id": 753,
        "total": 1836.74,
        "date": "2021-03-08",
        "products": [
          {
            "product_id": 3,
            "value": 1836.74
          }
        ]
      }
    ]
  }
]
```

## Testes

### Testes Unitários
```bash
# Execução de testes unitários
npm test

# Execução de testes em modo Watch
npm run test:watch

# Execução de testes E2E
npm run test:e2e

# Execução de testes com Coverage
npm run test:cov

```

## Performance

- **Paginação**: 25 itens por página
- **Valores**: Armazenados em centavos para precisão
- **Transações**: Operações atômicas no banco

