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

  // Campo de valor: aceita digitação livre e formata ao sair do campo
  var campoValor = document.querySelector("[data-campo-valor]");
  if (campoValor) {
    campoValor.addEventListener("blur", function () {
      var texto = campoValor.value.replace(/[R$\s]/g, "");
      if (!texto) return;
      var numero = texto.indexOf(",") !== -1
        ? parseFloat(texto.replace(/\./g, "").replace(",", "."))
        : parseFloat(texto);
      if (!isNaN(numero)) {
        campoValor.value = numero.toLocaleString("pt-BR", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2
        });
      }
    });
  }
})();
