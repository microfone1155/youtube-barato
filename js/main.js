// ===== CONFIGURAÇÃO: troque pelo seu número (DDI + DDD + número, só dígitos) =====
const WHATSAPP_NUMERO = "558487456722";
const WHATSAPP_MENSAGEM = "Olá! Quero assinar o YouTube Premium por R$ 6,99.";

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
const isMobile = () => window.innerWidth <= 860;

// Liga todos os botões ao WhatsApp
const whatsUrl = `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(WHATSAPP_MENSAGEM)}`;
$$(".js-whats").forEach((a) => {
  a.href = whatsUrl;
  a.target = "_blank";
  a.rel = "noopener";
});

$("#ano").textContent = new Date().getFullYear();

// Entrada do título
requestAnimationFrame(() => setTimeout(() => document.body.classList.add("loaded"), 60));

// ===== Menu do celular =====
const burger = $("#burger");
const setMenu = (open) => {
  document.body.classList.toggle("menu-open", open);
  burger.setAttribute("aria-expanded", open);
  burger.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
};
burger.addEventListener("click", () => setMenu(!document.body.classList.contains("menu-open")));
$$("#menu a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
document.addEventListener("keydown", (e) => e.key === "Escape" && setMenu(false));

// ===== Medidas guardadas (evita recalcular o layout a cada rolagem) =====
const nav = $("#nav");
const progress = $("#progress");
const mobileBar = $("#mobileBar");
const hero = $(".hero");
const steps = $("#steps");
const stepsLine = $(".steps-line span");
const parallaxEls = $$("[data-parallax]");

let m = {};
function measure() {
  const sy = window.scrollY;
  m = {
    vh: window.innerHeight,
    max: document.documentElement.scrollHeight - window.innerHeight,
    heroH: hero.offsetHeight,
    stepsTop: steps.getBoundingClientRect().top + sy,
    stepsH: steps.offsetHeight,
    mobile: isMobile(),
    para: parallaxEls.map((el) => {
      const prev = el.style.transform;
      el.style.transform = "";
      const r = el.getBoundingClientRect();
      el.style.transform = prev;
      return { el, mid: r.top + sy + r.height / 2, k: parseFloat(el.dataset.parallax) };
    }),
  };
}

let lastBar = null, lastScrolled = null;
function onScroll() {
  const y = window.scrollY;
  const scrolled = y > 20;
  if (scrolled !== lastScrolled) { nav.classList.toggle("scrolled", scrolled); lastScrolled = scrolled; }
  progress.style.transform = `scaleX(${m.max > 0 ? Math.min(1, y / m.max) : 0})`;

  // barra de compra aparece depois do topo e some perto do final
  const bar = y > m.heroH * 0.6 && y < m.max - 260;
  if (bar !== lastBar) { mobileBar.classList.toggle("show", bar); lastBar = bar; }

  if (reduceMotion) return;

  // linha dos passos acompanha a rolagem (só quando está perto da tela)
  const top = m.stepsTop - y;
  if (top < m.vh && top + m.stepsH > 0) {
    const p = Math.min(1, Math.max(0, (m.vh * 0.85 - top) / (m.stepsH + m.vh * 0.3)));
    stepsLine.style.setProperty("--p", p.toFixed(3));
  }

  // parallax leve só no computador
  if (!m.mobile) {
    for (const o of m.para) {
      const d = o.mid - y - m.vh / 2;
      if (Math.abs(d) < m.vh * 1.2) o.el.style.transform = `translate3d(0, ${(d * o.k).toFixed(1)}px, 0)`;
    }
  }
}

let ticking = false;
window.addEventListener("scroll", () => {
  if (!ticking) { ticking = true; requestAnimationFrame(() => { onScroll(); ticking = false; }); }
}, { passive: true });

let resizeTimer;
window.addEventListener("resize", () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    if (!isMobile()) setMenu(false);
    measure();
    onScroll();
  }, 150);
});
window.addEventListener("load", () => { measure(); onScroll(); });
measure();
onScroll();

// ===== Revela elementos ao entrar na tela, em cascata =====
const io = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    const el = entry.target;
    if (!el.closest(".hero")) {
      const group = $$(":scope > .reveal", el.parentElement);
      el.style.transitionDelay = `${Math.max(0, group.indexOf(el)) * (isMobile() ? 70 : 100)}ms`;
    }
    el.classList.add("visible");
    io.unobserve(el);
    // tira o atraso depois da entrada, para o hover responder na hora
    setTimeout(() => (el.style.transitionDelay = ""), 1600);
  });
}, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
$$(".reveal").forEach((el) => io.observe(el));

// ===== Efeitos de mouse (só em computador) =====
if (!reduceMotion && canHover) {
  // inclinação 3D + brilho seguindo o mouse nas imagens
  $$(".tilt").forEach((frame) => {
    let rect, raf = 0, ev;
    frame.addEventListener("mouseenter", () => (rect = frame.getBoundingClientRect()));
    frame.addEventListener("mousemove", (e) => {
      ev = e;
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const x = (ev.clientX - rect.left) / rect.width;
        const y = (ev.clientY - rect.top) / rect.height;
        frame.style.transform = `perspective(900px) rotateY(${(x - 0.5) * 12}deg) rotateX(${(0.5 - y) * 12}deg) scale(1.03)`;
        frame.style.setProperty("--mx", `${x * 100}%`);
        frame.style.setProperty("--my", `${y * 100}%`);
      });
    });
    frame.addEventListener("mouseleave", () => {
      cancelAnimationFrame(raf); raf = 0;
      frame.style.transform = "";
    });
  });

  // luz vermelha seguindo o mouse nos cartões
  $$(".card").forEach((card) => {
    let rect;
    card.addEventListener("mouseenter", () => (rect = card.getBoundingClientRect()));
    card.addEventListener("mousemove", (e) => {
      card.style.setProperty("--mx", `${e.clientX - rect.left}px`);
      card.style.setProperty("--my", `${e.clientY - rect.top}px`);
    });
  });

  // botões "magnéticos"
  $$(".magnetic").forEach((btn) => {
    let rect;
    btn.addEventListener("mouseenter", () => (rect = btn.getBoundingClientRect()));
    btn.addEventListener("mousemove", (e) => {
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      btn.style.transform = `translate(${x * 0.18}px, ${y * 0.3}px)`;
    });
    btn.addEventListener("mouseleave", () => (btn.style.transform = ""));
  });
}

// ===== Onda ao tocar nos botões =====
if (!reduceMotion) {
  $$(".btn").forEach((btn) => {
    btn.addEventListener("pointerdown", (e) => {
      const r = btn.getBoundingClientRect();
      const size = Math.max(r.width, r.height);
      const dot = document.createElement("span");
      dot.className = "ripple";
      dot.style.cssText = `width:${size}px;height:${size}px;left:${e.clientX - r.left - size / 2}px;top:${e.clientY - r.top - size / 2}px`;
      btn.appendChild(dot);
      dot.addEventListener("animationend", () => dot.remove());
    });
  });
}

// ===== FAQ abrindo e fechando suave =====
$$(".faq details").forEach((d) => {
  const summary = $("summary", d);
  const body = $(".faq-body", d);
  summary.addEventListener("click", (e) => {
    if (reduceMotion) return;
    e.preventDefault();
    const ease = "cubic-bezier(.22,1,.36,1)";
    if (d.open) {
      body.animate([{ height: `${body.offsetHeight}px`, opacity: 1 }, { height: "0px", opacity: 0 }], { duration: 320, easing: ease })
        .onfinish = () => { d.open = false; measure(); };
    } else {
      $$(".faq details[open]").forEach((o) => o !== d && (o.open = false));
      d.open = true;
      body.animate([{ height: "0px", opacity: 0 }, { height: `${body.offsetHeight}px`, opacity: 1 }], { duration: 420, easing: ease })
        .onfinish = measure;
    }
  });
});

// ===== Céu: estrelas piscando, estrela cadente e vagalumes =====
(function sky() {
  const canvas = $("#stars");
  if (!canvas) return;
  const ctx = canvas.getContext("2d", { alpha: true });
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  const FPS = 30;
  let w, h, stars, flies, shooting = null, nextShot = 0, last = 0, running = false, rafId = 0;

  // vagalume desenhado uma vez só e reaproveitado (muito mais leve que criar gradiente a cada quadro)
  const sprite = document.createElement("canvas");
  sprite.width = sprite.height = 32;
  const sctx = sprite.getContext("2d");
  const g = sctx.createRadialGradient(16, 16, 0, 16, 16, 16);
  g.addColorStop(0, "rgba(255, 90, 90, 1)");
  g.addColorStop(0.25, "rgba(255, 50, 50, .55)");
  g.addColorStop(1, "rgba(255, 40, 40, 0)");
  sctx.fillStyle = g;
  sctx.fillRect(0, 0, 32, 32);

  function resize() {
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const mobile = w <= 860;
    stars = Array.from({ length: mobile ? 45 : 100 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h * 0.85,
      r: Math.random() * 1.1 + 0.3,
      t: Math.random() * Math.PI * 2,
      s: Math.random() * 0.04 + 0.01,
    }));
    flies = Array.from({ length: mobile ? 9 : 18 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      size: Math.random() * 10 + 8,
      vx: (Math.random() - 0.5) * 0.4,
      vy: -(Math.random() * 0.5 + 0.15),
      t: Math.random() * Math.PI * 2,
    }));
  }

  function frame(now) {
    rafId = requestAnimationFrame(frame);
    if (now - last < 1000 / FPS) return;
    last = now;
    ctx.clearRect(0, 0, w, h);

    ctx.fillStyle = "#fff0e6";
    for (const s of stars) {
      s.t += s.s;
      ctx.globalAlpha = 0.25 + (Math.sin(s.t) + 1) * 0.33;
      ctx.fillRect(s.x, s.y, s.r * 1.6, s.r * 1.6);
    }

    for (const f of flies) {
      f.t += 0.04;
      f.x += f.vx + Math.sin(f.t) * 0.3;
      f.y += f.vy;
      if (f.y < -20) { f.y = h + 20; f.x = Math.random() * w; }
      ctx.globalAlpha = 0.35 + (Math.sin(f.t * 1.6) + 1) * 0.25;
      ctx.drawImage(sprite, f.x - f.size / 2, f.y - f.size / 2, f.size, f.size);
    }
    ctx.globalAlpha = 1;

    if (!shooting && now > nextShot) {
      shooting = { x: Math.random() * w * 0.7 + w * 0.2, y: Math.random() * h * 0.3, l: 0, life: 1 };
      nextShot = now + 6000 + Math.random() * 8000;
    }
    if (shooting) {
      const s = shooting;
      s.x -= 16; s.y += 7; s.l = Math.min(s.l + 26, 160); s.life -= 0.035;
      const grad = ctx.createLinearGradient(s.x, s.y, s.x + s.l, s.y - s.l * 0.45);
      grad.addColorStop(0, `rgba(255, 245, 235, ${Math.max(0, s.life)})`);
      grad.addColorStop(1, "rgba(255, 245, 235, 0)");
      ctx.strokeStyle = grad;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(s.x, s.y);
      ctx.lineTo(s.x + s.l, s.y - s.l * 0.45);
      ctx.stroke();
      if (s.life <= 0) shooting = null;
    }
  }

  const start = () => { if (!running) { running = true; rafId = requestAnimationFrame(frame); } };
  const stop = () => { running = false; cancelAnimationFrame(rafId); };

  // pausa quando a aba está escondida
  document.addEventListener("visibilitychange", () => (document.hidden ? stop() : start()));

  // no celular, a barra do navegador aparecendo/sumindo não refaz o céu
  let lastW = window.innerWidth;
  window.addEventListener("resize", () => {
    if (window.innerWidth !== lastW || !isMobile()) { lastW = window.innerWidth; resize(); }
  });

  resize();
  if (reduceMotion) {
    last = -Infinity; nextShot = Infinity;
    frame(0); stop();
  } else {
    start();
  }
})();

// ===== Música de fundo lofi =====
// Os navegadores não deixam tocar som sozinho: a música começa no primeiro toque/clique
// do visitante na página (a menos que ele tenha desligado antes) e tem botão para ligar/desligar.
(function music() {
  const audio = $("#bgm");
  if (!audio) return;
  const toggles = $$(".js-music");
  const states = $$(".np-state");
  const VOLUME = 0.35;
  const KEY = "lofi-musica";
  let fadeRaf = 0;
  let wantPlaying = false;

  function setUI(on) {
    document.body.classList.toggle("music-on", on);
    toggles.forEach((b) => {
      b.setAttribute("aria-pressed", on);
      if (b.classList.contains("music-btn")) b.setAttribute("aria-label", on ? "Desligar música de fundo" : "Ligar música de fundo");
    });
    states.forEach((s) => (s.textContent = on ? "tocando agora" : "toque para ouvir"));
  }

  // aumenta/diminui o volume aos poucos (no iPhone o volume é fixo e isso é ignorado)
  function fadeTo(target, ms, done) {
    cancelAnimationFrame(fadeRaf);
    const from = audio.volume;
    const t0 = performance.now();
    const step = (now) => {
      const k = Math.min(1, (now - t0) / ms);
      audio.volume = from + (target - from) * k;
      if (k < 1) fadeRaf = requestAnimationFrame(step);
      else if (done) done();
    };
    fadeRaf = requestAnimationFrame(step);
  }

  function play() {
    wantPlaying = true;
    audio.volume = 0;
    const p = audio.play();
    setUI(true);
    if (p && p.catch) p.catch(() => { wantPlaying = false; setUI(false); });
    fadeTo(VOLUME, 1800);
  }

  function pause() {
    wantPlaying = false;
    setUI(false);
    fadeTo(0, 500, () => audio.pause());
  }

  toggles.forEach((b) => b.addEventListener("click", (e) => {
    e.stopPropagation();
    if (wantPlaying) { pause(); localStorage.setItem(KEY, "off"); }
    else { play(); localStorage.setItem(KEY, "on"); }
  }));

  // primeiro toque/clique/tecla em qualquer lugar liga a música
  const firstInteraction = (e) => {
    ["pointerdown", "keydown"].forEach((ev) => window.removeEventListener(ev, firstInteraction, true));
    if (e.target.closest && e.target.closest(".js-music")) return; // o próprio botão já cuida disso
    if (localStorage.getItem(KEY) === "off" || wantPlaying) return;
    play();
  };
  ["pointerdown", "keydown"].forEach((ev) => window.addEventListener(ev, firstInteraction, true));

  // pausa quando a aba fica escondida e volta quando o visitante retorna
  document.addEventListener("visibilitychange", () => {
    if (!wantPlaying) return;
    if (document.hidden) audio.pause();
    else audio.play().catch(() => {});
  });

  setUI(false);
})();
