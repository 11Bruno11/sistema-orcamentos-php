<?php
declare(strict_types=1);
require_once dirname(__DIR__) . '/app/bootstrap.php';

if (usuarioLogado()) {
    redirecionar('index.php');
}

$erro = null;
$email = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    csrfVerificar();
    $email = trim((string) ($_POST['email'] ?? ''));
    $senha = (string) ($_POST['senha'] ?? '');
    $erro = tentarLogin($email, $senha);
    if ($erro === null) {
        redirecionar('index.php');
    }
}
?>
<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Entrar · Sistema de Orçamentos</title>
<meta name="robots" content="noindex, nofollow">
<link rel="stylesheet" href="assets/css/app.css">
</head>
<body class="pagina-login">
<main class="cartao-login">
  <p class="marca marca-login">
    <span class="marca-simbolo" aria-hidden="true">SO</span>
    <span>Sistema de Orçamentos</span>
  </p>
  <h1>Entrar</h1>
  <p class="sub">Demonstração com dados fictícios.<br>
     Acesso demo: <strong>demo@exemplo.com</strong> / <strong>demo1234</strong></p>

  <?php if ($erro): ?>
    <p class="alerta alerta-erro" role="alert"><?= e($erro) ?></p>
  <?php endif; ?>

  <form method="post" novalidate>
    <?= csrfCampo() ?>
    <label for="email">E-mail</label>
    <input type="email" id="email" name="email" required autocomplete="username"
           value="<?= e($email) ?>" placeholder="voce@empresa.com.br">

    <label for="senha">Senha</label>
    <span class="campo-senha">
      <input type="password" id="senha" name="senha" required autocomplete="current-password"
             placeholder="Sua senha">
      <button class="btn-olho" type="button" data-ver-senha="senha" aria-label="Mostrar senha" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="3.2"/><path class="risco" d="M4 4l16 16"/></svg></button>
    </span>

    <button type="submit" class="botao botao-principal botao-bloco">Entrar no sistema</button>
  </form>
</main>
<script src="assets/js/app.js"></script>
</body>
</html>
