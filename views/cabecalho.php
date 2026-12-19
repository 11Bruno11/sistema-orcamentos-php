<?php
/** @var string $tituloPagina @var string $paginaAtual */
$usuario = usuarioLogado();
$flash = pegarFlash();
?>
<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title><?= e($tituloPagina ?? 'Sistema de Orçamentos') ?> · Sistema de Orçamentos</title>
<meta name="robots" content="noindex, nofollow">
<link rel="stylesheet" href="assets/css/app.css">
</head>
<body>
<div class="layout">
  <aside class="lateral">
    <a class="marca" href="index.php">
      <span class="marca-simbolo" aria-hidden="true">SO</span>
      <span>Sistema de<br>Orçamentos</span>
    </a>
    <nav class="menu" aria-label="Menu principal">
      <a href="index.php" class="<?= ($paginaAtual ?? '') === 'dashboard' ? 'ativo' : '' ?>">Dashboard</a>
      <a href="clientes.php" class="<?= ($paginaAtual ?? '') === 'clientes' ? 'ativo' : '' ?>">Clientes</a>
      <a href="orcamentos.php" class="<?= ($paginaAtual ?? '') === 'orcamentos' ? 'ativo' : '' ?>">Orçamentos</a>
    </nav>
    <div class="lateral-rodape">
      <p class="demo-aviso">Ambiente de demonstração<br>Dados fictícios</p>
      <?php if ($usuario): ?>
        <p class="usuario"><?= e($usuario['nome']) ?><small><?= e($usuario['email']) ?></small></p>
        <form method="post" action="logout.php">
          <?= csrfCampo() ?>
          <button type="submit" class="botao botao-contorno botao-bloco">Sair</button>
        </form>
      <?php endif; ?>
    </div>
  </aside>

  <main class="conteudo">
    <?php if ($flash): ?>
      <p class="alerta alerta-<?= e($flash['tipo']) ?>" role="status"><?= e($flash['mensagem']) ?></p>
    <?php endif; ?>
