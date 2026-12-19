// Sistema de Orçamentos — JavaScript/jQuery como melhoria progressiva.
// Sem JavaScript (ou sem o CDN do jQuery), busca e formulários seguem funcionando no servidor.
(function () {
  "use strict";

  // Confirmação antes de excluir (formulários com data-confirmar)
  document.querySelectorAll("form[data-confirmar]").forEach(function (form) {
    form.addEventListener("submit", function (evento) {
      if (!window.confirm(form.getAttribute("data-confirmar"))) {
        evento.preventDefault();
      }
    });
  });

  // Filtro instantâneo da tabela enquanto digita (jQuery, com fallback simples)
  var campoBusca = document.querySelector("[data-busca-tabela]");
  var tabela = document.querySelector("[data-tabela]");
  if (campoBusca && tabela) {
    var filtrar = function () {
      var termo = campoBusca.value.trim().toLowerCase();
      tabela.querySelectorAll("tbody tr").forEach(function (linha) {
        linha.style.display =
          termo === "" || linha.textContent.toLowerCase().indexOf(termo) !== -1 ? "" : "none";
      });
    };
    if (window.jQuery) {
      window.jQuery(campoBusca).on("input", filtrar);
    } else {
      campoBusca.addEventListener("input", filtrar);
    }
  }

  // Campo de valor: máscara de moeda enquanto digita (R$ 1.234,56)
  document.querySelectorAll("[data-campo-valor]").forEach(function (campoValor) {
    var formatar = function () {
      var digitos = campoValor.value.replace(/\D/g, "").slice(0, 13);
      campoValor.value = digitos
        ? (Number(digitos) / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })
        : "";
    };
    campoValor.addEventListener("input", formatar);
    if (campoValor.value) formatar();
  });

  // Máscara de telefone: (31) 97151-1486 enquanto digita
  document.querySelectorAll("[data-campo-telefone]").forEach(function (campo) {
    var formatarTelefone = function () {
      var d = campo.value.replace(/\D/g, "").slice(0, 11);
      if (!d) { campo.value = ""; return; }
      var formatado = "(" + d.slice(0, 2);
      if (d.length > 2) {
        var resto = d.slice(2);
        var corte = resto.length > 8 ? 5 : 4;
        formatado += ") " + resto.slice(0, corte) + (resto.length > corte ? "-" + resto.slice(corte) : "");
      }
      campo.value = formatado;
    };
    campo.addEventListener("input", formatarTelefone);
    if (campo.value) formatarTelefone();
  });

  // Botão de visualizar/ocultar senha
  document.querySelectorAll("[data-ver-senha]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var campo = document.getElementById(btn.getAttribute("data-ver-senha"));
      if (!campo) return;
      var mostrar = campo.type === "password";
      campo.type = mostrar ? "text" : "password";
      btn.setAttribute("aria-pressed", String(mostrar));
      btn.setAttribute("aria-label", mostrar ? "Ocultar senha" : "Mostrar senha");
      campo.focus();
    });
  });
})();
