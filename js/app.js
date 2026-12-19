/* GC prácticas · test — lógica de la aplicación (sin dependencias) */
(function () {
  "use strict";

  // ——— Datos fijos ———
  const Q = B.preguntas;
  const byId = Object.create(null);
  Q.forEach(q => (byId[q.id] = q));

  const TEMAS = [
    { k: "OGL", n: "OpenGL", d: "Librerías, primitivas y pipeline" },
    { k: "GLSL", n: "GLSL", d: "Tipos, variables, swizzling y funciones" },
    { k: "SH", n: "Shaders", d: "Vertex, fragment y comunicación con C++" },
    { k: "MOD", n: "Modelos", d: "3DS, Blender y estructura de CarGL" },
    { k: "TRF", n: "Transformaciones", d: "Model, View, Projection y giro del coche" },
    { k: "CAM", n: "Cámaras", d: "lookAt, aérea y seguimiento" },
    { k: "PRY", n: "Proyecciones", d: "Las 12 vistas: perspectivas, ortográficas y oblicuas" },
    { k: "EST", n: "Estado", d: "Z-buffer, culling, CW/CCW, modos y blending" },
    { k: "STN", n: "Selección", d: "Stencil buffer y picking 3D" },
    { k: "LUZ", n: "Iluminación", d: "Phong, luces, materiales y sombreado" },
    { k: "TEX", n: "Texturas", d: "UV, carga, filtrado y shaders" },
    { k: "GUI", n: "GLUT y GLUI", d: "Ratón, teclado e interfaz" },
    { k: "TEO", n: "Teoría del Daypo", d: "Preguntas de los temas que se cuelan en el test" }
  ];
  const TN = Object.fromEntries(TEMAS.map(t => [t.k, t]));
  const SRC = { E19: "Examen ene 2019", WP: "Wuolah · posibles preguntas", DP: "Daypo", N: "Nueva · material 2026" };
  // Reparto de un simulacro: más peso a shaders, GLSL y estado de OpenGL (lo que más cae)
  const PESOS = { OGL: 2, GLSL: 4, SH: 4, MOD: 2, TRF: 2, CAM: 1, PRY: 2, EST: 3, STN: 2, LUZ: 3, TEX: 3, GUI: 1, TEO: 1 };
  const NEG = /\b(NO|FALSA|FALSO|INCORRECTA|EVITAR)\b/;

  const isReal = q => q.src.some(s => s[0] === "E");
  const isWP = q => q.src.includes("WP");
  const isDaypo = q => q.src.includes("DP");
  const isNew = q => q.src.includes("N");
  const isHard = q => q.d >= 3 || NEG.test(q.q);

  // ——— Almacenamiento (solo en este navegador) ———
  const KEY = "gc-pracs-test-v1";
  const DEF = () => ({ q: {}, hist: [], mar: null, set: { pen: "0.3333", theme: null, fecha: "", sim: { n: 30, t: "60", src: "mix", teo: true } } });
  let S = load();
  function load() {
    try {
      const raw = JSON.parse(localStorage.getItem(KEY) || "null");
      if (!raw) return DEF();
      const d = DEF();
      return Object.assign(d, raw, { set: Object.assign(d.set, raw.set || {}) });
    } catch (e) { return DEF(); }
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* sin almacenamiento */ } }
  function rec(id, ok) {
    const r = S.q[id] || (S.q[id] = { n: 0, c: 0, s: 0, l: -1 });
    r.n++; if (ok) { r.c++; r.s++; } else r.s = 0;
    r.l = ok ? 1 : 0;
  }
  const st = id => S.q[id];
  const status = id => { const r = st(id); return !r ? "" : r.l === 1 ? "ok" : "ko"; };
  const pending = id => { const r = st(id); return r && r.c < r.n && r.s < 2; };

  // ——— Utilidades ———
  const $ = s => document.querySelector(s);
  const main = $("#main");
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pct = (a, b) => (b ? Math.round((100 * a) / b) : 0);
  const fmt1 = n => (Math.round(n * 100) / 100).toLocaleString("es-ES", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const mmss = s => { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); };
  const letters = q => (q.o.length === 2 && q.o[0] === "Verdadero" ? ["V", "F"] : ["A", "B", "C", "D"]);
  const EXAMEN = "2027-01-12";
  const examDate = () => { const f = S.set.fecha || EXAMEN; if (!f) return null; const [y, m, d] = f.split("-").map(Number); return new Date(y, m - 1, d); };
  const daysLeft = () => { const e = examDate(); if (!e) return null; const t = new Date(); t.setHours(0, 0, 0, 0); return Math.max(0, Math.round((e - t) / 86400000)); };
  const fechaTxt = () => { const e = examDate(); return e ? e.toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long" }) : ""; };
  const fmtTxt = s => esc(s).replace(/`([^`]+)`/g, "<code>$1</code>");
  const srcTags = q => q.src.map(s => `<span class="tag ${s[0] === "E" ? "real" : s === "DP" || s === "WP" ? "dp" : ""}">${esc(SRC[s] || s)}</span>`).join("");

  // ——— Tema claro / oscuro ———
  function applyTheme() {
    const t = S.set.theme || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    document.documentElement.dataset.theme = t;
  }
  $("#theme").addEventListener("click", () => {
    S.set.theme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    save(); applyTheme();
  });
  applyTheme();

  // ——— Diálogo ———
  const dlg = $("#dlg");
  function ask(title, body, okText, onOk, cancelText = "Seguir") {
    dlg.innerHTML = `<h2>${esc(title)}</h2><p class="muted">${body}</p><div class="row"><button class="btn ghost" data-x>${esc(cancelText)}</button><button class="btn" data-ok>${esc(okText)}</button></div>`;
    dlg.querySelector("[data-x]").onclick = () => dlg.close();
    dlg.querySelector("[data-ok]").onclick = () => { dlg.close(); onOk(); };
    dlg.showModal();
    dlg.querySelector("[data-ok]").focus();
  }

  // ——— Sesión de preguntas ———
  let sess = null;
  let tick = null;

  function makeItems(ids) {
    return ids.map(id => {
      const q = byId[id];
      const order = q.fix ? q.o.map((_, i) => i) : shuffle(q.o.map((_, i) => i));
      return { id, order, ans: null, flag: false, done: false };
    });
  }
  function startSession(o) {
    stopTimer();
    sess = Object.assign({ i: 0, start: Date.now(), limit: 0, finished: false, pen: Number(S.set.pen) }, o);
    sess.items = makeItems(o.ids);
    if (!sess.items.length) { location.hash = "#/"; return; }
    if (sess.limit) startTimer();
    if (location.hash === "#/test") renderQuiz(); else location.hash = "#/test";
  }
  function startTimer() {
    tick = setInterval(() => {
      if (!sess || sess.finished) return stopTimer();
      const left = sess.limit - (Date.now() - sess.start) / 1000;
      const el = $("#timer");
      if (el) { el.textContent = mmss(left); el.classList.toggle("low", left < 120); }
      if (left <= 0) { stopTimer(); finish(true); }
    }, 500);
  }
  function stopTimer() { if (tick) clearInterval(tick); tick = null; }

  // ——— Selección de preguntas ———
  function poolBySource(src, teo) {
    let p = Q;
    if (src === "real") p = Q.filter(q => isReal(q) || isWP(q) || isDaypo(q));
    if (src === "nueva") p = Q.filter(q => !isReal(q) && !isWP(q) && !isDaypo(q));
    if (!teo) p = p.filter(q => q.t !== "TEO");
    return p;
  }
  function pickWeighted(pool, n) {
    const total = Object.values(PESOS).reduce((a, b) => a + b, 0);
    const want = {};
    let acc = 0;
    const ks = TEMAS.map(t => t.k).filter(k => pool.some(q => q.t === k));
    const tot = ks.reduce((a, k) => a + PESOS[k], 0) || total;
    TEMAS.forEach(t => { want[t.k] = ks.includes(t.k) ? Math.floor((PESOS[t.k] * n) / tot) : 0; acc += want[t.k]; });
    // reparte el resto por los temas de más peso
    const order = ks.slice().sort((a, b) => PESOS[b] - PESOS[a]);
    for (let i = 0; acc < n; i = (i + 1) % order.length) { want[order[i]]++; acc++; }
    let out = [];
    TEMAS.forEach(t => {
      // prioriza lo menos visto y lo fallado, con azar
      const cand = shuffle(pool.filter(q => q.t === t.k)).sort((a, b) => score(a) - score(b));
      out = out.concat(cand.slice(0, want[t.k]).map(q => q.id));
    });
    if (out.length < n) {
      const rest = shuffle(pool.filter(q => !out.includes(q.id))).slice(0, n - out.length).map(q => q.id);
      out = out.concat(rest);
    }
    return shuffle(out);
  }
  function score(q) {
    const r = st(q.id);
    if (!r) return Math.random();
    return r.n + (r.l === 0 ? -1.5 : 0) + Math.random();
  }

  // ——— Router ———
  const routes = {
    "": renderHome, simulacro: renderSimCfg, practica: renderPracCfg, temas: renderTemas,
    maraton: renderMaraton, falladas: renderFalladas, stats: renderStats, chuleta: renderChuleta, test: renderQuiz, resultado: renderResult
  };
  function route() {
    const r = (location.hash.replace(/^#\/?/, "").split("?")[0]) || "";
    if (r !== "test") stopTimer();
    if (r === "test" && sess && !sess.finished && sess.limit && !tick) startTimer();
    document.querySelectorAll(".nav a").forEach(a => { if (a.dataset.r === r) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
    (routes[r] || renderHome)();
    window.scrollTo(0, 0);
  }
  window.addEventListener("hashchange", route);

  // ——— Inicio ———
  function temaStats(k) {
    const qs = Q.filter(q => q.t === k);
    let seen = 0, n = 0, c = 0, mast = 0;
    qs.forEach(q => { const r = st(q.id); if (r) { seen++; n += r.n; c += r.c; if (r.s >= 2) mast++; } });
    return { total: qs.length, seen, acc: pct(c, n), n, c, mast, qs };
  }
  function dotsHTML(qs) {
    return `<div class="dots" aria-hidden="true">${qs.map(q => { const s = status(q.id); return `<i class="dot ${s === "ok" ? (st(q.id).s >= 2 ? "ok" : "s") : s === "ko" ? "ko" : ""}"></i>`; }).join("")}</div>`;
  }
  function renderHome() {
    const seen = Object.keys(S.q).filter(id => byId[id]).length;
    let n = 0, c = 0; Object.keys(S.q).forEach(id => { if (byId[id]) { n += S.q[id].n; c += S.q[id].c; } });
    const reales = Q.filter(q => isReal(q) || isWP(q) || isDaypo(q)).length;
    const pend = Q.filter(q => pending(q.id)).length;
    const d = daysLeft();
    main.innerHTML = `
      <section class="hero">
        <div>
          <h1>Prepara el test de prácticas de Gráficos por Computador</h1>
          <p class="lead">${Q.length} preguntas sobre OpenGL, GLSL, shaders y CarGL: el examen de enero de 2019, las «posibles preguntas» de Wuolah, el Daypo y preguntas nuevas sacadas de los PDF, las guías y la presentación de la P2. La opción más larga casi nunca es la buena.</p>
          <div class="row">
            <a class="btn big" href="#/simulacro">Hacer un simulacro</a>
            <a class="btn big ghost" href="#/practica">Practicar con corrección</a>
          </div>
        </div>
        ${d === null
          ? `<button class="count count-set" id="setdate" type="button"><span class="n">?</span><span class="l">Pon la fecha<br>del examen de enero</span></button>`
          : `<button class="count count-set" id="setdate" type="button" aria-label="Cambiar la fecha del examen"><span class="n">${d}</span><span class="l">${d === 1 ? "día" : "días"} para el examen<br>del ${esc(fechaTxt())}</span></button>`}
      </section>
      <div class="facts">
        <span><b>${Q.length}</b>preguntas en total</span>
        <span><b>${reales}</b>de examen, Wuolah o Daypo</span>
        <span><b>${seen}</b>ya respondidas</span>
        <span><b>${n ? pct(c, n) + " %" : "—"}</b>de acierto global</span>
        <span><b>${pend}</b>falladas por repasar</span>
      </div>
      <div class="modes">
        <a class="mode" href="#/simulacro"><h3>Simulacro de examen</h3><p>Preguntas de todos los bloques con tiempo y penalización. No ves si aciertas hasta entregar.</p><span class="go">Empezar</span></a>
        <a class="mode" href="#/practica"><h3>Práctica</h3><p>Corrección y explicación en cuanto respondes. Eliges bloques, fuente y cantidad.</p><span class="go">Configurar</span></a>
        <a class="mode" href="#/maraton"><h3>Todas las preguntas</h3><p>Las ${Q.length} del banco, barajadas y con corrección. Se guarda por dónde vas.</p><span class="go">${S.mar && S.mar.i < S.mar.order.length ? "Continuar" : "Empezar"}</span></a>
        <a class="mode" href="#/temas"><h3>Por bloques</h3><p>Todas las preguntas de un bloque (shaders, stencil, texturas…), en práctica o en examen.</p><span class="go">Elegir bloque</span></a>
        <a class="mode" href="#/falladas"><h3>Repaso de falladas</h3><p>Cada fallo vuelve hasta que lo aciertes dos veces seguidas.</p><span class="go">${pend ? pend + " pendientes" : "Sin pendientes"}</span></a>
        <a class="mode" href="#/chuleta"><h3>Chuleta</h3><p>Todo el contenido de prácticas resumido por bloques, con las trampas de los apuntes de Wuolah.</p><span class="go">Repasar</span></a>
      </div>
      <div class="sec-h"><h2>Tu hoja de respuestas por bloque</h2>
        <div class="legend"><span><i class="dot"></i>sin responder</span><span><i class="dot s"></i>acertada una vez</span><span><i class="dot ok"></i>dominada (2 seguidas)</span><span><i class="dot ko"></i>fallada la última vez</span></div>
      </div>
      <div class="sheetmap">
        ${TEMAS.map(t => { const s = temaStats(t.k); return `<a class="sm-row" href="#/temas" data-t="${t.k}"><span class="sm-name"><b>${esc(t.n)}</b><span>${esc(t.d)}</span></span>${dotsHTML(s.qs)}<span class="sm-pct">${s.n ? s.acc + " %" : "—"}</span></a>`; }).join("")}
      </div>
      <div class="row trap-row"><button class="btn ghost" type="button" data-trampa>Modo trampa: solo las difíciles</button></div>`;
    main.querySelector("[data-trampa]").addEventListener("click", e => { e.preventDefault(); startTrampa(); });
    main.querySelectorAll(".sm-row").forEach(a => a.addEventListener("click", e => { e.preventDefault(); temaAction(a.dataset.t); }));
    $("#setdate").onclick = askDate;
  }
  function askDate() {
    dlg.innerHTML = `<h2>Fecha del examen de prácticas</h2><p class="muted">Se guarda solo en este navegador y sirve para la cuenta atrás.</p>
      <form id="fd" method="dialog"><label class="fld" for="fecha">Día del examen</label><input id="fecha" type="date" value="${esc(S.set.fecha || EXAMEN)}" min="2026-12-01" max="2027-07-31">
      <div class="row"><button class="btn ghost" type="button" data-x>Cancelar</button>${S.set.fecha ? `<button class="btn quiet" type="button" data-del>Volver al 12 de enero</button>` : ""}<button class="btn" type="submit">Guardar</button></div></form>`;
    dlg.querySelector("[data-x]").onclick = () => dlg.close();
    const del = dlg.querySelector("[data-del]"); if (del) del.onclick = () => { S.set.fecha = ""; save(); dlg.close(); renderHome(); };
    dlg.querySelector("#fd").onsubmit = e => { e.preventDefault(); const v = dlg.querySelector("#fecha").value; if (v) { S.set.fecha = v; save(); } dlg.close(); renderHome(); };
    dlg.showModal();
    dlg.querySelector("#fecha").focus();
  }
  function startTrampa() {
    const ids = shuffle(Q.filter(isHard)).slice(0, 25).map(q => q.id);
    startSession({ ids, mode: "practice", kind: "trampa", title: "Modo trampa" });
  }

  // ——— Simulacro ———
  function renderSimCfg() {
    const c = S.set.sim;
    main.innerHTML = `
      <div class="page-h"><h1>Simulacro de examen</h1>
      <p>Preguntas de todos los bloques, con más peso en shaders, GLSL y estado de OpenGL, que es lo que más cae. No verás si aciertas hasta entregar. Puedes dejar preguntas en blanco y marcar las dudosas.</p></div>
      <form class="panel cfg" id="f">
        <fieldset><legend>Número de preguntas</legend><div class="chips">
          ${[20, 30, 40, 60].map(n => `<label class="chip"><input type="radio" name="n" value="${n}" ${c.n == n ? "checked" : ""}><span>${n}</span></label>`).join("")}
        </div></fieldset>
        <fieldset><legend>Tiempo</legend><div class="chips">
          ${[["0", "Sin límite"], ["60", "1 min por pregunta"], ["45", "45 s por pregunta (presión)"]].map(([v, l]) => `<label class="chip"><input type="radio" name="t" value="${v}" ${c.t === v ? "checked" : ""}><span>${l}</span></label>`).join("")}
        </div><p class="hint">Al acabar el tiempo se entrega solo.</p></fieldset>
        <fieldset><legend>Penalización por fallo</legend><div class="chips">
          ${[["0", "Sin penalización"], ["0.3333", "−1/3 por fallo"], ["0.25", "−1/4 por fallo"]].map(([v, l]) => `<label class="chip"><input type="radio" name="p" value="${v}" ${S.set.pen === v ? "checked" : ""}><span>${l}</span></label>`).join("")}
        </div><p class="hint">El material no dice si el examen penaliza. Practica con −1/3 para no contestar a ciegas; en el resultado verás también la nota sin penalizar.</p></fieldset>
        <fieldset><legend>Preguntas</legend><div class="chips">
          ${[["mix", "Todas mezcladas"], ["real", "Solo examen 2019, Wuolah y Daypo"], ["nueva", "Solo las nuevas"]].map(([v, l]) => `<label class="chip"><input type="radio" name="s" value="${v}" ${c.src === v ? "checked" : ""}><span>${l}</span></label>`).join("")}
        </div></fieldset>
        <fieldset><legend>Teoría</legend><div class="chips">
          <label class="chip"><input type="checkbox" name="teo" value="1" ${c.teo !== false ? "checked" : ""}><span>Incluir las preguntas de teoría que salen en el Daypo</span></label>
        </div><p class="hint">Raytracing, Cohen-Sutherland, sombreado rápido de Phong… Aparecen mezcladas en el Daypo de prácticas.</p></fieldset>
        <div class="row"><button class="btn big" type="submit">Empezar el simulacro</button></div>
      </form>`;
    $("#f").addEventListener("submit", e => {
      e.preventDefault();
      const f = new FormData(e.target);
      S.set.sim = { n: Number(f.get("n")), t: f.get("t"), src: f.get("s"), teo: f.get("teo") === "1" };
      S.set.pen = f.get("p");
      save();
      const ids = pickWeighted(poolBySource(S.set.sim.src, S.set.sim.teo !== false), S.set.sim.n);
      startSession({ ids, mode: "exam", kind: "simulacro", title: "Simulacro", limit: Number(S.set.sim.t) * ids.length });
    });
  }

  // ——— Práctica ———
  function renderPracCfg() {
    main.innerHTML = `
      <div class="page-h"><h1>Práctica con corrección</h1>
      <p>Respondes y ves al momento si es correcta y por qué. Sirve para aprender; para medirte, usa el simulacro.</p></div>
      <form class="panel cfg" id="f">
        <fieldset><legend>Bloques</legend><div class="chips">
          ${TEMAS.map(t => `<label class="chip"><input type="checkbox" name="t" value="${t.k}" checked><span>${esc(t.n)}</span></label>`).join("")}
        </div><p class="hint"><button class="btn quiet" type="button" id="all">Marcar todos</button> <button class="btn quiet" type="button" id="none">Quitar todos</button></p></fieldset>
        <fieldset><legend>Fuente</legend><div class="chips">
          <label class="chip"><input type="checkbox" name="s" value="real" checked><span>Examen 2019 (${Q.filter(isReal).length})</span></label>
          <label class="chip"><input type="checkbox" name="s" value="wp" checked><span>Wuolah (${Q.filter(isWP).length})</span></label>
          <label class="chip"><input type="checkbox" name="s" value="dp" checked><span>Daypo (${Q.filter(isDaypo).length})</span></label>
          <label class="chip"><input type="checkbox" name="s" value="n" checked><span>Nuevas (${Q.filter(isNew).length})</span></label>
        </div></fieldset>
        <fieldset><legend>Qué preguntas</legend><div class="chips">
          ${[["all", "Cualquiera"], ["unseen", "Las que no he visto"], ["fail", "Las que he fallado alguna vez"], ["hard", "Difíciles y en negativo"]].map(([v, l], i) => `<label class="chip"><input type="radio" name="f" value="${v}" ${i ? "" : "checked"}><span>${l}</span></label>`).join("")}
        </div></fieldset>
        <fieldset><legend>Cantidad</legend><div class="chips">
          ${[["10", "10"], ["20", "20"], ["30", "30"], ["50", "50"], ["0", "Todas las que encajen"]].map(([v, l]) => `<label class="chip"><input type="radio" name="n" value="${v}" ${v === "20" ? "checked" : ""}><span>${l}</span></label>`).join("")}
        </div></fieldset>
        <p class="muted" id="cnt" aria-live="polite"></p>
        <div class="row"><button class="btn big" type="submit">Empezar a practicar</button></div>
      </form>`;
    const f = $("#f");
    const sel = () => {
      const fd = new FormData(f);
      const ts = fd.getAll("t"), ss = fd.getAll("s"), filt = fd.get("f");
      return Q.filter(q => ts.includes(q.t)
        && ((ss.includes("real") && isReal(q)) || (ss.includes("wp") && isWP(q)) || (ss.includes("dp") && isDaypo(q)) || (ss.includes("n") && isNew(q)))
        && (filt === "all" || (filt === "unseen" && !st(q.id)) || (filt === "fail" && st(q.id) && st(q.id).c < st(q.id).n) || (filt === "hard" && isHard(q))));
    };
    const upd = () => { const n = sel().length; $("#cnt").textContent = n ? `${n} preguntas encajan con estos filtros.` : "Ninguna pregunta encaja con estos filtros: amplía los bloques o la fuente."; };
    f.addEventListener("change", upd); upd();
    $("#all").onclick = () => { f.querySelectorAll("[name=t]").forEach(i => (i.checked = true)); upd(); };
    $("#none").onclick = () => { f.querySelectorAll("[name=t]").forEach(i => (i.checked = false)); upd(); };
    f.addEventListener("submit", e => {
      e.preventDefault();
      const pool = sel(); if (!pool.length) return;
      const n = Number(new FormData(f).get("n")) || pool.length;
      const ids = shuffle(pool).slice(0, n).map(q => q.id);
      startSession({ ids, mode: "practice", kind: "practica", title: "Práctica" });
    });
  }

  // ——— Por temas ———
  function renderTemas() {
    main.innerHTML = `
      <div class="page-h"><h1>Por bloques</h1><p>Cada punto es una pregunta del bloque. Practica para aprender o haz el bloque en modo examen para medirte.</p></div>
      <div class="tlist">${TEMAS.map(t => {
        const s = temaStats(t.k); const r = s.qs.filter(q => isReal(q) || isWP(q) || isDaypo(q)).length;
        return `<div class="titem"><div><h3>${esc(t.n)} · ${esc(t.d)}</h3><p>${s.total} preguntas, ${r} del examen, Wuolah o Daypo · vistas ${s.seen} · dominadas ${s.mast}${s.n ? " · acierto " + s.acc + " %" : ""}</p></div>
          <div class="row"><button class="btn" data-p="${t.k}">Practicar</button><button class="btn ghost" data-e="${t.k}">Examen del bloque</button></div>${dotsHTML(s.qs)}</div>`;
      }).join("")}</div>`;
    main.querySelectorAll("[data-p]").forEach(b => b.onclick = () => startTema(b.dataset.p, "practice"));
    main.querySelectorAll("[data-e]").forEach(b => b.onclick = () => startTema(b.dataset.e, "exam"));
  }
  function temaAction(k) {
    const t = TN[k];
    ask(`${t.n} · ${t.d}`, "¿Cómo quieres hacer este bloque? En práctica ves la corrección en cada pregunta; en examen, al entregar.", "Practicar", () => startTema(k, "practice"), "Cancelar");
    const b = document.createElement("button"); b.className = "btn ghost"; b.textContent = "Examen del bloque";
    b.onclick = () => { dlg.close(); startTema(k, "exam"); };
    dlg.querySelector(".row").insertBefore(b, dlg.querySelector("[data-ok]"));
  }
  function startTema(k, mode) {
    const ids = shuffle(Q.filter(q => q.t === k)).map(q => q.id);
    startSession({ ids, mode, kind: "tema", title: TN[k].n, limit: 0 });
  }

  // ——— Todas las preguntas (maratón) ———
  function renderMaraton() {
    const m = S.mar;
    const going = m && m.i < m.order.length;
    main.innerHTML = `
      <div class="page-h"><h1>Todas las preguntas</h1><p>Las ${Q.length} preguntas del banco, barajadas y con corrección al momento. Se guarda dónde lo dejas, así que puedes hacerlas en varios días.</p></div>
      <div class="panel">
        ${going ? `<p><b>Vas por la ${m.i + 1} de ${m.order.length}.</b> Llevas ${m.ok} aciertos y ${m.ko} fallos (${pct(m.ok, m.ok + m.ko)} %).</p>` : m ? `<p><b>Terminaste la vuelta completa:</b> ${m.ok} aciertos y ${m.ko} fallos (${pct(m.ok, m.ok + m.ko)} %).</p>` : `<p>Aún no has empezado ninguna vuelta.</p>`}
        <div class="row">${going ? `<button class="btn big" id="go">Continuar</button><button class="btn ghost" id="new">Empezar otra vuelta</button>` : `<button class="btn big" id="new">Empezar una vuelta</button>`}</div>
      </div>`;
    const go = $("#go"); if (go) go.onclick = resumeMaraton;
    $("#new").onclick = () => {
      const start = () => { S.mar = { order: shuffle(Q.map(q => q.id)), i: 0, ok: 0, ko: 0 }; save(); resumeMaraton(); };
      if (going) ask("¿Empezar otra vuelta?", "Perderás la posición de la vuelta actual. Tus estadísticas por pregunta se mantienen.", "Empezar de nuevo", start, "Cancelar"); else start();
    };
  }
  function resumeMaraton() {
    const m = S.mar;
    const ids = m.order.slice(m.i).filter(id => byId[id]);
    startSession({ ids, mode: "practice", kind: "maraton", title: "Todas las preguntas", offset: m.i, total: m.order.length });
  }

  // ——— Falladas ———
  function renderFalladas() {
    const ids = Q.filter(q => pending(q.id)).map(q => q.id);
    if (!ids.length) {
      main.innerHTML = `<div class="page-h"><h1>Repaso de falladas</h1></div><div class="empty"><h2>No tienes falladas pendientes</h2><p>Cuando falles una pregunta aparecerá aquí, y saldrá de la lista al acertarla dos veces seguidas.</p><div class="row" style="justify-content:center"><a class="btn" href="#/simulacro">Hacer un simulacro</a><a class="btn ghost" href="#/practica">Practicar</a></div></div>`;
      return;
    }
    const by = {}; ids.forEach(id => (by[byId[id].t] = (by[byId[id].t] || 0) + 1));
    main.innerHTML = `
      <div class="page-h"><h1>Repaso de falladas</h1><p>Tienes ${ids.length} preguntas pendientes. Cada una sale de la lista cuando la aciertas dos veces seguidas.</p></div>
      <div class="panel"><div class="bars">${TEMAS.filter(t => by[t.k]).map(t => `<div class="bar-row"><span>${esc(t.n)}</span><span class="bar"><i class="r" style="width:${pct(by[t.k], ids.length)}%"></i></span><span class="v">${by[t.k]}</span></div>`).join("")}</div>
      <div class="row" style="margin-top:1.2rem"><button class="btn big" id="go">Repasar las ${ids.length}</button></div></div>`;
    $("#go").onclick = () => startSession({ ids: shuffle(ids), mode: "practice", kind: "falladas", title: "Repaso de falladas" });
  }

  // ——— Pantalla de pregunta ———
  function renderQuiz() {
    if (!sess) { location.hash = "#/"; return; }
    if (sess.finished) { location.hash = "#/resultado"; return; }
    const it = sess.items[sess.i];
    const q = byId[it.id];
    const L = letters(q);
    const exam = sess.mode === "exam";
    const n = sess.items.length;
    const shownN = sess.kind === "maraton" ? `${sess.offset + sess.i + 1} de ${sess.total}` : `${sess.i + 1} de ${n}`;
    const answered = sess.items.filter(x => x.ans !== null).length;
    const progress = exam ? pct(answered, n) : pct(sess.items.filter(x => x.done).length, n);
    const left = sess.limit ? sess.limit - (Date.now() - sess.start) / 1000 : 0;

    const optHTML = it.order.map((oi, pos) => {
      let cls = "", dis = "";
      if (!exam && it.done) {
        dis = "disabled";
        if (oi === q.a) cls = "right"; else if (oi === it.ans) cls = "wrong"; else cls = "dim";
      }
      return `<li><button class="opt ${cls}" type="button" data-oi="${oi}" aria-pressed="${it.ans === oi}" ${dis}><span class="bub" aria-hidden="true">${L[pos]}</span><span>${esc(q.o[oi])}</span></button></li>`;
    }).join("");

    let expl = "";
    if (!exam && it.done) {
      const ok = it.ans === q.a;
      const goodPos = it.order.indexOf(q.a);
      expl = `<div class="expl ${ok ? "ok" : "ko"}" role="status"><h3>${ok ? "Correcto" : `Incorrecto: la correcta es la ${L[goodPos]}`}</h3><p>${esc(q.e)}</p></div>`;
    }

    const sheet = exam ? `
      <aside class="sheet" aria-label="Hoja de respuestas">
        <h3>Hoja de respuestas</h3><p class="sub">${answered} de ${n} contestadas${sess.items.some(x => x.flag) ? " · " + sess.items.filter(x => x.flag).length + " dudosas" : ""}</p>
        <div class="grid-ans" style="--rows:${Math.ceil(n / 2)}">${sess.items.map((x, k) => {
          const qq = byId[x.id];
          const cells = [0, 1, 2, 3].map(p => p < x.order.length ? `<span class="c ${x.ans !== null && x.order[p] === x.ans ? "f" : ""}"></span>` : `<span></span>`).join("");
          return `<button type="button" class="ans ${k === sess.i ? "cur" : ""} ${x.flag ? "fl" : ""}" data-go="${k}" aria-label="Pregunta ${k + 1}${x.ans !== null ? ", contestada" : ", en blanco"}${x.flag ? ", dudosa" : ""}"><span class="n">${k + 1}</span>${cells}</button>`;
        }).join("")}</div>
        <div class="row"><button class="btn" id="submit" type="button">Entregar examen</button></div>
      </aside>` : "";

    main.innerHTML = `
      <div class="quiz ${exam ? "" : "solo"}">
        <div>
          <div class="qbar">
            <button class="btn quiet" id="quit" type="button">Salir</button>
            <span class="muted small">${esc(sess.title)}</span>
            <span class="prog" aria-hidden="true"><i style="width:${progress}%"></i></span>
            ${sess.limit ? `<span class="timer ${left < 120 ? "low" : ""}" id="timer" aria-label="Tiempo restante">${mmss(left)}</span>` : ""}
            ${!exam ? `<span class="muted small">${sess.items.filter(x => x.done && x.ans === byId[x.id].a).length} ✓ · ${sess.items.filter(x => x.done && x.ans !== byId[x.id].a).length} ✗</span>` : ""}
          </div>
          <article class="qcard">
            ${exam ? "" : `<div class="qmeta"><span class="tag">${esc(TN[q.t].n)}</span>${srcTags(q)}${it.done && isHard(q) ? '<span class="tag hard">Trampa</span>' : ""}</div>`}
            <p class="qnum">Pregunta ${shownN}</p>
            <h2 class="qtext" id="qt">${esc(q.q)}</h2>
            <ol class="opts" aria-labelledby="qt">${optHTML}</ol>
            ${expl}
            <div class="qfoot">
              <div class="row">
                ${exam ? `<button class="btn quiet" id="prev" type="button" ${sess.i === 0 ? "disabled" : ""}>Anterior</button>` : ""}
                ${exam ? `<button class="btn quiet flag" id="flag" type="button" aria-pressed="${it.flag}">${it.flag ? "Marcada como dudosa" : "Marcar como dudosa"}</button>` : ""}
                ${exam && it.ans !== null ? `<button class="btn quiet" id="clear" type="button">Dejar en blanco</button>` : ""}
              </div>
              <div class="row">
                <span class="kbd">Teclas ${q.o.length === 2 ? "<kbd>V</kbd> <kbd>F</kbd>" : "<kbd>1</kbd>–<kbd>4</kbd>"} para responder, <kbd>Intro</kbd> para seguir${exam ? ", <kbd>←</kbd> <kbd>→</kbd> para moverte, <kbd>M</kbd> dudosa" : ""}</span>
                ${exam ? `<button class="btn" id="next" type="button">${sess.i < n - 1 ? "Siguiente" : "Revisar y entregar"}</button>`
                       : it.done ? `<button class="btn" id="next" type="button">${sess.i < n - 1 ? "Siguiente" : "Ver resultado"}</button>` : ""}
              </div>
            </div>
          </article>
        </div>
        ${sheet}
      </div>`;

    main.querySelectorAll(".opt").forEach(b => b.addEventListener("click", () => choose(Number(b.dataset.oi))));
    const nx = $("#next"); if (nx) nx.onclick = next;
    const pv = $("#prev"); if (pv) pv.onclick = () => go(sess.i - 1);
    const fl = $("#flag"); if (fl) fl.onclick = () => { it.flag = !it.flag; renderQuiz(); };
    const cl = $("#clear"); if (cl) cl.onclick = () => { it.ans = null; renderQuiz(); };
    const sb = $("#submit"); if (sb) sb.onclick = confirmSubmit;
    main.querySelectorAll("[data-go]").forEach(b => b.onclick = () => go(Number(b.dataset.go)));
    $("#quit").onclick = quit;
    const exp = main.querySelector(".expl");
    if (exp && nx) { nx.focus({ preventScroll: true }); exp.scrollIntoView({ block: "nearest" }); }
  }

  function choose(oi) {
    const it = sess.items[sess.i];
    if (sess.mode === "exam") {
      it.ans = it.ans === oi ? null : oi;
      renderQuiz();
      return;
    }
    if (it.done) return;
    const q = byId[it.id];
    it.ans = oi; it.done = true;
    const ok = oi === q.a;
    rec(q.id, ok);
    if (sess.kind === "maraton" && S.mar) { S.mar.i++; ok ? S.mar.ok++ : S.mar.ko++; }
    save();
    renderQuiz();
  }
  function go(k) { if (k < 0 || k >= sess.items.length) return; sess.i = k; renderQuiz(); }
  function next() {
    const n = sess.items.length;
    if (sess.mode === "exam") { if (sess.i < n - 1) go(sess.i + 1); else confirmSubmit(); return; }
    const it = sess.items[sess.i];
    if (!it.done) return;
    if (sess.i < n - 1) go(sess.i + 1); else finish(false);
  }
  function confirmSubmit() {
    const blank = sess.items.filter(x => x.ans === null).length;
    const flags = sess.items.filter(x => x.flag).length;
    const extra = [blank ? `${blank} en blanco` : "", flags ? `${flags} marcadas como dudosas` : ""].filter(Boolean).join(" y ");
    ask("¿Entregar el examen?", extra ? `Tienes ${extra}. Después de entregar ya no podrás cambiar respuestas.` : "Has contestado todas. Después de entregar ya no podrás cambiar respuestas.", "Entregar", () => finish(false), "Seguir revisando");
  }
  function quit() {
    const doneAny = sess.items.some(x => x.done || x.ans !== null);
    if (!doneAny) { sess = null; stopTimer(); location.hash = "#/"; return; }
    if (sess.mode === "exam") {
      ask("¿Salir del simulacro?", "Si sales sin entregar, este intento no cuenta para tus estadísticas.", "Salir sin entregar", () => { sess = null; stopTimer(); location.hash = "#/"; }, "Seguir");
    } else {
      ask("¿Terminar aquí?", "Verás el resultado de las que has respondido. Lo que llevas ya está guardado.", "Ver resultado", () => finish(false), "Seguir");
    }
  }

  function finish(byTime) {
    stopTimer();
    if (sess.mode === "exam") sess.items.forEach(x => { if (x.ans !== null) rec(x.id, x.ans === byId[x.id].a); });
    const items = sess.mode === "exam" ? sess.items : sess.items.filter(x => x.done);
    const ok = items.filter(x => x.ans === byId[x.id].a).length;
    const bl = items.filter(x => x.ans === null).length;
    const ko = items.length - ok - bl;
    const n = items.length || 1;
    sess.res = {
      n: items.length, ok, ko, bl, byTime,
      nota: Math.max(0, ((ok - ko * sess.pen) / n) * 10),
      notaSin: (ok / n) * 10,
      dur: Math.round((Date.now() - sess.start) / 1000)
    };
    sess.finished = true;
    if (items.length) {
      S.hist.unshift({ d: Date.now(), k: sess.kind, m: sess.mode, t: sess.title, n: items.length, ok, ko, bl, nota: sess.res.nota, sin: sess.res.notaSin, pen: sess.pen, dur: sess.res.dur });
      S.hist = S.hist.slice(0, 200);
    }
    save();
    if (location.hash === "#/resultado") renderResult(); else location.hash = "#/resultado";
  }

  // ——— Resultado ———
  function renderResult() {
    if (!sess || !sess.finished) { location.hash = "#/"; return; }
    const r = sess.res;
    const exam = sess.mode === "exam";
    const items = exam ? sess.items : sess.items.filter(x => x.done);
    if (!items.length) { main.innerHTML = `<div class="empty"><h2>No has respondido ninguna pregunta</h2><div class="row" style="justify-content:center"><a class="btn" href="#/">Volver al inicio</a></div></div>`; return; }
    const show = exam && sess.pen > 0 ? r.nota : r.notaSin;
    const byT = {};
    items.forEach(x => { const t = byId[x.id].t; const o = byT[t] || (byT[t] = { ok: 0, ko: 0, bl: 0 }); if (x.ans === null) o.bl++; else if (x.ans === byId[x.id].a) o.ok++; else o.ko++; });
    const filt = sess.filt || (r.ko + r.bl ? "mal" : "todas");
    const list = items.map((x, k) => ({ x, k })).filter(({ x }) => {
      const good = x.ans === byId[x.id].a;
      return filt === "todas" || (filt === "mal" && !good) || (filt === "bien" && good) || (filt === "duda" && x.flag);
    });
    main.innerHTML = `
      <section class="res-top">
        <div class="grade ${show >= 5 ? "pass" : "fail"}">${fmt1(show)}<small> / 10</small></div>
        <div>
          <h1 style="font-size:clamp(1.6rem,1.2rem+1.6vw,2.4rem)">${r.byTime ? "Se acabó el tiempo: examen entregado" : esc(sess.title) + (exam ? " entregado" : " terminado")}</h1>
          <div class="res-nums">
            <span><b>${r.ok}</b>aciertos</span><span><b>${r.ko}</b>fallos</span>${exam ? `<span><b>${r.bl}</b>en blanco</span>` : ""}
            ${exam && sess.pen > 0 ? `<span><b>${fmt1(r.notaSin)}</b>sin penalización</span>` : ""}
            <span><b>${mmss(r.dur)}</b>tiempo</span>
          </div>
          <div class="row" style="margin-top:1rem">
            <button class="btn" id="again">${sess.kind === "simulacro" ? "Otro simulacro" : "Repetir con otras preguntas"}</button>
            ${r.ko ? `<button class="btn ghost" id="redo">Repetir solo las falladas</button>` : ""}
            <a class="btn quiet" href="#/">Inicio</a>
          </div>
        </div>
      </section>
      <div class="sec-h"><h2>Por bloque</h2></div>
      <div class="panel bars">${TEMAS.filter(t => byT[t.k]).map(t => { const o = byT[t.k]; const tot = o.ok + o.ko + o.bl; return `<div class="bar-row"><span>${esc(t.n)}</span><span class="bar"><i class="g" style="width:${pct(o.ok, tot)}%"></i><i class="r" style="width:${pct(o.ko, tot)}%"></i></span><span class="v">${o.ok}/${tot}</span></div>`; }).join("")}</div>
      <div class="sec-h"><h2>Revisión</h2></div>
      <div class="filters" role="group" aria-label="Filtrar la revisión">
        ${[["mal", "Falladas y en blanco"], ["bien", "Acertadas"], ...(exam ? [["duda", "Dudosas"]] : []), ["todas", "Todas"]].map(([v, l]) => `<button class="btn ${filt === v ? "" : "quiet"}" data-f="${v}" type="button" aria-pressed="${filt === v}">${l}</button>`).join("")}
      </div>
      <div class="review">${list.length ? list.map(({ x, k }) => reviewItem(x, k)).join("") : `<p class="muted">No hay preguntas en este filtro.</p>`}</div>`;
    main.querySelectorAll("[data-f]").forEach(b => b.onclick = () => { sess.filt = b.dataset.f; renderResult(); });
    $("#again").onclick = again;
    const rd = $("#redo"); if (rd) rd.onclick = () => startSession({ ids: shuffle(items.filter(x => x.ans !== null && x.ans !== byId[x.id].a).map(x => x.id)), mode: "practice", kind: "falladas", title: "Repetir las falladas" });
  }
  function reviewItem(x, k) {
    const q = byId[x.id]; const L = letters(q);
    const good = x.ans === q.a; const blank = x.ans === null;
    return `<div class="rv ${blank ? "bl" : good ? "ok" : "ko"}">
      <div class="qmeta"><span class="tag">${k + 1} · ${esc(TN[q.t].n)}</span>${srcTags(q)}${x.flag ? '<span class="tag dp">Dudosa</span>' : ""}${blank ? '<span class="tag dp">En blanco</span>' : ""}</div>
      <p class="q">${esc(q.q)}</p>
      <ol>${x.order.map((oi, p) => `<li class="${oi === q.a ? "c" : oi === x.ans ? "x" : ""}"><span>${L[p]})</span><span>${esc(q.o[oi])}</span></li>`).join("")}</ol>
      <p class="muted small">${esc(q.e)}</p></div>`;
  }
  function again() {
    const k = sess.kind;
    if (k === "simulacro") { const ids = pickWeighted(poolBySource(S.set.sim.src, S.set.sim.teo !== false), S.set.sim.n); startSession({ ids, mode: "exam", kind: "simulacro", title: "Simulacro", limit: Number(S.set.sim.t) * ids.length }); }
    else if (k === "tema") { const t = byId[sess.items[0].id].t; startTema(t, sess.mode); }
    else if (k === "trampa") startTrampa();
    else if (k === "maraton") location.hash = "#/maraton";
    else if (k === "falladas") location.hash = "#/falladas";
    else location.hash = "#/practica";
  }

  // ——— Progreso ———
  function renderStats() {
    let n = 0, c = 0, seen = 0, mast = 0;
    Q.forEach(q => { const r = st(q.id); if (r) { seen++; n += r.n; c += r.c; if (r.s >= 2) mast++; } });
    const sims = S.hist.filter(h => h.k === "simulacro");
    const avg = sims.length ? sims.slice(0, 5).reduce((a, h) => a + h.nota, 0) / Math.min(5, sims.length) : null;
    main.innerHTML = `
      <div class="page-h"><h1>Tu progreso</h1><p>Se guarda solo en este navegador. Para pasarlo a otro dispositivo, usa la copia de seguridad del final.</p></div>
      <div class="facts">
        <span><b>${seen} / ${Q.length}</b>preguntas vistas</span>
        <span><b>${mast}</b>dominadas (2 seguidas)</span>
        <span><b>${n ? pct(c, n) + " %" : "—"}</b>de acierto global</span>
        <span><b>${sims.length}</b>simulacros entregados</span>
        <span><b>${avg === null ? "—" : fmt1(avg)}</b>media de los 5 últimos</span>
      </div>
      <div class="sec-h"><h2>Acierto por bloque</h2><span class="muted small">Verde, aciertos; rojo, fallos. A la derecha, cuánto del bloque has visto.</span></div>
      <div class="panel bars wide">${TEMAS.map(t => { const s = temaStats(t.k); return `<div class="bar-row"><span>${esc(t.n)}</span><span class="bar" title="${s.seen} de ${s.total} vistas"><i class="g" style="width:${s.n ? s.acc : 0}%"></i><i class="r" style="width:${s.n ? 100 - s.acc : 0}%"></i></span><span class="v">${s.n ? s.acc + " %" : "—"} · ${pct(s.seen, s.total)} % visto</span></div>`; }).join("")}</div>
      <div class="sec-h"><h2>Historial</h2></div>
      ${S.hist.length ? `<div class="panel" style="overflow-x:auto"><table class="hist"><thead><tr><th>Fecha</th><th>Modo</th><th>Preguntas</th><th>Aciertos</th><th>Fallos</th><th>Nota</th><th>Tiempo</th></tr></thead><tbody>
        ${S.hist.slice(0, 40).map(h => `<tr><td>${new Date(h.d).toLocaleString("es-ES", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}</td><td>${esc(h.t)}${h.m === "exam" ? "" : " (práctica)"}</td><td class="num">${h.n}</td><td class="num">${h.ok}</td><td class="num">${h.ko}${h.bl ? " + " + h.bl + " en blanco" : ""}</td><td class="num"><b>${fmt1(h.m === "exam" && h.pen > 0 ? h.nota : h.sin)}</b></td><td class="num">${mmss(h.dur)}</td></tr>`).join("")}
      </tbody></table></div>` : `<div class="empty"><h2>Todavía no hay intentos</h2><p>Haz un simulacro o una práctica y aquí verás cómo evolucionas.</p></div>`}
      <div class="sec-h"><h2>Copia de seguridad</h2></div>
      <div class="panel"><p class="muted">Descarga tu progreso para pasarlo a otro dispositivo, o bórralo para empezar de cero.</p>
        <div class="row"><button class="btn quiet" id="exp">Descargar progreso</button><label class="btn quiet" for="imp">Cargar progreso</label><input id="imp" type="file" accept="application/json" class="hide"><button class="btn quiet" id="reset" style="color:var(--red)">Borrar todo el progreso</button></div></div>`;
    $("#exp").onclick = () => {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([JSON.stringify(S)], { type: "application/json" }));
      a.download = "gc-pracs-test-progreso.json"; a.click();
    };
    $("#imp").onchange = e => {
      const f = e.target.files[0]; if (!f) return;
      f.text().then(t => { try { const d = JSON.parse(t); if (!d.q) throw 0; S = Object.assign(DEF(), d); save(); renderStats(); } catch (err) { ask("No se ha podido cargar", "El archivo no es una copia de progreso de esta web.", "Entendido", () => {}, "Cerrar"); } });
    };
    $("#reset").onclick = () => ask("¿Borrar todo el progreso?", "Se borran las estadísticas de todas las preguntas, el historial y la vuelta de «Todas las preguntas». La fecha del examen se mantiene. No se puede deshacer.", "Borrar", () => { S = DEF(); save(); renderStats(); }, "Cancelar");
  }

  // ——— Chuleta ———
  function renderChuleta() {
    const BL = TEMAS.concat([{ k: "TRAMPAS", n: "Trampas", d: "Errores de los apuntes de Wuolah y respuestas que se marcan" }]);
    const C = Object.fromEntries(B.chuleta.map(c => [c.t, c.f]));
    main.innerHTML = `
      <div class="page-h"><h1>Chuleta de prácticas</h1><p>Lo que hay que saber de cada bloque, sacado de los PDF de OpenGL, las guías, la presentación y el enunciado de la P2. Busca una función o un concepto para filtrar.</p></div>
      <div class="chu-tools"><label class="fld" for="chq">Buscar en la chuleta</label><input id="chq" type="search" placeholder="Ej.: glStencilOp, swizzling, cabinet…" autocomplete="off">
        <nav class="chu-nav" aria-label="Bloques de la chuleta">${BL.filter(b => C[b.k]).map(b => `<a href="#/chuleta" data-go="${b.k}">${esc(b.n)}</a>`).join("")}</nav></div>
      <div id="chu">${BL.filter(b => C[b.k]).map(b => `<section class="chu" id="c-${b.k}" data-k="${b.k}"><div class="chu-h"><h2>${esc(b.n)}</h2><span class="muted">${esc(b.d)}</span>${TN[b.k] ? `<button class="btn quiet" type="button" data-p="${b.k}">Practicar este bloque</button>` : ""}</div>
        <dl>${C[b.k].map(([t, d]) => `<div class="chu-i"><dt>${fmtTxt(t)}</dt><dd>${fmtTxt(d)}</dd></div>`).join("")}</dl></section>`).join("")}</div>
      <p class="muted" id="chn" aria-live="polite"></p>`;
    const q = $("#chq");
    q.addEventListener("input", () => {
      const v = q.value.trim().toLowerCase(); let vis = 0;
      main.querySelectorAll(".chu").forEach(sec => {
        let any = 0;
        sec.querySelectorAll(".chu-i").forEach(i => { const ok = !v || i.textContent.toLowerCase().includes(v); i.hidden = !ok; if (ok) any++; });
        sec.hidden = !any; vis += any;
      });
      $("#chn").textContent = v ? (vis ? `${vis} apartados contienen «${q.value.trim()}».` : `Nada contiene «${q.value.trim()}».`) : "";
    });
    main.querySelectorAll("[data-go]").forEach(a => a.onclick = e => { e.preventDefault(); const el = $("#c-" + a.dataset.go); if (el) el.scrollIntoView({ block: "start" }); });
    main.querySelectorAll("[data-p]").forEach(b => b.onclick = () => startTema(b.dataset.p, "practice"));
  }

  // ——— Teclado ———
  document.addEventListener("keydown", e => {
    if (location.hash !== "#/test" || !sess || sess.finished || dlg.open) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const t = e.target; if (t && (t.tagName === "INPUT" || t.tagName === "SELECT" || t.tagName === "TEXTAREA")) return;
    const it = sess.items[sess.i];
    const key = e.key.toLowerCase();
    const map = it.order.length === 2 ? { 1: 0, 2: 1, v: 0, f: 1 } : { 1: 0, 2: 1, 3: 2, 4: 3, a: 0, b: 1, c: 2, d: 3 };
    if (key in map) {
      const pos = map[key];
      if (pos < it.order.length) { e.preventDefault(); choose(it.order[pos]); }
      return;
    }
    if (key === "enter" && !(t && t.tagName === "BUTTON")) { e.preventDefault(); next(); }
    else if (sess.mode === "exam" && key === "arrowright") go(sess.i + 1);
    else if (sess.mode === "exam" && key === "arrowleft") go(sess.i - 1);
    else if (sess.mode === "exam" && key === "m") { it.flag = !it.flag; renderQuiz(); }
  });

  route();
})();
