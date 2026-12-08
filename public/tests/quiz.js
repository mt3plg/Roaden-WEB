(function () {
  'use strict';

  var Q = window.QUIZ;
  var MAX = Q.maxPerQuestion || 2;
  var N = Q.questions.length;
  var KEY = 'quiz-state:' + Q.id;
  var LETTERS = 'abcdefgh';
  var FLAG_SVG = '<svg viewBox="0 0 16 16"><path d="M2 1v14h1.5V9h9l-2-3.5 2-3.5h-9V1z" fill="none" stroke="#1d2125" stroke-width="1.3"/></svg>';

  /* ---------- helpers ---------- */
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function fmt(n) { return (Math.round(n * 100) / 100).toFixed(2).replace('.', ','); }
  function pad(n) { return String(n).padStart(2, '0'); }
  function clock(sec) {
    sec = Math.max(0, sec);
    return Math.floor(sec / 3600) + ':' + pad(Math.floor(sec / 60) % 60) + ':' + pad(sec % 60);
  }
  function normText(s) {
    return String(s).toLowerCase().replace(/[`"«»“”]/g, '').replace(/\s+/g, ' ').trim();
  }
  function normSql(s) {
    return normText(s).replace(/;+\s*$/, '').replace(/\s*([(),=])\s*/g, '$1').trim();
  }

  /* ---------- state ---------- */
  function load() {
    try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; }
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { /* storage unavailable */ }
  }
  function reset() {
    try { localStorage.removeItem(KEY); } catch (e) { /* ignore */ }
    st = null;
  }
  var st = load(); // { deadline, answers, flags, current, finished }
  var view = st ? (st.finished ? 'review' : 'attempt') : 'intro';
  var timerId = null;

  /* ---------- answers & grading ---------- */
  function isAnswered(q, a) {
    if (q.type === 'single') return typeof a === 'number';
    if (q.type === 'multi') return Array.isArray(a) && a.length > 0;
    return typeof a === 'string' && a.trim() !== '';
  }

  function textCorrect(q, a) {
    var n = q.sql ? normSql(a) : normText(a);
    var i;
    for (i = 0; i < (q.answers || []).length; i++) {
      var exp = q.sql ? normSql(q.answers[i]) : normText(q.answers[i]);
      if (n === exp) return true;
    }
    for (i = 0; i < (q.patterns || []).length; i++) {
      if (q.patterns[i].test(n)) return true;
    }
    return false;
  }

  function grade(q, a) {
    if (!isAnswered(q, a)) return 0;
    if (q.type === 'single') return a === q.correct ? MAX : 0;
    if (q.type === 'multi') {
      var right = a.filter(function (i) { return q.correct.indexOf(i) !== -1; }).length;
      var wrong = a.length - right;
      return Math.round(Math.max(0, (right - wrong) / q.correct.length) * MAX * 100) / 100;
    }
    return textCorrect(q, a) ? MAX : 0;
  }

  function correctDescription(q) {
    if (q.type === 'single') return esc(LETTERS[q.correct] + '. ' + q.options[q.correct]);
    if (q.type === 'multi') {
      return q.correct.map(function (i) { return esc(LETTERS[i] + '. ' + q.options[i]); }).join('; ');
    }
    return q.sql ? '<code>' + esc(q.example) + '</code>' : esc(q.example);
  }

  /* ---------- DOM skeleton ---------- */
  var app = document.getElementById('app');
  app.innerHTML =
    '<nav class="navbar"><div class="logo">ВНЗ</div><div class="lang">Українська (uk)</div>' +
    '<div class="nav-right"><span>Студент Тестовий</span><div class="avatar">С</div></div></nav>' +
    '<div class="page">' +
    '<div class="header-card"><h1>' + esc(Q.course) + '</h1><div class="breadcrumb">' +
    '<a href="/tests/">Тести</a><span class="sep">/</span><a href="#" id="bcTitle">' + esc(Q.title) + '</a></div></div>' +
    '<div class="layout"><aside class="navblock" id="navblock"><h5>Перехід по тесту</h5>' +
    '<div class="qn-grid" id="qnGrid"></div><a href="#" class="finish" id="finishLink">Завершити спробу...</a></aside>' +
    '<main class="main" id="main"></main></div></div>' +
    '<footer><div>Ви зайшли під ім\'ям <a href="#">Студент Тестовий</a></div><div>' + esc(Q.course) + '</div></footer>';

  var main = document.getElementById('main');
  var navblock = document.getElementById('navblock');
  var grid = document.getElementById('qnGrid');
  document.title = Q.title;

  document.getElementById('bcTitle').onclick = function (e) { e.preventDefault(); };
  document.getElementById('finishLink').onclick = function (e) {
    e.preventDefault();
    if (view === 'attempt') showSummary();
  };

  /* ---------- navigation grid ---------- */
  function renderGrid() {
    grid.innerHTML = '';
    Q.questions.forEach(function (q, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = i + 1;
      var cls = 'qnbutton';
      if (st && st.finished) {
        var g = grade(q, st.answers[i]);
        cls += g >= MAX ? ' right' : g > 0 ? ' partial' : ' wrong';
      } else if (st && isAnswered(q, st.answers[i])) {
        cls += ' answered';
      }
      if (st && st.flags[i]) cls += ' flagged';
      if (view !== 'intro' && st && st.current === i && (view === 'attempt' || view === 'review-q')) cls += ' current';
      b.className = cls;
      b.onclick = function () { goTo(i); };
      grid.appendChild(b);
    });
  }

  function goTo(i) {
    if (!st) return;
    st.current = i;
    save();
    if (view === 'review') view = 'review-q';
    if (view === 'summary' || view === 'results') view = st.finished ? 'review-q' : 'attempt';
    render();
  }

  /* ---------- timer ---------- */
  function startTimer() {
    stopTimer();
    timerId = setInterval(tick, 1000);
    tick();
  }
  function stopTimer() {
    if (timerId) clearInterval(timerId);
    timerId = null;
  }
  function tick() {
    var el = document.getElementById('tval');
    var left = Math.round((st.deadline - Date.now()) / 1000);
    if (left <= 0) {
      stopTimer();
      finish();
      return;
    }
    if (el) {
      el.textContent = clock(left);
      var box = document.getElementById('timer');
      if (box) box.classList.toggle('low', left <= 60);
    }
  }
  var timeHidden = false;

  /* ---------- views ---------- */
  function render() {
    navblock.style.display = view === 'intro' ? 'none' : '';
    document.getElementById('finishLink').style.display = (view === 'attempt') ? '' : 'none';
    if (view === 'intro') return renderIntro();
    renderGrid();
    if (view === 'attempt') return renderAttempt(false);
    if (view === 'review-q') return renderAttempt(true);
    if (view === 'summary') return renderSummary();
    if (view === 'review') return renderResults();
  }

  function renderIntro() {
    main.innerHTML =
      '<div class="box"><h2>' + esc(Q.title) + '</h2>' +
      (Q.description ? '<p>' + esc(Q.description) + '</p>' : '') +
      '<ul class="meta">' +
      '<li>Кількість питань: <b>' + N + '</b></li>' +
      '<li>Ліміт часу: <b>' + Q.minutes + ' хв</b></li>' +
      '<li>Максимальна оцінка: <b>' + fmt(N * MAX) + '</b> (по ' + fmt(MAX) + ' за питання)</li>' +
      '<li>Типи питань: один варіант, кілька варіантів, вписати відповідь</li></ul>' +
      '<div class="actions"><a class="btn" href="/tests/">Назад</a>' +
      '<button class="btn btn-primary" id="startBtn">Почати спробу</button></div></div>';
    document.getElementById('startBtn').onclick = function () {
      st = { deadline: Date.now() + Q.minutes * 60000, answers: {}, flags: {}, current: 0, finished: false };
      save();
      view = 'attempt';
      render();
    };
  }

  function hintFor(q) {
    if (q.type === 'single') return 'Оберіть одну відповідь:';
    if (q.type === 'multi') return 'Оберіть одну або кілька відповідей:';
    return 'Впишіть відповідь:';
  }

  function answerHtml(q, i, a, ro) {
    var dis = ro ? ' disabled' : '';
    var h = '';
    if (q.type === 'single' || q.type === 'multi') {
      var kind = q.type === 'single' ? 'radio' : 'checkbox';
      q.options.forEach(function (opt, k) {
        var checked = q.type === 'single' ? a === k : (Array.isArray(a) && a.indexOf(k) !== -1);
        var cls = '';
        if (ro) {
          var isRight = q.type === 'single' ? q.correct === k : q.correct.indexOf(k) !== -1;
          if (checked && isRight) cls = 'right';
          else if (checked && !isRight) cls = 'wrong';
        }
        h += '<label class="' + cls + '"><input type="' + kind + '" name="q' + i + '" value="' + k + '"' +
          (checked ? ' checked' : '') + dis + '><span class="letter">' + LETTERS[k] + '.</span><span>' + esc(opt) + '</span></label>';
      });
      if (q.type === 'single' && !ro) h += '<button type="button" class="clear" id="clearBtn">Очистити мій вибір</button>';
    } else if (q.multiline) {
      h = '<textarea class="ans" id="ans" spellcheck="false"' + dis + '>' + esc(a || '') + '</textarea>';
    } else {
      h = '<input class="ans" id="ans" type="text" autocomplete="off" spellcheck="false" value="' + esc(a || '') + '"' + dis + '>';
    }
    return h;
  }

  function renderAttempt(ro) {
    var i = st.current;
    var q = Q.questions[i];
    var a = st.answers[i];
    var answered = isAnswered(q, a);
    var g = grade(q, a);

    var stateText = ro
      ? 'Оцінка: ' + fmt(g) + ' з ' + fmt(MAX)
      : (answered ? 'Відповідь збережена' : 'Відповіді ще не було');

    var fb = '';
    if (ro) {
      var cls = g >= MAX ? 'ok' : g > 0 ? 'mid' : 'bad';
      var verdict = g >= MAX ? 'Правильно.' : g > 0 ? 'Частково правильно.' : 'Неправильно.';
      fb = '<div class="feedback ' + cls + '"><b>' + verdict + '</b> Правильна відповідь: ' + correctDescription(q) + '</div>';
    }

    main.innerHTML =
      (ro
        ? '<button class="btn" id="toResults">До результатів</button>'
        : '<a class="btn" href="/tests/">Назад</a>') +
      (ro ? '' :
        '<div class="timer-row"><div class="timer' + (timeHidden ? ' hidden-time' : '') + '" id="timer">Залишилося часу <span class="tval" id="tval">' +
        clock(Math.round((st.deadline - Date.now()) / 1000)) + '</span></div>' +
        '<button class="btn" id="hideBtn">' + (timeHidden ? 'Показати' : 'Сховати') + '</button></div>') +
      '<div class="que' + (ro ? '' : '') + '" style="' + (ro ? 'margin-top:18px' : '') + '">' +
      '<div class="info"><div class="no">Питання <b>' + (i + 1) + '</b></div>' +
      '<p id="state">' + stateText + '</p><p>Макс. оцінка до ' + fmt(MAX) + '</p>' +
      (ro ? '' : '<button type="button" class="flag' + (st.flags[i] ? ' on' : '') + '" id="flag">' + FLAG_SVG +
        '<span>' + (st.flags[i] ? 'Зняти позначку' : 'Відмітити питання') + '</span></button>') +
      '</div>' +
      '<div class="content"><div class="qtext">' + esc(q.text) + '</div>' +
      (q.extra ? '<div class="qextra">' + q.extra + '</div>' : '') +
      (q.code ? '<pre>' + esc(q.code) + '</pre>' : '') +
      '<p class="prompt">' + hintFor(q) + '</p>' +
      '<div class="answer" id="answer">' + answerHtml(q, i, a, ro) + '</div>' + fb + '</div></div>' +
      '<div class="pager"><button class="btn" id="prev"' + (i === 0 ? ' disabled' : '') + '>Попередня сторінка</button>' +
      (i === N - 1 && !ro
        ? '<button class="btn btn-primary" id="next">Завершити спробу...</button>'
        : '<button class="btn btn-primary" id="next"' + (i === N - 1 ? ' disabled' : '') + '>Наступна сторінка</button>') +
      '</div>';

    document.getElementById('prev').onclick = function () { goTo(i - 1); };
    document.getElementById('next').onclick = function () {
      if (i === N - 1) showSummary(); else goTo(i + 1);
    };

    if (ro) {
      document.getElementById('toResults').onclick = function () { view = 'review'; render(); };
      return;
    }

    var hideBtn = document.getElementById('hideBtn');
    hideBtn.onclick = function () {
      timeHidden = !timeHidden;
      document.getElementById('timer').classList.toggle('hidden-time', timeHidden);
      hideBtn.textContent = timeHidden ? 'Показати' : 'Сховати';
    };

    var flag = document.getElementById('flag');
    flag.onclick = function () {
      st.flags[i] = !st.flags[i];
      if (!st.flags[i]) delete st.flags[i];
      save();
      flag.classList.toggle('on', !!st.flags[i]);
      flag.querySelector('span').textContent = st.flags[i] ? 'Зняти позначку' : 'Відмітити питання';
      renderGrid();
    };

    function onAnswerChange(val) {
      if (val === null || val === '' || (Array.isArray(val) && val.length === 0)) delete st.answers[i];
      else st.answers[i] = val;
      save();
      document.getElementById('state').textContent =
        isAnswered(q, st.answers[i]) ? 'Відповідь збережена' : 'Відповіді ще не було';
      renderGrid();
    }

    var box = document.getElementById('answer');
    if (q.type === 'single') {
      box.onchange = function (e) { onAnswerChange(Number(e.target.value)); };
      var clr = document.getElementById('clearBtn');
      if (clr) clr.onclick = function () {
        Array.prototype.forEach.call(box.querySelectorAll('input'), function (inp) { inp.checked = false; });
        onAnswerChange(null);
      };
    } else if (q.type === 'multi') {
      box.onchange = function () {
        var vals = Array.prototype.map.call(box.querySelectorAll('input:checked'), function (inp) { return Number(inp.value); });
        onAnswerChange(vals);
      };
    } else {
      document.getElementById('ans').oninput = function (e) { onAnswerChange(e.target.value); };
    }

    startTimer();
  }

  function showSummary() {
    view = 'summary';
    render();
  }

  function renderSummary() {
    stopTimer();
    var rows = Q.questions.map(function (q, i) {
      return '<tr><td>' + (i + 1) + '</td><td>' + (isAnswered(q, st.answers[i]) ? 'Відповідь збережена' : 'Відповіді ще не було') + '</td></tr>';
    }).join('');
    var unanswered = Q.questions.filter(function (q, i) { return !isAnswered(q, st.answers[i]); }).length;
    main.innerHTML =
      '<div class="box"><h2>Підсумок спроби</h2>' +
      '<div class="timer-row" style="justify-content:flex-start;margin-top:0"><div class="timer" id="timer">Залишилося часу <span id="tval">' +
      clock(Math.round((st.deadline - Date.now()) / 1000)) + '</span></div></div>' +
      '<table class="sumtable"><tr><th>Питання</th><th>Стан</th></tr>' + rows + '</table>' +
      (unanswered ? '<p>Без відповіді: <b>' + unanswered + '</b>.</p>' : '') +
      '<p>Після відправлення ви не зможете змінити свої відповіді.</p>' +
      '<div class="actions"><button class="btn" id="back">Повернутися до спроби</button>' +
      '<button class="btn btn-primary" id="submit">Відправити все та завершити</button></div></div>';
    document.getElementById('back').onclick = function () { view = 'attempt'; render(); };
    document.getElementById('submit').onclick = function () {
      if (window.confirm('Відправити все та завершити тест? Змінити відповіді буде неможливо.')) finish();
    };
    timerId = setInterval(tick, 1000);
  }

  function finish() {
    stopTimer();
    if (!st) return;
    st.finished = true;
    save();
    view = 'review';
    render();
  }

  function renderResults() {
    var total = 0;
    var rows = Q.questions.map(function (q, i) {
      var g = grade(q, st.answers[i]);
      total += g;
      return '<tr><td><a href="#" data-q="' + i + '">' + (i + 1) + '</a></td><td>' + fmt(g) + ' / ' + fmt(MAX) + '</td></tr>';
    }).join('');
    var max = N * MAX;
    var pct = Math.round(total / max * 100);
    main.innerHTML =
      '<div class="box"><h2>Спробу завершено</h2>' +
      '<div class="score">Оцінка: ' + fmt(total) + ' з ' + fmt(max) + ' (' + pct + '%)</div>' +
      '<p>Натисніть на номер питання, щоб переглянути відповідь і правильний варіант.</p>' +
      '<table class="sumtable"><tr><th>Питання</th><th>Бали</th></tr>' + rows + '</table>' +
      '<div class="actions"><a class="btn" href="/tests/">До списку тестів</a>' +
      '<button class="btn btn-primary" id="retry">Пройти ще раз</button></div></div>';
    Array.prototype.forEach.call(main.querySelectorAll('a[data-q]'), function (a) {
      a.onclick = function (e) { e.preventDefault(); goTo(Number(a.getAttribute('data-q'))); };
    });
    document.getElementById('retry').onclick = function () {
      reset();
      view = 'intro';
      render();
    };
  }

  /* ---------- start ---------- */
  if (st && !st.finished && st.deadline <= Date.now()) {
    st.finished = true;
    save();
    view = 'review';
  }
  render();
})();
