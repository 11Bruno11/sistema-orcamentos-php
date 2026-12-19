<?php
declare(strict_types=1);

/**
 * Bootstrap: ambiente, sessão segura e helpers compartilhados.
 * Projeto demonstrativo — dados fictícios, sem cliente real.
 */

$raiz = dirname(__DIR__);

// Carrega .env simples (CHAVE=valor), sem sobrescrever variáveis reais.
$arquivoEnv = $raiz . '/.env';
if (is_file($arquivoEnv)) {
    foreach (file($arquivoEnv, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES) as $linha) {
        $linha = trim($linha);
        if ($linha === '' || str_starts_with($linha, '#') || !str_contains($linha, '=')) {
            continue;
        }
        [$chave, $valor] = explode('=', $linha, 2);
        $chave = trim($chave);
        $valor = trim(trim($valor), "\"'");
        if (getenv($chave) === false) {
            putenv($chave . '=' . $valor);
            $_ENV[$chave] = $valor;
        }
    }
}

function env(string $chave, string $padrao = ''): string
{
    $valor = getenv($chave);
    return $valor === false ? $padrao : $valor;
}

if (session_status() === PHP_SESSION_NONE) {
    session_set_cookie_params([
        'httponly' => true,
        'samesite' => 'Lax',
        'secure' => (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off'),
    ]);
    session_start();
}

/** Escapa texto para HTML. Use em toda saída vinda do banco ou do usuário. */
function e(?string $texto): string
{
    return htmlspecialchars((string) $texto, ENT_QUOTES, 'UTF-8');
}

function redirecionar(string $url): void
{
    header('Location: ' . $url);
    exit;
}

function flash(string $tipo, string $mensagem): void
{
    $_SESSION['flash'] = ['tipo' => $tipo, 'mensagem' => $mensagem];
}

/** @return array{tipo:string,mensagem:string}|null */
function pegarFlash(): ?array
{
    $flash = $_SESSION['flash'] ?? null;
    unset($_SESSION['flash']);
    return is_array($flash) ? $flash : null;
}

function moeda(float|string|null $valor): string
{
    return 'R$ ' . number_format((float) $valor, 2, ',', '.');
}

function dataBr(?string $data): string
{
    if (!$data) {
        return '—';
    }
    $dt = DateTimeImmutable::createFromFormat('Y-m-d', substr($data, 0, 10));
    return $dt ? $dt->format('d/m/Y') : '—';
}

/** Rótulos dos status de orçamento (valor do banco => texto da tela). */
function statusOrcamento(): array
{
    return [
        'rascunho' => 'Rascunho',
        'enviado' => 'Enviado',
        'aprovado' => 'Aprovado',
        'recusado' => 'Recusado',
        'concluido' => 'Concluído',
    ];
}

require_once __DIR__ . '/db.php';
require_once __DIR__ . '/csrf.php';
require_once __DIR__ . '/auth.php';
