<?php
declare(strict_types=1);
require_once dirname(__DIR__) . '/app/bootstrap.php';
exigirLogin();

$id = filter_input(INPUT_GET, 'id', FILTER_VALIDATE_INT) ?: null;
$erros = [];
$dados = ['nome' => '', 'email' => '', 'telefone' => '', 'cidade' => '', 'observacoes' => ''];

if ($id) {
    $stmt = db()->prepare('SELECT * FROM clientes WHERE id = :id');
    $stmt->execute(['id' => $id]);
    $existente = $stmt->fetch();
    if (!$existente) {
        flash('erro', 'Cliente não encontrado.');
        redirecionar('clientes.php');
    }
    $dados = array_merge($dados, $existente);
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    csrfVerificar();
    foreach (array_keys($dados) as $campo) {
        if (isset($_POST[$campo])) {
            $dados[$campo] = trim((string) $_POST[$campo]);
        }
    }

    if ($dados['nome'] === '') {
        $erros['nome'] = 'Informe o nome do cliente.';
    }
    if ($dados['email'] !== '' && !filter_var($dados['email'], FILTER_VALIDATE_EMAIL)) {
        $erros['email'] = 'Informe um e-mail válido ou deixe em branco.';
    }

    if (!$erros) {
        $params = [
            'nome' => $dados['nome'],
            'email' => $dados['email'] !== '' ? $dados['email'] : null,
            'telefone' => $dados['telefone'] !== '' ? $dados['telefone'] : null,
            'cidade' => $dados['cidade'] !== '' ? $dados['cidade'] : null,
            'observacoes' => $dados['observacoes'] !== '' ? $dados['observacoes'] : null,
        ];

        if ($id) {
            $params['id'] = $id;
            $stmt = db()->prepare(
                'UPDATE clientes
                 SET nome = :nome, email = :email, telefone = :telefone,
                     cidade = :cidade, observacoes = :observacoes
                 WHERE id = :id'
            );
            $stmt->execute($params);
            flash('sucesso', 'Cliente atualizado.');
        } else {
            $stmt = db()->prepare(
                'INSERT INTO clientes (nome, email, telefone, cidade, observacoes)
                 VALUES (:nome, :email, :telefone, :cidade, :observacoes)'
            );
            $stmt->execute($params);
            flash('sucesso', 'Cliente cadastrado.');
        }
        redirecionar('clientes.php');
    }
}

$tituloPagina = $id ? 'Editar cliente' : 'Novo cliente';
$paginaAtual = 'clientes';
require dirname(__DIR__) . '/views/cabecalho.php';
?>
<div class="pagina-topo">
  <div>
    <h1><?= $id ? 'Editar cliente' : 'Novo cliente' ?></h1>
    <p class="sub">Só o nome é obrigatório. O resto ajuda a encontrar o cliente depois.</p>
  </div>
  <a class="botao botao-secundario" href="clientes.php">Voltar</a>
</div>

<form class="formulario" method="post" novalidate>
  <?= csrfCampo() ?>

  <label for="nome">Nome *</label>
  <input type="text" id="nome" name="nome" required maxlength="160"
         value="<?= e($dados['nome']) ?>" placeholder="Ex.: Padaria Exemplo LTDA">
  <?php if (isset($erros['nome'])): ?><p class="erro-campo"><?= e($erros['nome']) ?></p><?php endif; ?>

  <div class="grade-2">
    <div>
      <label for="email">E-mail</label>
      <input type="email" id="email" name="email" maxlength="190"
             value="<?= e($dados['email']) ?>" placeholder="contato@empresa.com.br">
      <?php if (isset($erros['email'])): ?><p class="erro-campo"><?= e($erros['email']) ?></p><?php endif; ?>
    </div>
    <div>
      <label for="telefone">Telefone / WhatsApp</label>
      <input type="tel" id="telefone" name="telefone" maxlength="30"
             value="<?= e($dados['telefone']) ?>" placeholder="(31) 99999-0000" inputmode="numeric" autocomplete="off" data-campo-telefone>
    </div>
  </div>

  <label for="cidade">Cidade</label>
  <input type="text" id="cidade" name="cidade" maxlength="120"
         value="<?= e($dados['cidade']) ?>" placeholder="Ex.: Belo Horizonte">

  <label for="observacoes">Observações</label>
  <textarea id="observacoes" name="observacoes" rows="3"
            placeholder="Algo importante sobre este cliente"><?= e($dados['observacoes']) ?></textarea>

  <div class="acoes">
    <button type="submit" class="botao botao-principal"><?= $id ? 'Salvar alterações' : 'Cadastrar cliente' ?></button>
    <a class="botao botao-secundario" href="clientes.php">Cancelar</a>
  </div>
</form>
<?php require dirname(__DIR__) . '/views/rodape.php'; ?>
