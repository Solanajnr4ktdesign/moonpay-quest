(() => {
  'use strict';

  const $ = (sel, root = document) => root.querySelector(sel);
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ===== 1. Saved progress ===== */
  const KEY = 'moonpay-quest-v1';
  const fresh = () => ({ xp: 0, lessons: [], scam: [], buy: false, quiz: false });

  function load() {
    try {
      return Object.assign(fresh(), JSON.parse(localStorage.getItem(KEY)));
    } catch (err) {
      return fresh();
    }
  }

  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch (err) {
      /* private mode: ignore */
    }
  }

  let state = load();
  const MAX_XP = LESSONS.length * 20 + SCAMS.length * 10 + 40 + 60;
  const xpText = $('#xpText');
  const xpFill = $('#xpFill');

  function renderXp() {
    xpText.textContent = state.xp + ' XP';
    xpFill.style.width = Math.min(100, (state.xp / MAX_XP) * 100) + '%';
  }

  function addXp(amount) {
    state.xp += amount;
    save();
    renderXp();
  }

  /* ===== 2. Star field ===== */
  const canvas = $('#stars');
  const ctx = canvas.getContext('2d');
  let stars = [];
  let lastW = 0;
  let lastH = 0;

  function sizeCanvas() {
    if (innerWidth === lastW && Math.abs(innerHeight - lastH) < 160) return;
    lastW = innerWidth;
    lastH = innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = innerWidth * dpr;
    canvas.height = innerHeight * dpr;
    const count = Math.round((innerWidth * innerHeight) / 9000);
    stars = Array.from({ length: count }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: (Math.random() * 1.2 + 0.3) * dpr,
      phase: Math.random() * Math.PI * 2,
      twinkle: Math.random() * 0.02 + 0.005,
      drift: (Math.random() * 0.15 + 0.03) * dpr
    }));
    if (reduceMotion) drawStars();
  }

  function drawStars() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#e9ddff';
    for (const s of stars) {
      s.phase += s.twinkle;
      s.y -= s.drift;
      if (s.y < 0) {
        s.y = canvas.height;
        s.x = Math.random() * canvas.width;
      }
      ctx.globalAlpha = 0.4 + Math.sin(s.phase) * 0.35;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    if (!reduceMotion) requestAnimationFrame(drawStars);
  }

  sizeCanvas();
  window.addEventListener('resize', sizeCanvas);
  if (!reduceMotion) drawStars();

  /* ===== 3. Enter screen ===== */
  const intro = $('#intro');
  const app = $('#app');
  const enterBtn = $('#enterBtn');

  enterBtn.addEventListener('click', () => {
    enterBtn.disabled = true;
    intro.classList.add('leaving');
    setTimeout(() => {
      intro.remove();
      document.body.classList.remove('locked');
      app.classList.remove('hidden');
      app.classList.add('show');
      window.scrollTo(0, 0);
    }, 1200);
  });

  /* ===== 4. Tabs ===== */
  const tabs = document.querySelectorAll('.tab');
  const views = {
    lessons: $('#view-lessons'),
    scam: $('#view-scam'),
    buy: $('#view-buy'),
    quiz: $('#view-quiz')
  };

  function showView(name) {
    tabs.forEach((t) => t.classList.toggle('active', t.dataset.view === name));
    Object.keys(views).forEach((k) => views[k].classList.toggle('active', k === name));
    window.scrollTo(0, 0);
  }

  tabs.forEach((t) => t.addEventListener('click', () => showView(t.dataset.view)));

  /* ===== 5. Lessons ===== */
  function renderLessons() {
    const cards = LESSONS.map((l) => {
      const done = state.lessons.includes(l.id);
      return `<button class='lesson-card ${done ? 'done' : ''}' data-id='${l.id}' type='button'>
        <span class='lc-in'>
          <span class='num'>${String(l.id).padStart(2, '0')}</span>
          <span class='lt'>${l.title}</span>
          <span class='tick'>${done ? 'Done' : 'Read'}</span>
        </span>
      </button>`;
    }).join('');
    views.lessons.innerHTML = `<h2>Start here</h2>
      <p class='lead'>${state.lessons.length} of ${LESSONS.length} lessons done. Each one earns 20 XP.</p>
      <div class='lesson-list'>${cards}</div>`;

    views.lessons.querySelectorAll('.lesson-card').forEach((b) => {
      b.addEventListener('click', () => openLesson(Number(b.dataset.id)));
    });
  }

  function openLesson(id) {
    const l = LESSONS.find((x) => x.id === id);
    const done = state.lessons.includes(id);

    views.lessons.innerHTML = `<button class='back' id='backBtn' type='button'>← All lessons</button>
      <article class='reader'>
        <p class='eyebrow'>Lesson ${l.id} of ${LESSONS.length}</p>
        <h2>${l.title}</h2>
        ${l.body.map((p) => `<p>${p}</p>`).join('')}
        <div class='takeaway'><strong>Remember:</strong> ${l.takeaway}</div>
        <button class='btn' id='doneBtn' type='button' ${done ? 'disabled' : ''}>${done ? 'Completed' : 'Mark as done (+20 XP)'}</button>
      </article>`;
    window.scrollTo(0, 0);

    $('#backBtn').addEventListener('click', renderLessons);
    $('#doneBtn').addEventListener('click', () => {
      if (!state.lessons.includes(id)) {
        state.lessons.push(id);
        addXp(20);
      }
      renderLessons();
    });
  }

  /* ===== 6. Scam Spotter ===== */
  let scamDeck = [];
  let scamIndex = 0;
  let scamScore = 0;

  function shuffle(list) {
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  }

  function startScam() {
    scamDeck = shuffle(SCAMS.slice());
    scamIndex = 0;
    scamScore = 0;
    renderScamCard();
  }

  function renderScamCard() {
    if (scamIndex >= scamDeck.length) {
      renderScamEnd();
      return;
    }
    const c = scamDeck[scamIndex];
    views.scam.innerHTML = `<h2>Scam Spotter</h2>
      <p class='lead'>Message ${scamIndex + 1} of ${scamDeck.length}. Real or scam?</p>
      <div class='msg'><div class='from'>${c.from}</div><p>${c.text}</p></div>
      <div class='row' id='choices'>
        <button class='btn ghost' data-a='scam' type='button'>Scam</button>
        <button class='btn' data-a='legit' type='button'>Legit</button>
      </div>
      <div class='feedback' id='feedback' aria-live='polite'></div>`;

    views.scam.querySelectorAll('#choices button').forEach((b) => {
      b.addEventListener('click', () => answerScam(b.dataset.a === 'scam'));
    });
  }

  function answerScam(saidScam) {
    const c = scamDeck[scamIndex];
    const right = saidScam === c.scam;

    if (right) {
      scamScore++;
      if (!state.scam.includes(c.id)) {
        state.scam.push(c.id);
        addXp(10);
      }
    }

    views.scam.querySelectorAll('#choices button').forEach((b) => { b.disabled = true; });
    const fb = $('#feedback', views.scam);
    fb.className = 'feedback ' + (right ? 'ok' : 'bad');
    fb.innerHTML = `<strong>${right ? 'Correct.' : 'Not quite.'}</strong> This one is ${c.scam ? 'a scam' : 'legit'}. ${c.why}
      <button class='btn' id='nextBtn' type='button'>${scamIndex + 1 === scamDeck.length ? 'See result' : 'Next'}</button>`;

    $('#nextBtn').addEventListener('click', () => {
      scamIndex++;
      renderScamCard();
    });
  }

  function renderScamEnd() {
    const n = scamDeck.length;
    let msg = 'Good practice. Run it again.';
    if (scamScore === n) msg = 'Perfect. You would survive the group chats.';
    else if (scamScore >= n - 2) msg = 'Sharp eyes. A couple slipped through.';

    views.scam.innerHTML = `<h2>Scam Spotter</h2>
      <div class='result'>
        <div class='big'>${scamScore}/${n}</div>
        <p>${msg}</p>
        <button class='btn' id='againBtn' type='button'>Play again</button>
      </div>`;
    $('#againBtn').addEventListener('click', startScam);
  }
  /* ===== 7. First buy simulator ===== */
  const COINS = [
    { sym: 'BTC', name: 'Bitcoin', price: 90000 },
    { sym: 'ETH', name: 'Ethereum', price: 3000 },
    { sym: 'SOL', name: 'Solana', price: 150 }
  ];
  const SERVICE_FEE = 0.035;
  const NETWORK_FEE = 1.5;
  const SAMPLE_ADDRESS = '7Hq9XfV2kTnR4wLd8mPzB3cYe6uJaN5sGx1VdKo4Q2Wt';
  const buy = { step: 1, coin: COINS[0], amount: 100 };

  const money = (n) => '$' + n.toFixed(2);

  function quote() {
    const fee = buy.amount * SERVICE_FEE;
    const net = buy.amount - fee - NETWORK_FEE;
    return { fee, qty: net / buy.coin.price };
  }

  function buyBody() {
    const q = quote();

    if (buy.step === 1) {
      const coinButtons = COINS.map((c) => `<button class='coin ${c.sym === buy.coin.sym ? 'sel' : ''}' data-sym='${c.sym}' type='button'><b>${c.sym}</b><small>${c.name}</small></button>`).join('');
      return `<h3>1. Pick a coin and an amount</h3>
        <div class='coins'>${coinButtons}</div>
        <label class='field'>Amount in USD (demo)
          <input id='amt' type='number' inputmode='decimal' min='20' max='1000' value='${buy.amount}'>
        </label>
        <p class='err' id='buyMsg'></p>
        <button class='btn' id='next' type='button'>Continue</button>`;
    }

    if (buy.step === 2) {
      return `<h3>2. Verify your identity</h3>
        <p>Regulated platforms must know who their customers are. In real life you would upload a photo ID and take a selfie. This is called KYC.</p>
        <p>In this demo nothing is collected. Never type real ID details into a practice tool.</p>
        <div class='row'>
          <button class='btn ghost' id='back' type='button'>Back</button>
          <button class='btn' id='next' type='button'>Continue</button>
        </div>`;
    }

    if (buy.step === 3) {
      const a = SAMPLE_ADDRESS;
      return `<h3>3. Check the wallet address</h3>
        <p>You are sending to this address. One wrong character and the coins are gone for good.</p>
        <code class='addr'><mark>${a.slice(0, 4)}</mark>${a.slice(4, -4)}<mark>${a.slice(-4)}</mark></code>
        <p>Compare the first 4 and last 4 characters with the address in your own wallet app, and make sure the network matches too.</p>
        <label class='check'><input type='checkbox' id='chk'><span>I checked the address and the network.</span></label>
        <div class='row'>
          <button class='btn ghost' id='back' type='button'>Back</button>
          <button class='btn' id='next' type='button' disabled>Continue</button>
        </div>`;
    }

    if (buy.step === 4) {
      return `<h3>4. Read the final total</h3>
        <div class='line'><span>You pay</span><span>${money(buy.amount)}</span></div>
        <div class='line'><span>Service fee (3.5%)</span><span>${money(q.fee)}</span></div>
        <div class='line'><span>Network fee</span><span>${money(NETWORK_FEE)}</span></div>
        <div class='line total'><span>You receive</span><span>${q.qty.toFixed(6)} ${buy.coin.sym}</span></div>
        <p class='hint'>Fees and prices here are made up for practice. Always read the real total before you pay.</p>
        <div class='row'>
          <button class='btn ghost' id='back' type='button'>Back</button>
          <button class='btn' id='confirm' type='button'>Confirm demo buy</button>
        </div>`;
    }

    return `<h3>Done. Nice first buy.</h3>
      <p>In the demo you would receive about <strong>${q.qty.toFixed(6)} ${buy.coin.sym}</strong>.</p>
      <p>Real life checklist: trusted platform, final total read, address and network checked, small amount first.</p>
      <button class='btn' id='again' type='button'>Practice again</button>`;
  }

  function renderBuy() {
    const dots = [1, 2, 3, 4, 5].map((i) => `<span class='dot ${i <= buy.step ? 'on' : ''}'></span>`).join('');
    views.buy.innerHTML = `<h2>Your first buy</h2>
      <p class='lead'>A practice run. No real money, no real details, made-up prices.</p>
      <div class='dots'>${dots}</div>
      <div class='panel'>${buyBody()}</div>`;
    bindBuy();
  }
  function bindBuy() {
    const v = views.buy;
    const on = (sel, fn) => {
      const el = $(sel, v);
      if (el) el.addEventListener('click', fn);
    };

    v.querySelectorAll('.coin').forEach((b) => {
      b.addEventListener('click', () => {
        const typed = Number($('#amt', v).value);
        if (typed) buy.amount = typed;
        buy.coin = COINS.find((c) => c.sym === b.dataset.sym);
        renderBuy();
      });
    });

    on('#next', () => {
      if (buy.step === 1) {
        const typed = Number($('#amt', v).value);
        if (!(typed >= 20 && typed <= 1000)) {
          $('#buyMsg', v).textContent = 'Enter an amount between $20 and $1000.';
          return;
        }
        buy.amount = typed;
      }
      buy.step += 1;
      renderBuy();
    });

    on('#back', () => {
      buy.step -= 1;
      renderBuy();
    });

    on('#confirm', () => {
      if (!state.buy) {
        state.buy = true;
        addXp(40);
      }
      buy.step = 5;
      renderBuy();
    });

    on('#again', () => {
      buy.step = 1;
      renderBuy();
    });

    const chk = $('#chk', v);
    if (chk) {
      chk.addEventListener('change', () => {
        $('#next', v).disabled = !chk.checked;
      });
    }
  }

  /* ===== 8. Quiz and badge ===== */
  let qi = 0;
  let qScore = 0;

  function startQuiz() {
    qi = 0;
    qScore = 0;
    renderQuestion();
  }

  function renderQuestion() {
    if (qi >= QUIZ.length) {
      renderQuizEnd();
      return;
    }
    const q = QUIZ[qi];
    const options = q.options.map((o, i) => `<button class='opt' data-i='${i}' type='button'>${o}</button>`).join('');
    views.quiz.innerHTML = `<h2>Final quiz</h2>
      <p class='lead'>Question ${qi + 1} of ${QUIZ.length}</p>
      <div class='panel'>
        <h3>${q.q}</h3>
        <div class='opts'>${options}</div>
        <div class='feedback' id='qfb' aria-live='polite'></div>
      </div>`;

    views.quiz.querySelectorAll('.opt').forEach((b) => {
      b.addEventListener('click', () => answerQuestion(Number(b.dataset.i)));
    });
  }

  function answerQuestion(picked) {
    const q = QUIZ[qi];
    const right = picked === q.answer;
    if (right) qScore++;

    views.quiz.querySelectorAll('.opt').forEach((b, idx) => {
      b.disabled = true;
      if (idx === q.answer) b.classList.add('right');
      else if (idx === picked) b.classList.add('wrong');
    });

    const fb = $('#qfb', views.quiz);
    fb.className = 'feedback ' + (right ? 'ok' : 'bad');
    fb.innerHTML = `<strong>${right ? 'Correct.' : 'Not quite.'}</strong> ${q.why}
      <button class='btn' id='qnext' type='button'>${qi + 1 === QUIZ.length ? 'See result' : 'Next'}</button>`;

    $('#qnext').addEventListener('click', () => {
      qi++;
      renderQuestion();
    });
  }

  function renderQuizEnd() {
    const passed = qScore >= 5;
    if (passed && !state.quiz) {
      state.quiz = true;
      addXp(60);
    }

    const badgeForm = passed ? `<label class='field'>Name on your badge
        <input id='badgeName' maxlength='18' placeholder='Your name' autocomplete='off'>
      </label>
      <button class='btn' id='mkBadge' type='button'>Create badge</button>
      <div id='badgeOut'></div>` : '';

    views.quiz.innerHTML = `<h2>Final quiz</h2>
      <div class='result'>
        <div class='big'>${qScore}/${QUIZ.length}</div>
        <p>${passed ? 'You passed. Make your badge.' : 'You need 5 to pass. Review the lessons and try again.'}</p>
        ${badgeForm}
        <button class='btn ghost' id='retry' type='button'>Try again</button>
      </div>`;

    $('#retry').addEventListener('click', startQuiz);
    if (passed) $('#mkBadge').addEventListener('click', makeBadge);
  }

  function makeBadge() {
    const name = ($('#badgeName').value.trim() || 'Explorer').slice(0, 18);
    const c = document.createElement('canvas');
    c.width = 1080;
    c.height = 1080;
    const g = c.getContext('2d');
    const bg = g.createRadialGradient(540, 420, 40, 540, 540, 820);
    bg.addColorStop(0, '#2a0f55');
    bg.addColorStop(1, '#06020d');
    g.fillStyle = bg;
    g.fillRect(0, 0, 1080, 1080);

    g.fillStyle = '#ffffff';
    for (let i = 0; i < 140; i++) {
      g.globalAlpha = Math.random() * 0.8 + 0.1;
      g.beginPath();
      g.arc(Math.random() * 1080, Math.random() * 1080, Math.random() * 2 + 0.4, 0, Math.PI * 2);
      g.fill();
    }
    g.globalAlpha = 1;

    const planet = g.createRadialGradient(450, 330, 20, 540, 430, 230);
    planet.addColorStop(0, '#e8d5ff');
    planet.addColorStop(0.45, '#7a2cff');
    planet.addColorStop(1, '#2b0a6b');
    g.fillStyle = planet;
    g.beginPath();
    g.arc(540, 430, 210, 0, Math.PI * 2);
    g.fill();

    g.textAlign = 'center';
    g.fillStyle = '#ffffff';
    g.font = '600 70px Georgia, serif';
    g.fillText('Crypto Starter Quest', 540, 780);
    g.fillStyle = '#cdb8ff';
    g.font = '40px Arial, sans-serif';
    g.fillText('Completed by ' + name, 540, 850);
    g.fillStyle = '#9d86d6';
    g.font = '30px Arial, sans-serif';
    g.fillText(state.xp + ' XP earned', 540, 910);
    g.font = '24px Arial, sans-serif';
    g.fillText('Fan-made. Not affiliated with MoonPay.', 540, 1020);

    const url = c.toDataURL('image/png');
    $('#badgeOut').innerHTML = `<img class='badge-img' src='${url}' alt='Your Crypto Starter Quest badge'>
      <a class='btn' href='${url}' download='crypto-quest-badge.png'>Save image</a>
      <p class='hint'>On iPhone: press and hold the image, then tap Save to Photos.</p>`;
  }

  /* ===== 9. Reset and start ===== */
  $('#resetBtn').addEventListener('click', () => {
    if (window.confirm('Reset all your progress?')) {
      try {
        localStorage.removeItem(KEY);
      } catch (err) {
        /* ignore */
      }
      location.reload();
    }
  });

  renderXp();
  renderLessons();
  startScam();
  renderBuy();
  startQuiz();
})();