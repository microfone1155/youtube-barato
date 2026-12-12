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
requestAnimationFrame(() => setTimeout(() => document.body.classList.add("loaded"), 80));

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
window.addEventListener("resize", () => !isMobile() && setMenu(false));

// ===== Rolagem: navegação, barra de progresso, barra de compra, linha dos passos, parallax =====
const nav = $("#nav");
const progress = $("#progress");
const mobileBar = $("#mobileBar");
const hero = $(".hero");
const steps = $("#steps");
const stepsLine = $(".steps-line span");
const parallaxEls = $$("[data-parallax]");

let ticking = false;
function onScroll() {
  const y = window.scrollY;
  const max = document.documentElement.scrollHeight - window.innerHeight;
  nav.classList.toggle("scrolled", y > 20);
  progress.style.transform = `scaleX(${max > 0 ? y / max : 0})`;

  // barra de compra aparece depois do topo e some perto do final
  const pastHero = y > hero.offsetHeight * 0.6;
  const nearEnd = y > max - 260;
  mobileBar.classList.toggle("show", pastHero && !nearEnd);

  // linha dos passos acompanha a rolagem
  if (!reduceMotion) {
    const r = steps.getBoundingClientRect();
    const vh = window.innerHeight;
    const p = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height + vh * 0.3)));
    stepsLine.style.setProperty("--p", p.toFixed(3));

    if (!isMobile()) {
      parallaxEls.forEach((el) => {
        const rect = el.getBoundingClientRect();
        const offset = (rect.top + rect.height / 2 - vh / 2) * parseFloat(el.dataset.parallax);
        el.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
      });
    } else {
      parallaxEls.forEach((el) => (el.style.transform = ""));
    }
  }
  ticking = false;
}
window.addEventListener("scroll", () => {
  if (!ticking) { requestAnimationFrame(onScroll); ticking = true; }
}, { passive: true });
window.addEventListener("resize", onScroll);
onScroll();

// ===== Revela elementos ao entrar na tela, em cascata =====
const io = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    const el = entry.target;
    const group = $$(":scope > .reveal", el.parentElement);
    const delay = Math.max(0, group.indexOf(el)) * (isMobile() ? 70 : 110);
    if (!el.closest(".hero")) el.style.transitionDelay = `${delay}ms`;
    el.classList.add("visible");
    io.unobserve(el);
  });
}, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
$$(".reveal").forEach((el) => io.observe(el));

// ===== Efeitos de mouse (só em computador) =====
if (!reduceMotion && canHover) {
  // inclinação 3D + brilho seguindo o mouse nas imagens
  $$(".tilt").forEach((frame) => {
    frame.addEventListener("mousemove", (e) => {
      const r = frame.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width;
      const y = (e.clientY - r.top) / r.height;
      frame.style.transform = `perspective(900px) rotateY(${(x - 0.5) * 14}deg) rotateX(${(0.5 - y) * 14}deg) scale(1.03)`;
      frame.style.setProperty("--mx", `${x * 100}%`);
      frame.style.setProperty("--my", `${y * 100}%`);
    });
    frame.addEventListener("mouseleave", () => (frame.style.transform = ""));
  });

  // luz vermelha seguindo o mouse nos cartões
  $$(".card").forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - r.left}px`);
      card.style.setProperty("--my", `${e.clientY - r.top}px`);
    });
  });

  // botões "magnéticos"
  $$(".magnetic").forEach((btn) => {
    btn.addEventListener("mousemove", (e) => {
      const r = btn.getBoundingClientRect();
      const x = e.clientX - r.left - r.width / 2;
      const y = e.clientY - r.top - r.height / 2;
      btn.style.transform = `translate(${x * 0.18}px, ${y * 0.3}px)`;
    });
    btn.addEventListener("mouseleave", () => (btn.style.transform = ""));
  });
}

// ===== Onda ao tocar nos botões =====
$$(".btn").forEach((btn) => {
  btn.addEventListener("pointerdown", (e) => {
    if (reduceMotion) return;
    const r = btn.getBoundingClientRect();
    const size = Math.max(r.width, r.height);
    const dot = document.createElement("span");
    dot.className = "ripple";
    dot.style.cssText = `width:${size}px;height:${size}px;left:${e.clientX - r.left - size / 2}px;top:${e.clientY - r.top - size / 2}px`;
    btn.appendChild(dot);
    dot.addEventListener("animationend", () => dot.remove());
  });
});

// ===== FAQ abrindo e fechando suave =====
$$(".faq details").forEach((d) => {
  const summary = $("summary", d);
  const body = $(".faq-body", d);
  summary.addEventListener("click", (e) => {
    if (reduceMotion) return;
    e.preventDefault();
    if (d.open) {
      const anim = body.animate([{ height: `${body.offsetHeight}px`, opacity: 1 }, { height: "0px", opacity: 0 }],
        { duration: 350, easing: "cubic-bezier(.22,1,.36,1)" });
      anim.onfinish = () => (d.open = false);
    } else {
      // fecha as outras
      $$(".faq details[open]").forEach((o) => o !== d && (o.open = false));
      d.open = true;
      body.animate([{ height: "0px", opacity: 0 }, { height: `${body.offsetHeight}px`, opacity: 1 }],
        { duration: 450, easing: "cubic-bezier(.22,1,.36,1)" });
    }
  });
});

// ===== Céu: estrelas piscando, estrelas cadentes e vagalumes vermelhos =====
(function sky() {
  const canvas = $("#stars");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let w, h, stars, flies, shooting = null, nextShot = 0;

  function resize() {
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const mobile = w <= 860;
    stars = Array.from({ length: mobile ? 70 : 150 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h * 0.85,
      r: Math.random() * 1.2 + 0.2,
      t: Math.random() * Math.PI * 2,
      s: Math.random() * 0.02 + 0.005,
    }));
    flies = Array.from({ length: mobile ? 14 : 28 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: Math.random() * 1.6 + 0.6,
      vx: (Math.random() - 0.5) * 0.25,
      vy: -(Math.random() * 0.3 + 0.08),
      t: Math.random() * Math.PI * 2,
    }));
  }

  function draw(now) {
    ctx.clearRect(0, 0, w, h);

    for (const s of stars) {
      s.t += s.s;
      const a = 0.25 + (Math.sin(s.t) + 1) * 0.35;
      ctx.fillStyle = `rgba(255, 240, 230, ${a})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    for (const f of flies) {
      f.t += 0.02;
      f.x += f.vx + Math.sin(f.t) * 0.15;
      f.y += f.vy;
      if (f.y < -10) { f.y = h + 10; f.x = Math.random() * w; }
      const a = 0.35 + (Math.sin(f.t * 1.7) + 1) * 0.25;
      const g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * 6);
      g.addColorStop(0, `rgba(255, 70, 70, ${a})`);
      g.addColorStop(1, "rgba(255, 70, 70, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r * 6, 0, Math.PI * 2);
      ctx.fill();
    }

    // estrela cadente de vez em quando
    if (!shooting && now > nextShot) {
      shooting = { x: Math.random() * w * 0.7 + w * 0.2, y: Math.random() * h * 0.3, l: 0, life: 1 };
      nextShot = now + 5000 + Math.random() * 7000;
    }
    if (shooting) {
      const s = shooting;
      s.x -= 9; s.y += 4; s.l = Math.min(s.l + 14, 160); s.life -= 0.018;
      const grad = ctx.createLinearGradient(s.x, s.y, s.x + s.l, s.y - s.l * 0.45);
      grad.addColorStop(0, `rgba(255, 245, 235, ${Math.max(0, s.life)})`);
      grad.addColorStop(1, "rgba(255, 245, 235, 0)");
      ctx.strokeStyle = grad;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(s.x, s.y);
      ctx.lineTo(s.x + s.l, s.y - s.l * 0.45);
      ctx.stroke();
      if (s.life <= 0) shooting = null;
    }

    if (!reduceMotion) requestAnimationFrame(draw);
  }

  // não deixa o tamanho mudar a cada vez que a barra do navegador do celular aparece/some
  let lastW = 0;
  window.addEventListener("resize", () => {
    if (Math.abs(window.innerWidth - lastW) > 40 || !isMobile()) { lastW = window.innerWidth; resize(); }
  });
  lastW = window.innerWidth;
  resize();
  requestAnimationFrame(draw);
})();
