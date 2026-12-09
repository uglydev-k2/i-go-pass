/* App flow and share-card generation. State lives in memory only. */
(() => {
  'use strict';
  const C = window.QUIZ_CONFIG;
  const M = window.PASS_MODEL;
  const app = document.getElementById('app');
  const announcer = document.getElementById('announcer');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  let state = { course: '', step: 0, answers: [], locked: false, result: null, format: 'story' };
  let bubbleTimer = null;

  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pick = arr => arr[Math.floor(Math.random() * arr.length)];
  const say = msg => { announcer.textContent = ''; setTimeout(() => { announcer.textContent = msg; }, 30); };
  const focusTitle = () => { const h = app.querySelector('h1,h2'); if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); } window.scrollTo(0, 0); };
  const courseLabel = () => state.course.trim() || 'This course';

  function clear() { clearInterval(bubbleTimer); document.onkeydown = null; }

  /* ---------- Home ---------- */
  function home() {
    clear();
    state = { course: '', step: 0, answers: [], locked: false, result: null, format: 'story' };
    app.innerHTML = `
      <section class="hero">
        <div>
          <div class="eyebrow">The exam reality check</div>
          <h1>I go <em>pass?</em></h1>
          <p class="intro">Eight honest questions about attendance, slides, past questions and sleep. You get a Pass Meter, a verdict with small roasting, and a plan for the days you have left.</p>
          <button class="primary" id="start">Check my chances <span aria-hidden="true">→</span></button>
          <p class="tiny">About 60 seconds. Nothing is saved.</p>
        </div>
        <div class="art" aria-hidden="true">
          <div class="float" id="b1">${esc(C.bubbles[0])}</div>
          <div class="slip">
            <div class="slip-top"><span>RESULT SLIP</span><span>SEM 1</span></div>
            <div class="slip-row"><span>Course</span><b>??? 101</b></div>
            <div class="slip-row"><span>Attendance</span><b>👀</b></div>
            <div class="slip-row"><span>Past questions</span><b>…</b></div>
            <div class="slip-row"><span>Sleep</span><b>3hrs</b></div>
            <div class="slip-row"><span>Remark</span><b>Hmm.</b></div>
            <div class="grade">?</div>
          </div>
          <div class="float two" id="b2">${esc(C.bubbles[1])}</div>
        </div>
      </section>
      <section class="steps" aria-label="How it works">
        <div class="step"><span class="num">01</span><div><strong>Name the course</strong><p>The one wey dey give you headache.</p></div></div>
        <div class="step"><span class="num">02</span><div><strong>Answer honestly</strong><p>Nobody dey watch. Tell the truth.</p></div></div>
        <div class="step"><span class="num">03</span><div><strong>Get your verdict</strong><p>Pass Meter, roast and a small plan. Share for status.</p></div></div>
      </section>
      <footer><span>${esc(C.disclaimer)}</span><span>Answers stay in this tab only.</span></footer>`;
    document.getElementById('start').onclick = setup;
    if (!reduced) {
      let i = 2;
      bubbleTimer = setInterval(() => {
        const el = document.getElementById(i % 2 ? 'b2' : 'b1');
        if (!el) return;
        el.style.opacity = 0;
        setTimeout(() => { el.textContent = C.bubbles[i % C.bubbles.length]; el.style.opacity = 1; i++; }, 400);
      }, 2600);
    }
    focusTitle();
  }

  /* ---------- Setup ---------- */
  function setup() {
    clear();
    app.innerHTML = `
      <section class="setup">
        <div class="eyebrow">Step 1</div>
        <h1>Which course dey worry you?</h1>
        <p class="sub tiny">Optional. It shows on your result card. Leave it blank if you want to stay low-key.</p>
        <label class="field" for="course">Course name or code</label>
        <input class="text-input" id="course" maxlength="32" autocomplete="off" placeholder="e.g. MAT 101, Statistics, That Chemistry course" value="${esc(state.course)}">
        <div class="actions">
          <button class="primary" id="go">Start questions <span aria-hidden="true">→</span></button>
          <button class="link" id="home">Back home</button>
        </div>
      </section>`;
    const input = document.getElementById('course');
    const go = () => { state.course = input.value.trim(); state.step = 0; state.answers = []; quiz(); };
    document.getElementById('go').onclick = go;
    document.getElementById('home').onclick = home;
    input.onkeydown = e => { if (e.key === 'Enter') go(); };
    input.focus();
  }

  /* ---------- Quiz ---------- */
  function quiz() {
    clear();
    state.locked = false;
    const q = C.questions[state.step];
    const n = C.questions.length;
    const chosen = state.answers[state.step];
    app.innerHTML = `
      <section class="quiz">
        <div class="topline">
          <span>Question ${state.step + 1} of ${n}</span>
          <span>${state.step > 0 ? '<button class="link" id="back">← Back</button> · ' : ''}<button class="link" id="exit">Exit</button></span>
        </div>
        <div class="progress" role="progressbar" aria-valuemin="0" aria-valuemax="${n}" aria-valuenow="${state.step}" aria-label="Progress"><div style="width:${state.step / n * 100}%"></div></div>
        <span class="course-tag">${esc(courseLabel())}</span>
        <div class="eyebrow" style="margin-top:18px">${esc(q.topic)}</div>
        <h2>${esc(q.text)}</h2>
        <div class="options" role="group" aria-label="Answers">
          ${q.answers.map((a, i) => `<button class="option${chosen === i ? ' picked' : ''}" data-i="${i}"><span>${i + 1}</span>${esc(a.text)}</button>`).join('')}
        </div>
        <div class="reaction" id="reaction" aria-hidden="true"></div>
        <p class="tiny">Tip: press 1–4 on your keyboard.</p>
      </section>`;
    app.querySelectorAll('.option').forEach(b => { b.onclick = () => answer(+b.dataset.i); });
    const back = document.getElementById('back');
    if (back) back.onclick = () => { state.step--; quiz(); };
    document.getElementById('exit').onclick = home;
    document.onkeydown = e => {
      const k = parseInt(e.key, 10);
      if (k >= 1 && k <= q.answers.length) answer(k - 1);
      if (e.key === 'Backspace' && state.step > 0 && document.activeElement.tagName !== 'INPUT') { state.step--; quiz(); }
    };
    focusTitle();
    say(`Question ${state.step + 1} of ${n}. ${q.text}`);
  }

  function answer(i) {
    if (state.locked) return;
    state.locked = true;
    const q = C.questions[state.step];
    state.answers[state.step] = i;
    app.querySelectorAll('.option').forEach(b => b.classList.toggle('picked', +b.dataset.i === i));
    const r = document.getElementById('reaction');
    const line = pick(C.reactions[q.answers[i].score] || C.reactions[1]);
    r.textContent = line; r.classList.add('show');
    say(line);
    setTimeout(() => {
      if (state.step < C.questions.length - 1) { state.step++; quiz(); }
      else finish();
    }, reduced ? 350 : C.reactionMs);
  }

  /* ---------- Result ---------- */
  function finish() {
    state.result = M.assess(state.answers);
    state.cardLine = pick(C.cardLines);
    result();
  }

  function result() {
    clear();
    const r = state.result;
    app.innerHTML = `
      <section class="result">
        <div class="eyebrow">${esc(courseLabel())} · verdict</div>
        <div class="result-head">
          <div class="big-grade" aria-hidden="true">${esc(r.grade)}</div>
          <div><h1>${esc(r.name)} ${r.emoji}</h1></div>
        </div>
        <p class="roast">${esc(r.roast)}</p>
        <div class="meter-wrap">
          <div class="meter-label"><span>Pass Meter</span><span>${r.percent}%</span></div>
          <div class="meter" role="img" aria-label="Pass Meter ${r.percent} percent"><span id="pm"></span></div>
        </div>
        ${r.crunch ? `<div class="note">${esc(C.crunchNote)}</div>` : ''}
        <div class="advice">
          <h3>Real talk</h3>
          <p>${esc(r.reflection)}</p>
          <h3>Wetin I fit do?</h3>
          <ul>
            <li>${esc(r.nextStep)}</li>
            ${r.tips.map(t => `<li>${esc(t)}</li>`).join('')}
          </ul>
        </div>
        <div class="breakdown">
          <h3>Where you stand</h3>
          <p class="tiny">Higher is better.</p>
          ${r.categories.map(c => `
            <div class="cat">
              <div class="cat-top"><span>${esc(c.name)}</span><span>${c.value}% · ${esc(c.label)}</span></div>
              <p>${esc(c.description)}</p>
              <div class="meter" aria-hidden="true"><span data-w="${c.value}"></span></div>
            </div>`).join('')}
        </div>
        <div class="share-panel">
          <div class="eyebrow">Share your result</div>
          <fieldset class="format-options">
            <legend>Card format</legend>
            <label><input type="radio" name="fmt" value="story" ${state.format === 'story' ? 'checked' : ''}><span>Status / Story</span></label>
            <label><input type="radio" name="fmt" value="square" ${state.format === 'square' ? 'checked' : ''}><span>Square post</span></label>
          </fieldset>
          <div class="preview"><canvas id="card" aria-label="Result card preview"></canvas></div>
          <div class="actions" style="justify-content:center">
            <button class="primary" id="share">Share <span aria-hidden="true">↗</span></button>
            <button class="secondary" id="save">Save image</button>
            <button class="secondary" id="wa">WhatsApp</button>
          </div>
          <div class="toast" id="toast" role="status"></div>
          <p class="tiny" style="text-align:center">The card shows the course name you typed, your verdict and Pass Meter. Nothing else.</p>
        </div>
        <div class="actions">
          <button class="secondary" id="again">Check another course</button>
          <button class="link" id="home">Home</button>
        </div>
        <footer><span>${esc(C.disclaimer)}</span></footer>
      </section>`;
    requestAnimationFrame(() => {
      document.getElementById('pm').style.width = r.percent + '%';
      app.querySelectorAll('[data-w]').forEach(s => { s.style.width = s.dataset.w + '%'; });
    });
    app.querySelectorAll('input[name=fmt]').forEach(el => { el.onchange = () => { state.format = el.value; drawCard(); }; });
    document.getElementById('share').onclick = share;
    document.getElementById('save').onclick = save;
    document.getElementById('wa').onclick = whatsapp;
    document.getElementById('again').onclick = () => { state.course = ''; setup(); };
    document.getElementById('home').onclick = home;
    drawCard();
    focusTitle();
    say(`Verdict: ${r.name}. Pass Meter ${r.percent} percent.`);
  }

  /* ---------- Share card ---------- */
  function wrap(ctx, text, maxW) {
    const words = text.split(' '); const lines = []; let line = '';
    for (const w of words) {
      const t = line ? line + ' ' + w : w;
      if (ctx.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t;
    }
    if (line) lines.push(line);
    return lines;
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }

  function drawCard() {
    const canvas = document.getElementById('card');
    if (!canvas) return;
    const r = state.result;
    const story = state.format === 'story';
    const W = 1080, H = story ? 1920 : 1080;
    canvas.width = W; canvas.height = H;
    canvas.className = story ? '' : 'square';
    const ctx = canvas.getContext('2d');
    const ink = '#1F2330', paper = '#F6F2E7', hi = '#FFD447', red = '#C9402B', blue = '#2B4C9B';
    const F = (w, s) => `${w} ${s}px Arial, Helvetica, sans-serif`;

    ctx.fillStyle = paper; ctx.fillRect(0, 0, W, H);
    // slip
    const m = story ? 90 : 70;
    const sx = m, sy = story ? 320 : 70, sw = W - 2 * m, sh = story ? 1150 : H - 140;
    ctx.fillStyle = ink; roundRect(ctx, sx + 18, sy + 18, sw, sh, 36); ctx.fill();
    ctx.fillStyle = '#FFFDF7'; roundRect(ctx, sx, sy, sw, sh, 36); ctx.fill();
    ctx.lineWidth = 5; ctx.strokeStyle = ink; ctx.stroke();
    // ruled lines
    ctx.save(); roundRect(ctx, sx, sy, sw, sh, 36); ctx.clip();
    ctx.strokeStyle = '#ebe5d3'; ctx.lineWidth = 2;
    for (let y = sy + (story ? 200 : 150); y < sy + sh; y += story ? 64 : 48) { ctx.beginPath(); ctx.moveTo(sx, y); ctx.lineTo(sx + sw, y); ctx.stroke(); }
    ctx.restore();

    const px = sx + (story ? 70 : 56);
    const inner = sw - (story ? 140 : 112);
    let y = sy + (story ? 90 : 70);
    ctx.fillStyle = ink; ctx.font = F('700', story ? 30 : 24); ctx.textBaseline = 'alphabetic';
    ctx.fillText('RESULT SLIP', px, y);
    ctx.textAlign = 'right'; ctx.fillText('I GO PASS?', px + inner, y); ctx.textAlign = 'left';
    y += story ? 30 : 22;
    ctx.fillRect(px, y, inner, 5);

    y += story ? 90 : 62;
    ctx.fillStyle = blue; ctx.font = `700 ${story ? 44 : 34}px "Courier New", monospace`;
    let course = courseLabel().toUpperCase();
    const courseMax = inner - (story ? 280 : 215);
    if (ctx.measureText(course).width > courseMax) {
      while (course.length > 1 && ctx.measureText(course + '…').width > courseMax) course = course.slice(0, -1);
      course = course.trim() + '…';
    }
    ctx.fillText(course, px, y);

    // grade stamp
    const gr = story ? 130 : 100;
    const gx = px + inner - gr + 10, gy = y + (story ? 125 : 80);
    ctx.save(); ctx.translate(gx, gy); ctx.rotate(-0.22);
    ctx.strokeStyle = red; ctx.lineWidth = story ? 12 : 9; ctx.beginPath(); ctx.arc(0, 0, gr, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = red; ctx.font = F('700', story ? 150 : 112); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(r.grade, 0, 8); ctx.restore();
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';

    // emoji + verdict
    y += story ? 170 : 110;
    ctx.font = `${story ? 130 : 92}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;
    ctx.fillText(r.emoji, px, y + (story ? 40 : 30));
    y += story ? 180 : 125;
    ctx.fillStyle = ink; ctx.font = F('700', story ? 92 : 64);
    const vlines = wrap(ctx, r.name, inner);
    vlines.forEach(l => {
      const w = ctx.measureText(l).width;
      ctx.fillStyle = hi; ctx.fillRect(px - 10, y - (story ? 74 : 52), w + 20, story ? 96 : 68);
      ctx.fillStyle = ink; ctx.fillText(l, px, y); y += story ? 110 : 78;
    });

    // roast
    y += story ? 20 : 4;
    ctx.font = F('400', story ? 42 : 30); ctx.fillStyle = '#3c414c';
    const rl = wrap(ctx, r.roast, inner);
    (story ? rl : rl.slice(0, 2)).forEach(l => { ctx.fillText(l, px, y); y += story ? 60 : 42; });

    // meter
    y += story ? 50 : 20;
    ctx.fillStyle = ink; ctx.font = F('700', story ? 34 : 26);
    ctx.fillText('PASS METER', px, y);
    ctx.textAlign = 'right'; ctx.fillText(r.percent + '%', px + inner, y); ctx.textAlign = 'left';
    y += story ? 26 : 18;
    const mh = story ? 44 : 32;
    ctx.fillStyle = '#e4ddc9'; roundRect(ctx, px, y, inner, mh, mh / 2); ctx.fill();
    const grad = ctx.createLinearGradient(px, 0, px + inner, 0);
    grad.addColorStop(0, red); grad.addColorStop(.55, hi); grad.addColorStop(1, '#6ea13a');
    ctx.save(); roundRect(ctx, px, y, inner, mh, mh / 2); ctx.clip();
    ctx.fillStyle = grad; ctx.fillRect(px, y, inner * r.percent / 100, mh); ctx.restore();
    ctx.lineWidth = 4; ctx.strokeStyle = ink; roundRect(ctx, px, y, inner, mh, mh / 2); ctx.stroke();

    // footer outside slip (story) or inside (square)
    if (story) {
      ctx.textAlign = 'center';
      ctx.fillStyle = ink; ctx.font = F('700', 46);
      ctx.fillText('“' + state.cardLine + '”', W / 2, sy + sh + 130);
      ctx.font = F('700', 58); ctx.fillText('I go pass?', W / 2, H - 120);
      ctx.font = F('400', 30); ctx.fillStyle = '#565b66';
      ctx.fillText('Check your own: ' + C.siteUrl.replace(/^https?:\/\//, ''), W / 2, H - 66);
      ctx.textAlign = 'left';
    } else {
      ctx.fillStyle = '#565b66'; ctx.font = F('400', 24);
      ctx.fillText(C.siteUrl.replace(/^https?:\/\//, ''), px, sy + sh - 40);
    }
  }

  function toast(msg) { const t = document.getElementById('toast'); if (t) t.textContent = msg; say(msg); }

  function blob() {
    return new Promise(res => document.getElementById('card').toBlob(res, 'image/png'));
  }

  const shareText = () => `${courseLabel()}: "${state.result.name}" ${state.result.emoji} Pass Meter ${state.result.percent}%. I go pass? Check yours: ${C.siteUrl}`;
  const fileName = () => `i-go-pass-${state.format}.png`;

  async function save() {
    const b = await blob();
    const url = URL.createObjectURL(b);
    const a = document.createElement('a'); a.href = url; a.download = fileName();
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    toast('Image saved. Post am for your status. 📸');
  }

  function whatsapp() {
    window.open('https://wa.me/?text=' + encodeURIComponent(shareText()), '_blank', 'noopener');
  }

  async function share() {
    try {
      const b = await blob();
      const file = new File([b], fileName(), { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], text: shareText() });
        return;
      }
      if (navigator.share) { await navigator.share({ text: shareText(), url: C.siteUrl }); return; }
      await navigator.clipboard.writeText(shareText());
      toast('Share text copied. Save the image too and post am.');
    } catch (e) {
      if (e && e.name === 'AbortError') return;
      toast('Sharing no work here. Use Save image or WhatsApp.');
    }
  }

  document.getElementById('brand').onclick = e => { e.preventDefault(); home(); };
  home();
})();
