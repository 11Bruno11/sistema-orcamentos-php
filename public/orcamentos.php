<?php
declare(strict_types=1);
require_once dirname(__DIR__) . '/app/bootstrap.php';
exigirLogin();

// Exclusão (POST + CSRF)
if ($_SERVER['REQUEST_METHOD'] === 'POST' && ($_POST['acao'] ?? '') === 'excluir') {
    csrfVerificar();
    $id = filter_input(INPUT_POST, 'id', FILTER_VALIDATE_INT);
    if ($id) {
        $stmt = db()->prepare('DELETE FROM orcamentos WHERE id = :id');
        $stmt->execute(['id' => $id]);
        flash('sucesso', 'Orçamento excluído.');
    }
    redirecionar('orcamentos.php');
}

$busca = trim((string) ($_GET['q'] ?? ''));
$statusFiltro = (string) ($_GET['status'] ?? '');
if (!array_key_exists($statusFiltro, statusOrcamento())) {
    $statusFiltro = '';
}

$sql = 'SELECT o.*, c.nome AS cliente_nome
        FROM orcamentos o
        INNER JOIN clientes c ON c.id = o.cliente_id
        WHERE 1 = 1';
$params = [];
if ($busca !== '') {
    $sql .= ' AND (o.titulo LIKE :q OR c.nome LIKE :q OR o.descricao LIKE :q)';
    $params['q'] = '%' . $busca . '%';
}
if ($statusFiltro !== '') {
    $sql .= ' AND o.status = :status';
    $params['status'] = $statusFiltro;
}
$sql .= ' ORDER BY o.criado_em DESC, o.id DESC';

$stmt = db()->prepare($sql);
$stmt->execute($params);
$orcamentos = $stmt->fetchAll();
$totalValor = array_sum(array_map(static fn ($o) => (float) $o['valor'], $orcamentos));

$tituloPagina = 'Orçamentos';
$paginaAtual = 'orcamentos';
require dirname(__DIR__) . '/views/cabecalho.php';
?>
<div class="pagina-topo">
  <div>
    <h1>Orçamentos</h1>
    <p class="sub"><?= count($orcamentos) ?> orçamento(s) · total de <?= e(moeda($totalValor)) ?></p>
  </div>
  <a class="botao botao-principal" href="orcamento-form.php">Novo orçamento</a>
</div>

<section class="painel">
  <div class="painel-topo">
    <h2>Lista de orçamentos</h2>
    <form class="busca" method="get" role="search">
      <input type="search" name="q" value="<?= e($busca) ?>" placeholder="Buscar título ou cliente"
             aria-label="Buscar orçamentos" data-busca-tabela>
      <select name="status" aria-label="Filtrar por status">
        <option value="">Todos os status</option>
        <?php foreach (statusOrcamento() as $valor => $rotulo): ?>
          <option value="<?= e($valor) ?>" <?= $statusFiltro === $valor ? 'selected' : '' ?>><?= e($rotulo) ?></option>
        <?php endforeach; ?>
      </select>
      <button type="submit" class="botao botao-secundario botao-pequeno">Filtrar</button>
      <?php if ($busca !== '' || $statusFiltro !== ''): ?>
        <a class="botao botao-secundario botao-pequeno" href="orcamentos.php">Limpar</a>
      <?php endif; ?>
    </form>
  </div>

  <?php if (!$orcamentos): ?>
    <p class="vazio">Nenhum orçamento encontrado. <a href="orcamento-form.php">Crie o primeiro</a>.</p>
  <?php else: ?>
    <div class="tabela-rolagem">
      <table data-tabela>
        <thead>
          <tr><th>Orçamento</th><th>Cliente</th><th>Valor</th><th>Status</th><th>Validade</th><th aria-label="Ações"></th></tr>
        </thead>
        <tbody>
        <?php foreach ($orcamentos as $orcamento): ?>
          <tr>
            <td><span class="principal"><?= e($orcamento['titulo']) ?></span>
                <?php if ($orcamento['descricao']): ?><small><?= e($orcamento['descricao']) ?></small><?php endif; ?></td>
            <td><?= e($orcamento['cliente_nome']) ?></td>
            <td><strong><?= e(moeda($orcamento['valor'])) ?></strong></td>
            <td><span class="status status-<?= e($orcamento['status']) ?>"><?= e(statusOrcamento()[$orcamento['status']] ?? $orcamento['status']) ?></span></td>
            <td><?= e(dataBr($orcamento['validade'])) ?></td>
            <td>
              <div class="acoes-linha">
                <a class="botao botao-secundario botao-pequeno" href="orcamento-form.php?id=<?= (int) $orcamento['id'] ?>">Editar</a>
                <form method="post" data-confirmar="Excluir este orçamento?">
                  <?= csrfCampo() ?>
                  <input type="hidden" name="acao" value="excluir">
                  <input type="hidden" name="id" value="<?= (int) $orcamento['id'] ?>">
                  <button type="submit" class="botao botao-perigo botao-pequeno">Excluir</button>
                </form>
              </div>
            </td>
          </tr>
        <?php endforeach; ?>
        </tbody>
      </table>
    </div>
  <?php endif; ?>
</section>
<?php require dirname(__DIR__) . '/views/rodape.php'; ?>
