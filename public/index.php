<?php
declare(strict_types=1);
require_once dirname(__DIR__) . '/app/bootstrap.php';
exigirLogin();

$pdo = db();

$totalClientes = (int) $pdo->query('SELECT COUNT(*) FROM clientes')->fetchColumn();
$totalOrcamentos = (int) $pdo->query('SELECT COUNT(*) FROM orcamentos')->fetchColumn();
$valorAprovado = (float) $pdo->query(
    "SELECT COALESCE(SUM(valor), 0) FROM orcamentos WHERE status IN ('aprovado', 'concluido')"
)->fetchColumn();
$valorEmAberto = (float) $pdo->query(
    "SELECT COALESCE(SUM(valor), 0) FROM orcamentos WHERE status IN ('rascunho', 'enviado')"
)->fetchColumn();

$porStatus = [];
foreach ($pdo->query('SELECT status, COUNT(*) AS total FROM orcamentos GROUP BY status') as $linha) {
    $porStatus[$linha['status']] = (int) $linha['total'];
}

$recentes = $pdo->query(
    'SELECT o.*, c.nome AS cliente_nome
     FROM orcamentos o
     INNER JOIN clientes c ON c.id = o.cliente_id
     ORDER BY o.criado_em DESC, o.id DESC
     LIMIT 5'
)->fetchAll();

$vencendo = $pdo->prepare(
    "SELECT o.*, c.nome AS cliente_nome
     FROM orcamentos o
     INNER JOIN clientes c ON c.id = o.cliente_id
     WHERE o.validade IS NOT NULL
       AND o.validade BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL 7 DAY)
       AND o.status IN ('rascunho', 'enviado')
     ORDER BY o.validade ASC"
);
$vencendo->execute();
$vencendo = $vencendo->fetchAll();

$tituloPagina = 'Dashboard';
$paginaAtual = 'dashboard';
require dirname(__DIR__) . '/views/cabecalho.php';
?>
<div class="pagina-topo">
  <div>
    <h1>Dashboard</h1>
    <p class="sub">Visão rápida de clientes e orçamentos. Dados fictícios de demonstração.</p>
  </div>
  <a class="botao botao-principal" href="orcamento-form.php">Novo orçamento</a>
</div>

<section class="cards" aria-label="Indicadores">
  <article class="card">
    <p class="rotulo">Clientes</p>
    <p class="valor"><?= $totalClientes ?></p>
  </article>
  <article class="card">
    <p class="rotulo">Orçamentos</p>
    <p class="valor"><?= $totalOrcamentos ?></p>
  </article>
  <article class="card destaque">
    <p class="rotulo">Aprovado + concluído</p>
    <p class="valor"><?= e(moeda($valorAprovado)) ?></p>
  </article>
  <article class="card">
    <p class="rotulo">Em aberto</p>
    <p class="valor"><?= e(moeda($valorEmAberto)) ?></p>
  </article>
</section>

<section class="painel" style="margin-bottom:1.6rem">
  <div class="painel-topo"><h2>Orçamentos por status</h2></div>
  <div class="tabela-rolagem">
    <table>
      <thead><tr><th>Status</th><th>Quantidade</th></tr></thead>
      <tbody>
      <?php foreach (statusOrcamento() as $valor => $rotulo): ?>
        <tr>
          <td><span class="status status-<?= e($valor) ?>"><?= e($rotulo) ?></span></td>
          <td><strong><?= $porStatus[$valor] ?? 0 ?></strong></td>
        </tr>
      <?php endforeach; ?>
      </tbody>
    </table>
  </div>
</section>

<?php if ($vencendo): ?>
<section class="painel" style="margin-bottom:1.6rem">
  <div class="painel-topo"><h2>Vencendo nos próximos 7 dias</h2></div>
  <div class="tabela-rolagem">
    <table>
      <thead><tr><th>Orçamento</th><th>Cliente</th><th>Valor</th><th>Validade</th></tr></thead>
      <tbody>
      <?php foreach ($vencendo as $orcamento): ?>
        <tr>
          <td><span class="principal"><?= e($orcamento['titulo']) ?></span></td>
          <td><?= e($orcamento['cliente_nome']) ?></td>
          <td><strong><?= e(moeda($orcamento['valor'])) ?></strong></td>
          <td><?= e(dataBr($orcamento['validade'])) ?></td>
        </tr>
      <?php endforeach; ?>
      </tbody>
    </table>
  </div>
</section>
<?php endif; ?>

<section class="painel">
  <div class="painel-topo">
    <h2>Orçamentos recentes</h2>
    <a class="botao botao-secundario botao-pequeno" href="orcamentos.php">Ver todos</a>
  </div>
  <?php if (!$recentes): ?>
    <p class="vazio">Nenhum orçamento ainda. <a href="orcamento-form.php">Crie o primeiro</a>.</p>
  <?php else: ?>
    <div class="tabela-rolagem">
      <table>
        <thead><tr><th>Orçamento</th><th>Cliente</th><th>Valor</th><th>Status</th></tr></thead>
        <tbody>
        <?php foreach ($recentes as $orcamento): ?>
          <tr>
            <td><span class="principal"><?= e($orcamento['titulo']) ?></span></td>
            <td><?= e($orcamento['cliente_nome']) ?></td>
            <td><strong><?= e(moeda($orcamento['valor'])) ?></strong></td>
            <td><span class="status status-<?= e($orcamento['status']) ?>"><?= e(statusOrcamento()[$orcamento['status']] ?? $orcamento['status']) ?></span></td>
          </tr>
        <?php endforeach; ?>
        </tbody>
      </table>
    </div>
  <?php endif; ?>
</section>
<?php require dirname(__DIR__) . '/views/rodape.php'; ?>
