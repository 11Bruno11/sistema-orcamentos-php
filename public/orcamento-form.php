<?php
declare(strict_types=1);
require_once dirname(__DIR__) . '/app/bootstrap.php';
exigirLogin();

$clientes = db()->query('SELECT id, nome FROM clientes ORDER BY nome ASC')->fetchAll();
if (!$clientes) {
    flash('erro', 'Cadastre um cliente antes de criar um orçamento.');
    redirecionar('cliente-form.php');
}

$id = filter_input(INPUT_GET, 'id', FILTER_VALIDATE_INT) ?: null;
$erros = [];
$dados = [
    'cliente_id' => '',
    'titulo' => '',
    'descricao' => '',
    'valor' => '',
    'status' => 'rascunho',
    'validade' => '',
];

if ($id) {
    $stmt = db()->prepare('SELECT * FROM orcamentos WHERE id = :id');
    $stmt->execute(['id' => $id]);
    $existente = $stmt->fetch();
    if (!$existente) {
        flash('erro', 'Orçamento não encontrado.');
        redirecionar('orcamentos.php');
    }
    $dados = array_merge($dados, $existente);
    $dados['valor'] = number_format((float) $existente['valor'], 2, ',', '.');
}

/** Aceita "1.800,00", "1800,00" ou "1800.00" e devolve float ou null. */
function valorParaFloat(string $texto): ?float
{
    $texto = trim(str_replace(['R$', ' ', "\u{00A0}"], '', $texto));
    if ($texto === '') {
        return null;
    }
    if (str_contains($texto, ',')) {
        $texto = str_replace('.', '', $texto);
        $texto = str_replace(',', '.', $texto);
    }
    return is_numeric($texto) ? (float) $texto : null;
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    csrfVerificar();
    foreach (array_keys($dados) as $campo) {
        if (isset($_POST[$campo])) {
            $dados[$campo] = trim((string) $_POST[$campo]);
        }
    }

    $clienteId = filter_var($dados['cliente_id'], FILTER_VALIDATE_INT);
    $valor = valorParaFloat((string) $dados['valor']);

    if (!$clienteId) {
        $erros['cliente_id'] = 'Escolha o cliente.';
    }
    if ($dados['titulo'] === '') {
        $erros['titulo'] = 'Informe o título do orçamento.';
    }
    if ($valor === null || $valor < 0) {
        $erros['valor'] = 'Informe um valor válido, ex.: 1.800,00.';
    }
    if (!array_key_exists($dados['status'], statusOrcamento())) {
        $erros['status'] = 'Escolha um status válido.';
    }
    if ($dados['validade'] !== ''
        && DateTimeImmutable::createFromFormat('Y-m-d', $dados['validade']) === false) {
        $erros['validade'] = 'Informe uma data válida ou deixe em branco.';
    }

    if (!$erros) {
        $params = [
            'cliente_id' => $clienteId,
            'titulo' => $dados['titulo'],
            'descricao' => $dados['descricao'] !== '' ? $dados['descricao'] : null,
            'valor' => $valor,
            'status' => $dados['status'],
            'validade' => $dados['validade'] !== '' ? $dados['validade'] : null,
        ];

        if ($id) {
            $params['id'] = $id;
            $stmt = db()->prepare(
                'UPDATE orcamentos
                 SET cliente_id = :cliente_id, titulo = :titulo, descricao = :descricao,
                     valor = :valor, status = :status, validade = :validade
                 WHERE id = :id'
            );
            $stmt->execute($params);
            flash('sucesso', 'Orçamento atualizado.');
        } else {
            $stmt = db()->prepare(
                'INSERT INTO orcamentos (cliente_id, titulo, descricao, valor, status, validade)
                 VALUES (:cliente_id, :titulo, :descricao, :valor, :status, :validade)'
            );
            $stmt->execute($params);
            flash('sucesso', 'Orçamento criado.');
        }
        redirecionar('orcamentos.php');
    }
}

$tituloPagina = $id ? 'Editar orçamento' : 'Novo orçamento';
$paginaAtual = 'orcamentos';
require dirname(__DIR__) . '/views/cabecalho.php';
?>
<div class="pagina-topo">
  <div>
    <h1><?= $id ? 'Editar orçamento' : 'Novo orçamento' ?></h1>
    <p class="sub">Cliente, título e valor são o mínimo. Status e validade organizam o acompanhamento.</p>
  </div>
  <a class="botao botao-secundario" href="orcamentos.php">Voltar</a>
</div>

<form class="formulario" method="post" novalidate>
  <?= csrfCampo() ?>

  <label for="cliente_id">Cliente *</label>
  <select id="cliente_id" name="cliente_id" required>
    <option value="">Escolha o cliente</option>
    <?php foreach ($clientes as $cliente): ?>
      <option value="<?= (int) $cliente['id'] ?>"
              <?= (string) $dados['cliente_id'] === (string) $cliente['id'] ? 'selected' : '' ?>>
        <?= e($cliente['nome']) ?>
      </option>
    <?php endforeach; ?>
  </select>
  <?php if (isset($erros['cliente_id'])): ?><p class="erro-campo"><?= e($erros['cliente_id']) ?></p><?php endif; ?>

  <label for="titulo">Título *</label>
  <input type="text" id="titulo" name="titulo" required maxlength="180"
         value="<?= e($dados['titulo']) ?>" placeholder="Ex.: Manutenção do sistema de pedidos">
  <?php if (isset($erros['titulo'])): ?><p class="erro-campo"><?= e($erros['titulo']) ?></p><?php endif; ?>

  <label for="descricao">Descrição</label>
  <textarea id="descricao" name="descricao" rows="3"
            placeholder="O que está incluído neste orçamento"><?= e($dados['descricao']) ?></textarea>

  <div class="grade-2">
    <div>
      <label for="valor">Valor (R$) *</label>
      <input type="text" id="valor" name="valor" required inputmode="numeric" autocomplete="off"
             value="<?= e($dados['valor']) ?>" placeholder="R$ 0,00" data-campo-valor>
      <?php if (isset($erros['valor'])): ?><p class="erro-campo"><?= e($erros['valor']) ?></p><?php endif; ?>
    </div>
    <div>
      <label for="status">Status</label>
      <select id="status" name="status">
        <?php foreach (statusOrcamento() as $valorStatus => $rotulo): ?>
          <option value="<?= e($valorStatus) ?>" <?= $dados['status'] === $valorStatus ? 'selected' : '' ?>>
            <?= e($rotulo) ?>
          </option>
        <?php endforeach; ?>
      </select>
      <?php if (isset($erros['status'])): ?><p class="erro-campo"><?= e($erros['status']) ?></p><?php endif; ?>
    </div>
  </div>

  <label for="validade">Validade</label>
  <input type="date" id="validade" name="validade" value="<?= e($dados['validade']) ?>">
  <?php if (isset($erros['validade'])): ?><p class="erro-campo"><?= e($erros['validade']) ?></p><?php endif; ?>

  <div class="acoes">
    <button type="submit" class="botao botao-principal"><?= $id ? 'Salvar alterações' : 'Criar orçamento' ?></button>
    <a class="botao botao-secundario" href="orcamentos.php">Cancelar</a>
  </div>
</form>
<?php require dirname(__DIR__) . '/views/rodape.php'; ?>
