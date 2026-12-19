# Sistema de Orçamentos — OrçaPro

### ▶ [Abrir a demo ao vivo](https://demo-sistema-orcamentos.vercel.app) · [Portfólio do Bruno](https://portfolio-bruno-pied.vercel.app)

**Demo ao vivo:** https://demo-sistema-orcamentos.vercel.app — versão interativa no navegador (dados fictícios, login demo@exemplo.com / demo1234) para testar sem instalar. A versão real é este código PHP + MySQL; a demo fica em `demo-web/`. — PHP / MySQL / JavaScript

Sistema interno demonstrativo para pequena empresa sair da planilha: login, dashboard com indicadores, cadastro de clientes e orçamentos com status, validade e busca.

> **Projeto de demonstração.** Todos os clientes e valores do seed são fictícios e identificados como tal. Feito para mostrar como trabalho: código organizado, seguro no básico e documentado.

## O que ele faz

- **Login** com sessão segura e senha com `password_hash` / `password_verify`
- **Dashboard do mês atual**: valor em aberto, aprovados e novos no mês, orçamentos por status (mouse na cor mostra o que é), bloco de atenção e recentes
- **Relatórios em aba própria**: totais gerais, gráfico e tabela dos últimos 6 meses e histórico completo de todos os orçamentos com filtro por período/status e exportação CSV
- **Demo interativa** (`demo-web/`): máscara de valor, telefone e senha com olho, confirmação de exclusão avisando quantos orçamentos somem junto, modal que reabre limpo — coberta por 85 testes automatizados em `tests/demo-funcionalidade.js`
- **Clientes**: cadastrar, editar, excluir e buscar por nome, e-mail, telefone ou cidade
- **Orçamentos**: cadastrar, editar, excluir, buscar por título/cliente e filtrar por status (rascunho, enviado, aprovado, recusado, concluído)
- **Valor em reais**: aceita `1.800,00`, `1800,00` ou `1800.00`
- **Interface** responsiva em azul-marinho, branco e verde-lima, com filtro instantâneo em JavaScript/jQuery como melhoria progressiva (sem JS, a busca continua funcionando no servidor)

## Tecnologias

PHP 8 (sem framework, de propósito: mostra a base) · MySQL 8 via PDO · JavaScript · jQuery (CDN, com fallback) · HTML · CSS · Docker Compose para PHP/Apache + MySQL

## Como rodar

### Opção 1 — Docker completo (PHP + MySQL)

Pré-requisito: Docker Desktop.

```bash
docker compose up -d --build
docker compose exec app php bin/instalar.php
```

Abra http://localhost:8000

### Opção 2 — PHP local + MySQL

Pré-requisitos: PHP 8.1+ com extensão `pdo_mysql` e MySQL 8.

```bash
cp .env.example .env        # ajuste usuário e senha do banco
php bin/instalar.php
php -S localhost:8000 -t public
```

Abra http://localhost:8000 e entre com o acesso de demonstração:

- **E-mail:** `demo@exemplo.com`
- **Senha:** `demo1234`

Sem Docker, crie o banco e o usuário no seu MySQL e aponte o `.env` para eles; o `bin/instalar.php` cria tabelas e dados do mesmo jeito. Os SQL também estão separados em `database/schema.sql` e `database/seed.sql`.

## Estrutura

```
app/          bootstrap, conexão PDO, autenticação e CSRF
bin/          instalador de linha de comando
database/     schema.sql e seed.sql (dados fictícios)
public/       páginas (dashboard, login, clientes, orçamentos) e assets
views/        cabeçalho e rodapé compartilhados
tests/        teste de fumaça sem banco
```

## Segurança aplicada

- Prepared statements reais no PDO (`ATTR_EMULATE_PREPARES => false`) em todas as consultas com entrada do usuário
- Senha só com `password_hash`; login com mensagem genérica e `session_regenerate_id`
- Cookie de sessão `httponly` + `SameSite=Lax` (+ `secure` sob HTTPS)
- Token CSRF em todos os formulários POST, inclusive exclusões e logout
- Saída sempre escapada com `htmlspecialchars`
- Credenciais fora do código: `.env` (versionado só o `.env.example`)

## Testes

```bash
# Sintaxe de todos os arquivos PHP
find . -name '*.php' -exec php -l {} \;

# Teste de fumaça (não precisa de banco)
php tests/smoke.php
```

## Limites desta demonstração

- Um único perfil de usuário (sem permissões por papel)
- Sem envio de orçamento por e-mail/WhatsApp e sem PDF — próximos passos naturais
- Sem paginação: pensado para volume de pequena empresa
- jQuery vem de CDN; para produção, o ideal é servir localmente

## Telas

Validado localmente com Docker: login, dashboard, clientes, orçamentos e cadastro de cliente. Para ver as telas funcionando, abra a [demo ao vivo](https://demo-sistema-orcamentos.vercel.app).
