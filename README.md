# SobraAí – Sistema de Controle Financeiro Pessoal

## 1. Sobre o projeto

O **SobraAí** é um aplicativo de controle financeiro pessoal desenvolvido com o objetivo de auxiliar os usuários no gerenciamento de suas receitas, despesas e planejamento financeiro.

O sistema permite cadastrar categorias, registrar movimentações financeiras, acompanhar o saldo mensal e receber sugestões para melhorar a organização financeira.

O projeto é dividido em duas partes: um aplicativo mobile, responsável pela interface e interação com o usuário, e uma API responsável pelo processamento das informações e comunicação com o banco de dados.

## 2. Tecnologias utilizadas

### Frontend
- React Native
- Expo
- TypeScript
- Expo Router
- Zod
- Expo Secure Store

### Backend
- Node.js
- AdonisJS 7
- TypeScript
- AdonisJS Lucid ORM
- VineJS
- Autenticação por tokens Bearer

### Banco de dados
- PostgreSQL

## 3. Funcionalidades

- Cadastro de usuários;
- Login e autenticação;
- Cadastro, edição, listagem e exclusão de categorias;
- Identificação de categorias essenciais;
- Cadastro, edição, listagem e exclusão de lançamentos financeiros;
- Classificação de movimentações entre receitas e despesas;
- Identificação de despesas recorrentes;
- Consulta do resumo financeiro mensal;
- Visualização de receitas, despesas e saldo;
- Sugestões de economia baseadas nas movimentações financeiras.

## 4. Estrutura do projeto

O projeto está organizado em duas pastas principais:

```text
sobra_ai/
│
├── app/
│   ├── app/
│   │   ├── (auth)/
│   │   └── (tabs)/
│   ├── src/
│   ├── package.json
│   └── .env.example
│
├── backend/
│   ├── app/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── services/
│   │   └── validators/
│   ├── config/
│   ├── database/
│   │   └── migrations/
│   ├── start/
│   ├── package.json
│   └── .env.example
│
└── README.md
```

**Frontend:** contém as telas, componentes, navegação e comunicação com a API.

**Backend:** contém as rotas, controllers, models, services, validações e regras de negócio.

## 5. Requisitos para execução

Antes de iniciar o projeto, é necessário possuir:

- Node.js e npm instalados;
- PostgreSQL instalado e em execução;
- Expo Go instalado no dispositivo móvel ou um emulador Android configurado.

## 6. Configuração e execução do backend

### 6.1. Acessar a pasta

```bash
cd backend
```

### 6.2. Instalar as dependências

```bash
npm install
```

### 6.3. Configurar as variáveis de ambiente

Crie um arquivo `.env` na pasta `backend`, utilizando o `.env.example` como referência.

Configure as seguintes variáveis:

```env
TZ=UTC
PORT=3333
HOST=0.0.0.0
NODE_ENV=development

LOG_LEVEL=info
APP_KEY=CHAVE_GERADA_PELO_ADONIS
APP_URL=http://localhost:3333

SESSION_DRIVER=cookie

DB_HOST=127.0.0.1
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=SUA_SENHA
DB_DATABASE=sobra_ai

SUGESTOES_LIMITE_PERCENTUAL=20
```

Substitua os valores de usuário e senha pelas configurações do PostgreSQL instalado na máquina.

Gere a chave da aplicação utilizando:

```bash
node ace generate:key
```

Copie a chave gerada para a variável `APP_KEY`.

### 6.4. Criar o banco de dados

No PostgreSQL, crie o banco de dados:

```sql
CREATE DATABASE sobra_ai;
```

### 6.5. Executar as migrations

O projeto utiliza o AdonisJS Lucid ORM para gerenciar a estrutura do banco de dados.

Execute:

```bash
node ace migration:run
```

As migrations criam as seguintes estruturas:

- Tipo de lançamento;
- Usuários;
- Categorias;
- Lançamentos;
- Tokens de autenticação.

### 6.6. Iniciar o servidor

```bash
npm run dev
```

A API ficará disponível em:

```text
http://localhost:3333
```

Para verificar se o servidor está funcionando, acesse:

```text
http://localhost:3333/
```

A resposta esperada é:

```json
{
  "app": "SobraAí API",
  "status": "ok"
}
```

## 7. Configuração e execução do frontend

### 7.1. Acessar a pasta

Em outro terminal, acesse:

```bash
cd app
```

### 7.2. Instalar as dependências

```bash
npm install
```

### 7.3. Configurar o endereço da API

Crie um arquivo `.env` na pasta `app`.

Para execução em um dispositivo físico, conectado à mesma rede Wi-Fi do computador, configure:

```env
EXPO_PUBLIC_API_URL=http://IP_DO_COMPUTADOR:3333
```

Substitua `IP_DO_COMPUTADOR` pelo endereço IP local da máquina onde o backend está sendo executado.

### 7.4. Iniciar o aplicativo

```bash
npx expo start
```

Após iniciar, utilize o Expo Go para ler o QR Code e abrir o aplicativo no celular.

Também é possível executar em um emulador Android:

```bash
npm run android
```

## 8. Banco de dados e migrations

A persistência dos dados é realizada utilizando PostgreSQL, com o gerenciamento das tabelas por meio do AdonisJS Lucid ORM.

As migrations estão localizadas em:

```text
backend/database/migrations/
```

Elas são responsáveis pela criação e organização das tabelas, chaves estrangeiras, índices e relacionamentos necessários para o funcionamento do sistema.

Principais tabelas:

- **usuarios:** armazena os dados dos usuários cadastrados;
- **categorias:** armazena as categorias de receitas e despesas;
- **lancamentos:** registra as movimentações financeiras;
- **auth_access_tokens:** armazena os tokens utilizados na autenticação.

As migrations podem ser executadas com:

```bash
node ace migration:run
```

Para consultar o status das migrations:

```bash
node ace migration:status
```

## 9. Demonstração do sistema

A demonstração prática do SobraAí pode ser realizada seguindo o fluxo abaixo:

1. Iniciar o servidor backend e o aplicativo mobile.
2. Realizar o cadastro de um novo usuário.
3. Efetuar o login no sistema.
4. Cadastrar categorias de receitas e despesas.
5. Registrar uma receita.
6. Registrar uma despesa, selecionando sua categoria.
7. Consultar os lançamentos cadastrados.
8. Acessar o resumo financeiro e verificar receitas, despesas e saldo.
9. Acessar a área de sugestões e visualizar as recomendações de economia.
10. Demonstrar a edição e exclusão de categorias e lançamentos.

Esse fluxo permite apresentar as principais funcionalidades e demonstrar a integração entre o aplicativo mobile, a API e o banco de dados.

## 10. Considerações finais

O SobraAí foi desenvolvido para facilitar o controle financeiro pessoal, oferecendo recursos para registrar movimentações, acompanhar resultados e identificar oportunidades de economia.

A aplicação integra tecnologias de desenvolvimento mobile, backend e banco de dados, utilizando uma arquitetura separada entre frontend e backend para organizar as responsabilidades do sistema.
