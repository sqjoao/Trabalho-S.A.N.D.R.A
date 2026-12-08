/* Esaú e Jacó: scripts do site
   1. Divisória da abertura (Pedro de um lado, Paulo do outro)
   2. Troca de integrante na seção "A equipe"
   3. Destaque do link da seção visível no menu
*/

(function () {
  "use strict";

  var reduzMovimento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- 1. Divisória ---------- */
  var hero = document.querySelector(".hero");
  var alca = hero && hero.querySelector(".divisoria");

  if (hero && alca) {
    var posicao = 50;

    function textoPosicao(p) {
      if (p <= 8) return "Quase tudo do lado de Paulo";
      if (p >= 92) return "Quase tudo do lado de Pedro";
      if (Math.abs(p - 50) <= 3) return "Divisória no meio";
      return p < 50 ? "Mais espaço para Paulo" : "Mais espaço para Pedro";
    }

    function mover(p) {
      posicao = Math.max(4, Math.min(96, p));
      hero.style.setProperty("--seam", posicao + "%");
      alca.setAttribute("aria-valuenow", String(Math.round(posicao)));
      alca.setAttribute("aria-valuetext", textoPosicao(posicao));
    }

    function marcarUso() { hero.classList.add("usou"); }

    // Entrada: a cortina verde de Pedro avança até o meio uma única vez.
    if (reduzMovimento) {
      mover(50);
    } else {
      var inicio = null;
      var duracao = 1500;
      mover(4);
      var animar = function (t) {
        if (inicio === null) inicio = t;
        var x = Math.min(1, (t - inicio) / duracao);
        var suave = 1 - Math.pow(1 - x, 4); // ease-out
        if (!hero.classList.contains("usou")) mover(4 + (50 - 4) * suave);
        if (x < 1 && !hero.classList.contains("usou")) requestAnimationFrame(animar);
      };
      requestAnimationFrame(animar);
    }

    // Arrastar com mouse, toque ou caneta
    var arrastando = false;
    function posDoPonteiro(e) {
      var r = hero.getBoundingClientRect();
      return ((e.clientX - r.left) / r.width) * 100;
    }
    hero.addEventListener("pointerdown", function (e) {
      if (e.button !== undefined && e.button !== 0) return;
      arrastando = true;
      marcarUso();
      try { hero.setPointerCapture(e.pointerId); } catch (_) {}
      mover(posDoPonteiro(e));
    });
    hero.addEventListener("pointermove", function (e) {
      if (arrastando) mover(posDoPonteiro(e));
    });
    function soltar() { arrastando = false; }
    hero.addEventListener("pointerup", soltar);
    hero.addEventListener("pointercancel", soltar);

    // Teclado
    alca.addEventListener("keydown", function (e) {
      var passo = e.shiftKey ? 15 : 5;
      var usada = true;
      if (e.key === "ArrowLeft" || e.key === "ArrowDown") mover(posicao - passo);
      else if (e.key === "ArrowRight" || e.key === "ArrowUp") mover(posicao + passo);
      else if (e.key === "Home") mover(4);
      else if (e.key === "End") mover(96);
      else usada = false;
      if (usada) { e.preventDefault(); marcarUso(); }
    });
  }

  /* ---------- 2. Equipe ---------- */
  var abas = Array.prototype.slice.call(document.querySelectorAll(".fila-item"));
  var paineis = Array.prototype.slice.call(document.querySelectorAll(".perfil"));

  function selecionar(aba, focar) {
    abas.forEach(function (a) {
      var ativa = a === aba;
      a.setAttribute("aria-selected", ativa ? "true" : "false");
      a.tabIndex = ativa ? 0 : -1;
    });
    paineis.forEach(function (p) {
      p.hidden = p.id !== aba.getAttribute("aria-controls");
    });
    if (focar) aba.focus();
  }

  if (abas.length) {
    var inicial = abas.filter(function (a) { return a.getAttribute("aria-selected") === "true"; })[0] || abas[0];
    selecionar(inicial, false);

    abas.forEach(function (aba, i) {
      aba.addEventListener("click", function () { selecionar(aba, false); });
      aba.addEventListener("keydown", function (e) {
        var alvo = null;
        if (e.key === "ArrowRight") alvo = abas[(i + 1) % abas.length];
        else if (e.key === "ArrowLeft") alvo = abas[(i - 1 + abas.length) % abas.length];
        else if (e.key === "Home") alvo = abas[0];
        else if (e.key === "End") alvo = abas[abas.length - 1];
        if (alvo) { e.preventDefault(); selecionar(alvo, true); }
      });
    });
  }

  /* ---------- 3. Menu: seção atual ---------- */
  var links = Array.prototype.slice.call(document.querySelectorAll(".topo-nav a"));
  var secoes = links
    .map(function (l) { return document.getElementById(l.getAttribute("href").slice(1)); })
    .filter(Boolean);

  if ("IntersectionObserver" in window && secoes.length) {
    var observador = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (en) {
        if (!en.isIntersecting) return;
        links.forEach(function (l) {
          if (l.getAttribute("href") === "#" + en.target.id) l.setAttribute("aria-current", "true");
          else l.removeAttribute("aria-current");
        });
      });
    }, { rootMargin: "-40% 0px -55% 0px" });
    secoes.forEach(function (s) { observador.observe(s); });
  }
})();
