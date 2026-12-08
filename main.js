/* Portafolio — fondo de circuitos, partículas y animaciones con anime.js (v3.2.2).
   Si anime.js no carga o el usuario pide menos movimiento, todo se muestra sin animar. */
(function () {
  "use strict";

  const SVG_NS = "http://www.w3.org/2000/svg";
  const hayAnime = typeof window.anime === "function";
  const menosMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const animar = hayAnime && !menosMovimiento;

  if (animar) document.documentElement.classList.add("js-anim");

  // Generador pseudoaleatorio con semilla: el circuito sale igual en cada visita.
  let semilla = 20261202;
  const azar = () => ((semilla = (semilla * 1664525 + 1013904223) % 4294967296) / 4294967296);
  const entre = (a, b) => a + azar() * (b - a);

  /* ---------- 1. Circuitos de fondo ---------- */
  const svg = document.getElementById("circuitos");
  const trazas = [];

  function crear(tag, attrs, padre) {
    const el = document.createElementNS(SVG_NS, tag);
    for (const k in attrs) el.setAttribute(k, attrs[k]);
    (padre || svg).appendChild(el);
    return el;
  }

  function trazar(x, y) {
    // Avanza hacia arriba o a la derecha con giros de 45°, como pistas de una placa.
    const dirs = [[0, -1], [1, -1], [1, 0], [0, -1]];
    let d = "M" + x.toFixed(0) + " " + y.toFixed(0);
    let dir = dirs[Math.floor(azar() * dirs.length)];
    const pasos = 3 + Math.floor(azar() * 4);
    for (let i = 0; i < pasos; i++) {
      const largo = entre(40, 170);
      x += dir[0] * largo;
      y += dir[1] * largo;
      d += " L" + x.toFixed(0) + " " + y.toFixed(0);
      dir = dirs[Math.floor(azar() * dirs.length)];
    }
    const fuerte = azar() < 0.3;
    const ruta = crear("path", { d, class: "traza" + (fuerte ? " traza--fuerte" : "") });
    crear("circle", { cx: x.toFixed(0), cy: y.toFixed(0), r: entre(2.5, 5).toFixed(1), class: "nodo" });
    trazas.push(ruta);
  }

  if (svg) {
    for (let i = 0; i < 34; i++) trazar(entre(-80, 1500), entre(780, 940));
    for (let i = 0; i < 10; i++) trazar(entre(-40, 120), entre(420, 860));
    // Columnas de puntos, como bancos de memoria.
    for (let c = 0; c < 4; c++) {
      const x = 70 + c * 34;
      for (let f = 0; f < 22; f++) {
        if (azar() < 0.25) continue;
        crear("rect", { x, y: 420 + f * 20, width: 6, height: 6, class: "rejilla" });
      }
    }
  }

  /* ---------- 2. Partículas ---------- */
  const caja = document.getElementById("particulas");
  const particulas = [];
  if (caja) {
    const n = window.innerWidth < 700 ? 18 : 40;
    for (let i = 0; i < n; i++) {
      const p = document.createElement("span");
      const t = entre(1.5, 4.5);
      p.className = "particula";
      p.style.width = p.style.height = t + "px";
      p.style.left = entre(0, 100) + "%";
      p.style.top = entre(40, 100) + "%";
      p.style.opacity = entre(0.2, 0.8).toFixed(2);
      caja.appendChild(p);
      particulas.push(p);
    }
  }

  /* ---------- 3. Nombre letra por letra ---------- */
  const nombre = document.getElementById("nombre");
  if (nombre && animar) {
    nombre.setAttribute("aria-label", nombre.textContent.replace(/\s+/g, " ").trim());
    Array.from(nombre.childNodes).forEach((nodo) => {
      if (nodo.nodeType !== Node.TEXT_NODE) return;
      const frag = document.createDocumentFragment();
      for (const ch of nodo.textContent) {
        const s = document.createElement("span");
        s.className = "letra";
        s.setAttribute("aria-hidden", "true");
        s.textContent = ch;
        frag.appendChild(s);
      }
      nodo.replaceWith(frag);
    });
  }

  /* ---------- Barra superior ---------- */
  const barra = document.getElementById("barra");
  const revisarBarra = () => barra && barra.classList.toggle("visible", window.scrollY > window.innerHeight * 0.6);
  window.addEventListener("scroll", revisarBarra, { passive: true });
  revisarBarra();

  if (!animar) return;
  const anime = window.anime;

  /* ---------- 4. Intro de la pantalla de título ---------- */
  anime.timeline({ easing: "easeOutExpo" })
    .add({ targets: ".horizonte", scaleX: [0, 1], duration: 1300, easing: "easeInOutQuart" })
    .add({ targets: ".hud-etiqueta", opacity: [0, 1], translateY: [10, 0], duration: 700 }, "-=500")
    .add({
      targets: "#nombre .letra",
      opacity: [0, 1], translateY: [24, 0], filter: ["blur(8px)", "blur(0px)"],
      duration: 900, delay: anime.stagger(28)
    }, "-=450")
    .add({ targets: ".lema", opacity: [0, 1], letterSpacing: ["0.4em", "0.08em"], duration: 1400 }, "-=500")
    .add({ targets: "[data-menu]", opacity: [0, 1], translateX: [60, 0], duration: 900, delay: anime.stagger(110) }, "-=1100")
    .add({ targets: ".datos li", opacity: [0, 1], translateY: [16, 0], duration: 700, delay: anime.stagger(120) }, "-=800")
    .add({ targets: ".hud-boton", opacity: [0, 1], scale: [0.6, 1], duration: 600, delay: anime.stagger(120) }, "-=700")
    .add({ targets: ".anillos", opacity: [0, 0.55], duration: 1600, easing: "linear" }, "-=900")
    .add({ targets: ".hero__pie", opacity: [0, 1], duration: 800 }, "-=1200");

  // Contadores de los datos clave.
  document.querySelectorAll("[data-contar]").forEach((el) => {
    const meta = { v: 0 };
    const fin = Number(el.dataset.contar);
    anime({
      targets: meta, v: [fin * 0.6, fin], round: 1, duration: 1800, delay: 1900, easing: "easeOutCubic",
      update: () => { el.textContent = (el.dataset.prefijo || "") + meta.v + (el.dataset.sufijo || ""); }
    });
  });

  /* ---------- 5. Movimiento continuo ---------- */
  // Destello que recorre el horizonte.
  anime({ targets: ".horizonte span", left: ["-12%", "100%"], duration: 3200, delay: 1800, endDelay: 2600, easing: "easeInOutSine", loop: true });

  // Anillos tipo HUD girando.
  document.querySelectorAll("#anillos [data-giro]").forEach((a) => {
    const v = Number(a.dataset.giro);
    anime({ targets: a, rotate: v > 0 ? 360 : -360, duration: 60000 / Math.abs(v), easing: "linear", loop: true });
  });

  // Las pistas del circuito se dibujan y luego viajan pulsos de datos por ellas.
  anime({ targets: trazas, strokeDashoffset: [anime.setDashoffset, 0], duration: 2200, delay: anime.stagger(30), easing: "easeInOutSine" });

  function lanzarPulso() {
    const ruta = trazas[Math.floor(Math.random() * trazas.length)];
    if (!ruta) return;
    const largo = ruta.getTotalLength();
    const punto = crear("circle", { r: 2.6, class: "pulso" });
    const estado = { t: 0 };
    anime({
      targets: estado, t: 1, duration: 1400 + largo * 3, easing: "easeInOutSine",
      update: () => {
        const p = ruta.getPointAtLength(estado.t * largo);
        punto.setAttribute("cx", p.x);
        punto.setAttribute("cy", p.y);
        punto.style.opacity = Math.sin(Math.PI * estado.t);
      },
      complete: () => punto.remove()
    });
  }
  setTimeout(() => { lanzarPulso(); setInterval(lanzarPulso, 650); }, 2400);

  // Partículas flotando.
  particulas.forEach((p) => {
    anime({
      targets: p,
      translateY: -anime.random(40, 180), translateX: anime.random(-30, 30),
      opacity: [p.style.opacity, anime.random(10, 90) / 100],
      duration: anime.random(4000, 9000), delay: anime.random(0, 3000),
      direction: "alternate", loop: true, easing: "easeInOutSine"
    });
  });

  /* ---------- 6. Aparición al hacer scroll ---------- */
  const observador = new IntersectionObserver((entradas) => {
    entradas.forEach((e) => {
      if (!e.isIntersecting) return;
      observador.unobserve(e.target);
      anime({ targets: e.target, opacity: [0, 1], translateY: [34, 0], duration: 900, easing: "easeOutCubic" });
      const destello = e.target.querySelector(".placa__destello");
      if (destello) anime({ targets: destello, scaleX: [0, 1], duration: 1100, delay: 200, easing: "easeOutExpo" });
      const bloques = e.target.querySelectorAll(".cv__bloque");
      if (bloques.length) {
        anime({ targets: bloques, opacity: [0, 1], translateX: [-16, 0], duration: 700, delay: anime.stagger(90, { start: 250 }), easing: "easeOutCubic" });
      }
    });
  }, { threshold: 0, rootMargin: "0px 0px -12% 0px" });
  document.querySelectorAll("[data-revelar]").forEach((el) => observador.observe(el));

  /* ---------- 7. Interacciones ---------- */
  document.querySelectorAll(".opcion").forEach((tarjeta) => {
    const barrido = tarjeta.querySelector(".opcion__barrido");
    tarjeta.addEventListener("mouseenter", () => {
      anime.remove(barrido);
      anime({ targets: barrido, left: ["-30%", "110%"], opacity: [1, 1], duration: 900, easing: "easeInOutQuad",
        complete: () => { barrido.style.opacity = 0; } });
    });
  });

  document.querySelectorAll("[data-menu]").forEach((a) => {
    a.addEventListener("mouseenter", () => { anime.remove(a); anime({ targets: a, translateX: -12, duration: 350, easing: "easeOutQuad" }); });
    a.addEventListener("mouseleave", () => { anime.remove(a); anime({ targets: a, translateX: 0, duration: 450, easing: "easeOutElastic(1, .6)" }); });
  });
})();
