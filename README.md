# URL Shortener API Gateway

API Gateway para o sistema de encurtamento de URLs, implementado como parte do TCC.

## Visao Geral

Este servico atua como ponto de entrada unico para o sistema de encurtamento de URLs, implementando o padrao API Gateway. Ele roteia requisicoes para os microsservicos apropriados, gerencia rate limiting e propaga correlation IDs para rastreabilidade distribuida.

## Arquitetura

```
                    ┌─────────────────────────────────────┐
                    │         API Gateway (:3000)         │
                    │  ┌──────────┬──────────┬─────────┐  │
   Requisicoes ───► │  │  Rate    │ Correlation│ Request│  │
                    │  │ Limiter  │    ID     │ Logger │  │
                    │  └──────────┴──────────┴─────────┘  │
                    │              │                       │
                    │       ┌──────┴──────┐               │
                    │       │ ProxyService│               │
                    │       └──────┬──────┘               │
                    └──────────────┼───────────────────────┘
                                   │
              ┌────────────────────┼────────────────────┐
              │                    │                    │
              ▼                    ▼                    ▼
    ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐
    │ URL Shortener   │  │ URL Redirect    │  │     Redis       │
    │ Service (:3001) │  │ Service (:3002) │  │   (Rate Limit)  │
    └─────────────────┘  └─────────────────┘  └─────────────────┘
```

## Funcionalidades

### Rate Limiting

O gateway implementa tres niveis de rate limiting:

| Tipo             | Limite Padrao | Variavel de Ambiente  |
| ---------------- | ------------- | --------------------- |
| Global           | 200 req/min   | `RATE_LIMIT_GLOBAL`   |
| Criacao de URL   | 10 req/min    | `RATE_LIMIT_CREATE`   |
| Redirecionamento | 100 req/min   | `RATE_LIMIT_REDIRECT` |

### Correlation ID

Cada requisicao recebe um UUID unico para rastreabilidade. O header `x-correlation-id` e:

- Reutilizado se ja existir na requisicao
- Gerado automaticamente caso contrario
- Propagado para todos os servicos downstream

### Health Check

Endpoint `/health` verifica a saude de todos os servicos downstream.

## Endpoints

| Metodo | Rota                  | Descricao                     | Rate Limit |
| ------ | --------------------- | ----------------------------- | ---------- |
| `POST` | `/v1/shorten`         | Cria URL encurtada            | Create     |
| `GET`  | `/v1/urls/:shortCode` | Obtem estatisticas            | Global     |
| `GET`  | `/:shortCode`         | Redireciona para URL original | Redirect   |
| `GET`  | `/health`             | Health check                  | Global     |
| `GET`  | `/info`               | Informacoes do servico        | Global     |

## Estrutura do Projeto

O projeto segue a **Arquitetura Hexagonal (Ports & Adapters)**, padronizado com os demais microsservicos:

```
src/
├── index.js                                    # Bootstrap da aplicacao
│
├── domain/                                     # NUCLEO - Contratos
│   └── ports/
│       └── output/
│           └── ProxyPort.js                    # Interface para proxy de servicos
│
├── application/                                # CASOS DE USO
│   └── services/
│       └── GatewayService.js                   # Orquestrador de operacoes
│
└── infrastructure/                             # ADAPTERS
    ├── config/
    │   ├── Container.js                        # Injecao de dependencias
    │   ├── RateLimiter.js                      # Singleton rate limiter
    │   ├── RedisClient.js                      # Singleton Redis
    │   └── services.js                         # URLs dos servicos downstream
    └── adapters/
        ├── inbound/
        │   └── http/
        │       ├── controllers/
        │       │   └── GatewayController.js    # Controller HTTP
        │       ├── middlewares/
        │       │   ├── correlationId.js        # Gera/propaga correlation ID
        │       │   ├── requestLogger.js        # Log de requisicoes
        │       │   └── errorHandler.js         # Tratamento de erros
        │       └── routes/
        │           └── gatewayRoutes.js        # Definicao de rotas
        └── outbound/
            └── proxy/
                └── HttpProxyAdapter.js         # Implementa ProxyPort (HTTP)
```

## Configuracao

### Variaveis de Ambiente

```env
# Servidor
PORT=3000

# Servicos Downstream
SHORTENER_SERVICE_URL=http://localhost:3001
REDIRECT_SERVICE_URL=http://localhost:3002

# Rate Limiting
RATE_LIMIT_ENABLED=true
RATE_LIMIT_GLOBAL=200
RATE_LIMIT_CREATE=10
RATE_LIMIT_REDIRECT=100

# Redis (para rate limiting)
REDIS_HOST=localhost
REDIS_PORT=6379
```

## Instalacao e Execucao

```bash
# Instalar dependencias
npm install

# Desenvolvimento
npm run dev

# Producao
npm start
```

## Testes

```bash
# Executar todos os testes
npm test

# Executar com watch mode
npm run test:watch

# Executar com cobertura
npm run test:coverage

# Apenas testes unitarios
npm run test:unit
```

## Dependencias

| Pacote             | Versao  | Descricao             |
| ------------------ | ------- | --------------------- |
| express            | ^4.18.2 | Framework web         |
| axios              | ^1.6.2  | Cliente HTTP          |
| express-rate-limit | ^7.1.5  | Rate limiting         |
| ioredis            | ^5.3.2  | Cliente Redis         |
| dotenv             | ^16.3.1 | Variaveis de ambiente |

## Padroes de Projeto Utilizados

- **Hexagonal Architecture (Ports & Adapters)**: Padronizado com demais servicos
- **Singleton**: RateLimiter, Container, RedisClient
- **Dependency Injection**: Container centraliza criacao de dependencias
- **API Gateway Pattern**: Ponto de entrada unico
- **Proxy Pattern**: HttpProxyAdapter para comunicacao com microsservicos
- **Middleware Chain**: Pipeline de processamento de requisicoes
