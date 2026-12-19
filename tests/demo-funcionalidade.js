// Testes de funcionalidade da demo web (jsdom). Rodar: npm i jsdom && node tests/demo-funcionalidade.js
const fs = require('fs');
const { JSDOM } = require('jsdom');
const base = require('path').join(__dirname, '..', 'demo-web') + '/';
const html = fs.readFileSync(base + 'index.html', 'utf8');
const css = fs.readFileSync(base + 'style.css', 'utf8');
const js = fs.readFileSync(base + 'app.js', 'utf8');

const dom = new JSDOM(html, { url: 'https://demo.local/', runScripts: 'dangerously', pretendToBeVisual: true });
const { window } = dom;
const style = window.document.createElement('style');
style.textContent = css;
window.document.head.appendChild(style);
window.eval(js);

const d = window.document;
const $ = id => d.getElementById(id);
let pass = 0, fail = 0;
function check(name, cond, extra = '') {
  if (cond) { pass++; console.log('PASS', name); }
  else { fail++; console.log('FAIL', name, extra); }
}
const visible = el => window.getComputedStyle(el).display !== 'none';
const submit = form => form.dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true }));

// Estado inicial
check('login visível no início', visible($('tela-login')));
check('app escondido antes do login', !visible($('app')));
check('modal escondido no início', !visible($('modal-fundo')));
check('toast escondido no início', !visible($('toast')));

// Olho da senha
const olho = d.querySelector('[data-ver-senha="login-senha"]');
check('botão de visualizar senha existe', !!olho);
olho.click();
check('olho mostra a senha', $('login-senha').type === 'text' && olho.getAttribute('aria-pressed') === 'true');
olho.click();
check('olho oculta a senha de novo', $('login-senha').type === 'password' && olho.getAttribute('aria-pressed') === 'false');

// Login errado
$('login-senha').value = 'errada';
submit($('form-login'));
check('login errado mostra erro', visible($('login-erro')));
check('login errado não entra', !visible($('app')));

// Login certo
$('login-email').value = 'demo@exemplo.com';
$('login-senha').value = 'demo1234';
submit($('form-login'));
check('login certo esconde tela de login', !visible($('tela-login')));
check('login certo mostra app', visible($('app')));

// Dashboard / KPIs (seed: abertos 3600+740, enviados 4200+1675 => 10215; aprovados 2; ticket (1850+2980)/2=2415)
check('KPI valor em aberto', $('kpi-valor').textContent.includes('10.215'), $('kpi-valor').textContent);
check('KPI abertos = 4', $('kpi-abertos').textContent === '4', $('kpi-abertos').textContent);
check('KPI aprovados no mês = 1', $('kpi-aprovados').textContent === '1', $('kpi-aprovados').textContent);
check('KPI novos no mês = 6', $('kpi-novos').textContent === '6', $('kpi-novos').textContent);
check('KPI taxa do mês 50%', $('kpi-taxa').textContent.includes('50%'), $('kpi-taxa').textContent);
check('sem gráfico de linhas no dashboard', !d.querySelector('#secao-dashboard .spark'));
check('relatório fora do dashboard', !d.querySelector('#secao-dashboard #tbody-relatorio'));
check('gráfico com 6 barras (últimos 6 meses)', d.querySelectorAll('#grafico-barras .barra').length === 6);
check('relatório com 6 meses', d.querySelectorAll('#tbody-relatorio tr').length === 6);
check('relatório total criados = 14', $('relatorio-total').textContent.includes('14'), $('relatorio-total').textContent);
check('relatório total valor aprovado confere', $('relatorio-total').textContent.replace(/\u00a0/g,' ').includes('16.910,00'), $('relatorio-total').textContent);
check('gráfico soma bate com relatório', $('grafico-total').textContent.replace(/\u00a0/g,' ').includes('16.910,00'), $('grafico-total').textContent);
check('donut total = 14', $('donut-total').textContent === '14');
check('legenda com 4 status', d.querySelectorAll('#legenda-status li').length === 4);
check('recentes com 5 linhas', d.querySelectorAll('#tbody-recentes tr').length === 5);

// Gráficos interativos: tooltip na barra, no donut/legenda e nos pontos das linhas
const barraAtual = d.querySelectorAll('#grafico-barras .barra-col')[5];
barraAtual.dispatchEvent(new window.MouseEvent('mouseover', { bubbles: true, clientX: 100, clientY: 200 }));
check('tooltip da barra aparece', visible($('tooltip-grafico')));
check('tooltip da barra mostra valor e taxa', $('tooltip-grafico').textContent.includes('Valor aprovado') &&
  $('tooltip-grafico').textContent.includes('Taxa de aprovação'), $('tooltip-grafico').textContent);
const itemLegenda = [...d.querySelectorAll('#legenda-status li')].find(li => li.textContent.includes('Aprovado'));
itemLegenda.dispatchEvent(new window.MouseEvent('mouseover', { bubbles: true, clientX: 100, clientY: 200 }));
check('tooltip da legenda do donut', visible($('tooltip-grafico')) &&
  $('tooltip-grafico').textContent.includes('Aprovado') && $('tooltip-grafico').textContent.includes('% do total'),
  $('tooltip-grafico').textContent);
check('donut tem tooltip em cada fatia', [...d.querySelectorAll('.donut-parte')].every(c => c.hasAttribute('data-tooltip')));
const fatiaAprovado = d.querySelector('.parte-aprovado');
fatiaAprovado.dispatchEvent(new window.MouseEvent('mouseover', { bubbles: true, clientX: 100, clientY: 200 }));
check('mouse na cor da rosca mostra tooltip do status', visible($('tooltip-grafico')) &&
  $('tooltip-grafico').textContent.includes('Aprovado:'), $('tooltip-grafico').textContent);
check('centro da rosca muda para o status', $('donut-total').textContent === '7' &&
  $('donut-centro-rotulo').textContent === 'aprovado', $('donut-total').textContent + ' ' + $('donut-centro-rotulo').textContent);

// Aba Relatórios: histórico completo
check('aba Relatórios existe no menu', !!d.querySelector('[data-secao="relatorios"]'));
check('histórico completo tem os 14 orçamentos', d.querySelectorAll('#tbody-historico tr').length === 14,
  d.querySelectorAll('#tbody-historico tr').length);
check('histórico do mais novo para o mais antigo',
  d.querySelector('#tbody-historico tr').textContent.includes('#107') ||
  d.querySelector('#tbody-historico tr').textContent.includes('#106'),
  d.querySelector('#tbody-historico tr').textContent);
$('filtro-periodo').value = 'mes';
$('filtro-periodo').dispatchEvent(new window.Event('change', { bubbles: true }));
check('filtro mês atual mostra 6', d.querySelectorAll('#tbody-historico tr').length === 6,
  d.querySelectorAll('#tbody-historico tr').length);
$('filtro-periodo').value = 'todos';
$('filtro-status-rel').value = 'Aprovado';
$('filtro-status-rel').dispatchEvent(new window.Event('change', { bubbles: true }));
check('filtro aprovados no histórico mostra 7', d.querySelectorAll('#tbody-historico tr').length === 7);
$('filtro-status-rel').value = '';
$('filtro-status-rel').dispatchEvent(new window.Event('change', { bubbles: true }));
check('totais gerais do relatório', $('rel-total').textContent === '14' && $('rel-taxa').textContent === '70%');

// Navegação
for (const sec of ['funil', 'orcamentos', 'clientes', 'dashboard']) {
  d.querySelector(`.nav-item[data-secao="${sec}"]`).click();
  check('navegação para ' + sec, $('secao-' + sec).classList.contains('ativa') &&
    d.querySelectorAll('.secao.ativa').length === 1);
}

// Kanban: contagens por coluna
const col = s => d.querySelectorAll(`[data-coluna="${s}"] .cartao-kanban`).length;
check('kanban Aberto=2', col('Aberto') === 2, col('Aberto'));
check('kanban Enviado=2', col('Enviado') === 2);
check('kanban Aprovado=7', col('Aprovado') === 7);
check('kanban Recusado=3', col('Recusado') === 3);

// Mover com seta: #103 Aberto -> Enviado
d.querySelector('[data-mover="103|1"]').click();
check('seta avança status', col('Aberto') === 1 && col('Enviado') === 3);
check('toast confirma movimentação', visible($('toast')) && $('toast').textContent.includes('103'));
// Voltar
d.querySelector('[data-mover="103|-1"]').click();
check('seta volta status', col('Aberto') === 2 && col('Enviado') === 2);

// Drag and drop: #104 Aberto -> Aprovado
const cartao = d.querySelector('[data-arrastar="104"]');
cartao.dispatchEvent(new window.Event('dragstart', { bubbles: true }));
const colunaAprovado = d.querySelector('[data-coluna="Aprovado"]');
const drop = new window.Event('drop', { bubbles: true, cancelable: true });
colunaAprovado.dispatchEvent(drop);
check('arrastar e soltar move cartão', col('Aprovado') === 8 && col('Aberto') === 1,
  `aprovado=${col('Aprovado')} aberto=${col('Aberto')}`);

// Modal novo orçamento
$('btn-novo-orcamento').click();
check('modal abre', visible($('modal-fundo')));
check('modal mostra form orçamento', visible($('form-orcamento')));
check('modal esconde form cliente', !visible($('form-cliente')));
$('orc-cliente').value = '2';
$('orc-descricao').value = 'Teste automatizado <script>alert(1)</script>';
const digitarValor = txt => { $('orc-valor').value = txt; $('orc-valor').dispatchEvent(new window.Event('input', { bubbles: true })); };
digitarValor('1'); check('máscara: 1 vira R$ 0,01', $('orc-valor').value.replace(/\u00a0/g, ' ') === 'R$ 0,01', $('orc-valor').value);
digitarValor('123456'); check('máscara: 123456 vira R$ 1.234,56', $('orc-valor').value.replace(/\u00a0/g, ' ') === 'R$ 1.234,56', $('orc-valor').value);
digitarValor('abc'); check('máscara ignora letras e limpa', $('orc-valor').value === '');
digitarValor('123456');
submit($('form-orcamento'));
check('modal fecha após criar', !visible($('modal-fundo')));
check('orçamento criado vai ao funil Aberto', col('Aberto') === 2);
check('valor mascarado salvo certo no cartão', d.querySelector('#kanban').textContent.includes('1.234,56'));
check('descrição escapada (sem XSS)', !d.querySelector('#kanban script') &&
  d.querySelector('#kanban').innerHTML.includes('&lt;script&gt;'));

// Modal novo cliente
$('btn-novo-cliente').click();
check('modal cliente mostra form certo', visible($('form-cliente')) && !visible($('form-orcamento')));
$('cliente-nome').value = 'Cliente Teste QA';
const digitarTel = txt => { $('cliente-telefone').value = txt; $('cliente-telefone').dispatchEvent(new window.Event('input', { bubbles: true })); };
digitarTel('31971511486');
check('máscara telefone celular', $('cliente-telefone').value === '(31) 97151-1486', $('cliente-telefone').value);
digitarTel('3133334444');
check('máscara telefone fixo', $('cliente-telefone').value === '(31) 3333-4444', $('cliente-telefone').value);
digitarTel('31988887777');
submit($('form-cliente'));
check('cliente criado aparece', d.querySelector('#clientes-grade').textContent.includes('Cliente Teste QA'));
check('resumo de clientes atualizado', $('clientes-resumo').textContent.includes('5'));

// Fechar modal no X, no fundo e no Esc
$('btn-novo-cliente').click(); $('modal-fechar').click();
check('modal fecha no X', !visible($('modal-fundo')));
$('btn-novo-cliente').click();
$('modal-fundo').dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
check('modal fecha clicando fora', !visible($('modal-fundo')));
$('btn-novo-cliente').click();
d.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
check('modal fecha com Esc', !visible($('modal-fundo')));

// Desistir no meio não deixa sujeira: orçamento
$('btn-novo-orcamento').click();
$('orc-descricao').value = 'Rascunho que vou desistir';
digitarValor('999900');
$('modal-fechar').click();
$('btn-novo-orcamento').click();
check('reabrir orçamento vem limpo', $('orc-descricao').value === '' && $('orc-valor').value === '',
  $('orc-descricao').value + ' | ' + $('orc-valor').value);
$('orc-descricao').value = 'Outro rascunho';
d.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
$('btn-novo-orcamento').click();
check('fechar com Esc também limpa', $('orc-descricao').value === '');
$('modal-fechar').click();

// Desistir no meio não deixa sujeira: cliente
$('btn-novo-cliente').click();
$('cliente-nome').value = 'Cliente Rascunho';
digitarTel('31911112222');
$('modal-fundo').dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
$('btn-novo-cliente').click();
check('reabrir cliente vem limpo', $('cliente-nome').value === '' && $('cliente-telefone').value === '',
  $('cliente-nome').value + ' | ' + $('cliente-telefone').value);
$('modal-fechar').click();

// Busca global
$('busca-global').value = 'vidraçaria';
$('busca-global').dispatchEvent(new window.Event('input', { bubbles: true }));
check('busca filtra clientes', d.querySelectorAll('#clientes-grade .cliente-card').length === 1);
$('busca-global').value = 'zzz-nada';
$('busca-global').dispatchEvent(new window.Event('input', { bubbles: true }));
check('busca sem resultado mostra vazio', d.querySelector('#clientes-grade').textContent.includes('Nenhum cliente'));
$('busca-global').value = '';
$('busca-global').dispatchEvent(new window.Event('input', { bubbles: true }));

// Filtro de status
$('filtro-status').value = 'Aprovado';
$('filtro-status').dispatchEvent(new window.Event('change', { bubbles: true }));
check('filtro Aprovado mostra 8', d.querySelectorAll('#tbody-orcamentos tr').length === 8,
  d.querySelectorAll('#tbody-orcamentos tr').length);
$('filtro-status').value = '';
$('filtro-status').dispatchEvent(new window.Event('change', { bubbles: true }));

// Excluir orçamento e cliente (modal de confirmação próprio)
const antes = d.querySelectorAll('#tbody-orcamentos tr').length;
d.querySelector('#tbody-orcamentos [data-excluir-orc]').click();
check('modal de confirmação abre', visible($('confirm-fundo')));
check('aviso de exclusão de orçamento aparece', $('confirm-texto').textContent.includes('Excluir o orçamento'),
  $('confirm-texto').textContent);
$('confirm-cancelar').click();
check('cancelar fecha e não exclui orçamento',
  !visible($('confirm-fundo')) && d.querySelectorAll('#tbody-orcamentos tr').length === antes);
d.querySelector('#tbody-orcamentos [data-excluir-orc]').click();
$('confirm-excluir').click();
check('excluir orçamento confirmado', d.querySelectorAll('#tbody-orcamentos tr').length === antes - 1);

// Cliente com orçamentos: avisa a quantidade, cancelar mantém, confirmar apaga junto
const orcsAntes = d.querySelectorAll('#tbody-orcamentos tr').length;
const clientesAntes = d.querySelectorAll('#clientes-grade .cliente-card').length;
[...d.querySelectorAll('#clientes-grade .cliente-card')]
  .find(c => c.textContent.includes('Vidraçaria Exemplo'))
  .querySelector('[data-excluir-cliente]').click();
check('aviso diz quantos orçamentos o cliente tem', /tem \d+ orçamento/.test($('confirm-texto').textContent),
  $('confirm-texto').textContent);
const qtdAvisada = Number($('confirm-texto').textContent.match(/tem (\d+) orçamento/)[1]);
$('confirm-cancelar').click();
check('cancelar mantém cliente e orçamentos',
  d.querySelectorAll('#clientes-grade .cliente-card').length === clientesAntes &&
  d.querySelectorAll('#tbody-orcamentos tr').length === orcsAntes);
[...d.querySelectorAll('#clientes-grade .cliente-card')]
  .find(c => c.textContent.includes('Vidraçaria Exemplo'))
  .querySelector('[data-excluir-cliente]').click();
$('confirm-excluir').click();
check('confirmar exclui o cliente', d.querySelectorAll('#clientes-grade .cliente-card').length === clientesAntes - 1);
check('orçamentos do cliente somem junto (sem órfão)',
  d.querySelectorAll('#tbody-orcamentos tr').length === orcsAntes - qtdAvisada &&
  !d.querySelector('#tbody-orcamentos').textContent.includes('cliente removido'),
  `antes=${orcsAntes} avisada=${qtdAvisada} depois=${d.querySelectorAll('#tbody-orcamentos tr').length}`);

// Persistência
const salvo = JSON.parse(window.localStorage.getItem('demo-orcamentos-bruno-v3'));
check('dados persistem no localStorage', !!salvo && Array.isArray(salvo.orcamentos));

// Restaurar e sair
$('btn-reset').click();
check('restaurar volta ao seed', $('donut-total').textContent === '14' && col('Aberto') === 2);
$('btn-sair').click();
check('sair volta ao login', visible($('tela-login')) && !visible($('app')));

console.log(`\nTOTAL: ${pass} passaram, ${fail} falharam`);
process.exit(fail ? 1 : 0);
