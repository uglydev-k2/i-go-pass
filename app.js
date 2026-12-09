/* App flow and share-card generation. State lives in memory only. */
(() => {
  'use strict';
  const C = window.QUIZ_CONFIG;
  const M = window.PASS_MODEL;
  const app = document.getElementById('app');
  const announcer = document.getElementById('announcer');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const LETTERS = ['(a)', '(b)', '(c)', '(d)'];

  let state = { course: '', step: 0, answers: [], locked: false, result: null, format: 'story' };

  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pick = arr => arr[Math.floor(Math.random() * arr.length)];
  const say = msg => { announcer.textContent = ''; setTimeout(() => { announcer.textContent = msg; }, 30); };
  const focusTitle = () => { const h = app.querySelector('h1,h2'); if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); } window.scrollTo(0, 0); };
  const courseLabel = () => state.course.trim() || 'This course';
  const outOf10 = p => Math.round(p / 10);

  function today() {
    const d = new Date();
    const n = d.getDate();
    const sfx = (n % 100 >= 11 && n % 100 <= 13) ? 'th' : ({ 1: 'st', 2: 'nd', 3: 'rd' }[n % 10] || 'th');
    return `${d.toLocaleDateString('en-GB', { weekday: 'long' })}, ${n}${sfx} ${d.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}`;
  }

  function clear() { document.onkeydown = null; }

  /* ---------- Home: exercise book cover + note ---------- */
  function home() {
    clear();
    state = { course: '', step: 0, answers: [], locked: false, result: null, format: 'story' };
    app.innerHTML = `
      <section class="home">
        <div class="cover" aria-hidden="true">
          <div class="cover-top"><span>EXERCISE BOOK</span><span>40 LEAVES</span></div>
          <div style="flex:1"></div>
          <div class="label">
            <div><b>Name:</b> <span>Anybody wey dey fear exam</span></div>
            <div><b>Subject:</b> <span>I go pass?</span></div>
            <div><b>Class:</b> <span>Exam season</span></div>
            <div><b>School:</b> <span>Univasity</span></div>
          </div>
          <div class="cover-foot"><span>Keep this book neat</span><span>№ 1</span></div>
        </div>
        <div class="page note">
          <span class="margin-note" style="top:34px">Q.</span>
          <h1 class="sr-only">I go pass? The exam reality check</h1>
          <h2>I go pass? 🤔</h2>
          <p>Answer 8 honest questions about this one course:</p>
          <ol class="rules">
            <li>attendance, quizzes &amp; assignments</li>
            <li>slides, past questions &amp; how you dey study</li>
            <li>days left &amp; sleep</li>
          </ol>
          <p>Then teacher go mark you: <span class="biro underline">score, remark, corrections</span>, plus a card for your status.</p>
          <p style="margin-top:34px"><button class="btn" id="start">Open the book ✏️</button></p>
          <p class="small">About 60 seconds. Nothing is saved.</p>
        </div>
      </section>
      <p class="disclaimer">${esc(C.disclaimer)}</p>`;
    document.getElementById('start').onclick = setup;
    focusTitle();
  }

  /* ---------- Setup ---------- */
  function setup() {
    clear();
    app.innerHTML = `
      <section class="page narrow setup">
        <div class="date">${esc(today())}</div>
        <span class="margin-note" style="top:102px">1.</span>
        <h2>Which course dey worry you?</h2>
        <label class="field" for="course">Write the course name or code (optional, it shows on your card):</label>
        <input class="text-input" id="course" maxlength="32" autocomplete="off" placeholder="e.g. MAT 101" value="${esc(state.course)}">
        <div class="row">
          <button class="btn" id="go">Start ✍️</button>
          <button class="link" id="home">Close book</button>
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
      <section class="page narrow quiz">
        <div class="quiz-top">
          <span class="course">${esc(courseLabel())}</span>
          <span class="ticks" role="img" aria-label="Question ${state.step + 1} of ${n}">${C.questions.map((_, i) => `<i class="${i < state.step ? 'done' : i === state.step ? 'now' : ''}"></i>`).join('')}</span>
        </div>
        <span class="margin-note" style="top:136px">Q${state.step + 1}.</span>
        <div class="topic">${esc(q.topic)}</div>
        <h2>${esc(q.text)}</h2>
        <ul class="options" aria-label="Answers">
          ${q.answers.map((a, i) => `<li><button class="option${chosen === i ? ' picked' : ''}" data-i="${i}"><span class="letter">${LETTERS[i]}</span><span>${esc(a.text)}</span></button></li>`).join('')}
        </ul>
        <div class="react-line" id="reaction" aria-hidden="true"></div>
        <div class="row" style="margin-top:0">
          ${state.step > 0 ? '<button class="link" id="back">← Previous question</button>' : ''}
          <button class="link" id="exit">Close book</button>
          <span class="hint">Keys 1–4 work too.</span>
        </div>
      </section>`;
    app.querySelectorAll('.option').forEach(b => { b.onclick = () => answer(+b.dataset.i); });
    const back = document.getElementById('back');
    if (back) back.onclick = () => { state.step--; quiz(); };
    document.getElementById('exit').onclick = home;
    document.onkeydown = e => {
      const k = parseInt(e.key, 10);
      if (k >= 1 && k <= q.answers.length) answer(k - 1);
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
      <section class="page narrow result">
        <div class="date">${esc(today())}</div>
        <h2>${esc(courseLabel())}: Exam Readiness</h2>
        <div class="score-row">
          <div class="score" aria-label="Score ${outOf10(r.percent)} out of 10">${outOf10(r.percent)}<small>/10</small></div>
          <div class="remark">${esc(r.remark)}</div>
        </div>
        <p class="verdict">${esc(r.name)} ${r.emoji}</p>
        <p class="roast">“${esc(r.roast)}”</p>
        <div class="meter"><span>Pass Meter</span><div class="bar" role="img" aria-label="Pass Meter ${r.percent} percent"><span id="pm"></span></div><b>${r.percent}%</b></div>
        ${r.crunch ? `<p class="note-red">⚠ ${esc(C.crunchNote)}</p>` : ''}

        <p class="section-h">Teacher's comment</p>
        <p>${esc(r.reflection)}</p>

        <p class="section-h">Corrections (do am!)</p>
        <ol class="corrections">
          <li>${esc(r.nextStep)}</li>
          ${r.tips.map(t => `<li>${esc(t)}</li>`).join('')}
        </ol>

        <p class="section-h">Marks breakdown</p>
        <table class="marks">
          <tbody>
            ${r.categories.map(c => `<tr><td>${esc(c.name)}</td><td class="biro">${esc(c.label)}</td><td>${Math.round(c.value / 10)}/10</td></tr>`).join('')}
          </tbody>
        </table>

        <div class="share">
          <p class="section-h">Paste am for your status</p>
          <fieldset class="formats">
            <legend>Card size:</legend>
            <label><input type="radio" name="fmt" value="story" ${state.format === 'story' ? 'checked' : ''}> Status / Story</label>
            <label><input type="radio" name="fmt" value="square" ${state.format === 'square' ? 'checked' : ''}> Square post</label>
          </fieldset>
          <div class="preview"><canvas id="card" aria-label="Result card preview"></canvas></div>
          <div class="row" style="margin-top:0;justify-content:center">
            <button class="btn" id="share">Share ↗</button>
            <button class="btn ghost" id="save">Save image</button>
            <button class="btn ghost" id="wa">WhatsApp</button>
          </div>
          <div class="toast" id="toast" role="status"></div>
          <p class="page-foot">The card shows the course name you wrote, your score, remark and marks breakdown. None of your answers.</p>
        </div>

        <div class="row">
          <button class="btn ghost" id="again">Check another course</button>
          <button class="link" id="home">Close book</button>
        </div>
      </section>
      <p class="disclaimer">${esc(C.disclaimer)}</p>`;
    requestAnimationFrame(() => { document.getElementById('pm').style.width = r.percent + '%'; });
    app.querySelectorAll('input[name=fmt]').forEach(el => { el.onchange = () => { state.format = el.value; drawCard(); }; });
    document.getElementById('share').onclick = share;
    document.getElementById('save').onclick = save;
    document.getElementById('wa').onclick = whatsapp;
    document.getElementById('again').onclick = () => { state.course = ''; setup(); };
    document.getElementById('home').onclick = home;
    const fontsReady = document.fonts && document.fonts.load ? Promise.all([document.fonts.load('700 40px Caveat'), document.fonts.load('40px "Patrick Hand"')]) : Promise.resolve();
    drawCard();
    fontsReady.then(drawCard, drawCard);
    focusTitle();
    say(`Score ${outOf10(r.percent)} over 10. ${r.remark} ${r.name}`);
  }

  /* ---------- Share card (exercise-book page) ---------- */
  function wrap(ctx, text, maxW) {
    const words = text.split(' '); const lines = []; let line = '';
    for (const w of words) {
      const t = line ? line + ' ' + w : w;
      if (ctx.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t;
    }
    if (line) lines.push(line);
    return lines;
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
    const HAND = '"Patrick Hand", "Comic Sans MS", cursive', PEN = 'Caveat, "Patrick Hand", cursive';
    const biro = '#1f47b8', red = '#d22f27', ink = '#1d2a44', rule = '#b9d3ec';
    const L = story ? 72 : 62;           // line height
    const marginX = story ? 150 : 120;
    const px = marginX + 40, inner = W - px - 70;

    // page
    ctx.fillStyle = '#fffef9'; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = rule; ctx.lineWidth = 3;
    for (let y = (story ? 250 : 150); y < H; y += L) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    ctx.strokeStyle = '#e0574a'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(marginX, 0); ctx.lineTo(marginX, H); ctx.stroke();
    // binding shadow
    const g = ctx.createLinearGradient(0, 0, 40, 0); g.addColorStop(0, 'rgba(0,0,0,.12)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 40, H);

    // header
    let y = story ? 120 : 80;
    ctx.fillStyle = biro; ctx.font = `700 ${story ? 52 : 44}px ${PEN}`; ctx.textAlign = 'right';
    ctx.fillText(today(), W - 60, y); ctx.textAlign = 'left';
    y = (story ? 250 : 150) - 16 + L;
    ctx.fillStyle = ink; ctx.font = `${story ? 62 : 44}px ${HAND}`;
    let course = courseLabel();
    while (course.length > 1 && ctx.measureText(course + ': Exam Readiness').width > inner) course = course.slice(0, -1);
    if (course !== courseLabel()) course = course.trim() + '…';
    ctx.fillText(course + ': Exam Readiness', px, y);
    ctx.strokeStyle = ink; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(px, y + 10); ctx.lineTo(px + Math.min(inner, ctx.measureText(course + ': Exam Readiness').width), y + 10); ctx.stroke();

    // red score
    y += story ? 2.6 * L : 2.3 * L;
    ctx.save(); ctx.translate(px + (story ? 30 : 20), y); ctx.rotate(-0.1);
    ctx.fillStyle = red; ctx.font = `700 ${story ? 260 : 190}px ${PEN}`;
    const sc = String(outOf10(r.percent));
    ctx.fillText(sc, 0, 0);
    const sw = ctx.measureText(sc).width;
    ctx.font = `700 ${story ? 120 : 90}px ${PEN}`; ctx.fillText('/10', sw + 6, 0);
    const tw = sw + ctx.measureText('/10').width + 6;
    ctx.strokeStyle = red; ctx.lineWidth = story ? 9 : 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-10, 28); ctx.quadraticCurveTo(tw / 2, 50, tw + 20, 22); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 50); ctx.quadraticCurveTo(tw / 2, 70, tw + 10, 46); ctx.stroke();
    ctx.restore();
    // remark beside score
    ctx.save(); ctx.translate(px + (story ? 470 : 370), y - (story ? 110 : 80)); ctx.rotate(-0.05);
    ctx.fillStyle = red; ctx.font = `700 ${story ? 66 : 50}px ${PEN}`;
    wrap(ctx, r.remark, inner - (story ? 440 : 340)).slice(0, 3).forEach((l, i) => ctx.fillText(l, 0, i * (story ? 70 : 54)));
    ctx.restore();

    // verdict + roast
    y += story ? 2 * L : 1.6 * L;
    ctx.fillStyle = ink; ctx.font = `${story ? 66 : 46}px ${HAND}`;
    wrap(ctx, r.name + ' ' + r.emoji, inner).forEach(l => { ctx.fillText(l, px, y); y += L; });
    ctx.fillStyle = biro; ctx.font = `700 ${story ? 64 : 44}px ${PEN}`;
    const rl = wrap(ctx, '“' + r.roast + '”', inner);
    (story ? rl : rl.slice(0, 2)).forEach(l => { ctx.fillText(l, px, y); y += L; });

    // meter
    y += story ? L * .4 : 0;
    ctx.fillStyle = ink; ctx.font = `${story ? 44 : 36}px ${HAND}`;
    ctx.fillText('Pass Meter', px, y);
    const mx = px + (story ? 250 : 200), mw = inner - (story ? 250 : 200) - (story ? 130 : 110), mh = story ? 34 : 26, my = y - mh + 4;
    ctx.save(); ctx.beginPath(); ctx.rect(mx, my, mw * r.percent / 100, mh); ctx.clip();
    ctx.strokeStyle = red; ctx.lineWidth = 6;
    for (let x = mx - 40; x < mx + mw; x += 16) { ctx.beginPath(); ctx.moveTo(x, my + mh); ctx.lineTo(x + 26, my); ctx.stroke(); }
    ctx.restore();
    ctx.strokeStyle = ink; ctx.lineWidth = 4; ctx.strokeRect(mx, my, mw, mh);
    ctx.fillStyle = red; ctx.font = `700 ${story ? 58 : 46}px ${PEN}`; ctx.textAlign = 'right';
    ctx.fillText(r.percent + '%', px + inner, y); ctx.textAlign = 'left';

    // marks breakdown
    {
      y += story ? L * 1.6 : L * 1.2;
      ctx.fillStyle = red; ctx.font = `700 ${story ? 60 : 44}px ${PEN}`;
      ctx.fillText('Marks breakdown', px, y);
      const hw = ctx.measureText('Marks breakdown').width;
      ctx.strokeStyle = red; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(px, y + 10); ctx.lineTo(px + hw, y + 10); ctx.stroke();
      r.categories.forEach(c => {
        y += L;
        ctx.fillStyle = ink; ctx.font = `${story ? 52 : 38}px ${HAND}`; ctx.fillText(c.name, px, y);
        ctx.fillStyle = red; ctx.font = `700 ${story ? 60 : 44}px ${PEN}`; ctx.textAlign = 'right';
        ctx.fillText(Math.round(c.value / 10) + '/10', px + inner, y); ctx.textAlign = 'left';
      });
    }

    // footer
    if (story) {
      ctx.fillStyle = red; ctx.font = `700 60px ${PEN}`; ctx.textAlign = 'center';
      ctx.save(); ctx.translate(W / 2 + 40, H - 300); ctx.rotate(-0.04); ctx.fillText('“' + state.cardLine + '”', 0, 0); ctx.restore();
      ctx.fillStyle = ink; ctx.font = `64px ${HAND}`; ctx.fillText('I go pass?', W / 2 + 40, H - 170);
      ctx.fillStyle = '#5d6270'; ctx.font = `36px ${HAND}`;
      ctx.fillText('Check yours: ' + C.siteUrl.replace(/^https?:\/\//, ''), W / 2 + 40, H - 110);
      ctx.textAlign = 'left';
    } else {
      ctx.fillStyle = '#5d6270'; ctx.font = `30px ${HAND}`;
      ctx.fillText('I go pass? · ' + C.siteUrl.replace(/^https?:\/\//, ''), px, H - 40);
    }
  }

  function toast(msg) { const t = document.getElementById('toast'); if (t) t.textContent = msg; say(msg); }
  const blob = () => new Promise(res => document.getElementById('card').toBlob(res, 'image/png'));
  const shareText = () => `${courseLabel()}: teacher give me ${outOf10(state.result.percent)}/10 — "${state.result.remark}" ${state.result.emoji} I go pass? Check yours: ${C.siteUrl}`;
  const fileName = () => `i-go-pass-${state.format}.png`;

  async function save() {
    const b = await blob();
    const url = URL.createObjectURL(b);
    const a = document.createElement('a'); a.href = url; a.download = fileName();
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    toast('Image saved. Post am for your status. 📸');
  }

  function whatsapp() { window.open('https://wa.me/?text=' + encodeURIComponent(shareText()), '_blank', 'noopener'); }

  async function share() {
    try {
      const b = await blob();
      const file = new File([b], fileName(), { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], text: shareText() }); return; }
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
