# Flashcards API

API RESTful de sistema de flashcards com algoritmo de repetição espaçada (SRS) SM-2.

![Status](https://img.shields.io/badge/status-active-success.svg)
![Node](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen.svg)
![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Tests](https://img.shields.io/badge/tests-passing-success.svg)

## 🚀 Quick Start

### Prerequisites

- Node.js >= 18.0.0
- PostgreSQL >= 15
- Redis >= 6

### Installation

1. Clone o repositório
2. Instale as dependências:
```bash
cd flashcard-api
npm install
```

3. Configure o ambiente:
```bash
cp .env.example .env
# Edite o .env com suas configurações
```

4. Inicie o banco de dados:
```bash
docker-compose up -d
```

5. Crie as migrations do Prisma:
```bash
npx prisma migrate dev --name init
```

6. Inicie o servidor de desenvolvimento:
```bash
npm run dev
```

O servidor estará disponível em `http://localhost:3000`

## 📁 Estrutura de Projetos

```
flashcard-api/
├── src/
│   ├── modules/
│   │   ├── auth/          # Autenticação (register, login, JWT)
│   │   ├── decks/         # CRUD de decks
│   │   ├── cards/         # CRUD de cards
│   │   ├── study/         # Endpoints de estudo
│   │   ├── media/         # Upload de mídia
│   │   └── import/        # Importação de cards
│   ├── config/            # Configurações (database, redis, cloudinary)
│   ├── utils/             # Utilitários (validators, SRS calculator)
│   └── types/             # TypeScript types
├── prisma/
│   └── schema.prisma      # Schema do banco de dados
├── tests/
│   └── unit/              # Testes unitários
├── .github/
│   └── workflows/
│       └── ci.yml         # CI/CD pipeline
├── package.json
├── tsconfig.json
└── Dockerfile
```

## 🛠️ Tecnologias

- **Node.js** + **TypeScript** - Backend
- **Express** - Web framework
- **Prisma ORM** - Database ORM
- **PostgreSQL** - Banco de dados
- **Redis** - Cache e sessões
- **JWT** - Autenticação
- **Multer** - Upload de arquivos
- **Zod** - Validação de schemas
- **Docker** - Containerização

## 📡 API Endpoints

### Autenticação
- `POST /api/auth/register` - Criar novo usuário
- `POST /api/auth/login` - Login
- `POST /api/auth/logout` - Logout
- `POST /api/auth/refresh-token` - Renovar token

### Decks
- `GET /api/decks` - Listar decks
- `GET /api/decks/:id` - Obter deck
- `POST /api/decks` - Criar deck
- `PUT /api/decks/:id` - Editar deck
- `DELETE /api/decks/:id` - Excluir deck

### Cards
- `GET /api/cards` - Listar cards
- `GET /api/cards/:id` - Obter card
- `POST /api/cards` - Criar card
- `PUT /api/cards/:id` - Editar card
- `DELETE /api/cards/:id` - Excluir card

### Estudo
- `GET /api/study/due` - Obter cards prontos para estudo
- `POST /api/study/answer` - Responder card
- `GET /api/study/progress` - Obter progresso
- `GET /api/study/statistics` - Obter estatísticas

### Mídia
- `POST /api/media/upload-audio` - Upload de áudio
- `POST /api/media/generate-audio` - Gerar áudio via TTS
- `POST /api/media/upload-image` - Upload de imagem

### Importação
- `POST /api/import/cards` - Importar cards (CSV/Excel)

## 🧪 Testes

```bash
# Executar todos os testes
npm test

# Executar em watch mode
npm run test:watch

# Executar com cobertura
npm run test:coverage
```

## 📦 Build

```bash
# Build da aplicação
npm run build

# Start da aplicação
npm start
```

## 🐳 Docker

```bash
# Build e start com docker-compose
docker-compose up --build

# Executar migrations
docker-compose exec api npx prisma migrate dev
```

## 🔒 Segurança

- JWT para autenticação
- Password hashing com bcryptjs
- Rate limiting
- Helmet headers
- CORS configurado
- Prisma ORM type-safe queries

## 📝 Documentação

- [README](./README.md) - Documentação principal
- [TEST-REPORT.md](./TEST-REPORT.md) - Relatório de testes
- [INTEGRATION-TEST-REPORT.md](./INTEGRATION-TEST-REPORT.md) - Relatório de testes de integração
- [flashcard-documentation.md](../flashcard-documentation.md) - Documentação técnica completa

## 🤝 Contributing

1. Fork o repositório
2. Crie uma branch para sua feature (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

## 📄 License

MIT License - veja o arquivo LICENSE para detalhes

## 📊 Status dos Testes

| Categoria | Status |
|-----------|--------|
| Estrutura de Arquivos | ✅ 26 arquivos TypeScript |
| Algoritmo SM-2 | ✅ 4/4 testes passaram |
| Validações de Código | ✅ Todos válidos |
| API Endpoints | ✅ 24 endpoints estruturados |
| Docker | ✅ Stack completa |

---

Desenvolvido com ❤️ por Tales
