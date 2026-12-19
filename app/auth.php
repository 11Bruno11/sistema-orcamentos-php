<?php
declare(strict_types=1);

/** Autenticação por sessão. Senha sempre com password_hash/password_verify. */

function usuarioLogado(): ?array
{
    return $_SESSION['usuario'] ?? null;
}

function exigirLogin(): void
{
    if (!usuarioLogado()) {
        redirecionar('login.php');
    }
}

/** Tenta login; retorna mensagem de erro ou null em caso de sucesso. */
function tentarLogin(string $email, string $senha): ?string
{
    $stmt = db()->prepare(
        'SELECT id, nome, email, senha_hash FROM usuarios WHERE email = :email LIMIT 1'
    );
    $stmt->execute(['email' => $email]);
    $usuario = $stmt->fetch();

    // Mensagem genérica: não revela se o e-mail existe.
    if (!$usuario || !password_verify($senha, $usuario['senha_hash'])) {
        return 'E-mail ou senha incorretos.';
    }

    session_regenerate_id(true);
    $_SESSION['usuario'] = [
        'id' => (int) $usuario['id'],
        'nome' => $usuario['nome'],
        'email' => $usuario['email'],
    ];
    return null;
}

function sair(): void
{
    $_SESSION = [];
    if (ini_get('session.use_cookies')) {
        $params = session_get_cookie_params();
        setcookie(session_name(), '', time() - 42000, $params['path'], $params['domain'], $params['secure'], $params['httponly']);
    }
    session_destroy();
}
