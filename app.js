'use strict';
// Evolutionen – the content of the app. core.js (stations, stars, sound, events) stays as the starter has it.
// The selection model is a simplified peppered moth (björkmätare); years on the timeline are rounded.

const G = game({ id: 'evolutionen', stations: [
  { id: 'urval', max: 5, start: startUrval },
  { id: 'arv', max: 6, start: startArv },
  { id: 'art', max: 6, start: startArt },
  { id: 'tid', max: 6, start: startTid },
  { id: 'bevis', max: 6, start: startBevis },
  { id: 'quiz', max: 8, start: startQuiz },
] });
const { feedback, finish } = G;

// ---------- shared helpers ----------

// What each station has practised: shown with the result, tied to the Lgr22 point
const CAN_NOW = {
  urval: 'Det här kan du nu: förklara naturligt urval – variation, ärftlighet och att de som passar miljön får fler ungar (BI.7-9.1.1), och testa en förutsägelse i en modell (BI.7-9.3.1).',
  arv: 'Det här kan du nu: skilja på vad generna styr, vad miljön styr och vad som beror på båda (BI.7-9.1.1).',
  art: 'Det här kan du nu: beskriva hur isolering, mutationer och urval kan dela en art i två – och vad en art är (BI.7-9.1.1).',
  tid: 'Det här kan du nu: placera viktiga steg i livets historia i tid och förstå hur kort människans tid är (BI.7-9.1.1).',
  bevis: 'Det här kan du nu: känna igen fyra slags bevis för evolutionen och hur de stöder samma förklaring (BI.7-9.3.2).',
  quiz: 'Det här kan du nu: använda begreppen i evolutionsteorin och känna igen vanliga missuppfattningar (BI.7-9.1.1, BI.7-9.3.2).',
};

// A question for the class at the end of each station: something to talk about, not to score
const DISCUSS = {
  urval: 'Björkmätarna blev mörka när barken blev sotig – och ljusa igen när luften blev renare. Vad säger det om huruvida evolutionen har en riktning?',
  arv: 'Om en egenskap beror på både arv och miljö: vad kan man själv påverka? Ge ett exempel från ditt eget liv.',
  art: 'Häst och åsna kan få en mula. Är regeln "kan få fertila ungar" en bra gräns mellan arter – när blir den svår att använda?',
  tid: 'Människan har funnits några sekunder av jordens dygn. Ändrar det hur du ser på människans plats i naturen? Varför – eller varför inte?',
  bevis: 'Vilket slags bevis tycker du är starkast – och varför? Vad skulle kunna få forskare att ändra sin förklaring?',
  quiz: 'Varför tror du att "giraffen sträckte på halsen" är en så vanlig förklaring? Hur skulle du förklara rätt för en kompis på två meningar?',
};

// Mastery: a station is "klar" with at least 80 % right on the first try in one round
const need = (max) => Math.ceil(max * 0.8);
const klar = G.store.get('klar', {});
function showKlar() {
  const ids = ['urval', 'arv', 'art', 'tid', 'bevis', 'quiz']; let n = 0;
  for (const id of ids) { const on = !!klar[id]; if (on) n++; $('klar-' + id).textContent = on ? '✔ Klar' : ''; }
  $('klar-sum').textContent = n ? `${n} av ${ids.length} stationer klara.` : 'En station blir klar när du har minst 80 % rätt i en omgång.';
}
showKlar();

// Right and wrong so far in this round, shown as ✔ and ✘ beside the counter (never colour alone)
const MARKS = {};
const mark = (sid, ok) => { (MARKS[sid] ||= []).push(ok); };

// Show a station's play area again and empty its result
function reset(sid) {
  MARKS[sid] = [];
  const sec = $(sid); sec.querySelector('.play').hidden = false; $(sid + '-res').innerHTML = '';
  sec.querySelectorAll('.next').forEach((b) => { b.hidden = true; });
}
// End a round: hide the play area and show the result with stars (finish reports round_done)
function end(sid, got, max, text) {
  $(sid).querySelector('.play').hidden = true;
  const cnt = $(sid === 'quiz' ? 'q-count' : sid + '-count'); if (cnt) cnt.textContent = '';
  finish(sid, got, max, $(sid + '-res'), text);
  const res = $(sid + '-res'); const pct = got / max;
  const stars = pct === 1 ? '⭐⭐⭐' : pct >= 0.7 ? '⭐⭐' : pct >= 0.4 ? '⭐' : '';
  const done = res.querySelector('.done');
  if (got >= need(max) && !klar[sid]) { klar[sid] = true; G.store.set('klar', klar); }
  showKlar();
  if (done) {
    const m = got >= need(max) ? `✔ <b>Stationen är klar</b> – minst ${need(max)} av ${max} rätt.` : `Klar-gränsen är ${need(max)} av ${max} rätt på första försöket. Kör en omgång till – uppgifterna blandas.`;
    done.querySelector('br')?.insertAdjacentHTML('beforebegin', `<span class="mastery">${m}</span><span class="cannow">${CAN_NOW[sid]}</span><span class="discuss"><b>Fråga till klassen:</b> ${DISCUSS[sid]}</span>`);
    if (stars) done.insertAdjacentHTML('afterbegin', `<span class="big-stars" aria-label="${stars.length} stjärnor">${stars}</span>`);
  }
  window.scrollTo(0, 0);
}
const verdict = (got, max) => (got === max ? 'Full pott!' : got >= max * 0.7 ? 'Snyggt jobbat.' : 'Kör igen – uppgifterna blandas varje gång.');

// The counter in a station's heading, with a streak once two in a row are right
function counter(sid, i, n, streak) {
  const m = MARKS[sid] || [];
  const pips = Array.from({ length: n }, (_, k) => (k < m.length ? `<i class="pip ${m[k] ? 'ok' : 'no'}">${m[k] ? '✔' : '✘'}</i>` : '<i class="pip">○</i>')).join('');
  const ok = m.filter(Boolean).length;
  $(sid === 'quiz' ? 'q-count' : sid + '-count').innerHTML = `${i + 1}/${n}<span class="pips" role="img" aria-label="${ok} rätt av ${m.length} hittills">${pips}</span>`
    + (streak >= 2 ? `<span class="streak">🔥 ${streak} i rad</span>` : '');
}

// Show the "next" button of a station and run fn when it is pressed
function next(sid, fn, label = 'Nästa') {
  const b = $(sid + '-next'); b.textContent = label; b.hidden = false;
  b.onclick = () => { b.hidden = true; fn(); };
  setTimeout(() => b.scrollIntoView({ block: 'nearest', behavior: 'smooth' }), 50);
}

// One-try choice buttons: answers[0] is right. Marks ✔ and ✘ (never colour alone), calls back with ok.
function pick(box, answers, done, keepOrder = false) {
  box.innerHTML = ''; let over = false; const btns = [];
  for (const a of keepOrder ? answers : shuffle(answers)) {
    const b = document.createElement('button'); b.type = 'button'; b.innerHTML = a; btns.push([b, a]);
    b.onclick = () => {
      if (over) return; over = true;
      const ok = a === answers[0];
      b.classList.add(ok ? 'right' : 'wrong');
      if (!ok) { btns.find(([, x]) => x === answers[0])[0].classList.add('right'); G.sk('hint'); }
      btns.forEach(([x]) => { x.disabled = true; });
      done(ok, a);
    };
    box.append(b);
  }
}

// A card that is dragged to one of several bins (or a bin is tapped). onPick(index of the bin).
function sorter(cardEl, bins, onPick) {
  let active = true; let drag = null;
  const over = (x, y) => bins.findIndex((b) => { const r = b.getBoundingClientRect(); return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom; });
  const mark = (i) => bins.forEach((b, k) => b.classList.toggle('hot', k === i));
  const down = (e) => { if (!active) return; drag = { x: e.clientX, y: e.clientY, id: e.pointerId }; cardEl.setPointerCapture(e.pointerId); cardEl.classList.add('dragging'); };
  const move = (e) => { if (!drag || e.pointerId !== drag.id) return; cardEl.style.transform = `translate(${e.clientX - drag.x}px, ${e.clientY - drag.y}px) rotate(${(e.clientX - drag.x) / 30}deg)`; mark(over(e.clientX, e.clientY)); };
  const up = (e) => {
    if (!drag || e.pointerId !== drag.id) return; const i = over(e.clientX, e.clientY); drag = null;
    cardEl.classList.remove('dragging'); mark(-1);
    if (i >= 0 && active) choose(i); else cardEl.style.transform = '';
  };
  const choose = (i) => { if (!active) return; active = false; onPick(i); };
  cardEl.onpointerdown = down; cardEl.onpointermove = move; cardEl.onpointerup = up; cardEl.onpointercancel = up;
  bins.forEach((b, i) => { b.onclick = () => choose(i); });
  return {
    reset() { active = true; cardEl.style.transform = ''; cardEl.classList.remove('gone'); bins.forEach((b) => { b.disabled = false; b.classList.remove('right', 'wrong'); }); },
    lock(right, chosen) { bins.forEach((b) => { b.disabled = true; }); bins[right].classList.add('right'); if (chosen !== right) bins[chosen].classList.add('wrong'); cardEl.classList.add('gone'); },
  };
}

// A sorting round: n cards from the bank; a card answered wrong comes back once at the end (not scored again)
function sortRound(sid, bank, n, names) {
  reset(sid);
  const deck = shuffle(bank).slice(0, n).map((c) => ({ c, again: false }));
  const bins = names.map((_, i) => $(`${sid}-b${i}`));
  let i = 0; let got = 0; let streak = 0; let seen = 0;
  const s = sorter($(sid + '-card'), bins, (chosen) => {
    const { c, again } = deck[i]; const ok = chosen === c[1];
    s.lock(c[1], chosen);
    if (!again) { seen++; mark(sid, ok); if (ok) { got++; streak++; } else streak = 0; }
    if (!ok) { G.sk('hint'); if (!again) deck.push({ c, again: true }); }
    feedback($(sid + '-fb'), ok, ok ? `✔ <b>${names[c[1]]}.</b> ${c[2]}`
      : `✘ Inte riktigt – rätt låda är <b>${names[c[1]]}</b>.<span class="why">Så här: ${c[2]} Kortet kommer tillbaka i slutet.</span>`);
    counter(sid, Math.min(seen, n) - 1, n, streak);
    i++;
    next(sid, () => (i < deck.length ? show() : end(sid, got, n, `rätt på första försöket. ${verdict(got, n)}`)), i < deck.length ? 'Nästa' : 'Se resultatet');
  });
  const show = () => {
    const { c, again } = deck[i]; $(sid + '-fb').textContent = ''; $(sid + '-fb').className = 'feedback';
    if (again) $(sid + '-count').innerHTML = 'Igen <small>(räknas inte)</small>'; else counter(sid, seen, n, streak);
    $(sid + '-card').textContent = c[0]; s.reset();
  };
  show();
}

// ---------- Station 1: natural selection ----------

const SHADES = [[239, 233, 218], [30, 27, 24]];
const shade = (c, a = 1) => `rgba(${SHADES[0].map((v, k) => Math.round(v + (SHADES[1][k] - v) * c)).join(',')},${a})`;
const clamp = (x) => Math.min(1, Math.max(0, x));
const gauss = () => { let u = 0; while (!u) u = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * Math.random()); };
const pctDark = (c) => `${Math.round(c * 100)}\u00a0%`;

const BARKS = [
  { b: 0.1, text: 'Ren luft: stammarna är ljusa björkar med ljus lav.' },
  { b: 0.5, text: 'Stammarna är täckta av grå lav.' },
  { b: 0.9, text: 'Sot från fabrikernas kol har gjort stammarna nästan svarta – som i engelska industristäder på 1800-talet.' },
];
const STARTS = [
  { m: 0.15, text: 'De flesta fjärilarna är ljusa.' },
  { m: 0.5, text: 'Fjärilarna finns i alla nyanser, från ljusa till mörka.' },
  { m: 0.85, text: 'De flesta fjärilarna är mörka.' },
];
const PRED = ['Ett experiment: fjärilarna lever i en stor bur dit inga fåglar når.', 'Fåglar jagar fjärilarna på dagen, när de vilar på stammarna.'];
// every combination of bark, starting population and birds: 18 scenarios
const SCENARIOS = [];
for (const bark of BARKS) for (const st of STARTS) for (const p of [1, 0]) SCENARIOS.push({ bark, st, p });
const OPTIONS = ['Blir mörkare', 'Blir ljusare', 'Ändras knappt'];
function expected(sc) {
  if (!sc.p) return 2;
  const d = sc.bark.b - sc.st.m; if (Math.abs(d) < 0.2) return 2;
  return d > 0 ? 0 : 1;
}
function explain(sc, e) {
  if (!sc.p) return 'Utan fåglar spelar färgen ingen roll för vem som överlever. Inget urval driver färgen åt något håll – den ändras bara lite av slumpen.';
  if (e === 2) return 'Fjärilarna har redan ungefär barkens färg. De få som sticker ut blir uppätna, så urvalet håller populationen kvar där den är.';
  const way = e === 0 ? 'mörka' : 'ljusa';
  return `Fjärilar som syns mot barken blir uppätna oftare. De ${way} överlever, får fler ungar – och ungarna ärver färgen. Ingen fjäril byter färg själv: det är <b>andelen</b> ${way} som växer, generation för generation.`;
}

function startUrval() {
  reset('urval');
  // a round: three where the bark and the moths differ (with birds), one where they already match, one without birds
  const differ = shuffle(SCENARIOS.filter((s) => s.p && expected(s) !== 2));
  const match = shuffle(SCENARIOS.filter((s) => s.p && expected(s) === 2));
  const none = shuffle(SCENARIOS.filter((s) => !s.p));
  const round = [differ[0], ...shuffle([differ[1], differ[2], match[0], none[0]])];
  const cv = $('urval-cv'); const ctx = cv.getContext('2d'); const W = 600; const H = 360; const S = cv.width / W; ctx.setTransform(S, 0, 0, S, 0, 0);
  const N = 200; const KEEP = 100; const SHOW = 24; const CATCH = 6; const GENS = 8;
  let i = 0; let got = 0; let streak = 0; let timer = 0;
  let sc; let pop; let shown; let bark; let caught; let guess; let hunting;
  G.cleanups.push(() => { clearTimeout(timer); cv.onpointerdown = null; });

  function paintBark(seed) {
    const off = document.createElement('canvas'); off.width = W * S; off.height = H * S; const g = off.getContext('2d'); g.scale(S, S);
    let r = seed; const rnd = () => { r = (r * 16807) % 2147483647; return r / 2147483647; };
    const b = sc.bark.b; g.fillStyle = shade(b); g.fillRect(0, 0, W, H);
    for (let k = 0; k < 90; k++) { g.fillStyle = shade(clamp(b + (rnd() - 0.5) * 0.22), 0.55); g.fillRect(rnd() * W, 0, 2 + rnd() * 9, H); }
    for (let k = 0; k < 70; k++) { g.fillStyle = shade(clamp(b + (rnd() - 0.5) * 0.25), 0.6); g.beginPath(); g.ellipse(rnd() * W, rnd() * H, 6 + rnd() * 22, 4 + rnd() * 10, rnd() * 3, 0, 7); g.fill(); }
    if (b < 0.3) for (let k = 0; k < 26; k++) { g.fillStyle = shade(0.7, 0.6); g.fillRect(rnd() * W, rnd() * H, 14 + rnd() * 26, 3 + rnd() * 3); }
    return off;
  }
  function moth(m) {
    ctx.save(); ctx.translate(m.x, m.y); ctx.rotate(m.a);
    ctx.fillStyle = shade(m.c);
    for (const s of [-1, 1]) {
      ctx.beginPath(); ctx.ellipse(s * 13, -4, 15, 9, s * -0.45, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.ellipse(s * 9, 8, 9, 7, s * 0.5, 0, 7); ctx.fill();
    }
    ctx.fillStyle = shade(clamp(m.c + 0.18)); ctx.beginPath(); ctx.ellipse(0, 2, 3, 12, 0, 0, 7); ctx.fill();
    ctx.restore();
  }
  let barkImg = null;
  const draw = () => { ctx.drawImage(barkImg, 0, 0, W, H); shown.forEach((m) => { if (!m.gone) moth(m); }); };
  function place() {
    const out = []; let tries = 0;
    while (out.length < SHOW && tries++ < 4000) {
      const x = 34 + Math.random() * (W - 68); const y = 30 + Math.random() * (H - 60);
      if (out.every((m) => (m.x - x) ** 2 + (m.y - y) ** 2 > 52 ** 2)) out.push({ x, y, a: (Math.random() - 0.5) * 0.8 });
    }
    return out;
  }
  function hud(t) { $('urval-hud').innerHTML = t; }

  function show() {
    sc = round[i]; bark = sc.bark.b; caught = []; guess = -1; hunting = false;
    $('urval-explore').hidden = true; $('urval-pred').hidden = false;
    counter('urval', i, round.length, streak);
    $('urval-task').innerHTML = `${sc.bark.text} ${sc.st.text} ${PRED[sc.p]}`;
    $('urval-fb').textContent = ''; $('urval-fb').className = 'feedback';
    $('urval-chart').hidden = true; $('urval-run').hidden = true; $('urval-ask').hidden = false;
    pop = Array.from({ length: N }, () => clamp(sc.st.m + gauss() * 0.14));
    shown = place().map((m, k) => ({ ...m, k, c: pop[k] }));
    barkImg = paintBark(1 + Math.floor(Math.random() * 1e6)); draw();
    cv.classList.remove('hunt');
    hud('Titta på stammen. Gissa sedan nedan.');
    pick($('urval-pred'), OPTIONS, () => {}, true);
    // the prediction is not right or wrong yet: mark only the choice
    $('urval-pred').querySelectorAll('button').forEach((b, k) => {
      b.onclick = () => {
        if (guess >= 0) return; guess = k;
        $('urval-pred').querySelectorAll('button').forEach((x) => { x.disabled = true; });
        b.classList.add('chosen'); b.setAttribute('aria-pressed', 'true');
        startHunt();
      };
    });
  }
  function startHunt() {
    if (!sc.p) { hud('Inga fåglar når fjärilarna. Slumpen avgör vilka som dör av annat, som kyla eller sjukdom.'); $('urval-run').hidden = false; return; }
    hunting = true; cv.classList.add('hunt');
    hud(`Nu är du fågeln: tryck på ${CATCH} fjärilar. Fångade: 0 av ${CATCH}.`);
    cv.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
  cv.onpointerdown = (e) => {
    if (!hunting) return;
    const r = cv.getBoundingClientRect(); const x = (e.clientX - r.left) * W / r.width; const y = (e.clientY - r.top) * H / r.height;
    let best = null; let bd = 40 ** 2;
    for (const m of shown) { if (m.gone) continue; const d = (m.x - x) ** 2 + (m.y - y) ** 2; if (d < bd) { bd = d; best = m; } }
    if (!best) return;
    best.gone = true; caught.push(best.k); G.tone(520 + caught.length * 40, 0.08, 0.08); draw();
    if (caught.length < CATCH) { hud(`Nu är du fågeln: tryck på ${CATCH} fjärilar. Fångade: ${caught.length} av ${CATCH}.`); return; }
    hunting = false; cv.classList.remove('hunt');
    const dark = caught.filter((k) => pop[k] > 0.5).length;
    hud(`Du åt ${CATCH - dark} ljusa och ${dark} mörka. Andra fåglar jagar likadant – de tar dem de ser.`);
    $('urval-run').hidden = false; $('urval-run').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  };

  // one generation: deaths (weighted by how much a moth shows against the bark, or at random), then two young each
  function generation(first) {
    const alive = pop.map((c, k) => ({ c, k }));
    if (first) for (const k of caught.sort((a, b) => b - a)) alive.splice(k, 1);
    while (alive.length > KEEP) {
      const w = alive.map((m) => (sc.p ? (m.c - bark) ** 2 + 0.01 : 1)); const sum = w.reduce((a, b) => a + b);
      let r = Math.random() * sum; let j = 0; while (r > w[j] && j < w.length - 1) { r -= w[j]; j++; }
      alive.splice(j, 1);
    }
    pop = shuffle(alive.flatMap((m) => [clamp(m.c + gauss() * 0.05), clamp(m.c + gauss() * 0.05)]));
  }
  const mean = () => pop.reduce((a, b) => a + b) / pop.length;

  $('urval-run').onclick = () => {
    $('urval-run').hidden = true; $('urval-ask').hidden = true;
    const means = [mean()]; $('urval-chart').hidden = false; chart(means);
    let g = 0;
    const step = () => {
      generation(g === 0); g++; means.push(mean());
      shown = place().map((m, k) => ({ ...m, k, c: pop[k] })); draw(); chart(means);
      hud(`Generation ${g} av ${GENS}. Medelfärg: ${pctDark(means[g])} mörk.`);
      if (g < GENS) { timer = setTimeout(step, 420); return; }
      done(means);
    };
    timer = setTimeout(step, 250);
  };

  function chart(means, el = 'urval-chart') {
    const X = (g) => 50 + g * (340 / GENS); const Y = (c) => 150 - c * 132;
    const pts = means.map((m, g) => `${X(g).toFixed(1)},${Y(m).toFixed(1)}`).join(' ');
    let s = `<svg viewBox="0 0 400 182" role="img" aria-label="Diagram: fjärilarnas medelfärg per generation">
      <defs><linearGradient id="ug" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${shade(0)}"/><stop offset="1" stop-color="${shade(1)}"/></linearGradient></defs>
      <rect x="34" y="18" width="10" height="132" fill="url(#ug)" stroke="#0003"/>
      <text class="ax" x="2" y="26">mörk</text><text class="ax" x="2" y="150">ljus</text>
      <line x1="50" y1="150" x2="392" y2="150" stroke="#0003"/>`;
    for (let g = 0; g <= GENS; g++) s += `<text class="ax" x="${X(g)}" y="166" text-anchor="middle">${g}</text>`;
    s += `<text class="ax" x="221" y="180" text-anchor="middle">generation</text>
      <line x1="50" x2="392" y1="${Y(bark)}" y2="${Y(bark)}" stroke="${shade(bark)}" stroke-width="4" stroke-dasharray="8 6" opacity=".85"/>
      <text class="lab" x="56" y="${Math.min(158, Math.max(30, (means[means.length - 1] > bark || bark > 0.8) && bark > 0.15 ? Y(bark) + 18 : Y(bark) - 7))}">barkens färg</text>
      <polyline points="${pts}" fill="none" stroke="#b8561a" stroke-width="3.5" stroke-linejoin="round"/>`;
    means.forEach((m, g) => { s += `<circle cx="${X(g)}" cy="${Y(m)}" r="5" fill="${shade(m)}" stroke="#b8561a" stroke-width="2"/>`; });
    $(el).innerHTML = s + '</svg>';
  }

  function done(means) {
    const e = expected(sc); const ok = guess === e;
    mark('urval', ok);
    if (ok) { got++; streak++; } else { streak = 0; G.sk('hint'); }
    counter('urval', i, round.length, streak);
    const btns = $('urval-pred').querySelectorAll('button');
    btns[guess].classList.remove('chosen'); btns[e].classList.add('right'); if (!ok) btns[guess].classList.add('wrong');
    const from = pctDark(means[0]); const to = pctDark(means[GENS]);
    feedback($('urval-fb'), ok, ok
      ? `✔ <b>Rätt gissning.</b> Medelfärgen gick från ${from} till ${to} mörk. ${explain(sc, e)}`
      : `✘ <b>Inte det du gissade</b> – den ${OPTIONS[e].toLowerCase()}: från ${from} till ${to} mörk.<span class="why">Så här: ${explain(sc, e)}</span>`);
    i++;
    next('urval', () => (i < round.length ? show() : end('urval', got, round.length, `rätta förutsägelser. ${verdict(got, round.length)}`)), i < round.length ? 'Nästa' : 'Se resultatet');
  }

  // Explore first (the first visit after the page opens): change the bark, the moths and the birds –
  // eight generations are run and drawn at once. No score; then the challenge asks for predictions.
  function explore() {
    $('urval-count').innerHTML = 'Utforska';
    $('urval-task').innerHTML = '<b>Utforska modellen först.</b> Ändra barken, fjärilarna och fåglarna – modellen kör åtta generationer direkt. Vad måste gälla för att färgen ska ändras?';
    $('urval-fb').textContent = ''; $('urval-fb').className = 'feedback';
    $('urval-ask').hidden = true; $('urval-pred').hidden = true; $('urval-run').hidden = true; $('urval-chart').hidden = true;
    $('urval-explore').hidden = false; cv.classList.remove('hunt');
    let birds = true; let lastBark = -1; const tried = new Set();
    const run = () => {
      const b = +$('ex-bark').value / 100; const m0 = +$('ex-moth').value / 100;
      sc = { bark: { b }, st: { m: m0 }, p: birds ? 1 : 0 }; bark = b; caught = [];
      $('ex-bark-v').textContent = `${pctDark(b)} mörk`; $('ex-moth-v').textContent = `${pctDark(m0)} mörka`;
      pop = Array.from({ length: N }, () => clamp(m0 + gauss() * 0.14));
      const means = [mean()];
      for (let g = 0; g < GENS; g++) { generation(false); means.push(mean()); }
      if (b !== lastBark) { barkImg = paintBark(4242); lastBark = b; }
      shown = place().map((mm, k) => ({ ...mm, k, c: pop[k] })); draw(); chart(means, 'ex-chart');
      const d = means[GENS] - means[0];
      hud(`Efter ${GENS} generationer: ${pctDark(means[0])} → ${pctDark(means[GENS])} mörk. ${Math.abs(d) < 0.08 ? 'Nästan ingen förändring.' : d > 0 ? 'Populationen blev mörkare.' : 'Populationen blev ljusare.'}`);
      // what to try next, until the pupil has seen the three cases
      tried.add(!birds ? 'none' : Math.abs(b - m0) < 0.2 ? 'match' : 'differ');
      $('ex-tip').innerHTML = !tried.has('differ') ? 'Prova: gör barken mycket mörkare eller ljusare än fjärilarna.'
        : !tried.has('none') ? 'Prova: stäng av fåglarna. Ändras färgen fortfarande?'
          : !tried.has('match') ? 'Prova: ge fjärilarna samma färg som barken.'
            : '<b>Regeln:</b> färgen ändras bara när något gör att vissa färger överlever oftare – här fåglarna – och när fjärilarna sticker ut mot barken.';
    };
    $('ex-bark').oninput = run; $('ex-moth').oninput = run;
    $('ex-birds').onclick = () => { birds = !birds; $('ex-birds').setAttribute('aria-pressed', String(birds)); $('ex-birds').innerHTML = `Fåglar jagar: <b>${birds ? 'på' : 'av'}</b>`; run(); };
    $('ex-go').onclick = () => { explored = true; $('urval-explore').hidden = true; $('urval-ask').hidden = false; show(); window.scrollTo(0, 0); };
    run();
  }
  if (explored) show(); else explore();
}
let explored = false;

// ---------- Station 2: heredity or environment ----------
// [trait, 0 = genes / 1 = environment / 2 = both, why]
const TRAITS = [
  ['Blodgrupp (A, B, AB eller 0)', 0, 'Blodgruppen bestäms helt av generna du fått från dina föräldrar. Hur du lever ändrar den inte.'],
  ['Ett ärr på knät efter en cykelolycka', 1, 'Ärret kom av en händelse i livet. Det ärvs inte – dina barn får inget ärr.'],
  ['Hur lång du blir', 2, 'Generna sätter ramarna, men mat, sömn och hälsa under uppväxten spelar också in. Därför har människor i många länder blivit längre de senaste hundra åren.'],
  ['Vilket språk du talar', 1, 'Du lär dig det språk du hör omkring dig. Ett barn som växer upp i Japan lär sig japanska, vilka gener det än har.'],
  ['Din naturliga ögonfärg', 0, 'Ögonfärgen styrs av flera gener tillsammans. Den ändras inte av hur du lever.'],
  ['Stora muskler', 2, 'Generna påverkar hur lätt du bygger muskler, men det är träning och mat som gör dem stora.'],
  ['En tatuering', 1, 'En tatuering görs under livet. Den ärvs inte.'],
  ['Att kunna cykla', 1, 'Cykla är en färdighet du har lärt dig. Färdigheter ärvs inte genom generna.'],
  ['Kroppsvikt', 2, 'Generna påverkar, men också mat, rörelse och sömn.'],
  ['Rödgrön färgblindhet', 0, 'Den beror på en ärftlig genvariant på X-kromosomen. Därför är den vanligare hos pojkar, som bara har en X-kromosom.'],
  ['Fingeravtryckens exakta mönster', 2, 'Generna ger typen av mönster, men små skillnader i livmodern avgör detaljerna. Därför har även enäggstvillingar olika fingeravtryck.'],
  ['Hortensian som blommar blått i sur jord och rosa i kalkrik jord', 1, 'Samma planta kan byta färg om jorden ändras. Här är det miljön som avgör färgen.'],
  ['Taxens korta ben', 0, 'De korta benen beror på en genvariant som människor avlat fram. Valparna ärver den.'],
  ['Att tåla mjölk som vuxen', 0, 'Det styrs av en genvariant som är vanlig i Nordeuropa men ovanlig i stora delar av världen.'],
  ['Risken att få typ 2-diabetes', 2, 'Både ärftlighet och levnadsvanor – mat, rörelse och vikt – påverkar risken.'],
  ['Flamingons rosa färg', 1, 'Flamingor blir rosa av färgämnen i maten, som små kräftdjur och alger. Utan den maten bleknar de.'],
  ['Om en krokodilunge blir hona eller hane', 1, 'Hos krokodiler avgör temperaturen i boet könet på ungarna – inte könskromosomer som hos oss.'],
  ['Att bli närsynt och behöva glasögon', 2, 'Ärftlighet spelar in, men också hur mycket tid man tittar nära, på skärmar och böcker, och hur lite man är utomhus.'],
  ['Hur länge du lever', 2, 'Generna spelar in, men levnadsvanor, miljö och vård betyder mycket.'],
];
function startArv() { sortRound('arv', TRAITS, 6, ['Arv', 'Miljö', 'Båda']); }

// ---------- Station 3: new species ----------
// chains: [topic, four steps in order, a step that is wrong, why it is wrong]
const CHAINS = [
  ['Finkarna på Galápagos', ['En flock finkar når öarna från Sydamerika', 'Finkarna sprider sig till öar med olika föda', 'På varje ö överlever de vars näbb passar maten bäst', 'Efter mycket lång tid parar sig fåglar från olika öar inte med varandra – de är olika arter'],
    'Finkarna tränar sina näbbar, och ungarna föds med tränade näbbar', 'Det en individ tränar upp ärvs inte. Det är generna som går vidare, och urvalet avgör vilka gener som blir vanliga.'],
  ['Sjön som torkade', ['En fiskart lever i en stor sjö', 'Klimatet blir torrare och sjön delas i två', 'I varje sjö uppstår olika mutationer, och urvalet blir olika', 'Fiskarna kan inte längre få fertila ungar med varandra – två arter'],
    'Fiskarna i den ena sjön bestämmer sig för att bli en ny art', 'Ingen individ väljer att ändra sig. Förändringen sker i populationen, generation för generation, genom mutationer och urval.'],
  ['Ekorrarna och ravinen', ['Ekorrar lever på en högplatå', 'En flod gräver en djup ravin som delar platån', 'Ekorrarna på var sida får olika mutationer och möter olika urval', 'Efter tusentals generationer är grupperna så olika att de är två arter'],
    'Ekorrarna blir två arter samma år som ravinen uppstår', 'Artbildning tar mycket lång tid – tusentals generationer eller mer. Barriären är bara början.'],
  ['Ödlorna på ön', ['Ödlor lever på fastlandet', 'En storm för några ödlor på en trädstam ut till en ö', 'På ön finns annan föda och andra fiender, så urvalet blir annorlunda', 'Efter mycket lång tid kan öns ödlor inte få fertila ungar med fastlandets'],
    'Ödlorna på ön blir en ny art redan i nästa generation', 'En ny art uppstår inte på en generation. Skillnaderna byggs upp lite i taget under mycket lång tid.'],
  ['Blommorna på bergen', ['En blomart växer i en dal', 'Klimatet blir varmare och blomman finns kvar bara högt upp på två berg', 'Bergen ligger långt ifrån varandra, så pollen och frön når inte mellan dem', 'Grupperna förändras åt olika håll och blir till slut två arter'],
    'Blommorna på varje berg anpassar sig medvetet till kylan', 'Växter och djur anpassar sig inte medvetet. De som råkar ha gener som passar överlever och sprider dem.'],
  ['Kontinenten som delades', ['En grupp djur lever på en stor kontinent', 'Kontinenten delas långsamt och ett hav kommer emellan', 'På varje del sker olika mutationer och olika urval under miljontals år', 'Djuren på de två delarna har blivit olika arter'],
    'Djuren på båda delarna får samma mutationer, så de förblir likadana', 'Mutationer är slumpmässiga – de blir olika i två grupper som inte möts. Därför glider grupperna isär.'],
];
// [pair, same species?, why]
const PAIRS = [
  ['Häst och åsna. De kan få en unge, mulan – men mulor kan nästan aldrig få egna ungar.', false, 'Mulan är steril, så generna förs inte vidare. Häst och åsna är två arter.'],
  ['En chihuahua och en grand danois', true, 'Alla hundraser är samma art. Storleken är variation som människor har avlat fram.'],
  ['En ljus och en mörk björkmätare', true, 'Färgen är variation inom arten. Ljusa och mörka björkmätare parar sig med varandra.'],
  ['Lejon och tiger. I djurparker har de fått ungar, men i naturen parar de sig inte.', false, 'Två arter. Ungarna från djurparker är ovanliga, och hanarna bland dem är sterila.'],
  ['En människa i Sverige och en människa i Japan', true, 'Alla nu levande människor är en art, Homo sapiens. Skillnaderna i utseende är liten variation.'],
  ['Gråsparv och pilfink', false, 'De liknar varandra men parar sig normalt inte med varandra. Två arter.'],
  ['Talgoxe och blåmes', false, 'Två arter som lever i samma skogar men normalt inte parar sig med varandra.'],
  ['En påfågelhane och en påfågelhona', true, 'Hane och hona ser helt olika ut men är samma art – de får ungar tillsammans.'],
  ['En larv och en fjäril av arten påfågelöga', true, 'Det är samma djur i olika stadier! Larven förvandlas till fjäril.'],
  ['Rödräv och fjällräv', false, 'Två arter. De kan leva i samma fjälltrakter men parar sig inte med varandra.'],
  ['Människa och schimpans', false, 'Två arter med en gemensam förfader för flera miljoner år sedan. Vi kommer inte från schimpanser – vi är släktingar.'],
  ['En brun och en svart labrador', true, 'Pälsfärgen är variation inom samma ras och art.'],
];

function artPic(k) {
  // a population that is split by a barrier and drifts apart, step by step
  const left = k >= 3 ? '#b8561a' : '#5b8f68'; const right = '#5b8f68';
  let s = '<svg viewBox="0 0 400 110">';
  s += '<rect x="0" y="0" width="400" height="110" rx="14" fill="#eef2e8"/>';
  if (k >= 2) s += '<path d="M200 0 C185 25 215 45 200 60 S185 95 200 110" stroke="#6aa6c8" stroke-width="12" fill="none"/>';
  const dots = [[60, 30], [100, 55], [140, 28], [80, 82], [130, 80], [260, 32], [300, 60], [340, 30], [280, 85], [330, 84]];
  dots.forEach(([x, y], j) => {
    const L = j < 5; const col = L ? left : right;
    if (k >= 4 && L) s += `<rect x="${x - 11}" y="${y - 11}" width="22" height="22" rx="4" fill="${col}"/>`;
    else s += `<circle cx="${x}" cy="${y}" r="11" fill="${col}"/>`;
  });
  if (k >= 4) s += '<text x="100" y="106" text-anchor="middle" font-size="13" fill="#4d5a50">art A</text><text x="300" y="106" text-anchor="middle" font-size="13" fill="#4d5a50">art B</text>';
  return s + '</svg>';
}

function startArt() {
  reset('art');
  const tasks = shuffle([...shuffle(CHAINS).slice(0, 3).map((c) => ['chain', c]), ...shuffle(PAIRS).slice(0, 3).map((p) => ['pair', p])]);
  let i = 0; let got = 0; let streak = 0;
  const after = (ok) => {
    mark('art', ok);
    if (ok) { got++; streak++; } else streak = 0;
    counter('art', i, tasks.length, streak); i++;
    next('art', () => (i < tasks.length ? show() : end('art', got, tasks.length, `rätt på första försöket. ${verdict(got, tasks.length)}`)), i < tasks.length ? 'Nästa' : 'Se resultatet');
  };
  function show() {
    const [kind, t] = tasks[i]; counter('art', i, tasks.length, streak);
    $('art-fb').textContent = ''; $('art-fb').className = 'feedback';
    $('art-slots').innerHTML = ''; $('art-steps').innerHTML = '';
    if (kind === 'pair') {
      $('art-topic').textContent = 'Samma art?';
      $('art-task').innerHTML = `<b>${t[0]}</b><br>En art = individer som kan få ungar tillsammans som själva kan få ungar.`;
      $('art-pic').hidden = true; $('art-slots').hidden = true;
      pick($('art-steps'), t[1] ? ['Samma art', 'Två olika arter'] : ['Två olika arter', 'Samma art'], (ok) => {
        feedback($('art-fb'), ok, ok ? `✔ <b>${t[1] ? 'Samma art.' : 'Två arter.'}</b> ${t[2]}` : `✘ Inte riktigt – det är <b>${t[1] ? 'samma art' : 'två olika arter'}</b>.<span class="why">Så här: ${t[2]}</span>`);
        after(ok);
      }, true);
      if (!t[1]) $('art-steps').append($('art-steps').firstChild); // keep "Samma art" first on screen
      return;
    }
    const [topic, steps, bad, badWhy] = t;
    $('art-topic').textContent = topic; $('art-task').textContent = 'Hur blir en art två? Tryck på stegen i rätt ordning. Ett av korten hör inte hemma här.';
    $('art-pic').hidden = false; $('art-slots').hidden = false; $('art-pic').innerHTML = artPic(0);
    steps.forEach((_, k) => { const li = document.createElement('li'); li.className = 'slot'; li.innerHTML = `<span class="n">${k + 1}</span><span class="t"></span>`; $('art-slots').append(li); });
    let at = 0; let missed = false;
    for (const s of shuffle([...steps, bad])) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'step'; b.textContent = s;
      b.onclick = () => {
        if (at >= steps.length || b.classList.contains('used') || b.classList.contains('bad')) return;
        if (s === bad) {
          missed = true; b.classList.add('bad'); b.disabled = true; G.sk('hint');
          feedback($('art-fb'), false, `✘ Det här steget stämmer inte.<span class="why">Så här: ${badWhy}</span>`); return;
        }
        if (s !== steps[at]) {
          missed = true; G.sk('hint'); b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake');
          feedback($('art-fb'), false, `✘ Inte än – vad måste hända före det här?<span class="why">${at === 0 ? 'Börja med hur det såg ut innan något ändrades.' : at === 1 ? 'Vad gör att grupperna inte längre möts?' : 'Vad händer i grupperna när de lever åtskilda?'}</span>`); return;
        }
        const slot = $('art-slots').children[at]; slot.classList.add('filled'); slot.querySelector('.t').textContent = s;
        b.classList.add('used'); at++; $('art-pic').innerHTML = artPic(at); G.tone(500 + at * 90, 0.1, 0.12);
        $('art-fb').textContent = ''; $('art-fb').className = 'feedback';
        if (at === steps.length) {
          $('art-steps').querySelectorAll('button').forEach((x) => { x.disabled = true; });
          feedback($('art-fb'), !missed, `${missed ? '✔ Klar – men med en omväg.' : '✔ <b>Helt rätt!</b>'} Isolering → olika mutationer och olika urval → till slut kan grupperna inte få fertila ungar tillsammans. Då är de två arter.`);
          after(!missed);
        }
      };
      $('art-steps').append(b);
    }
  }
  show();
}

// ---------- Station 4: the timeline ----------
const SCALES = {
  A: { max: 4600, ticks: [4000, 3000, 2000, 1000, 0], name: 'Hela jordens historia' },
  B: { max: 600, ticks: [600, 500, 400, 300, 200, 100, 0], name: 'De senaste 600 miljoner åren' },
  C: { max: 4, ticks: [4, 3, 2, 1, 0], name: 'De senaste 4 miljoner åren' },
};
// [event, million years ago, scale]
const EVENTS = [
  ['De äldsta säkra spåren av liv: bakteriemattor som blivit sten', 3500, 'A'],
  ['Syre börjar samlas i luften – bakterier med fotosyntes har gjort det', 2400, 'A'],
  ['De första stora flercelliga djuren lever i havet', 570, 'A'],
  ['Dinosaurierna (utom fåglarna) dör ut', 66, 'A'],
  ['Vår art, Homo sapiens, uppstår', 0.3, 'A'],
  ['Kambriska explosionen: många djurgrupper med skal och skelett dyker upp', 540, 'B'],
  ['De första växterna på land', 470, 'B'],
  ['De första insekterna', 400, 'B'],
  ['De första fyrfota djuren tar sig upp på land', 370, 'B'],
  ['Det största massutdöendet någonsin – det mesta livet i haven dör ut', 252, 'B'],
  ['De första dinosaurierna', 230, 'B'],
  ['De första däggdjuren', 200, 'B'],
  ['De första fåglarna, som Archaeopteryx', 150, 'B'],
  ['De första blommande växterna', 130, 'B'],
  ['En asteroid slår ned – dinosaurierna (utom fåglarna) dör ut', 66, 'B'],
  ['Lucy – en förmänniska som gick på två ben', 3.2, 'C'],
  ['De första i släktet Homo', 2.8, 'C'],
  ['Homo erectus, den första människoarten som lämnar Afrika', 1.9, 'C'],
  ['Vår art, Homo sapiens, uppstår i Afrika', 0.3, 'C'],
  ['Neandertalarna dör ut', 0.04, 'C'],
];
function fmtAgo(t) {
  if (t >= 1000) return `${fmt(t / 1000, t % 1000 ? 1 : 0)} miljarder år sedan`;
  if (t >= 1) return `${fmt(t, t < 10 && t % 1 ? 1 : 0)} miljoner år sedan`;
  return `${fmt(Math.round(t * 1000) * 1000)} år sedan`;
}
function dayClock(t) {
  const s = Math.round(86400 * (1 - t / 4600)); const h = Math.floor(s / 3600); const m = Math.floor((s % 3600) / 60); const sec = s % 60;
  const two = (n) => String(n).padStart(2, '0');
  return h === 23 && m === 59 ? `${two(h)}.${two(m)}.${two(sec)}` : `${two(h)}.${two(m)}`;
}
function startTid() {
  reset('tid');
  const pickN = (k, n) => shuffle(EVENTS.filter((e) => e[2] === k)).slice(0, n);
  const tasks = [...pickN('A', 2), ...shuffle([...pickN('B', 2), ...pickN('C', 2)])].map((e) => ({ e, again: false }));
  const n = tasks.length;
  let i = 0; let got = 0; let streak = 0; let val = 0; let sc; let locked = false; let seen = 0;
  const L = 24; const R = 380; const X = (t) => R - (t / sc.max) * (R - L); const T = (x) => clamp((R - x) / (R - L)) * sc.max;
  const round = (t) => (sc.max > 1000 ? Math.round(t / 50) * 50 : sc.max > 100 ? Math.round(t / 5) * 5 : Math.round(t * 10) / 10);
  function build() {
    let s = `<svg viewBox="0 0 400 118" tabindex="0" role="slider" aria-label="Tidslinje: dra markören" aria-valuemin="0" aria-valuemax="${sc.max}">
      <rect x="${L}" y="58" width="${R - L}" height="8" rx="4" fill="#d6e4d1"/>`;
    for (const t of sc.ticks) s += `<line x1="${X(t)}" x2="${X(t)}" y1="54" y2="70" stroke="#4d5a50"/><text class="ax" x="${X(t)}" y="88" text-anchor="middle">${t === 0 ? 'nu' : fmt(t)}</text>`;
    s += `<text class="ax" x="${(L + R) / 2}" y="108" text-anchor="middle">miljoner år sedan</text><g id="tid-ans"></g>
      <g id="tid-pin"><line x1="0" x2="0" y1="24" y2="66" stroke="#b8561a" stroke-width="4"/><path d="M0 44 l-11 -18 a12 12 0 1 1 22 0z" fill="#b8561a"/><circle cx="0" cy="18" r="4.5" fill="#fff"/></g>`;
    $('tid-line').innerHTML = s + '</svg>';
    const svg = $('tid-line').querySelector('svg');
    const setX = (e) => { const r = svg.getBoundingClientRect(); val = round(T((e.clientX - r.left) * 400 / r.width)); pin(); };
    let dragging = false;
    svg.onpointerdown = (e) => { if (locked) return; dragging = true; svg.setPointerCapture(e.pointerId); setX(e); };
    svg.onpointermove = (e) => { if (dragging && !locked) setX(e); };
    svg.onpointerup = svg.onpointercancel = () => { dragging = false; };
    svg.onkeydown = (e) => {
      if (locked) return; const stepv = sc.max / 50;
      if (e.key === 'ArrowLeft') val = round(Math.min(sc.max, val + stepv)); else if (e.key === 'ArrowRight') val = round(Math.max(0, val - stepv)); else return;
      e.preventDefault(); pin();
    };
  }
  function pin() {
    $('tid-pin').setAttribute('transform', `translate(${X(val).toFixed(1)} 0)`);
    const svg = $('tid-line').querySelector('svg'); svg.setAttribute('aria-valuenow', val); svg.setAttribute('aria-valuetext', fmtAgo(val));
    readout();
  }
  function answer(t) {
    $('tid-ans').parentNode.appendChild($('tid-ans'));
    $('tid-ans').innerHTML = `<line x1="${X(t)}" x2="${X(t)}" y1="30" y2="66" stroke="#1f8a6f" stroke-width="4"/><circle cx="${X(t)}" cy="30" r="9" fill="#1f8a6f"/><text x="${X(t)}" y="34.5" text-anchor="middle" font-size="12" font-weight="700" fill="#fff">✔</text>`;
  }
  function readout() { $('tid-read').textContent = `Din markör: ${val === 0 ? 'nu' : 'för ca ' + fmtAgo(val)}`; }
  function show() {
    const [text, , k] = tasks[i].e; sc = SCALES[k]; val = round(sc.max / 2); locked = false;
    if (tasks[i].again) $('tid-count').innerHTML = 'Igen <small>(räknas inte)</small>'; else counter('tid', seen, n, streak);
    $('tid-hint').hidden = false; $('tid-hint').disabled = false;
    $('tid-task').innerHTML = `När hände det? Dra markören. <i class="era">${sc.name}.</i><br><b>${text}</b>`;
    $('tid-fb').textContent = ''; $('tid-fb').className = 'feedback'; $('tid-check').hidden = false;
    $('tid-line').classList.remove('locked'); build(); pin();
  }
  $('tid-check').onclick = () => {
    if (locked) return; locked = true; $('tid-check').hidden = true; $('tid-hint').hidden = true; $('tid-line').classList.add('locked');
    const { e: [text, t], again } = tasks[i]; const ok = Math.abs(val - t) <= sc.max * 0.1;
    if (!again) { seen++; mark('tid', ok); if (ok) { got++; streak++; } else streak = 0; }
    if (!ok) { G.sk('hint'); if (!again) tasks.push({ e: tasks[i].e, again: true }); }
    answer(t); if (!again) counter('tid', seen - 1, n, streak);
    const clock = `Om jordens 4,6 miljarder år var ett dygn hände det kl. ${dayClock(t)}.`;
    const lower = text.charAt(0).toLowerCase() + text.slice(1);
    feedback($('tid-fb'), ok, ok ? `✔ <b>Nära!</b> Det hände för ca ${fmtAgo(t)} (gröna strecket). ${clock}`
      : `✘ Inte riktigt – det hände för ca <b>${fmtAgo(t)}</b> (gröna strecket).<span class="why">Så här: du satte markören ${val > t ? 'för långt bakåt' : 'för nära nu'}. ${clock}${again ? '' : ' Händelsen kommer tillbaka i slutet.'}</span>`);
    $('tid-fb').setAttribute('aria-label', `${lower}: ${fmtAgo(t)}`);
    i++;
    next('tid', () => (i < tasks.length ? show() : end('tid', got, n, `nära rätt tid. ${verdict(got, n)}`)), i < tasks.length ? 'Nästa' : 'Se resultatet');
  };
  // A hint: the events just before and after it on the same scale
  $('tid-hint').onclick = () => {
    if (locked) return; G.sk('hint'); $('tid-hint').disabled = true;
    const [text, t, k] = tasks[i].e;
    const same = EVENTS.filter((e) => e[2] === k && e[0] !== text);
    const before = same.filter((e) => e[1] > t).sort((a, b) => a[1] - b[1])[0];
    const after = same.filter((e) => e[1] < t).sort((a, b) => b[1] - a[1])[0];
    const q = (e) => `”${e[0].charAt(0).toLowerCase() + e[0].slice(1)}” (${fmtAgo(e[1])})`;
    const h = before && after ? `det hände efter ${q(before)} men före ${q(after)}.` : before ? `den här händelsen är den senaste på skalan – den hände efter ${q(before)}.` : `den här händelsen är den äldsta på skalan – den hände före ${q(after)}.`;
    $('tid-fb').className = 'feedback hint'; $('tid-fb').innerHTML = `<b>Ledtråd:</b> ${h}`;
  };
  show();
}

// ---------- Station 5: evidence ----------
// [evidence, 0 fossil / 1 body / 2 DNA / 3 seen today, why]
const EVIDENCE = [
  ['Tiktaalik: en 375 miljoner år gammal fisk med kraftiga fenor som liknar ben', 0, 'Ett fossil som visar en övergång mellan fisk och fyrfota djur – hittat i berglager av precis den ålder forskarna hade räknat ut.'],
  ['Archaeopteryx: ett fossil med både fjädrar, tänder och en lång benig svans', 0, 'Dinosaurie och fågel i samma fossil – ett tecken på att fåglar har utvecklats från dinosaurier.'],
  ['I de djupaste, äldsta berglagren finns bara enkla livsformer', 0, 'Ordningen i berglagren stämmer: först enkla organismer, senare mer komplexa. Aldrig en kanin bland de äldsta fossilen.'],
  ['Fossil av tidiga valar som hade fyra ben', 0, 'Valarnas förfäder levde på land. Fossilen visar steg för steg hur benen blev mindre.'],
  ['Din arm, valens bröstfena och fladdermusens vinge har samma sorts ben', 1, 'Samma skelettplan används till olika saker (homologa organ) – ett tecken på en gemensam förfader.'],
  ['Pytonormar har små rester av bakben inne i kroppen', 1, 'Rester av organ som inte längre behövs (rudimentära organ) visar att ormar härstammar från djur med ben.'],
  ['Människan har en svanskota – rester av en svans', 1, 'Vi har svanskotor fast vi saknar svans – ett arv från förfäder med svans.'],
  ['Valar har små rester av bäckenben inne i kroppen', 1, 'Rester från förfäder som gick på land på fyra ben.'],
  ['Grottfiskar som lever i totalt mörker har ögon som inte fungerar', 1, 'Rester av ögon visar att deras förfäder levde i ljus och kunde se.'],
  ['Människor och schimpanser har nästan 99 % av sitt DNA gemensamt', 2, 'Ju närmare släkt två arter är, desto mer lika är deras DNA.'],
  ['Allt liv – bakterier, svampar, växter och djur – läser DNA med nästan samma kod', 2, 'Samma genetiska kod överallt är ett tecken på att allt liv har ett gemensamt ursprung.'],
  ['Släktträd byggda på DNA stämmer med släktträd byggda på fossil och kroppsbyggnad', 2, 'Två oberoende metoder ger nästan samma träd. Det stärker förklaringen.'],
  ['Människan har gener för äggula som inte längre fungerar', 2, 'Trasiga gener för äggula finns kvar från förfäder som lade ägg.'],
  ['Bakterier blir resistenta mot antibiotika på bara några år', 3, 'De bakterier som tål medicinen överlever och förökar sig. Naturligt urval som vi kan se medan det händer.'],
  ['Björkmätaren blev mörk i engelska industristäder och ljus igen när luften blev renare', 3, 'Förändringen har följts av forskare i över hundra år – urval medan människor tittat på.'],
  ['Darwinfinkarnas näbbar blev större efter en torka på Galápagos 1977', 3, 'Efter torkan fanns mest stora, hårda frön kvar. Fåglar med större näbbar överlevde, och nästa generation hade större näbbar.'],
  ['Skadeinsekter blir resistenta mot bekämpningsmedel', 3, 'Samma sak som med bakterierna: de som tål giftet överlever och för generna vidare.'],
  ['Hundraser som människor avlat fram på några hundra år', 3, 'Konstgjort urval: människor väljer vilka som får ungar. Darwin använde avel som exempel på hur stor förändring urval kan ge.'],
];
function startBevis() { sortRound('bevis', EVIDENCE, 6, ['Fossil', 'Kroppen', 'DNA', 'Ses i dag']); }

// ---------- The final quiz ----------
// [question, the right answer, three wrong ones, why]
const BANK = [
  ['Vad är naturligt urval?', 'Individer vars egenskaper passar miljön överlever och får fler ungar', 'Djur väljer själva hur de ska förändras', 'De starkaste djuren vinner alltid', 'Människor väljer vilka djur som får ungar', 'Miljön "väljer": de som passar bäst får flest ungar, och deras egenskaper blir vanligare. När människor väljer kallas det konstgjort urval.'],
  ['Giraffens långa hals – vilken förklaring stämmer med evolutionsteorin?', 'Giraffer med lite längre hals nådde mer mat och fick fler ungar', 'Giraffer sträckte på halsen, och ungarna ärvde den längre halsen', 'Giraffer bestämde sig för att få långa halsar', 'Halsen växte ut för att träden var höga', 'Att ungarna ärver det föräldrarna tränat upp var Lamarcks idé i början av 1800-talet. Det stämmer inte: bara generna ärvs.'],
  ['Vad är en mutation?', 'En slumpmässig förändring i DNA', 'En anpassning som djuret väljer', 'En sjukdom som smittar', 'Ett nytt organ som växer ut', 'Mutationer sker slumpmässigt, ofta när DNA kopieras. De flesta gör ingenting, vissa skadar och några blir en fördel.'],
  ['Varifrån kommer variationen som det naturliga urvalet väljer bland?', 'Mutationer och att föräldrarnas gener blandas', 'Från att djuren tränar', 'Från maten', 'Från klimatet', 'Nya genvarianter uppstår genom mutationer, och vid sexuell fortplantning blandas föräldrarnas gener på nya sätt.'],
  ['Vad är det som förändras genom evolution?', 'Populationer, under många generationer', 'Enskilda individer under sitt liv', 'Bara människor', 'Bara djur som lever i havet', 'En individ behåller sina gener hela livet. Det som ändras är hur vanliga olika genvarianter är i populationen.'],
  ['Vem gav ut boken "Om arternas uppkomst" 1859?', 'Charles Darwin', 'Carl von Linné', 'Gregor Mendel', 'Isaac Newton', 'Darwin gav ut boken 1859. Alfred Russel Wallace kom fram till samma idé om naturligt urval på egen hand.'],
  ['Vem kom på idén om naturligt urval samtidigt som Darwin?', 'Alfred Russel Wallace', 'Carl von Linné', 'Louis Pasteur', 'Marie Curie', 'Darwins och Wallaces idéer lades fram tillsammans 1858. Wallace hade samlat djur i Sydostasien.'],
  ['Vad kom Gregor Mendel fram till med sina ärtplantor på 1860-talet?', 'Att egenskaper ärvs i bestämda enheter – det vi i dag kallar gener', 'Att arter aldrig förändras', 'Hur DNA ser ut', 'Att ärtor kan bli en ny art på ett år', 'Mendel visade att arvet följer regler. Ingen visste då om DNA – dess form beskrevs först 1953.'],
  ['Härstammar människan från schimpansen?', 'Nej, vi har en gemensam förfader', 'Ja, schimpanser blev människor', 'Ja, men bara i Afrika', 'Nej, vi är inte släkt alls', 'Människor och schimpanser är som kusiner, inte förälder och barn. Den gemensamma förfadern levde för flera miljoner år sedan.'],
  ['Vad är en art (den vanligaste förklaringen)?', 'Individer som kan få ungar tillsammans som själva kan få ungar', 'Djur som ser likadana ut', 'Djur som lever på samma plats', 'Djur med samma färg', 'Utseendet räcker inte – en chihuahua och en grand danois är samma art. Det som avgör är om de kan få fertila ungar.'],
  ['Vad behövs oftast först för att en art ska delas i två?', 'Att populationen delas så att grupperna inte möts', 'Att djuren byter föda en dag', 'Att en enda individ får en mutation', 'Att det blir vinter', 'Isolering – ett hav, ett berg, en flod – gör att grupperna utvecklas åt olika håll.'],
  ['Varför blir bakterier resistenta mot antibiotika?', 'De bakterier som tål medicinen överlever och förökar sig', 'Bakterierna vänjer sig vid medicinen', 'Människan blir resistent', 'Medicinen blir svagare med tiden', 'Det är naturligt urval: antibiotikan tar bort de känsliga, kvar blir de som tål den. Därför ska man inte ta antibiotika i onödan.'],
  ['Vad är ett fossil?', 'Rester eller spår av liv som bevarats i berget', 'Ett djur som lever i dag', 'En sten utan koppling till liv', 'Ett mineral som växer i grottor', 'Fossil kan vara skelett, skal, avtryck eller fotspår som blivit sten. De visar hur livet såg ut förr.'],
  ['Din arm och fladdermusens vinge har samma sorts ben. Vad kallas sådana organ?', 'Homologa organ', 'Rudimentära organ', 'Mutationer', 'Fossil', 'Homologa organ har samma ursprung men används till olika saker. Rudimentära organ är rester som inte längre behövs.'],
  ['Hur gammal är jorden ungefär?', '4,6 miljarder år', '6 000 år', '460 miljoner år', '46 miljarder år', 'Jorden bildades för ungefär 4,6 miljarder år sedan. Det vet man bland annat genom att mäta radioaktivt sönderfall i meteoriter och gamla bergarter.'],
  ['Hur länge har vår art, Homo sapiens, funnits?', 'Ungefär 300 000 år', 'Ungefär 3 000 år', 'Ungefär 30 miljoner år', 'Lika länge som dinosaurierna', 'Om jordens historia var ett dygn skulle Homo sapiens dyka upp ungefär sex sekunder före midnatt.'],
  ['Levde människor samtidigt som dinosaurierna?', 'Nej, de stora dinosaurierna dog ut 66 miljoner år innan', 'Ja, i Afrika', 'Ja, och de jagade dem', 'Bara under de sista dinosauriernas tid', 'Mellan de sista stora dinosaurierna och de första människorna ligger över 60 miljoner år.'],
  ['Vilka djur räknas i dag som nu levande dinosaurier?', 'Fåglarna', 'Krokodilerna', 'Ödlorna', 'Hajarna', 'Fåglar har utvecklats från små köttätande dinosaurier. Krokodiler är släkt med dem, men inte dinosaurier.'],
  ['Vad betyder "survival of the fittest" egentligen?', 'Att de som passar bäst i miljön får flest ungar', 'Att den starkaste vinner', 'Att den snabbaste överlever', 'Att den största överlever', '"Fittest" betyder bäst anpassad. Ibland är det den minsta, den bäst kamouflerade eller den som tål kyla – det beror på miljön.'],
  ['Vad är konstgjort urval?', 'När människor väljer vilka djur eller växter som får föröka sig', 'När djur väljer partner', 'När en sjukdom dödar svaga djur', 'När djur flyttar', 'Hundraser, kor som ger mycket mjölk och söta äpplen kommer från konstgjort urval.'],
  ['En björkmätare föds mörk i en sotig stad. Varför är den mörk?', 'Den har ärvt gener för mörk färg av sina föräldrar', 'Den blev mörk för att smälta in', 'Sotet färgade den', 'Den valde att bli mörk', 'Färgen är ärftlig. Urvalet gör bara att mörka föräldrar oftare överlever och får ungar.'],
  ['Vad gör DNA?', 'Bär instruktionerna för hur en organism byggs och fungerar', 'Ger energi till cellen', 'Skyddar mot bakterier', 'Transporterar syre i blodet', 'DNA finns i nästan varje cell och ärvs från föräldrarna. En gen är en bit DNA med en instruktion, till exempel för ett protein.'],
  ['Varför har pytonormar små rester av bakben?', 'Deras förfäder var ödleliknande djur med ben', 'De ska få ben i framtiden', 'Det är en sjukdom', 'Benen växer ut när de blir gamla', 'Rudimentära organ visar vägen bakåt i släktträdet. Evolutionen har inget mål framåt.'],
  ['Hur länge har det funnits liv på jorden?', 'Minst 3,5 miljarder år', 'Ungefär 500 miljoner år', 'Ungefär en miljon år', 'Ungefär 10 000 år', 'De äldsta säkra spåren är bakteriemattor som blivit sten. Under större delen av tiden fanns bara encelligt liv.'],
  ['Har evolutionen ett mål?', 'Nej, den formas av vad som fungerar i miljön just då', 'Ja, att skapa människor', 'Ja, att göra allt liv större', 'Ja, att göra djur smartare', 'Urvalet "ser" bara nuet. Ändras miljön, ändras det som är en fördel.'],
  ['Forskare sätter ut ljusa och mörka fjärilar på sotiga träd och räknar hur många som blir uppätna. Vad är det?', 'Ett experiment som testar en förklaring', 'En gissning utan bevis', 'En åsikt', 'En saga', 'Så prövas idéer i biologin: en fråga, en undersökning och ett resultat som jämförs med förklaringen. Bernard Kettlewell gjorde så med björkmätaren på 1950-talet.'],
];
// The typical mistake behind a wrong answer: [the wrong answers, what is wrong with that way of thinking]
const MISCONCEPTIONS = [
  [['Djur väljer själva hur de ska förändras', 'Giraffer sträckte på halsen, och ungarna ärvde den längre halsen', 'Giraffer bestämde sig för att få långa halsar',
    'En anpassning som djuret väljer', 'Från att djuren tränar', 'Enskilda individer under sitt liv', 'Bakterierna vänjer sig vid medicinen',
    'Den blev mörk för att smälta in', 'Den valde att bli mörk', 'Sotet färgade den'],
  'Ditt svar bygger på en mycket vanlig tankefälla: att en individ ändrar sig under livet – för att den vill, tränar eller vänjer sig – och att ungarna ärver det. Men det en individ får under livet ändrar inte generna. Det som ändras är hur <b>vanliga</b> olika genvarianter är i populationen.'],
  [['De starkaste djuren vinner alltid', 'Att den starkaste vinner', 'Att den snabbaste överlever', 'Att den största överlever'],
    'Tankefällan: att "bäst" betyder starkast, snabbast eller störst. I evolutionen betyder bäst att passa miljön just där – och det som räknas är hur många ungar man får, inte vem som vinner en kamp.'],
  [['Ja, att skapa människor', 'Ja, att göra allt liv större', 'Ja, att göra djur smartare', 'De ska få ben i framtiden', 'Halsen växte ut för att träden var höga'],
    'Tankefällan: att evolutionen har ett mål eller planerar framåt. Mutationer sker slumpmässigt, och urvalet gynnar bara det som fungerar i miljön nu.'],
  [['Ja, schimpanser blev människor', 'Ja, men bara i Afrika'],
    'Tankefällan: att en nu levande art är vår förfader. Schimpanser har utvecklats lika länge som vi – från en gemensam förfader som varken var schimpans eller människa.'],
];
const misconception = (a) => MISCONCEPTIONS.find(([list]) => list.includes(a))?.[1];

function startQuiz() {
  reset('quiz');
  const n = 8; const deck = shuffle(BANK).slice(0, n).map((q) => ({ q, again: false }));
  let i = 0; let got = 0; let streak = 0; let seen = 0;
  const show = () => {
    const { q: [q, ...rest], again } = deck[i]; const answers = rest.slice(0, 4); const why = rest[4];
    if (again) $('q-count').innerHTML = 'Igen <small>(räknas inte)</small>'; else counter('quiz', seen, n, streak);
    $('q-text').textContent = q; $('q-fb').textContent = ''; $('q-fb').className = 'feedback';
    pick($('q-choices'), answers, (ok, chosen) => {
      if (!again) { seen++; mark('quiz', ok); if (ok) { got++; streak++; } else streak = 0; counter('quiz', seen - 1, n, streak); }
      if (!ok && !again) deck.push({ q: deck[i].q, again: true });
      const trap = ok ? '' : misconception(chosen);
      feedback($('q-fb'), ok, ok ? `✔ <b>Rätt!</b> ${why}` : `✘ Inte riktigt – rätt svar är <b>${answers[0]}</b>.<span class="why">${trap ? trap + ' ' : ''}Så här: ${why}${again ? '' : ' Frågan kommer tillbaka i slutet.'}</span>`);
      i++;
      next('q', () => (i < deck.length ? show() : end('quiz', got, n, `rätt på första försöket. ${verdict(got, n)}`)), i < deck.length ? 'Nästa fråga' : 'Se resultatet');
    });
  };
  show();
}
