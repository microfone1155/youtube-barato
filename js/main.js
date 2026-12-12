// ===== CONFIGURAÇÃO: troque pelo seu número (DDI + DDD + número, só dígitos) =====
const WHATSAPP_NUMERO = "558487456722";
const WHATSAPP_MENSAGEM = "Olá! Quero assinar o YouTube Premium por R$ 6,99.";

// Liga todos os botões ao WhatsApp
const whatsUrl = `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(WHATSAPP_MENSAGEM)}`;
document.querySelectorAll(".js-whats").forEach((a) => {
  a.href = whatsUrl;
  a.target = "_blank";
  a.rel = "noopener";
});

document.getElementById("ano").textContent = new Date().getFullYear();

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Navegação muda ao rolar
const nav = document.getElementById("nav");
const onScroll = () => nav.classList.toggle("scrolled", window.scrollY > 30);
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

// Revela elementos ao entrar na tela (com efeito cascata)
const io = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const siblings = [...entry.target.parentElement.querySelectorAll(":scope > .reveal")];
      const delay = Math.max(0, siblings.indexOf(entry.target)) * 110;
      entry.target.style.transitionDelay = `${delay}ms`;
      entry.target.classList.add("visible");
      io.unobserve(entry.target);
    });
  },
  { threshold: 0.15 }
);
document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

// Inclinação 3D nas imagens ao passar o mouse
if (!reduceMotion && window.matchMedia("(hover: hover)").matches) {
  document.querySelectorAll(".tilt").forEach((img) => {
    img.style.transition = "transform .15s ease-out";
    img.addEventListener("mousemove", (e) => {
      const r = img.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      img.style.transform = `perspective(900px) rotateY(${x * 14}deg) rotateX(${-y * 14}deg) scale(1.03)`;
    });
    img.addEventListener("mouseleave", () => (img.style.transform = ""));
  });
}

// Partículas vermelhas subindo no fundo
(function particles() {
  const canvas = document.getElementById("particles");
  if (!canvas || reduceMotion) return;
  const ctx = canvas.getContext("2d");
  let w, h, dots;

  const resize = () => {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
    const count = Math.min(70, Math.floor(w / 18));
    dots = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: Math.random() * 2 + 0.5,
      s: Math.random() * 0.5 + 0.15,
      a: Math.random() * 0.6 + 0.2,
    }));
  };

  const draw = () => {
    ctx.clearRect(0, 0, w, h);
    for (const d of dots) {
      d.y -= d.s;
      if (d.y < -5) { d.y = h + 5; d.x = Math.random() * w; }
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 40, 40, ${d.a})`;
      ctx.shadowColor = "#ff1a1a";
      ctx.shadowBlur = 8;
      ctx.fill();
    }
    requestAnimationFrame(draw);
  };

  window.addEventListener("resize", resize);
  resize();
  draw();
})();
