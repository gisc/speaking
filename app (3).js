/* Public speaking: six sessions - page behaviour */
(function () {
  'use strict';

  var C = window.CONTENT;
  var rubric = C.rubric;

  /* ---------- storage (device-local, never throws) ---------- */
  var memory = {};
  function load(key, fallback) {
    try {
      var raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return key in memory ? memory[key] : fallback;
    }
  }
  function save(key, value) {
    memory[key] = value;
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (e) { /* private mode or storage blocked: keep it in memory */ }
  }

  /* ---------- tiny helpers ---------- */
  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        if (k === 'class') node.className = attrs[k];
        else if (k === 'text') node.textContent = attrs[k];
        else if (k === 'html') node.innerHTML = attrs[k];
        else node.setAttribute(k, attrs[k]);
      });
    }
    (children || []).forEach(function (child) {
      if (child) node.appendChild(typeof child === 'string' ? document.createTextNode(child) : child);
    });
    return node;
  }
  function button(label, opts) {
    var b = el('button', { type: 'button', class: (opts && opts.class) || '', text: label });
    if (opts && opts.onClick) b.addEventListener('click', opts.onClick);
    return b;
  }
  function fmt(seconds) {
    var m = Math.floor(seconds / 60);
    var s = seconds % 60;
    return m + ':' + String(s).padStart(2, '0');
  }

  /* ---------- header and course ---------- */
  document.title = C.title;
  document.getElementById('page-title').textContent = C.title;
  document.getElementById('page-fact').textContent = 'Six sessions · 45 to 60 minutes';
  document.getElementById('page-intro').textContent = C.intro;

  var outcomes = document.getElementById('outcomes');
  C.outcomes.forEach(function (text) { outcomes.appendChild(el('li', { text: text })); });

  var facts = document.getElementById('facts');
  C.facts.forEach(function (f) {
    facts.appendChild(el('div', null, [el('dt', { text: f.label }), el('dd', { text: f.value })]));
  });

  var shortVersion = document.getElementById('short-version');
  shortVersion.appendChild(el('strong', { text: 'Thirty-minute version' }));
  shortVersion.appendChild(document.createTextNode(C.notes[0]));

  var summary = document.getElementById('summary');
  C.sessions.forEach(function (s) {
    summary.appendChild(el('li', null, [
      el('span', { class: 'num', text: String(s.n) + '.' }),
      el('span', { class: 'body' }, [
        el('span', { class: 'name', text: s.title }),
        el('span', { class: 'detail', text: s.outcome })
      ]),
      el('span', { class: 'time', text: s.minutes + ' min' })
    ]));
  });

  /* ---------- progress ---------- */
  (function progress() {
    var done = load('spk.progress.v1', {});
    var wrap = document.getElementById('progress-buttons');
    var caption = document.getElementById('progress-caption');

    function paint() {
      wrap.innerHTML = '';
      C.sessions.forEach(function (s) {
        var isDone = !!done[String(s.n)];
        var b = button('Session ' + s.n + (isDone ? ' ✓' : ''), {
          class: isDone ? 'selected' : '',
          onClick: function () {
            done[String(s.n)] = !done[String(s.n)];
            save('spk.progress.v1', done);
            paint();
          }
        });
        b.setAttribute('aria-pressed', isDone ? 'true' : 'false');
        wrap.appendChild(b);
      });
      var count = C.sessions.filter(function (s) { return done[String(s.n)]; }).length;
      caption.textContent = count + ' of ' + C.sessions.length + ' sessions marked done. Saved in this browser.';
    }
    paint();
  })();

  /* ---------- labs ---------- */
  function labSpine() {
    var state = load('spk.spine.v1', { before: '', change: '', matters: '' });
    var box = el('div');
    var out = el('p', { class: 'key' });
    var note = el('p', { class: 'caption' });
    var copy = button('Copy the sentence', { class: 'wide' });

    function sentence() {
      return 'I used to think ' + (state.before.trim() || '…') +
        ', then ' + (state.change.trim() || '…') +
        ' changed it. That matters because ' + (state.matters.trim() || '…') + '.';
    }
    function paint() {
      out.textContent = sentence();
      var ready = state.before.trim() && state.change.trim() && state.matters.trim();
      var words = sentence().trim().split(/\s+/).filter(Boolean).length;
      note.textContent = ready
        ? words + ' words. Read it to two people and note the words they repeat back.'
        : 'Fill all three blanks to see the sentence.';
      copy.style.display = ready ? 'block' : 'none';
    }
    ['before', 'change', 'matters'].forEach(function (key, i) {
      var labels = ['I used to think', 'Then this changed it', 'It matters because'];
      var input = el('input', { type: 'text', value: state[key], id: 'spine-' + key });
      input.addEventListener('input', function () {
        state[key] = input.value;
        save('spk.spine.v1', state);
        paint();
      });
      box.appendChild(el('label', { class: 'field', for: 'spine-' + key }, [el('span', { text: labels[i] }), input]));
    });
    copy.addEventListener('click', function () {
      var text = sentence();
      function fallback() {
        var area = el('textarea');
        area.value = text;
        document.body.appendChild(area);
        area.select();
        try { document.execCommand('copy'); copy.textContent = 'Copied'; } catch (e) { copy.textContent = 'Select the sentence above to copy it'; }
        document.body.removeChild(area);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { copy.textContent = 'Copied'; }, fallback);
      } else { fallback(); }
    });
    box.appendChild(out);
    box.appendChild(note);
    box.appendChild(copy);
    paint();
    return box;
  }

  function labOpeners() {
    var box = el('div');
    var choice = load('spk.opener.v1', '');
    C.openers.forEach(function (o) {
      box.appendChild(el('p', { class: 'caption', text: o.label }));
      box.appendChild(el('p', { text: o.text }));
    });
    var verdict = el('div', { class: 'callout' });
    var row = el('div', { class: 'row' });
    C.openers.forEach(function (o) {
      var b = button(o.label, {
        class: choice === o.id ? 'selected' : '',
        onClick: function () {
          choice = o.id;
          save('spk.opener.v1', choice);
          paint();
        }
      });
      b.setAttribute('aria-pressed', choice === o.id ? 'true' : 'false');
      row.appendChild(b);
    });
    function paint() {
      Array.prototype.forEach.call(row.children, function (b, i) {
        b.className = choice === C.openers[i].id ? 'selected' : '';
        b.setAttribute('aria-pressed', choice === C.openers[i].id ? 'true' : 'false');
      });
      var picked = C.openers.filter(function (o) { return o.id === choice; })[0];
      verdict.innerHTML = '';
      if (picked) {
        verdict.appendChild(el('strong', { text: picked.id === 'strong' ? 'A room can see it' : 'Read it again' }));
        verdict.appendChild(document.createTextNode(picked.verdict));
      }
      verdict.style.display = picked ? 'block' : 'none';
    }
    box.appendChild(el('p', { text: 'Which would you keep?' }));
    box.appendChild(row);
    box.appendChild(verdict);
    paint();
    return box;
  }

  function labTimer() {
    var box = el('div');
    var seconds = 0;
    var running = false;
    var id = null;
    var display = el('div', { class: 'timer', role: 'timer', text: '0:00' });
    var note = el('p', { class: 'caption', text: 'Start, then speak without looking at it.' });
    var startBtn = button('Start', { class: 'primary' });
    var resetBtn = button('Reset');
    var row = el('div', { class: 'row' }, [startBtn, resetBtn]);

    function paint() {
      display.textContent = fmt(seconds);
      var onTime = seconds >= 110 && seconds <= 130;
      var over = seconds > 130;
      display.className = 'timer' + (onTime ? ' on-time' : over ? ' over' : '');
      note.textContent = seconds === 0
        ? 'Start, then speak without looking at it.'
        : onTime
          ? 'On time. Land the last line.'
          : over
            ? 'Over. Stop and cut a section, do not speed up.'
            : 'Still inside the window.';
      startBtn.textContent = running ? 'Pause' : (seconds ? 'Resume' : 'Start');
    }
    function tick() {
      seconds += 1;
      paint();
    }
    startBtn.addEventListener('click', function () {
      running = !running;
      if (running) { id = window.setInterval(tick, 1000); }
      else if (id) { window.clearInterval(id); id = null; }
      paint();
    });
    resetBtn.addEventListener('click', function () {
      running = false;
      if (id) { window.clearInterval(id); id = null; }
      seconds = 0;
      paint();
    });
    box.appendChild(el('p', { text: 'Two minutes is the target. Between 1:50 and 2:10 counts as on time; past 2:10 you are cutting into the ending.' }));
    box.appendChild(display);
    box.appendChild(note);
    box.appendChild(row);
    paint();
    return box;
  }

  function labFiller() {
    var box = el('div');
    var counts = load('spk.fillers.v1', {});
    var row = el('div', { class: 'row' });
    var key = el('p', { class: 'key' });
    var clear = button('Clear the tally');

    function total() {
      return C.fillers.reduce(function (sum, w) { return sum + (counts[w] || 0); }, 0);
    }
    function paint() {
      row.innerHTML = '';
      C.fillers.forEach(function (word) {
        var b = button(word + ' ' + (counts[word] || 0), {
          onClick: function () {
            counts[word] = (counts[word] || 0) + 1;
            save('spk.fillers.v1', counts);
            paint();
          }
        });
        row.appendChild(b);
      });
      var t = total();
      key.textContent = t === 0
        ? 'No fillers counted yet.'
        : t + ' in total. ' + (t < 5
          ? 'Under the target — now check where a pause would have done the same job.'
          : 'Over the target. Mark three places where a pause replaces a filler.');
    }
    clear.addEventListener('click', function () {
      counts = {};
      save('spk.fillers.v1', counts);
      paint();
    });
    box.appendChild(el('p', { text: 'Listen to your recording once and tap each filler as you hear it. Under five in two minutes is the target.' }));
    box.appendChild(row);
    box.appendChild(key);
    box.appendChild(clear);
    paint();
    return box;
  }

  function labQuestions() {
    var box = el('div');
    var index = -1;
    var left = 30;
    var ticking = false;
    var timeout = null;
    var question = el('p', { class: 'caption', text: 'No question drawn yet.' });
    var beats = el('ol');
    beats.style.display = 'none';
    ['Answer: one sentence, your actual position.',
      'One reason: the strongest one, not all of them.',
      'Stop. Say nothing until the silence is uncomfortable, then stop a little longer.'].forEach(function (t) {
      beats.appendChild(el('li', { text: t }));
    });
    var timerBtn = button('Start 30 seconds');
    timerBtn.style.display = 'none';
    var drawBtn = button('Draw a question', { class: 'primary' });

    function paint() {
      timerBtn.textContent = ticking ? left + 's left' : 'Start 30 seconds';
      question.className = ticking || index >= 0 ? 'key' : 'caption';
    }
    function countdown() {
      if (left <= 0) { ticking = false; paint(); return; }
      left -= 1;
      paint();
      timeout = window.setTimeout(countdown, 1000);
    }
    drawBtn.addEventListener('click', function () {
      var next = Math.floor(Math.random() * C.questions.length);
      if (next === index) next = (next + 1) % C.questions.length;
      index = next;
      question.textContent = C.questions[index];
      left = 30;
      ticking = false;
      if (timeout) window.clearTimeout(timeout);
      timerBtn.style.display = 'inline-block';
      beats.style.display = 'block';
      drawBtn.textContent = 'Draw another';
      paint();
    });
    timerBtn.addEventListener('click', function () {
      if (ticking) { ticking = false; if (timeout) window.clearTimeout(timeout); paint(); return; }
      left = 30;
      ticking = true;
      paint();
      timeout = window.setTimeout(countdown, 1000);
    });
    box.appendChild(el('p', { text: 'Draw a question, give yourself five seconds to think, then answer in three beats inside thirty seconds.' }));
    box.appendChild(question);
    box.appendChild(el('div', { class: 'row' }, [drawBtn, timerBtn]));
    box.appendChild(beats);
    return box;
  }

  function labRubric() {
    var box = el('div');
    var scores = load('spk.rubric.v1', {});
    var result = el('p', { class: 'key' });
    var next = el('div', { class: 'callout' });
    next.style.display = 'none';

    function paint() {
      var values = rubric.criteria.map(function (c) { return scores[c.name] || 0; });
      var answered = values.filter(function (v) { return v > 0; }).length;
      var total = values.reduce(function (a, b) { return a + b; }, 0);
      if (answered < rubric.criteria.length) {
        result.textContent = answered + ' of 4 criteria scored.';
        next.style.display = 'none';
        return;
      }
      var band = rubric.bands.filter(function (b) { return total >= b.min && total <= b.max; })[0];
      result.textContent = total + ' of 16. ' + band.name + '. ' + band.note;
      var lowest = Math.min.apply(null, values);
      var criterion = rubric.criteria[values.indexOf(lowest)];
      next.innerHTML = '';
      next.appendChild(el('strong', { text: 'Practise this next' }));
      next.appendChild(document.createTextNode(criterion.name + ': ' + criterion.levels[2] + ' That is the level three descriptor — the one to aim for in the next run.'));
      next.style.display = 'block';
    }

    rubric.criteria.forEach(function (criterion) {
      box.appendChild(el('p', { class: 'caption', text: criterion.name }));
      var row = el('div', { class: 'row' });
      [1, 2, 3, 4].forEach(function (level) {
        var b = button(String(level), {
          class: scores[criterion.name] === level ? 'selected' : '',
          onClick: function () {
            scores[criterion.name] = level;
            save('spk.rubric.v1', scores);
            Array.prototype.forEach.call(row.children, function (child, i) {
              child.className = i + 1 === level ? 'selected' : '';
              child.setAttribute('aria-pressed', i + 1 === level ? 'true' : 'false');
            });
            paint();
          }
        });
        b.setAttribute('aria-label', criterion.name + ' level ' + level);
        b.setAttribute('aria-pressed', scores[criterion.name] === level ? 'true' : 'false');
        row.appendChild(b);
      });
      box.appendChild(row);
    });
    box.appendChild(result);
    box.appendChild(next);
    paint();
    return box;
  }

  var labs = {
    spine: labSpine,
    openers: labOpeners,
    timer: labTimer,
    filler: labFiller,
    questions: labQuestions,
    rubric: labRubric
  };

  /* ---------- sessions ---------- */
  var list = document.getElementById('session-list');
  C.sessions.forEach(function (s) {
    var section = el('section', { class: 'session' });
    section.appendChild(el('p', { class: 'label', text: 'Session ' + s.n + ' · ' + s.minutes + ' minutes' }));
    section.appendChild(el('h3', { text: s.title }));
    section.appendChild(el('p', { class: 'outcome', text: s.outcome }));

    var teach = el('ul', { class: 'teach' });
    s.teach.forEach(function (t) { teach.appendChild(el('li', { text: t })); });
    section.appendChild(teach);

    var activities = el('ol', { class: 'activities' });
    s.activities.forEach(function (a) {
      activities.appendChild(el('li', null, [el('span', { class: 'min', text: a.min + ' min · ' }), document.createTextNode(a.text)]));
    });
    section.appendChild(activities);

    var assess = el('div', { class: 'callout' });
    assess.appendChild(el('strong', { text: 'Assessment evidence' }));
    assess.appendChild(document.createTextNode(s.assessment));
    section.appendChild(assess);

    var practice = el('div', { class: 'practice' });
    practice.appendChild(el('p', { class: 'label', text: 'Practice' }));
    var make = labs[s.lab];
    if (make) practice.appendChild(make());
    section.appendChild(practice);

    list.appendChild(section);
  });

  /* ---------- rubric table ---------- */
  (function rubricTable() {
    var host = document.getElementById('rubric-table');
    var table = el('table', { class: 'rubric-table' });
    table.appendChild(el('caption', { text: 'Level descriptors' }));
    var head = el('thead');
    var headRow = el('tr');
    headRow.appendChild(el('th', { text: 'Criterion', scope: 'col' }));
    [1, 2, 3, 4].forEach(function (level) {
      headRow.appendChild(el('th', { text: 'Level ' + level, scope: 'col' }));
    });
    head.appendChild(headRow);
    table.appendChild(head);
    var body = el('tbody');
    rubric.criteria.forEach(function (criterion) {
      var tr = el('tr');
      tr.appendChild(el('th', { text: criterion.name, scope: 'row' }));
      criterion.levels.forEach(function (text, i) {
        tr.appendChild(el('td', { class: i === 2 ? 'level3' : '', text: text }));
      });
      body.appendChild(tr);
    });
    table.appendChild(body);
    host.appendChild(table);

    /* the same descriptors stacked for phones */
    var stack = el('div', { class: 'rubric-stack' });
    [1, 2, 3, 4].forEach(function (level) {
      var block = el('div', { class: 'rubric-level' });
      block.appendChild(el('h3', { text: 'Level ' + level }));
      var dl = el('dl');
      rubric.criteria.forEach(function (criterion) {
        dl.appendChild(el('dt', { text: criterion.name }));
        dl.appendChild(el('dd', { class: level === 3 ? 'level3' : '', text: criterion.levels[level - 1] }));
      });
      block.appendChild(dl);
      stack.appendChild(block);
    });
    host.appendChild(stack);
  })();

  /* ---------- the assessment page calculator ---------- */
  var calcHost = document.getElementById('rubric-calc');
  if (calcHost) calcHost.appendChild(labRubric());

  /* ---------- quiz ---------- */
  (function quiz() {
    var host = document.getElementById('quiz');
    C.quiz.forEach(function (item, i) {
      var wrap = el('div', { class: 'quiz-item' });
      wrap.appendChild(el('p', { text: (i + 1) + '. ' + item.q }));
      var options = el('div', { class: 'options' });
      var verdict = el('div', { class: 'verdict' });
      item.options.forEach(function (option, oi) {
        var b = button(option, {
          class: 'wide',
          onClick: function () {
            Array.prototype.forEach.call(options.children, function (child, ci) {
              child.className = 'wide' + (ci === oi ? ' selected' : '');
              child.setAttribute('aria-pressed', ci === oi ? 'true' : 'false');
            });
            var right = oi === item.answer;
            verdict.className = 'verdict ' + (right ? 'right' : 'wrong');
            verdict.innerHTML = '';
            verdict.appendChild(el('strong', { text: right ? 'Right' : 'Not quite' }));
            verdict.appendChild(document.createTextNode(right
              ? item.why
              : ' The answer is: ' + item.options[item.answer] + ' ' + item.why));
          }
        });
        b.setAttribute('aria-pressed', 'false');
        options.appendChild(b);
      });
      wrap.appendChild(options);
      wrap.appendChild(verdict);
      host.appendChild(wrap);
    });
  })();

  /* ---------- notes ---------- */
  var notes = document.getElementById('notes');
  C.notes.forEach(function (n) { notes.appendChild(el('li', { text: n })); });
})();
