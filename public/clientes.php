<?php
declare(strict_types=1);
require_once dirname(__DIR__) . '/app/bootstrap.php';
exigirLogin();

// Exclusão (POST + CSRF)
if ($_SERVER['REQUEST_METHOD'] === 'POST' && ($_POST['acao'] ?? '') === 'excluir') {
    csrfVerificar();
    $id = filter_input(INPUT_POST, 'id', FILTER_VALIDATE_INT);
    if ($id) {
        $stmt = db()->prepare('DELETE FROM clientes WHERE id = :id');
        $stmt->execute(['id' => $id]);
        flash('sucesso', 'Cliente excluído. Os orçamentos dele também foram removidos.');
    }
    redirecionar('clientes.php');
}

$busca = trim((string) ($_GET['q'] ?? ''));

$sql = 'SELECT c.*,
               (SELECT COUNT(*) FROM orcamentos o WHERE o.cliente_id = c.id) AS total_orcamentos
        FROM clientes c';
$params = [];
if ($busca !== '') {
    $sql .= ' WHERE c.nome LIKE :q OR c.email LIKE :q OR c.telefone LIKE :q OR c.cidade LIKE :q';
    $params['q'] = '%' . $busca . '%';
}
$sql .= ' ORDER BY c.nome ASC';

$stmt = db()->prepare($sql);
$stmt->execute($params);
$clientes = $stmt->fetchAll();

$tituloPagina = 'Clientes';
$paginaAtual = 'clientes';
require dirname(__DIR__) . '/views/cabecalho.php';
?>
<div class="pagina-topo">
  <div>
    <h1>Clientes</h1>
    <p class="sub"><?= count($clientes) ?> cliente(s) <?= $busca !== '' ? 'para “' . e($busca) . '”' : 'cadastrado(s)' ?></p>
  </div>
  <a class="botao botao-principal" href="cliente-form.php">Novo cliente</a>
</div>

<section class="painel">
  <div class="painel-topo">
    <h2>Lista de clientes</h2>
    <form class="busca" method="get" role="search">
      <input type="search" name="q" value="<?= e($busca) ?>" placeholder="Buscar nome, e-mail, telefone ou cidade"
             aria-label="Buscar clientes" data-busca-tabela>
      <button type="submit" class="botao botao-secundario botao-pequeno">Buscar</button>
      <?php if ($busca !== ''): ?>
        <a class="botao botao-secundario botao-pequeno" href="clientes.php">Limpar</a>
      <?php endif; ?>
    </form>
  </div>

  <?php if (!$clientes): ?>
    <p class="vazio">Nenhum cliente encontrado. <a href="cliente-form.php">Cadastre o primeiro</a>.</p>
  <?php else: ?>
    <div class="tabela-rolagem">
      <table data-tabela>
        <thead>
          <tr><th>Cliente</th><th>Contato</th><th>Cidade</th><th>Orçamentos</th><th aria-label="Ações"></th></tr>
        </thead>
        <tbody>
        <?php foreach ($clientes as $cliente): ?>
          <tr>
            <td><span class="principal"><?= e($cliente['nome']) ?></span>
                <?php if ($cliente['observacoes']): ?><small><?= e($cliente['observacoes']) ?></small><?php endif; ?></td>
            <td><?= e($cliente['email'] ?: '—') ?><small><?= e($cliente['telefone'] ?: '') ?></small></td>
            <td><?= e($cliente['cidade'] ?: '—') ?></td>
            <td><?= (int) $cliente['total_orcamentos'] ?></td>
            <td>
              <div class="acoes-linha">
                <a class="botao botao-secundario botao-pequeno" href="cliente-form.php?id=<?= (int) $cliente['id'] ?>">Editar</a>
                <form method="post" data-confirmar="<?= (int) $cliente['total_orcamentos'] > 0
                    ? 'Excluir ' . e($cliente['nome']) . '? Ele tem ' . (int) $cliente['total_orcamentos'] . ' orçamento(s), que também serão excluídos. Essa ação não tem volta.'
                    : 'Excluir ' . e($cliente['nome']) . '? Essa ação não tem volta.' ?>">
                  <?= csrfCampo() ?>
                  <input type="hidden" name="acao" value="excluir">
                  <input type="hidden" name="id" value="<?= (int) $cliente['id'] ?>">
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
