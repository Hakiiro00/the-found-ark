'use strict';
/* DA RIEMPIRE quando ci sono. Vuoto = il pulsante non compare.
   store:  link del Play Store
   tester: link per iscriversi alla prova chiusa (un modulo, o "mailto:indirizzo") */
const LINK = { store: '', tester: '' };

for (const a of document.querySelectorAll('[data-link]')) {
  const u = LINK[a.dataset.link];
  if (!u) continue;
  a.href = u;
  a.hidden = false;
  if (a.dataset.link === 'store') a.textContent = 'Installa dal Play Store';
}
if (LINK.store) {
  document.querySelector('[data-stato]').textContent = "Gioco di ruolo d'azione per Android. Gratis.";
  document.querySelector('.fine h2').textContent = 'Su Android, gratis';
  document.querySelector('[data-uscita]').textContent = 'The Found Ark è sul Play Store.';
} else if (LINK.tester) {
  document.querySelector('[data-uscita]').textContent = 'Prima del Play Store c\'è una prova chiusa. Serve un telefono Android e un account Google: giochi quando vuoi e resti iscritto per 14 giorni.';
}

/* ---------- lo scontro con Capocava ---------- */
{
  const tela = document.getElementById('campo'), c = tela.getContext('2d');
  const velo = document.getElementById('velo'), esito = document.getElementById('esito');
  const dettaglio = document.getElementById('dettaglio'), via = document.getElementById('via');
  const L = 600, CX = 300, CY = 312, RAG = 262;           // spazio di gioco: 600 x 600
  const VITA = 40, AVVISO = 1, ROSSO = '232,60,44';
  const carica = n => { const i = new Image(); i.onload = () => { if (!vivo) disegna(); }; i.src = `img/${n}.webp`; return i; };
  let vivo = false, prima = 0, dito = null, S;
  const tasti = new Set();
  const nuovo = () => ({ t: 0, vita: VITA, vite: 3, eroe: { x: 300, y: 500, dx: 1, passo: 0 }, boss: { x: 300, y: 270, dx: -1, passo: 0 },
    segni: [], prossimo: 1.1, colpo: 0, taglio: 0, salvo: 0, lampo: 0, scossa: 0, numeri: [], schivati: 0 });
  S = nuovo();
  S.segni = [{ tipo: 'linea', x: 300, y: 270, a: 1.05, t: .55 }, { tipo: 'cerchio', x: 175, y: 440, r: 72, t: .3 }];
  const im = { terra: carica('terreno_1'), arena: carica('arena_1'), boss: carica('boss_capocava'), eroe: carica('eroe') };

  const dentro = (s, p) => {
    const dx = p.x - s.x, dy = p.y - s.y;
    if (s.tipo === 'cerchio') return Math.hypot(dx, dy) < s.r + 8;
    const avanti = dx * Math.cos(s.a) + dy * Math.sin(s.a), lato = Math.abs(-dx * Math.sin(s.a) + dy * Math.cos(s.a));
    return avanti > -20 && lato < 40;
  };
  const attacca = () => {
    const { boss: b, eroe: e } = S, a = Math.atan2(e.y - b.y, e.x - b.x), rabbia = S.vita <= VITA / 2, k = Math.random();
    const linea = g => S.segni.push({ tipo: 'linea', x: b.x, y: b.y, a: a + g, t: 0 });
    if (k < .5) { linea(0); if (rabbia) { linea(.6); linea(-.6); } }
    else if (k < .78) S.segni.push({ tipo: 'cerchio', x: b.x, y: b.y, r: rabbia ? 165 : 140, t: 0 });
    else for (let i = 0; i < (rabbia ? 3 : 1); i++) {
      const g = i * 2.1 + a;
      S.segni.push({ tipo: 'cerchio', x: e.x + (i ? Math.cos(g) * 105 : 0), y: e.y + (i ? Math.sin(g) * 105 : 0), r: 74, t: 0 });
    }
    S.prossimo = rabbia ? 1.75 : 2.05;
  };
  const cammina = (p, vx, vy, v, d, raggio) => {
    const m = Math.hypot(vx, vy);
    if (m < .05) { p.passo = 0; return; }
    const q = Math.min(1, m) * v * d / m;
    p.x += vx * q; p.y += vy * q; p.passo += d * 11;
    if (Math.abs(vx) > .1) p.dx = Math.sign(vx);
    const r = Math.hypot(p.x - CX, p.y - CY);
    if (r > raggio) { p.x = CX + (p.x - CX) * raggio / r; p.y = CY + (p.y - CY) * raggio / r; }
  };
  const avanza = d => {
    const { boss: b, eroe: e } = S;
    S.t += d;
    for (const k of ['salvo', 'lampo', 'taglio', 'scossa']) S[k] = Math.max(0, S[k] - d);
    let vx = 0, vy = 0;
    if (tasti.has('ArrowLeft') || tasti.has('KeyA')) vx--;
    if (tasti.has('ArrowRight') || tasti.has('KeyD')) vx++;
    if (tasti.has('ArrowUp') || tasti.has('KeyW')) vy--;
    if (tasti.has('ArrowDown') || tasti.has('KeyS')) vy++;
    if (dito) { vx = (dito.x - dito.x0) / 45; vy = (dito.y - dito.y0) / 45; }
    cammina(e, vx, vy, 250, d, RAG - 14);
    const dx = e.x - b.x, dy = e.y - b.y, dist = Math.hypot(dx, dy);
    if (!S.segni.length && dist > 90) cammina(b, dx / dist, dy / dist, 70, d, RAG - 60);
    b.dx = dx < 0 ? -1 : 1;
    S.prossimo -= d;
    if (S.prossimo <= 0) attacca();
    S.colpo -= d;
    if (dist < 128 && S.colpo <= 0) {
      const forte = Math.random() < .1, danno = forte ? 2 : 1;
      S.vita -= danno; S.colpo = .36; S.taglio = .16; S.lampo = .08; e.dx = dx < 0 ? 1 : -1;
      S.numeri.push({ x: b.x + Math.random() * 50 - 25, y: b.y - 120, n: danno * 16, forte, t: 0 });
    }
    let preso = false, finiti = false;
    for (const s of S.segni) {
      s.t += d / AVVISO;
      if (s.t < 1) continue;
      s.via = finiti = true;
      if (dentro(s, e)) preso = true;
    }
    if (finiti) {
      S.segni = S.segni.filter(s => !s.via);
      S.scossa = .18;
      if (preso && !S.salvo) { S.vite--; S.salvo = 1; } else if (!preso) S.schivati++;
    }
    for (const n of S.numeri) n.t += d;
    S.numeri = S.numeri.filter(n => n.t < .7);
    if (S.vita <= 0) finisci(true); else if (S.vite <= 0) finisci(false);
  };
  const finisci = vinto => {
    vivo = false; dito = null; tasti.clear(); S.segni = [];
    tela.classList.remove('vivo');
    esito.textContent = vinto ? 'Capocava è a terra' : 'Capocava ha vinto';
    dettaglio.textContent = (vinto ? `Ci hai messo ${Math.round(S.t)} secondi. Nel gioco ti lascerebbe una Spada.`
      : `Gli restava il ${Math.max(1, Math.round(S.vita / VITA * 100))}% di vita.`)
      + (S.schivati === 1 ? ' Hai schivato un attacco.' : ` Attacchi schivati: ${S.schivati}.`);
    via.textContent = vinto ? 'Un altro giro' : 'Riprova';
    velo.hidden = false;
  };

  const figura = (img, p, alta, chiaro) => {
    if (!img.complete || !img.naturalWidth) return;
    const w = alta * img.naturalWidth / img.naturalHeight, salto = Math.abs(Math.sin(p.passo)) * 5;
    c.fillStyle = 'rgba(8,12,30,.45)';
    c.beginPath(); c.ellipse(p.x, p.y, w * .42, w * .15, 0, 0, 7); c.fill();
    c.save();
    c.translate(p.x, p.y + 6 - salto); c.scale(p.dx, 1); c.rotate(Math.sin(p.passo) * .04);
    if (chiaro) c.globalAlpha = .55;
    c.drawImage(img, -w / 2, -alta, w, alta);
    c.restore();
  };
  const piastrella = (img, lato) => {
    if (!img.complete || !img.naturalWidth) return '#24406b';
    const p = c.createPattern(img, 'repeat');
    p.setTransform(new DOMMatrix().scale(lato / img.naturalWidth));
    return p;
  };
  const disegna = () => {
    const k = tela.width / L;
    if (!k) return;
    c.setTransform(k, 0, 0, k, S.scossa ? (Math.random() - .5) * 8 * k : 0, 0);
    c.fillStyle = piastrella(im.terra, 260); c.fillRect(-10, 0, L + 20, L);
    c.save();
    c.beginPath(); c.arc(CX, CY, RAG, 0, 7);
    c.fillStyle = piastrella(im.arena, 230); c.fill();
    c.fillStyle = 'rgba(12,20,48,.35)'; c.fill();
    c.clip();
    for (const s of S.segni) {
      const f = Math.min(1, s.t);
      c.save(); c.translate(s.x, s.y); c.lineWidth = 3; c.strokeStyle = `rgb(${ROSSO})`;
      if (s.tipo === 'cerchio') {
        c.beginPath(); c.arc(0, 0, s.r, 0, 7); c.fillStyle = `rgba(${ROSSO},.28)`; c.fill(); c.stroke();
        c.beginPath(); c.arc(0, 0, s.r * f, 0, 7);
      } else {
        c.rotate(s.a);
        c.beginPath(); c.rect(0, -34, 640, 68); c.fillStyle = `rgba(${ROSSO},.28)`; c.fill(); c.stroke();
        c.beginPath(); c.rect(0, -34, 640 * f, 68);
      }
      c.fillStyle = `rgba(${ROSSO},.5)`; c.fill(); c.restore();
    }
    c.restore();
    c.lineWidth = 4; c.strokeStyle = '#7fd4f5'; c.beginPath(); c.arc(CX, CY, RAG, 0, 7); c.stroke();
    const e = () => figura(im.eroe, S.eroe, 104, S.salvo && Math.floor(S.salvo * 12) % 2), b = () => figura(im.boss, S.boss, 176, S.lampo);
    if (S.eroe.y < S.boss.y) { e(); b(); } else { b(); e(); }
    if (S.taglio) {
      const g = Math.atan2(S.boss.y - S.eroe.y, S.boss.x - S.eroe.x), q = 1 - S.taglio / .16;
      c.lineWidth = 12 * (1 - q) + 2; c.strokeStyle = '#d6f4ff'; c.lineCap = 'round';
      c.beginPath(); c.arc(S.eroe.x, S.eroe.y - 45, 66, g - 1 + q, g - .2 + q * 1.3); c.stroke();
    }
    c.textAlign = 'center';
    for (const n of S.numeri) {
      c.font = `700 ${n.forte ? 32 : 24}px Testo,sans-serif`; c.lineWidth = 5; c.strokeStyle = '#141a33'; c.fillStyle = n.forte ? '#ffc45c' : '#fff';
      c.strokeText(n.n, n.x, n.y - n.t * 50); c.fillText(n.n, n.x, n.y - n.t * 50);
    }
    c.fillStyle = 'rgba(20,26,51,.88)'; c.fillRect(0, 0, L, 46);
    c.textAlign = 'left'; c.font = '700 21px Testo,sans-serif'; c.fillStyle = '#f5ecd6'; c.fillText('Capocava', 16, 30);
    c.fillStyle = '#39406b'; c.fillRect(120, 14, 330, 18);
    c.fillStyle = '#e5452f'; c.fillRect(120, 14, 330 * Math.max(0, S.vita) / VITA, 18);
    c.fillStyle = '#141a33'; c.fillRect(284, 14, 3, 18);
    for (let i = 0; i < 3; i++) {
      c.beginPath(); c.arc(492 + i * 38, 23, 12, 0, 7); c.fillStyle = i < S.vite ? '#3fbf9a' : '#39406b'; c.fill();
    }
    if (dito) {
      c.lineWidth = 3; c.strokeStyle = 'rgba(245,236,214,.7)'; c.beginPath(); c.arc(dito.x0, dito.y0, 45, 0, 7); c.stroke();
      const m = Math.max(1, Math.hypot(dito.x - dito.x0, dito.y - dito.y0) / 45);
      c.fillStyle = 'rgba(232,174,63,.85)'; c.beginPath(); c.arc(dito.x0 + (dito.x - dito.x0) / m, dito.y0 + (dito.y - dito.y0) / m, 18, 0, 7); c.fill();
    }
  };
  const giro = ora => {
    if (!vivo) { disegna(); return; }
    avanza(Math.min(.05, (ora - prima) / 1000)); prima = ora;
    disegna();
    requestAnimationFrame(giro);
  };
  via.addEventListener('click', () => {
    S = nuovo(); vivo = true; velo.hidden = true; tela.classList.add('vivo');
    tela.focus({ preventScroll: true });
    prima = performance.now(); requestAnimationFrame(giro);
  });
  const punto = ev => { const r = tela.getBoundingClientRect(); return [(ev.clientX - r.left) * L / r.width, (ev.clientY - r.top) * L / r.height]; };
  tela.addEventListener('pointerdown', ev => {
    if (!vivo || dito) return;
    const [x, y] = punto(ev);
    dito = { id: ev.pointerId, x0: x, y0: y, x, y }; tela.setPointerCapture(ev.pointerId);
  });
  tela.addEventListener('pointermove', ev => { if (dito && ev.pointerId === dito.id) [dito.x, dito.y] = punto(ev); });
  for (const n of ['pointerup', 'pointercancel']) tela.addEventListener(n, ev => { if (dito && ev.pointerId === dito.id) dito = null; });
  tela.addEventListener('keydown', ev => {
    if (!vivo || !/^(Arrow|Key[WASD]$)/.test(ev.code) || ev.ctrlKey || ev.metaKey) return;
    tasti.add(ev.code); ev.preventDefault();
  });
  addEventListener('keyup', ev => tasti.delete(ev.code));
  tela.addEventListener('blur', () => tasti.clear());
  const misura = new ResizeObserver(() => {
    const d = Math.min(2, devicePixelRatio || 1);
    tela.width = Math.round(tela.clientWidth * d); tela.height = Math.round(tela.clientHeight * d);
    disegna();
  });
  misura.observe(tela);
  document.fonts.ready.then(() => { if (!vivo) disegna(); });
}
