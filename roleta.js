// Roleta de presente no botão de compra (01/12/2026, ideia do Reel do Kauã).
// Qualquer clique num botão de compra abre a roleta. Todo pedido ganha o mesmo presente,
// o Calendário do Advento para Colorir, que fica na mesma pasta de entrega da coleção.
// Depois de girar, o botão "Resgatar" leva ao checkout de sempre (com as UTMs) e o rastreio.js
// manda o AddToCart normalmente. Quem já girou vai direto para o checkout.
(function () {
  var CHAVE = "mmc-roleta";
  var CHECKOUT = 'a[href*="checkout.wiven.com.br"]';
  var FATIAS = [
    { t: ["Calendário", "do Advento"], cor: "#ffc83d", txt: "#5a3a00", premio: true },
    { t: ["Enfeites", "pra árvore"], cor: "#e8283f", txt: "#fff" },
    { t: ["Cartinha", "pro Noel"], cor: "#1a8f4c", txt: "#fff" },
    { t: ["Calendário", "do Advento"], cor: "#ffc83d", txt: "#5a3a00", premio: true },
    { t: ["Etiquetas", "de presente"], cor: "#e8283f", txt: "#fff" },
    { t: ["Cartões", "de Natal"], cor: "#1a8f4c", txt: "#fff" }
  ];

  function ler() { try { return localStorage.getItem(CHAVE); } catch (e) { return null; } }
  function gravar() { try { localStorage.setItem(CHAVE, "ganhou"); } catch (e) {} }

  var destino = null, modal = null, girando = false, angulo = 0;

  function estilo() {
    if (document.getElementById("roleta-css")) return;
    var c = document.createElement("style");
    c.id = "roleta-css";
    c.textContent =
      ".rl-fundo{position:fixed;inset:0;z-index:10000;background:rgba(8,12,36,.78);display:flex;align-items:center;justify-content:center;padding:16px;opacity:0;transition:opacity .25s}" +
      ".rl-fundo.on{opacity:1}" +
      ".rl-caixa{position:relative;width:100%;max-width:380px;background:#fffdf6;border-radius:26px;padding:20px 18px 18px;text-align:center;box-shadow:0 24px 60px rgba(0,0,0,.5);border:3px solid #ffc83d;transform:scale(.92);transition:transform .3s cubic-bezier(.2,.9,.3,1.3);font-family:'Nunito',system-ui,sans-serif;color:#2b2f4c}" +
      ".rl-fundo.on .rl-caixa{transform:none}" +
      ".rl-x{position:absolute;top:8px;right:10px;width:36px;height:36px;border:0;background:transparent;font-size:1.5rem;line-height:1;color:#8a8fa8;cursor:pointer}" +
      ".rl-tag{display:inline-block;background:#e8283f;color:#fff;font-family:'Baloo 2',sans-serif;font-weight:800;font-size:.8rem;letter-spacing:1px;text-transform:uppercase;padding:5px 14px;border-radius:30px}" +
      ".rl-tit{font-family:'Baloo 2',sans-serif;font-weight:800;font-size:1.55rem;line-height:1.1;margin:10px 0 4px;color:#121a3a}" +
      ".rl-sub{margin:0 0 12px;font-weight:700;font-size:.95rem;color:#5b6180}" +
      ".rl-palco{position:relative;width:min(280px,72vw);aspect-ratio:1;margin:0 auto}" +
      ".rl-roda{width:100%;height:100%;border-radius:50%;box-shadow:0 0 0 6px #ffc83d,0 0 0 10px #121a3a,0 14px 30px rgba(0,0,0,.35);transition:transform 4.2s cubic-bezier(.12,.75,.12,1);cursor:pointer}" +
      ".rl-roda svg{display:block;width:100%;height:100%}" +
      ".rl-seta{position:absolute;top:-14px;left:50%;width:34px;height:40px;margin-left:-17px;z-index:2;filter:drop-shadow(0 3px 4px rgba(0,0,0,.35))}" +
      ".rl-miolo{position:absolute;top:50%;left:50%;width:62px;height:62px;margin:-31px 0 0 -31px;border-radius:50%;background:#fff;border:4px solid #ffc83d;display:grid;place-items:center;font-size:1.8rem;z-index:2;pointer-events:none}" +
      ".rl-btn{display:block;width:100%;margin-top:16px;border:0;border-radius:40px;padding:15px 18px;font-family:'Baloo 2',sans-serif;font-weight:800;font-size:1.15rem;color:#fff;background:linear-gradient(180deg,#2fd17a,#17a957);box-shadow:0 5px 0 #0f7a3e,0 12px 22px rgba(23,169,87,.35);cursor:pointer;text-decoration:none}" +
      ".rl-btn small{display:block;font-family:'Nunito',sans-serif;font-weight:700;font-size:.78rem;opacity:.9;margin-top:2px}" +
      ".rl-btn[disabled]{opacity:.6;cursor:default}" +
      ".rl-premio{display:none}" +
      ".rl-caixa.ganhou .rl-premio{display:block;animation:rlSobe .45s cubic-bezier(.2,.9,.3,1.2)}" +
      ".rl-caixa.ganhou .rl-girar{display:none}" +
      ".rl-card{display:flex;gap:12px;align-items:center;text-align:left;background:#fff6dc;border:2px dashed #ffc83d;border-radius:18px;padding:10px 12px;margin:12px 0 0}" +
      ".rl-card img{width:64px;height:auto;border-radius:8px;box-shadow:0 4px 10px rgba(0,0,0,.18)}" +
      ".rl-card b{display:block;font-family:'Baloo 2',sans-serif;font-size:1.05rem;line-height:1.15;color:#121a3a}" +
      ".rl-card span{display:block;font-size:.84rem;font-weight:700;color:#5b6180;line-height:1.3;margin-top:2px}" +
      ".rl-gratis{margin:10px 0 0;font-weight:800;color:#17a957}.rl-gratis s{color:#9aa0b8;margin-right:6px}" +
      ".rl-miudo{margin:10px 0 0;font-size:.78rem;font-weight:700;color:#8a8fa8}" +
      "@keyframes rlSobe{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}" +
      ".rl-confete{position:fixed;top:-12px;width:9px;height:14px;z-index:10001;pointer-events:none;border-radius:2px;animation:rlCai linear forwards}" +
      "@keyframes rlCai{to{transform:translate3d(var(--dx),110vh,0) rotate(var(--rot));opacity:.9}}" +
      "@media (prefers-reduced-motion:reduce){.rl-roda{transition-duration:.8s}}";
    document.head.appendChild(c);
  }

  function rodaSVG() {
    var n = FATIAS.length, r = 100, cx = 100, cy = 100, s = "";
    for (var i = 0; i < n; i++) {
      // fatia i centrada em i*60 graus, medidos no sentido horário a partir do topo
      var a0 = (i * 360 / n - 180 / n - 90) * Math.PI / 180, a1 = (i * 360 / n + 180 / n - 90) * Math.PI / 180;
      var x0 = cx + r * Math.cos(a0), y0 = cy + r * Math.sin(a0), x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
      s += '<path d="M' + cx + " " + cy + " L" + x0.toFixed(2) + " " + y0.toFixed(2) + " A" + r + " " + r + " 0 0 1 " + x1.toFixed(2) + " " + y1.toFixed(2) + ' Z" fill="' + FATIAS[i].cor + '" stroke="#fff" stroke-width="1.5"/>';
      s += '<g transform="rotate(' + (i * 360 / n) + " " + cx + " " + cy + ')"><text x="' + cx + '" text-anchor="middle" fill="' + FATIAS[i].txt +
        '" font-family="Baloo 2, sans-serif" font-weight="800" font-size="10.5"><tspan x="' + cx + '" y="30">' + FATIAS[i].t[0] + '</tspan><tspan x="' + cx + '" y="42">' + FATIAS[i].t[1] + "</tspan></text></g>";
    }
    for (var k = 0; k < 12; k++) {
      var ang = (k * 30 - 90) * Math.PI / 180;
      s += '<circle cx="' + (cx + 95 * Math.cos(ang)).toFixed(2) + '" cy="' + (cy + 95 * Math.sin(ang)).toFixed(2) + '" r="2.4" fill="#fff" opacity=".9"/>';
    }
    return '<svg viewBox="0 0 200 200" aria-hidden="true">' + s + "</svg>";
  }

  function montar() {
    estilo();
    modal = document.createElement("div");
    modal.className = "rl-fundo";
    modal.innerHTML =
      '<div class="rl-caixa" role="dialog" aria-modal="true" aria-labelledby="rl-tit">' +
        '<button type="button" class="rl-x" aria-label="Fechar">×</button>' +
        '<span class="rl-tag">🎄 Presente de Natal</span>' +
        '<div class="rl-girar">' +
          '<h2 class="rl-tit" id="rl-tit">Gire a roleta e ganhe um presente</h2>' +
          '<p class="rl-sub">Todo pedido ganha um presente. Gire pra descobrir o seu!</p>' +
          '<div class="rl-palco">' +
            '<svg class="rl-seta" viewBox="0 0 34 40" aria-hidden="true"><path d="M17 40 L2 6 Q17 -4 32 6 Z" fill="#ffc83d" stroke="#121a3a" stroke-width="3" stroke-linejoin="round"/></svg>' +
            '<div class="rl-roda">' + rodaSVG() + "</div>" +
            '<div class="rl-miolo">🎁</div>' +
          "</div>" +
          '<button type="button" class="rl-btn rl-gira">Girar a roleta 🎁</button>' +
        "</div>" +
        '<div class="rl-premio">' +
          '<h2 class="rl-tit">Você ganhou! 🎉</h2>' +
          '<div class="rl-card"><img src="img/presente-calendario.webp" alt="Calendário do Advento para Colorir" width="240" height="339">' +
            "<div><b>Calendário do Advento para Colorir</b><span>24 desenhos de Natal, um pra cada dia até o Natal. Vai de presente no mesmo acesso da coleção.</span></div></div>" +
          '<p class="rl-gratis"><s>R$ 7,90</s>de presente pra você</p>' +
          '<a class="rl-btn rl-resgatar" data-roleta-ok href="#">Resgatar e garantir por R$ 9,90<small>coleção completa + presente · pagamento único</small></a>' +
          '<p class="rl-miudo">Você recebe tudo no e-mail e imprime quantas vezes quiser.</p>' +
        "</div>" +
      "</div>";
    document.body.appendChild(modal);
    modal.querySelector(".rl-x").addEventListener("click", fechar);
    modal.addEventListener("click", function (e) { if (e.target === modal) fechar(); });
    modal.querySelector(".rl-gira").addEventListener("click", girar);
    modal.querySelector(".rl-roda").addEventListener("click", girar);
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && modal && modal.classList.contains("on")) fechar(); });
  }

  function abrir(href) {
    destino = href;
    if (!modal) montar();
    modal.querySelector(".rl-resgatar").setAttribute("href", destino);
    if (ler() === "ganhou") modal.querySelector(".rl-caixa").classList.add("ganhou");
    modal.style.display = "flex";
    requestAnimationFrame(function () { modal.classList.add("on"); });
    document.documentElement.style.overflow = "hidden";
    var foco = modal.querySelector(ler() === "ganhou" ? ".rl-resgatar" : ".rl-gira");
    if (foco) setTimeout(function () { foco.focus(); }, 60);
  }

  function fechar() {
    if (!modal || girando) return;
    modal.classList.remove("on");
    document.documentElement.style.overflow = "";
    setTimeout(function () { if (!modal.classList.contains("on")) modal.style.display = "none"; }, 260);
  }

  function girar() {
    if (girando || modal.querySelector(".rl-caixa").classList.contains("ganhou")) return;
    girando = true;
    modal.querySelector(".rl-gira").setAttribute("disabled", "");
    var premios = [];
    FATIAS.forEach(function (f, i) { if (f.premio) premios.push(i); });
    var alvo = premios[Math.floor(Math.random() * premios.length)];
    var jitter = Math.random() * 30 - 15;
    // gira no sentido horário até a fatia "alvo" parar embaixo da seta (topo)
    var atual = ((angulo % 360) + 360) % 360;
    var falta = (360 - alvo * 360 / FATIAS.length - atual + 360) % 360;
    angulo += 360 * 6 + falta + jitter;
    var roda = modal.querySelector(".rl-roda");
    roda.style.transform = "rotate(" + angulo + "deg)";
    var reduzido = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setTimeout(function () {
      // a roda fica parada um instante mostrando onde caiu, depois aparece o prêmio
      gravar();
      confete();
      var b = modal.querySelector(".rl-gira");
      b.textContent = "Calendário do Advento! 🎉";
      setTimeout(function () {
        girando = false;
        modal.querySelector(".rl-caixa").classList.add("ganhou");
        var r = modal.querySelector(".rl-resgatar");
        if (r) r.focus();
      }, 1200);
    }, reduzido ? 900 : 4300);
  }

  function confete() {
    var cores = ["#ffc83d", "#e8283f", "#2fd17a", "#4fc3ff", "#ffffff", "#ff9f1c"];
    for (var i = 0; i < 70; i++) {
      var p = document.createElement("i");
      p.className = "rl-confete";
      p.style.left = (Math.random() * 100) + "vw";
      p.style.background = cores[i % cores.length];
      p.style.setProperty("--dx", (Math.random() * 160 - 80) + "px");
      p.style.setProperty("--rot", (Math.random() * 900 - 450) + "deg");
      p.style.animationDuration = (1.8 + Math.random() * 1.6) + "s";
      p.style.animationDelay = (Math.random() * .25) + "s";
      document.body.appendChild(p);
      setTimeout(function (el) { return function () { el.remove(); }; }(p), 3800);
    }
  }

  // Intercepta os botões de compra antes do rastreio.js (fase de captura)
  window.addEventListener("click", function (e) {
    var link = e.target.closest && e.target.closest(CHECKOUT);
    if (!link || link.hasAttribute("data-roleta-ok")) return;
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.button === 1) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    abrir(link.href);
  }, true);
})();
