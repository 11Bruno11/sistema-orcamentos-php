<?php
declare(strict_types=1);

/** Proteção CSRF simples para todos os formulários POST. */
function csrfToken(): string
{
    if (empty($_SESSION['csrf_token'])) {
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
    }
    return $_SESSION['csrf_token'];
}

function csrfCampo(): string
{
    return '<input type="hidden" name="_token" value="' . e(csrfToken()) . '">';
}

function csrfVerificar(): void
{
    $enviado = (string) ($_POST['_token'] ?? '');
    if ($enviado === '' || !hash_equals(csrfToken(), $enviado)) {
        http_response_code(419);
        exit('Sessão expirada. Volte e tente novamente.');
    }
}
