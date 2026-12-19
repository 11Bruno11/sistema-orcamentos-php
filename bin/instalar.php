<?php
declare(strict_types=1);

/**
 * Instalador de linha de comando (demonstração).
 * Cria as tabelas, insere dados fictícios e o usuário demo.
 *
 * Uso:
 *   cp .env.example .env   (ajuste as credenciais)
 *   docker compose up -d   (ou use seu MySQL local)
 *   php bin/instalar.php
 */

if (PHP_SAPI !== 'cli') {
    exit("Rode pelo terminal: php bin/instalar.php\n");
}

require_once dirname(__DIR__) . '/app/bootstrap.php';

$pdo = db();

foreach (['schema.sql', 'seed.sql'] as $arquivo) {
    $sql = file_get_contents(dirname(__DIR__) . '/database/' . $arquivo);
    if ($sql === false) {
        exit("Não consegui ler database/$arquivo\n");
    }
    $pdo->exec($sql);
    echo "OK database/$arquivo\n";
}

$emailDemo = 'demo@exemplo.com';
$senhaDemo = 'demo1234';

$stmt = $pdo->prepare(
    'INSERT INTO usuarios (nome, email, senha_hash)
     VALUES (:nome, :email, :hash)
     ON DUPLICATE KEY UPDATE senha_hash = VALUES(senha_hash)'
);
$stmt->execute([
    'nome' => 'Usuário Demonstração',
    'email' => $emailDemo,
    'hash' => password_hash($senhaDemo, PASSWORD_DEFAULT),
]);

echo "Usuário de demonstração pronto:\n";
echo "  e-mail: $emailDemo\n";
echo "  senha:  $senhaDemo\n";
echo "Suba o servidor com: php -S localhost:8000 -t public\n";
