# Sistema de Gestão Escolar e CRM

Este é um sistema completo de gestão escolar e CRM, desenvolvido com Node.js, React, PostgreSQL e Docker.
O projeto inclui funcionalidades como:
- Gestão de Leads (Kanban)
- Agendamento de Entrevistas
- Matrículas
- Chat em Tempo Real (Socket.io) com status online
- Dashboard Financeiro e Administrativo
- Landing Page Institucional

## 📂 Estrutura do Projeto

*   **backend/**: API Node.js/Express, Prisma ORM, Uploads.
*   **frontend/**: SPA React com Vite, Context API, Design Responsivo.
*   **landingpage/**: Site institucional separado (React).
*   **docker-compose.yml**: Orquestração de todos os serviços (App, DB, MinIO).

## 🚀 Pré-requisitos

*   [Docker](https://www.docker.com/products/docker-desktop) instalado e rodando.
*   Git.

## 🛠️ Instalação e Execução

O projeto é totalmente conteinerizado. Não é necessário instalar Node.js ou PostgreSQL localmente se você usar o Docker.

1.  **Clone o repositório:**
    ```bash
    git clone <seu-repositorio>
    cd gestaoEscolar
    ```

2.  **Suba os contêineres:**
    ```bash
    docker-compose up --build -d
    ```
    *Isso irá construir as imagens do backend, frontend e landing page, e iniciar o banco de dados e o serviço de arquivos.*

3.  **Verifique os logs (opcional):**
    Para garantir que o backend iniciou e rodou as migrações do banco:
    ```bash
    docker logs -f escolar-backend
    ```

## 🔗 Acesso ao Sistema

Após subir os contêineres, acesse:

| Serviço | URL | Descrição |
| :--- | :--- | :--- |
| **Sistema Administrativo** | [http://localhost:5173](http://localhost:5173) | Frontend Principal (CRM/Gestão) |
| **Landing Page** | [http://localhost:8080](http://localhost:8080) | Site para captação de leads |
| **API Backend** | [http://localhost:3000](http://localhost:3000) | Servidor API e Socket.io |
| **MinIO Console** | [http://localhost:9001](http://localhost:9001) | Gerenciador de Arquivos (Login: `minioadmin` / `minioadmin`) |

## 🔑 Credenciais Padrão

O sistema inicia com usuários padrão criados automaticamente (`backend/prisma/seed.js`):

*   **Gestor (Admin):**
    *   Email: `admin@escola.com`
    *   Senha: `123`
*   **Telemarketing:**
    *   Email: `tele@escola.com`
    *   Senha: `123`

## ⚙️ Comandos Úteis

*   **Parar tudo:** `docker-compose down`
*   **Reiniciar tudo:** `docker-compose restart`
*   **Ver logs do backend em tempo real:** `docker logs -f escolar-backend`
*   **Reconstruir após mudanças no código:** `docker-compose up --build -d`

## 🐛 Solução de Problemas

*   **Erro de conexão no Chat/Socket:** Verifique se o backend está rodando (`docker ps`). Se ele reinicia constantemente, use `docker logs escolar-backend` para ver o erro.
*   **Imagens não carregam:** Certifique-se de que o MinIO (porta 9000/9001) está acessível.
*   **Banco de Dados vazio:** O script de inicialização (`startup.sh`) deve rodar automaticamente as migrações. Se falhar, você pode forçar manualmente:
    ```bash
    docker exec -it escolar-backend npx prisma db push
    docker exec -it escolar-backend npx prisma db seed
    ```
