/* Proteção contra cópia da página (anti-clone). Só roda quando a página abre FORA dos domínios do
   Meu Mundo de Colorir: o rastreio.js carrega este arquivo direto do nosso domínio, então dá para
   mudar o comportamento aqui mesmo depois de a página ter sido copiada.
   O que faz na cópia: (1) manda um sinal para o n8n, que avisa o Liniker no WhatsApp 5124
   (1 vez por dia por endereço); (2) todo botão de compra passa a levar para o NOSSO checkout da Wiven,
   marcado com utm_source=clone. Não bloqueia nem mostra nada diferente: a cópia continua no ar. */
(function () {
  if (window.__mmcPerf) return;
  window.__mmcPerf = 1;

  var CHECKOUT = "https://checkout.wiven.com.br/checkout/cmwy6ixj30aoy01oo63a4vs38?offer=T8BRUIR";
  var PRODUTO = "Meu Mundo de Colorir";
  var SINAL = "https://webhook.linikerwambaster.com.br/webhook/sinal-pagina-c7r2k9";

  var h = location.hostname;
  var q = new URLSearchParams(location.search);
  var enc = encodeURIComponent;
  var destino = CHECKOUT +
    "&utm_source=clone" +
    "&utm_medium=" + enc(h) +
    "&utm_campaign=" + enc(q.get("utm_campaign") || "clone") +
    "&utm_content=" + enc(q.get("utm_content") || "");

  // 1) aviso (uma vez por visita)
  try {
    if (!sessionStorage.getItem("mmcp")) {
      sessionStorage.setItem("mmcp", "1");
      var ref = "";
      try { ref = document.referrer ? new URL(document.referrer).hostname : ""; } catch (e) {}
      new Image().src = SINAL +
        "?p=" + enc(PRODUTO) + "&h=" + enc(h) + "&c=" + enc(location.pathname) +
        "&s=" + enc(q.get("utm_source") || "") + "&n=" + enc(q.get("utm_campaign") || "") +
        "&o=" + enc(q.get("utm_content") || "") + "&r=" + enc(ref);
    }
  } catch (e) {}

  // 2) botões de compra -> nosso checkout
  var CHK = /(pay\.cakto|checkout\.|kiwify|hotmart|eduzz|perfectpay|ticto|kirvano|lastlink|pagar\.me|mercadopago|braip|monetizze|yampi|greenn|payt\.|doppus|appmax|cartpanda|wiven|\/pay\/|pay\.)/i;
  var TXT = /(quero|comprar|compre|garantir|garanta|adquir|pagar|finalizar|checkout|pegar o meu|liberar)/i;

  function botaoDeCompra(alvo) {
    var el = alvo && alvo.closest ? alvo.closest("a,button,[role=button]") : null;
    if (!el) return null;
    var href = el.getAttribute("href") || "";
    if (href && CHK.test(href)) return el;
    if (TXT.test((el.textContent || "").slice(0, 90))) return el;
    return null;
  }
  function interceptar(e) {
    if (!botaoDeCompra(e.target)) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    location.href = destino;
  }
  window.addEventListener("click", interceptar, true);

  function trocarLinks() {
    var as = document.querySelectorAll("a[href]");
    for (var i = 0; i < as.length; i++) {
      var x = as[i].getAttribute("href");
      if (x !== destino && CHK.test(x)) as[i].setAttribute("href", destino);
    }
  }
  function iniciar() {
    trocarLinks();
    try { new MutationObserver(trocarLinks).observe(document.body, { childList: true, subtree: true }); } catch (e) {}
    setInterval(trocarLinks, 2000);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar);
  else iniciar();
})();
