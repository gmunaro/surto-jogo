// Lê versao.json (regravado a cada publicação) e preenche a versão, o tamanho
// e o sha256 dos downloads e o link do teste da Play. Sem JS ou sem o arquivo,
// a página segue com os links estáveis das Releases.
(function () {
  "use strict";

  function formataTamanho(bytes) {
    var mb = bytes / (1024 * 1024);
    return mb.toLocaleString("pt-BR", { maximumFractionDigits: 1 }) + " MB";
  }

  function formataData(iso) {
    var p = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || "");
    return p ? p[3] + "/" + p[2] + "/" + p[1] : "";
  }

  function preenche(seletor, texto) {
    document.querySelectorAll(seletor).forEach(function (el) {
      el.textContent = texto;
    });
  }

  function mostraLinha(seletor, texto) {
    document.querySelectorAll(seletor).forEach(function (linha) {
      var valor = linha.querySelector("dd");
      if (valor) valor.textContent = texto;
      linha.hidden = false;
    });
  }

  function aplica(v) {
    var versao = Number(v.versao_cliente);
    if (versao > 0) {
      preenche("[data-v=versao]", String(versao));
      preenche("[data-v=commit]", String(v.commit || "").slice(0, 8));
      preenche("[data-v=data]", formataData(v.data));
      document.querySelectorAll("[data-versao-com]").forEach(function (el) { el.hidden = false; });
      document.querySelectorAll("[data-versao-sem]").forEach(function (el) { el.hidden = true; });
    }

    var arquivos = v.arquivos || {};
    ["windows", "apk"].forEach(function (chave) {
      var a = arquivos[chave] || {};
      var bytes = Number(a.bytes);
      if (bytes > 0) mostraLinha("[data-tamanho=" + chave + "]", formataTamanho(bytes));
      if (typeof a.sha256 === "string" && /^[0-9a-fA-F]{64}$/.test(a.sha256)) {
        mostraLinha("[data-sha=" + chave + "]", a.sha256.toLowerCase());
      }
    });

    var play = typeof v.play_teste === "string" ? v.play_teste.trim() : "";
    if (/^https:\/\//.test(play)) {
      document.querySelectorAll("[data-play-link]").forEach(function (el) {
        el.href = play;
        el.hidden = false;
      });
      document.querySelectorAll("[data-play-sem]").forEach(function (el) { el.hidden = true; });
    }
  }

  if (!window.fetch) return;
  fetch("versao.json?t=" + Date.now(), { cache: "no-store" })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (v) { if (v) aplica(v); })
    .catch(function () { /* fica o texto sem JS */ });
})();
