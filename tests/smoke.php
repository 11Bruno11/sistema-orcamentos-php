<?php
declare(strict_types=1);

/**
 * Teste de fumaça sem banco: confere arquivos, helpers e regras puras.
 * Uso: php tests/smoke.php
 */

$raiz = dirname(__DIR__);
$falhas = 0;

function conferir(bool $condicao, string $descricao): void
{
    global $falhas;
    echo ($condicao ? 'OK   ' : 'FALHA') . ' ' . $descricao . PHP_EOL;
    if (!$condicao) {
        $falhas++;
    }
}

foreach ([
    'app/bootstrap.php', 'app/db.php', 'app/auth.php', 'app/csrf.php',
    'public/index.php', 'public/login.php', 'public/logout.php',
    'public/clientes.php', 'public/cliente-form.php',
    'public/orcamentos.php', 'public/orcamento-form.php',
    'database/schema.sql', 'database/seed.sql',
    'docker-compose.yml', '.env.example',
] as $arquivo) {
    conferir(is_file($raiz . '/' . $arquivo), "arquivo existe: $arquivo");
}

require_once $raiz . '/app/bootstrap.php';

conferir(e('<script>') === '&lt;script&gt;', 'e() escapa HTML');
conferir(moeda(1800) === 'R$ 1.800,00', 'moeda() formata em reais');
conferir(dataBr('2026-12-19') === '19/12/2026', 'dataBr() formata data');
conferir(dataBr(null) === '—', 'dataBr() trata nulo');
conferir(count(statusOrcamento()) === 5, 'cinco status de orçamento');
conferir(strlen(csrfToken()) === 64, 'token CSRF gerado');
conferir(password_verify('demo1234', password_hash('demo1234', PASSWORD_DEFAULT)), 'password_hash/verify');

$schema = (string) file_get_contents($raiz . '/database/schema.sql');
foreach (['usuarios', 'clientes', 'orcamentos'] as $tabela) {
    conferir(str_contains($schema, "CREATE TABLE IF NOT EXISTS $tabela"), "schema cria tabela $tabela");
}

$seed = (string) file_get_contents($raiz . '/database/seed.sql');
conferir(str_contains($seed, 'FICTÍCIOS'), 'seed identificado como fictício');

echo $falhas === 0 ? PHP_EOL . 'Todos os testes passaram.' . PHP_EOL
                   : PHP_EOL . "$falhas teste(s) falharam." . PHP_EOL;
exit($falhas === 0 ? 0 : 1);
