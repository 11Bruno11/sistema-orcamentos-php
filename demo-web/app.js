// Demo interativa no navegador — espelho visual da versão real PHP/MySQL.
// Dados fictícios, salvos apenas no localStorage do visitante.
(function () {
  "use strict";
  var CHAVE = "demo-orcamentos-bruno-v3";
  var STATUS = ["Aberto", "Enviado", "Aprovado", "Recusado"];
  var CORES = { Aberto: "#38bdf8", Enviado: "#fbbf24", Aprovado: "#34d399", Recusado: "#fb7185" };
  var dataMesesAtras = function (meses, dia) {
    var d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - meses);
    d.setDate(Math.min(dia || 10, 28));
    return d.toISOString().slice(0, 10);
  };
  var SEED = {
    clientes: [
      { id: 1, nome: "Vidraçaria Exemplo", telefone: "(31) 99999-0001" },
      { id: 2, nome: "Marcenaria Modelo", telefone: "(31) 99999-0002" },
      { id: 3, nome: "Serralheria Demonstração", telefone: "(31) 99999-0003" },
      { id: 4, nome: "Marmoraria Ilustrativa", telefone: "(31) 99999-0004" }
    ],
    orcamentos: [
      { id: 90, clienteId: 1, descricao: "Fechamento de varanda em vidro", valor: 2400, status: "Aprovado", criadoEm: dataMesesAtras(5, 8) },
      { id: 91, clienteId: 2, descricao: "Cozinha planejada completa", valor: 8900, status: "Recusado", criadoEm: dataMesesAtras(5, 20) },
      { id: 92, clienteId: 3, descricao: "Grade de proteção para janela", valor: 1350, status: "Aprovado", criadoEm: dataMesesAtras(4, 12) },
      { id: 93, clienteId: 4, descricao: "Pia de mármore para banheiro", valor: 1980, status: "Aprovado", criadoEm: dataMesesAtras(3, 6) },
      { id: 94, clienteId: 2, descricao: "Estante sob medida do escritório", valor: 2750, status: "Aprovado", criadoEm: dataMesesAtras(3, 18) },
      { id: 95, clienteId: 3, descricao: "Portão social em alumínio", valor: 2200, status: "Recusado", criadoEm: dataMesesAtras(2, 9) },
      { id: 96, clienteId: 1, descricao: "Porta de vidro para loja", valor: 3600, status: "Aprovado", criadoEm: dataMesesAtras(2, 22) },
      { id: 105, clienteId: 4, descricao: "Bancada de granito para cozinha", valor: 2980, status: "Aprovado", criadoEm: dataMesesAtras(1, 14) },
      { id: 101, clienteId: 1, descricao: "Box de vidro temperado 8mm", valor: 1850, status: "Aprovado", criadoEm: dataMesesAtras(0, 3) },
      { id: 102, clienteId: 2, descricao: "Guarda-roupa planejado 3 portas", valor: 4200, status: "Enviado", criadoEm: dataMesesAtras(0, 5) },
      { id: 103, clienteId: 3, descricao: "Portão basculante com motor", valor: 3600, status: "Aberto", criadoEm: dataMesesAtras(0, 7) },
      { id: 104, clienteId: 1, descricao: "Espelho bisotado sala de estar", valor: 740, status: "Aberto", criadoEm: dataMesesAtras(0, 9) },
      { id: 106, clienteId: 2, descricao: "Painel ripado para sala de TV", valor: 1675, status: "Enviado", criadoEm: dataMesesAtras(0, 11) },
      { id: 107, clienteId: 3, descricao: "Cobertura metálica da garagem", valor: 5400, status: "Recusado", criadoEm: dataMesesAtras(0, 12) }
    ],
    proxCliente: 5, proxOrcamento: 108
  };
  var clonar = function (o) { return JSON.parse(JSON.stringify(o)); };
  var dados;
  try { dados = JSON.parse(localStorage.getItem(CHAVE)) || clonar(SEED); }
  catch (e) { dados = clonar(SEED); }

  var $ = function (id) { return document.getElementById(id); };
  var moeda = function (v) { return v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" }); };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var cliente = function (id) { return dados.clientes.find(function (x) { return x.id === id; }); };
  var iniciais = function (nome) { return nome.split(/\s+/).slice(0, 2).map(function (p) { return p[0]; }).join("").toUpperCase(); };
  function salvar() { try { localStorage.setItem(CHAVE, JSON.stringify(dados)); } catch (e) {} }
  function toast(msg) {
    var t = $("toast"); t.textContent = msg; t.hidden = false;
    clearTimeout(t._timer); t._timer = setTimeout(function () { t.hidden = true; }, 2600);
  }
  function celulaCliente(id) {
    var c = cliente(id);
    if (!c) return '<span class="descricao-celula">(cliente removido)</span>';
    return '<span class="cliente-celula"><span class="avatar c' + (c.id % 4) + '">' + iniciais(c.nome) + "</span>" + esc(c.nome) + "</span>";
  }
  function linhaOrcamento(o) {
    return "<tr><td><strong>#" + o.id + '</strong><div class="descricao-celula">' + esc(o.descricao) + "</div></td><td>" +
      celulaCliente(o.clienteId) + "</td><td><strong>" + moeda(o.valor) + '</strong></td>' +
      '<td><span class="status status-' + o.status + '">' + o.status + "</span></td>" +
      '<td><button class="btn-mini" data-excluir-orc="' + o.id + '" type="button">Excluir</button></td></tr>';
  }

  function render() {
    var busca = $("busca-global").value.trim().toLowerCase();
    var combina = function (o) {
      if (!busca) return true;
      var c = cliente(o.clienteId);
      return o.descricao.toLowerCase().includes(busca) || (c && c.nome.toLowerCase().includes(busca)) || String(o.id).includes(busca);
    };
    var abertos = dados.orcamentos.filter(function (o) { return o.status === "Aberto" || o.status === "Enviado"; });
    var aprovados = dados.orcamentos.filter(function (o) { return o.status === "Aprovado"; });
    var mesAtual = new Date().toISOString().slice(0, 7);
    var doMesAtual = dados.orcamentos.filter(function (o) { return (o.criadoEm || "").slice(0, 7) === mesAtual; });
    var aprovMesAtual = doMesAtual.filter(function (o) { return o.status === "Aprovado"; });
    var recusMesAtual = doMesAtual.filter(function (o) { return o.status === "Recusado"; }).length;
    var nomeMesAtual = new Date().toLocaleDateString("pt-BR", { month: "long", year: "numeric" });
    $("dashboard-sub").textContent = "Resumo de " + nomeMesAtual + " e do que está recente.";
    $("kpi-valor").textContent = moeda(abertos.reduce(function (s, o) { return s + o.valor; }, 0));
    $("kpi-valor-nota").textContent = abertos.length + " orçamento(s) esperando retorno";
    $("kpi-abertos").textContent = abertos.length;
    $("kpi-abertos-nota").textContent = doMesAtual.filter(function (o) { return o.status === "Aberto" || o.status === "Enviado"; }).length + " criado(s) neste mês";
    $("kpi-aprovados").textContent = aprovMesAtual.length;
    $("kpi-aprovados-nota").textContent = moeda(aprovMesAtual.reduce(function (s, o) { return s + o.valor; }, 0)) + " aprovado no mês";
    $("kpi-taxa").textContent = (aprovMesAtual.length + recusMesAtual)
      ? Math.round(aprovMesAtual.length / (aprovMesAtual.length + recusMesAtual) * 100) + "% de aprovação no mês"
      : "sem fechamento no mês ainda";
    $("kpi-novos").textContent = doMesAtual.length;
    $("kpi-novos-nota").textContent = moeda(doMesAtual.reduce(function (s, o) { return s + o.valor; }, 0)) + " em propostas no mês";

    // Últimos 6 meses calculados dos orçamentos de verdade (gráfico + relatório)
    var NOMES_MES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
    var mesesRelatorio = [];
    for (var mi = 5; mi >= 0; mi--) {
      var ref = new Date(); ref.setDate(1); ref.setMonth(ref.getMonth() - mi);
      var chaveMes = ref.toISOString().slice(0, 7);
      var doMes = dados.orcamentos.filter(function (o) { return (o.criadoEm || "").slice(0, 7) === chaveMes; });
      var aprovMes = doMes.filter(function (o) { return o.status === "Aprovado"; });
      var recusMes = doMes.filter(function (o) { return o.status === "Recusado"; }).length;
      mesesRelatorio.push({
        rotulo: NOMES_MES[ref.getMonth()] + "/" + String(ref.getFullYear()).slice(2),
        criados: doMes.length, aprovados: aprovMes.length, recusados: recusMes,
        valorAprovado: aprovMes.reduce(function (s, o) { return s + o.valor; }, 0),
        valorAberto: doMes.filter(function (o) { return o.status === "Aberto" || o.status === "Enviado"; })
          .reduce(function (s, o) { return s + o.valor; }, 0),
        taxa: (aprovMes.length + recusMes) ? Math.round(aprovMes.length / (aprovMes.length + recusMes) * 100) + "%" : "—"
      });
    }
    var valores = mesesRelatorio.map(function (m) { return m.valorAprovado; });
    var max = Math.max.apply(null, valores.concat([1]));
    var totalPeriodo = valores.reduce(function (s, v) { return s + v; }, 0);
    $("grafico-total").textContent = moeda(totalPeriodo) + " aprovado no período";
    $("grafico-barras").innerHTML = mesesRelatorio.map(function (m, i) {
      var v = m.valorAprovado;
      var dicaBarra = m.rotulo + "\nValor aprovado: " + moeda(v) + "\nCriados: " + m.criados + " · Aprovados: " + m.aprovados + " · Recusados: " + m.recusados + "\nTaxa de aprovação: " + m.taxa;
      return '<div class="barra-col" tabindex="0" data-tooltip="' + esc(dicaBarra) + '"><span class="barra-valor">' + (v >= 1000 ? "R$ " + (v / 1000).toFixed(1).replace(".", ",") + "k" : moeda(v)) +
        '</span><div class="barra' + (i === mesesRelatorio.length - 1 ? " destaque" : "") + '" style="height:' + Math.max(6, v / max * 72) + '%"></div><small>' + m.rotulo + "</small></div>";
    }).join("");
    $("tbody-relatorio").innerHTML = mesesRelatorio.map(function (m) {
      return "<tr><td><strong>" + m.rotulo + "</strong></td><td>" + m.criados + "</td><td>" + m.aprovados +
        "</td><td>" + m.recusados + "</td><td><strong>" + moeda(m.valorAprovado) + "</strong></td><td>" + m.taxa + "</td></tr>";
    }).join("");
    var totCriados = mesesRelatorio.reduce(function (s, m) { return s + m.criados; }, 0);
    var totAprov = mesesRelatorio.reduce(function (s, m) { return s + m.aprovados; }, 0);
    var totRecus = mesesRelatorio.reduce(function (s, m) { return s + m.recusados; }, 0);
    $("relatorio-total").innerHTML = "<tr><td><strong>Total 6 meses</strong></td><td><strong>" + totCriados + "</strong></td><td><strong>" +
      totAprov + "</strong></td><td><strong>" + totRecus + "</strong></td><td><strong>" + moeda(totalPeriodo) + "</strong></td><td><strong>" +
      ((totAprov + totRecus) ? Math.round(totAprov / (totAprov + totRecus) * 100) + "%" : "—") + "</strong></td></tr>";

    // Donut por status
    var total = dados.orcamentos.length || 1;
    var circ = 2 * Math.PI * 48, acumulado = 0;
    STATUS.forEach(function (s) {
      var qtd = dados.orcamentos.filter(function (o) { return o.status === s; }).length;
      var parte = document.querySelector(".parte-" + s.toLowerCase());
      var fracao = qtd / total;
      parte.style.strokeDasharray = (fracao * circ) + " " + circ;
      parte.style.strokeDashoffset = -acumulado * circ;
      var valorStatus = dados.orcamentos.filter(function (o) { return o.status === s; })
        .reduce(function (soma, o) { return soma + o.valor; }, 0);
      parte.setAttribute("data-tooltip", s + ": " + qtd + " orçamento(s) · " + Math.round(fracao * 100) + "% do total\nValor somado: " + moeda(valorStatus));
      parte.dataset.rotuloCentro = s;
      parte.dataset.valorCentro = qtd;
      acumulado += fracao;
    });
    $("donut-total").textContent = dados.orcamentos.length;
    $("legenda-status").innerHTML = STATUS.map(function (s) {
      var qtd = dados.orcamentos.filter(function (o) { return o.status === s; }).length;
      var valorLegenda = dados.orcamentos.filter(function (o) { return o.status === s; })
        .reduce(function (soma, o) { return soma + o.valor; }, 0);
      var dicaLegenda = s + "\n" + qtd + " orçamento(s) · " + Math.round(qtd / total * 100) + "% do total\nValor: " + moeda(valorLegenda);
      return '<li tabindex="0" data-status-legenda="' + s + '" data-qtd-legenda="' + qtd + '" data-tooltip="' + esc(dicaLegenda) + '"><span class="ponto" style="background:' + CORES[s] + '"></span>' + s + "<b>" + qtd + "</b></li>";
    }).join("");

    var porDataDesc = function (a, b) { return (b.criadoEm || "").localeCompare(a.criadoEm || "") || b.id - a.id; };
    var dataBR = function (iso) { return iso ? iso.slice(8, 10) + "/" + iso.slice(5, 7) + "/" + iso.slice(0, 4) : "—"; };
    $("tbody-recentes").innerHTML = dados.orcamentos.filter(combina).slice().sort(porDataDesc).slice(0, 5).map(function (o) {
      return "<tr><td><strong>#" + o.id + '</strong><div class="descricao-celula">' + esc(o.descricao) + "</div></td><td>" +
        celulaCliente(o.clienteId) + "</td><td>" + dataBR(o.criadoEm) + "</td><td><strong>" + moeda(o.valor) + '</strong></td>' +
        '<td><span class="status status-' + o.status + '">' + o.status + "</span></td>" +
        '<td><button class="btn-mini" data-excluir-orc="' + o.id + '" type="button">Excluir</button></td></tr>';
    }).join("") || '<tr><td class="vazio" colspan="6">Nenhum orçamento encontrado.</td></tr>';

    // Precisam de atenção: abertos/enviados mais antigos primeiro
    var atencao = abertos.slice().sort(function (a, b) { return (a.criadoEm || "").localeCompare(b.criadoEm || ""); }).slice(0, 5);
    $("lista-atencao").innerHTML = atencao.map(function (o) {
      var c = cliente(o.clienteId);
      return '<div class="atencao-item"><span class="status status-' + o.status + '">' + o.status + "</span>" +
        "<div><strong>#" + o.id + " · " + esc(o.descricao) + "</strong><small>" + esc(c ? c.nome : "Cliente removido") +
        " · desde " + dataBR(o.criadoEm) + "</small></div><strong>" + moeda(o.valor) + "</strong></div>";
    }).join("") || '<p class="vazio">Nada esperando retorno. Tudo em dia.</p>';

    // Relatórios: totais gerais + histórico completo filtrável
    var recusadosTotal = dados.orcamentos.filter(function (o) { return o.status === "Recusado"; }).length;
    var valorAprovadoTotal = aprovados.reduce(function (s, o) { return s + o.valor; }, 0);
    $("rel-total").textContent = dados.orcamentos.length;
    $("rel-valor-aprovado").textContent = moeda(valorAprovadoTotal);
    $("rel-aprovados-nota").textContent = aprovados.length + " orçamento(s) aprovado(s)";
    $("rel-taxa").textContent = (aprovados.length + recusadosTotal)
      ? Math.round(aprovados.length / (aprovados.length + recusadosTotal) * 100) + "%" : "—";
    $("rel-ticket").textContent = moeda(aprovados.length ? valorAprovadoTotal / aprovados.length : 0);
    var periodo = $("filtro-periodo").value, statusRel = $("filtro-status-rel").value;
    var limiteMes = null;
    if (periodo !== "todos") {
      var refLimite = new Date(); refLimite.setDate(1);
      refLimite.setMonth(refLimite.getMonth() - (periodo === "mes" ? 0 : Number(periodo) - 1));
      limiteMes = refLimite.toISOString().slice(0, 7);
    }
    var historico = dados.orcamentos.filter(function (o) {
      return combina(o) && (!statusRel || o.status === statusRel) &&
        (!limiteMes || (o.criadoEm || "").slice(0, 7) >= limiteMes);
    }).slice().sort(porDataDesc);
    $("historico-resumo").textContent = historico.length + " de " + dados.orcamentos.length + " orçamento(s) no filtro atual";
    $("tbody-historico").innerHTML = historico.map(function (o) {
      return "<tr><td>" + dataBR(o.criadoEm) + "</td><td><strong>#" + o.id + '</strong><div class="descricao-celula">' +
        esc(o.descricao) + "</div></td><td>" + celulaCliente(o.clienteId) + "</td><td><strong>" + moeda(o.valor) +
        '</strong></td><td><span class="status status-' + o.status + '">' + o.status + "</span></td></tr>";
    }).join("") || '<tr><td class="vazio" colspan="5">Nenhum orçamento nesse filtro.</td></tr>';
    $("historico-total").innerHTML = "<tr><td colspan=\"3\"><strong>Total do filtro</strong></td><td><strong>" +
      moeda(historico.reduce(function (s, o) { return s + o.valor; }, 0)) + "</strong></td><td></td></tr>";

    // Kanban
    $("kanban").innerHTML = STATUS.map(function (s) {
      var lista = dados.orcamentos.filter(function (o) { return o.status === s && combina(o); });
      var soma = lista.reduce(function (acc, o) { return acc + o.valor; }, 0);
      var idx = STATUS.indexOf(s);
      var cartoes = lista.map(function (o) {
        var c = cliente(o.clienteId);
        return '<article class="cartao-kanban" draggable="true" data-arrastar="' + o.id + '">' +
          '<span class="num">ORÇAMENTO #' + o.id + "</span><h4>" + esc(o.descricao) + "</h4>" +
          '<div class="cartao-rodape">' + (c ? '<span class="avatar c' + (c.id % 4) + '" style="width:32px;height:32px;font-size:.75rem">' + iniciais(c.nome) + "</span>" : "") +
          '<span class="descricao-celula">' + esc(c ? c.nome : "—") + '</span><span class="valor">' + moeda(o.valor) + "</span></div>" +
          '<div class="setas"><button type="button" data-mover="' + o.id + '|-1"' + (idx === 0 ? " disabled" : "") + ">← Voltar</button>" +
          '<button type="button" data-mover="' + o.id + '|1"' + (idx === STATUS.length - 1 ? " disabled" : "") + ">Avançar →</button></div></article>";
      }).join("");
      return '<div class="coluna" data-coluna="' + s + '"><div class="coluna-topo"><span class="ponto" style="background:' + CORES[s] +
        '"></span><h3>' + s + '</h3><span class="qtd">' + lista.length + '</span></div><p class="coluna-total">' + moeda(soma) + "</p>" +
        (cartoes || '<p class="coluna-vazia">Nenhum orçamento aqui.<br>Arraste um cartão para esta etapa.</p>') + "</div>";
    }).join("");

    // Tabela de orçamentos
    var filtro = $("filtro-status").value;
    var orcs = dados.orcamentos.filter(function (o) { return (!filtro || o.status === filtro) && combina(o); });
    $("tbody-orcamentos").innerHTML = orcs.slice().reverse().map(linhaOrcamento).join("") ||
      '<tr><td class="vazio" colspan="5">Nenhum orçamento com esse filtro.</td></tr>';

    // Clientes
    var clientes = dados.clientes.filter(function (c) { return !busca || c.nome.toLowerCase().includes(busca); });
    $("clientes-resumo").textContent = dados.clientes.length + " clientes cadastrados na demo.";
    $("clientes-grade").innerHTML = clientes.map(function (c) {
      var lista = dados.orcamentos.filter(function (o) { return o.clienteId === c.id; });
      var soma = lista.filter(function (o) { return o.status === "Aprovado"; }).reduce(function (s, o) { return s + o.valor; }, 0);
      return '<article class="card cliente-card"><span class="avatar c' + (c.id % 4) + '">' + iniciais(c.nome) + "</span><h3>" + esc(c.nome) +
        '</h3><p class="sub">' + esc(c.telefone || "Sem telefone") + '</p><div class="cliente-stats"><div><strong>' + lista.length +
        "</strong><small>orçamentos</small></div><div><strong>" + moeda(soma) + '</strong><small>aprovado</small></div></div>' +
        '<div class="cliente-acoes"><button class="btn-mini" data-orc-para="' + c.id + '" type="button">+ Orçamento</button>' +
        '<button class="btn-mini" data-excluir-cliente="' + c.id + '" type="button">Excluir</button></div></article>';
    }).join("") || '<p class="vazio">Nenhum cliente encontrado.</p>';

    $("orc-cliente").innerHTML = dados.clientes.map(function (c) {
      return '<option value="' + c.id + '">' + esc(c.nome) + "</option>";
    }).join("") || '<option value="">Cadastre um cliente primeiro</option>';
    salvar();
  }


  // Contagem animada dos KPIs ao entrar na seção. O render() já escreveu o
  // valor final no textContent; a animação só roda nos frames seguintes
  // (requestAnimationFrame) e sempre termina no valor exato original.
  function animarNumeros(secao) {
    var ids = secao === "dashboard" ? ["kpi-valor", "kpi-abertos", "kpi-aprovados", "kpi-novos"]
      : secao === "relatorios" ? ["rel-total", "rel-valor-aprovado", "rel-taxa", "rel-ticket"] : [];
    if (!ids.length || !window.requestAnimationFrame) return;
    ids.forEach(function (id) {
      var el = $(id); if (!el) return;
      var final = el.textContent.trim(), alvo = null, formatar = null;
      if (final.indexOf("R$") === 0) {
        alvo = parseFloat(final.replace(/[^0-9,]/g, "").replace(",", "."));
        formatar = function (v) { return moeda(v); };
      } else if (/^\d+%$/.test(final)) {
        alvo = parseInt(final, 10);
        formatar = function (v) { return Math.round(v) + "%"; };
      } else if (/^\d+$/.test(final)) {
        alvo = parseInt(final, 10);
        formatar = function (v) { return String(Math.round(v)); };
      }
      if (alvo === null || !isFinite(alvo) || alvo === 0) return;
      var token = (el._animToken = (el._animToken || 0) + 1), inicio = null, duracao = 700;
      var passo = function (agora) {
        if (el._animToken !== token) return;
        if (inicio === null) inicio = agora;
        var t = Math.min(1, (agora - inicio) / duracao), suave = 1 - Math.pow(1 - t, 3);
        el.textContent = t < 1 ? formatar(alvo * suave) : final;
        if (t < 1) window.requestAnimationFrame(passo);
      };
      window.requestAnimationFrame(passo);
    });
  }
  function irPara(secao) {
    document.body.dataset.secao = secao;
    document.querySelectorAll(".nav-item[data-secao]").forEach(function (b) { b.classList.toggle("ativo", b.dataset.secao === secao); });
    document.querySelectorAll(".secao").forEach(function (s) { s.classList.toggle("ativa", s.id === "secao-" + secao); });
    animarNumeros(secao);
    var ativo = document.querySelector(".nav-item.ativo[data-secao]");
    if (ativo && typeof ativo.scrollIntoView === "function") {
      try { ativo.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "smooth" }); } catch (e) {}
    }
  }
  function limparFormularios() { $("form-orcamento").reset(); $("form-cliente").reset(); }
  function abrirModal(tipo, clienteId) {
    limparFormularios();
    $("modal-fundo").hidden = false;
    $("form-orcamento").hidden = tipo !== "orcamento";
    $("form-cliente").hidden = tipo !== "cliente";
    $("modal-titulo").textContent = tipo === "orcamento" ? "Novo orçamento" : "Novo cliente";
    if (clienteId) $("orc-cliente").value = clienteId;
    var primeiro = (tipo === "orcamento" ? $("orc-descricao") : $("cliente-nome"));
    setTimeout(function () { primeiro.focus(); }, 60);
  }
  var acaoConfirmada = null;
  function pedirConfirmacao(texto, aoConfirmar) {
    $("confirm-texto").textContent = texto;
    acaoConfirmada = aoConfirmar;
    $("confirm-fundo").hidden = false;
    setTimeout(function () { $("confirm-cancelar").focus(); }, 60);
  }
  function fecharConfirmacao() { $("confirm-fundo").hidden = true; acaoConfirmada = null; }
  $("confirm-cancelar").addEventListener("click", fecharConfirmacao);
  $("confirm-fundo").addEventListener("click", function (ev) { if (ev.target === this) fecharConfirmacao(); });
  $("confirm-excluir").addEventListener("click", function () {
    var acao = acaoConfirmada; fecharConfirmacao(); if (acao) acao();
  });
  function fecharModal() { $("modal-fundo").hidden = true; limparFormularios(); }

  // Tooltip dos gráficos: segue o mouse e também abre no foco/toque
  (function () {
    var dica = $("tooltip-grafico");
    var mostrar = function (el, x, y) {
      dica.textContent = el.getAttribute("data-tooltip");
      dica.hidden = false;
      var largura = dica.offsetWidth, altura = dica.offsetHeight;
      dica.style.left = Math.max(8, Math.min(x + 14, window.innerWidth - largura - 8)) + "px";
      dica.style.top = Math.max(8, y - altura - 12) + "px";
    };
    var esconder = function () { dica.hidden = true; };
    document.addEventListener("mouseover", function (ev) {
      var el = ev.target.closest ? ev.target.closest("[data-tooltip]") : null;
      if (el) mostrar(el, ev.clientX, ev.clientY); else esconder();
    });
    document.addEventListener("mousemove", function (ev) {
      var el = ev.target.closest ? ev.target.closest("[data-tooltip]") : null;
      if (el && !dica.hidden) mostrar(el, ev.clientX, ev.clientY);
    });
    document.addEventListener("focusin", function (ev) {
      var el = ev.target.closest ? ev.target.closest("[data-tooltip]") : null;
      if (el) { var r = el.getBoundingClientRect(); mostrar(el, r.left + r.width / 2, r.top); }
    });
    document.addEventListener("focusout", esconder);
    document.addEventListener("click", function (ev) {
      var el = ev.target.closest ? ev.target.closest("[data-tooltip]") : null;
      if (el) mostrar(el, ev.clientX, ev.clientY); else esconder();
    });
  })();

  // Máscara de moeda: digita só números, formata R$ 1.234,56 em tempo real
  document.querySelectorAll("[data-campo-valor]").forEach(function (campo) {
    campo.addEventListener("input", function () {
      var digitos = campo.value.replace(/\D/g, "").slice(0, 13);
      campo.value = digitos ? (Number(digitos) / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" }) : "";
    });
  });

  // Máscara de telefone: (31) 97151-1486 enquanto digita
  document.querySelectorAll("[data-campo-telefone]").forEach(function (campo) {
    campo.addEventListener("input", function () {
      var d = campo.value.replace(/\D/g, "").slice(0, 11);
      if (!d) { campo.value = ""; return; }
      var formatado = "(" + d.slice(0, 2);
      if (d.length > 2) {
        var resto = d.slice(2);
        var corte = resto.length > 8 ? 5 : 4;
        formatado += ") " + resto.slice(0, corte) + (resto.length > corte ? "-" + resto.slice(corte) : "");
      }
      campo.value = formatado;
    });
  });

  // Botão de visualizar/ocultar senha
  document.querySelectorAll("[data-ver-senha]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var campo = $(btn.dataset.verSenha);
      var mostrar = campo.type === "password";
      campo.type = mostrar ? "text" : "password";
      btn.setAttribute("aria-pressed", String(mostrar));
      btn.setAttribute("aria-label", mostrar ? "Ocultar senha" : "Mostrar senha");
      campo.focus();
    });
  });

  $("form-login").addEventListener("submit", function (ev) {
    ev.preventDefault();
    if ($("login-email").value.trim() === "demo@exemplo.com" && $("login-senha").value === "demo1234") {
      $("tela-login").hidden = true; $("app").hidden = false; document.body.dataset.secao = "dashboard"; render(); animarNumeros("dashboard"); toast("Bem-vindo à demo do OrçaPro");
    } else { $("login-erro").hidden = false; }
  });
  $("btn-sair").addEventListener("click", function () { $("app").hidden = true; $("tela-login").hidden = false; document.body.dataset.secao = "login"; });
  $("btn-reset").addEventListener("click", function () { dados = clonar(SEED); render(); toast("Dados da demo restaurados"); });
  document.querySelectorAll(".nav-item[data-secao]").forEach(function (btn) {
    btn.addEventListener("click", function () { irPara(btn.dataset.secao); });
  });
  $("busca-global").addEventListener("input", render);
  $("filtro-status").addEventListener("change", render);
  $("filtro-periodo").addEventListener("change", render);
  $("filtro-status-rel").addEventListener("change", render);
  $("btn-exportar").addEventListener("click", function () {
    var linhas = [["data", "numero", "descricao", "cliente", "valor", "status"]];
    dados.orcamentos.slice().sort(function (a, b) { return (a.criadoEm || "").localeCompare(b.criadoEm || ""); })
      .forEach(function (o) {
        var c = cliente(o.clienteId);
        linhas.push([o.criadoEm || "", o.id, o.descricao, c ? c.nome : "", String(o.valor).replace(".", ","), o.status]);
      });
    var csv = linhas.map(function (l) {
      return l.map(function (v) { return '"' + String(v).replace(/"/g, '""') + '"'; }).join(";");
    }).join("\n");
    var a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" }));
    a.download = "historico-orcamentos.csv";
    a.click();
    URL.revokeObjectURL(a.href);
    toast("Histórico exportado em CSV");
  });
  // Centro da rosca mostra a cor sob o mouse
  document.addEventListener("mouseover", function (ev) {
    var fatia = ev.target.closest ? ev.target.closest(".donut-parte") : null;
    var item = ev.target.closest ? ev.target.closest("[data-status-legenda]") : null;
    if (fatia) { $("donut-total").textContent = fatia.dataset.valorCentro; $("donut-centro-rotulo").textContent = fatia.dataset.rotuloCentro.toLowerCase(); }
    else if (item) { $("donut-total").textContent = item.dataset.qtdLegenda; $("donut-centro-rotulo").textContent = item.dataset.statusLegenda.toLowerCase(); }
    else { $("donut-total").textContent = dados.orcamentos.length; $("donut-centro-rotulo").textContent = "orçamentos"; }
  });
  $("btn-novo-orcamento").addEventListener("click", function () { abrirModal("orcamento"); });
  $("btn-novo-cliente").addEventListener("click", function () { abrirModal("cliente"); });
  $("modal-fechar").addEventListener("click", fecharModal);
  $("modal-fundo").addEventListener("click", function (ev) { if (ev.target === this) fecharModal(); });
  document.addEventListener("keydown", function (ev) { if (ev.key === "Escape") { fecharModal(); fecharConfirmacao(); } });

  $("form-cliente").addEventListener("submit", function (ev) {
    ev.preventDefault();
    dados.clientes.push({ id: dados.proxCliente++, nome: $("cliente-nome").value.trim(), telefone: $("cliente-telefone").value.trim() });
    ev.target.reset(); fecharModal(); render(); irPara("clientes"); toast("Cliente cadastrado");
  });
  $("form-orcamento").addEventListener("submit", function (ev) {
    ev.preventDefault();
    if (!$("orc-cliente").value) return;
    dados.orcamentos.push({ id: dados.proxOrcamento++, clienteId: Number($("orc-cliente").value),
      descricao: $("orc-descricao").value.trim(), criadoEm: new Date().toISOString().slice(0, 10), valor: (Number($("orc-valor").value.replace(/\D/g, "")) || 0) / 100, status: "Aberto" });
    ev.target.reset(); fecharModal(); render(); irPara("funil"); toast("Orçamento criado no funil");
  });

  document.addEventListener("click", function (ev) {
    var novo = ev.target.closest("[data-novo-orcamento]");
    if (novo) abrirModal("orcamento");
    var ir = ev.target.closest("[data-ir]");
    if (ir) irPara(ir.dataset.ir);
    var para = ev.target.closest("[data-orc-para]");
    if (para) abrirModal("orcamento", para.dataset.orcPara);
    var mover = ev.target.closest("[data-mover]");
    if (mover && !mover.disabled) {
      var partes = mover.dataset.mover.split("|");
      var o = dados.orcamentos.find(function (x) { return x.id === Number(partes[0]); });
      var novoIdx = STATUS.indexOf(o.status) + Number(partes[1]);
      if (o && STATUS[novoIdx]) { o.status = STATUS[novoIdx]; render(); toast("Orçamento #" + o.id + " agora está " + o.status.toLowerCase()); }
    }
    var ec = ev.target.closest("[data-excluir-cliente]"), eo = ev.target.closest("[data-excluir-orc]");
    if (ec) {
      var idCliente = Number(ec.dataset.excluirCliente);
      var cli = cliente(idCliente);
      var qtd = dados.orcamentos.filter(function (o) { return o.clienteId === idCliente; }).length;
      var aviso = qtd
        ? "Excluir " + (cli ? cli.nome : "este cliente") + "? Ele tem " + qtd + " orçamento(s), que também serão excluídos. Essa ação não tem volta."
        : "Excluir " + (cli ? cli.nome : "este cliente") + "? Essa ação não tem volta.";
      pedirConfirmacao(aviso, function () {
        dados.orcamentos = dados.orcamentos.filter(function (o) { return o.clienteId !== idCliente; });
        dados.clientes = dados.clientes.filter(function (c) { return c.id !== idCliente; });
        render(); toast(qtd ? "Cliente e " + qtd + " orçamento(s) excluídos" : "Cliente excluído");
      });
    }
    if (eo) {
      var orc = dados.orcamentos.find(function (o) { return o.id === Number(eo.dataset.excluirOrc); });
      pedirConfirmacao("Excluir o orçamento #" + eo.dataset.excluirOrc + (orc ? " (" + orc.descricao + ")" : "") + "? Essa ação não tem volta.", function () {
        dados.orcamentos = dados.orcamentos.filter(function (o) { return o.id !== Number(eo.dataset.excluirOrc); });
        render(); toast("Orçamento excluído");
      });
    }
  });

  // Arrastar e soltar no funil
  var arrastando = null;
  document.addEventListener("dragstart", function (ev) {
    var cartao = ev.target.closest("[data-arrastar]");
    if (cartao) { arrastando = Number(cartao.dataset.arrastar); if (ev.dataTransfer) ev.dataTransfer.effectAllowed = "move"; }
  });
  document.addEventListener("dragover", function (ev) {
    var coluna = ev.target.closest("[data-coluna]");
    document.querySelectorAll(".coluna").forEach(function (c) { c.classList.toggle("arrastando-sobre", c === coluna); });
    if (coluna) ev.preventDefault();
  });
  document.addEventListener("drop", function (ev) {
    var coluna = ev.target.closest("[data-coluna]");
    if (coluna && arrastando) {
      ev.preventDefault();
      var o = dados.orcamentos.find(function (x) { return x.id === arrastando; });
      if (o && o.status !== coluna.dataset.coluna) {
        o.status = coluna.dataset.coluna; render();
        toast("Orçamento #" + o.id + " movido para " + o.status);
      }
    }
    arrastando = null;
    document.querySelectorAll(".coluna").forEach(function (c) { c.classList.remove("arrastando-sobre"); });
  });
})();
