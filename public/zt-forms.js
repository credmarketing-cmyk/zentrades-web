// Behaviour for the native forms rendered by lib/forms.ts: checklists (save
// progress, print / save as PDF), short forms (submit to /api/forms) and the
// quiz.
(function () {
  var STORE = 'zt-form-';

  function storage() {
    try {
      return window.localStorage;
    } catch (e) {
      return null;
    }
  }

  function serialize(form) {
    var data = {};
    Array.prototype.forEach.call(form.elements, function (el) {
      if (!el.name) return;
      if (el.type === 'radio' || el.type === 'checkbox') {
        if (el.checked) data[el.name] = el.value;
      } else {
        data[el.name] = el.value;
      }
    });
    return data;
  }

  function restore(form, data) {
    Array.prototype.forEach.call(form.elements, function (el) {
      if (!el.name || !(el.name in data)) return;
      if (el.type === 'radio' || el.type === 'checkbox') el.checked = el.value === data[el.name];
      else el.value = data[el.name];
    });
  }

  function progress(root) {
    var groups = root.querySelectorAll('ol.items > li');
    var done = 0;
    groups.forEach(function (li) {
      var answered = !!li.querySelector('input:checked');
      li.classList.toggle('done', answered);
      if (answered) done++;
    });
    var bar = root.querySelector('.bar span');
    var count = root.querySelector('.count');
    if (bar) bar.style.width = (groups.length ? (done / groups.length) * 100 : 0) + '%';
    if (count) count.textContent = done + ' / ' + groups.length + ' answered';
    return { done: done, total: groups.length };
  }

  function status(root, text, ok, html) {
    var el = root.querySelector('.status');
    if (!el) return;
    el.hidden = false;
    el.className = 'status ' + (ok ? 'ok' : 'err');
    if (html) el.innerHTML = html;
    else el.textContent = text;
  }

  function sliders(root) {
    root.querySelectorAll('.slider input[type=range]').forEach(function (r) {
      var out = r.parentElement.querySelector('output');
      var sync = function () {
        if (out) out.textContent = r.value;
      };
      r.addEventListener('input', sync);
      sync();
    });
  }

  function submit(root, form, kind) {
    var button = form.querySelector('button[type=submit]');
    if (button) button.disabled = true;
    fetch('/api/forms', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ formId: root.dataset.formId, kind: kind, page: location.pathname, data: serialize(form) }),
    })
      .then(function (r) {
        if (!r.ok) throw new Error(String(r.status));
        status(root, root.dataset.thanks || 'Thank you! Your response has been sent.', true);
        if (kind === 'form') form.reset();
      })
      .catch(function () {
        status(root, '', false, 'Sorry, this form couldn’t be sent. Please email <a href="mailto:hello@zentrades.pro">hello@zentrades.pro</a>.');
      })
      .then(function () {
        if (button) button.disabled = false;
      });
  }

  // Download gate: printing / saving a checklist as PDF needs the same lead
  // form as the page's "Download Now" button (first name, email, company,
  // phone), sent to HubSpot. Once sent, this browser isn't asked again.
  var HS_PORTAL = '45865556';
  // Checklist download form used on pages without a download popup of their own.
  var HS_FALLBACK_FORM = 'f88ffc75-b90f-4401-b2dc-9ec44c3fad7c';
  var UNLOCK = 'zt-download-lead';

  function unlocked() {
    try {
      var st = storage();
      return !!(st && st.getItem(UNLOCK));
    } catch (e) {
      return false;
    }
  }

  // The HubSpot form inside the page's own download popup, if it has one.
  function pageFormId() {
    var el = document.querySelector('[data-zt-download-form]');
    if (el) return el.getAttribute('data-zt-download-form');
    var pops = document.querySelectorAll('[data-elementor-type="popup"]');
    for (var i = 0; i < pops.length; i++) {
      var m = pops[i].innerHTML.match(/formId:\s*["']([0-9a-f-]{36})["']/);
      if (m) return m[1];
    }
    return HS_FALLBACK_FORM;
  }

  function cookie(name) {
    var m = document.cookie.match(new RegExp('(?:^|; )' + name + '=([^;]*)'));
    return m ? decodeURIComponent(m[1]) : '';
  }

  var GATE_CSS =
    '.zt-gate{position:fixed;inset:0;z-index:100000;background:rgba(1,1,1,.55);display:grid;place-items:center;padding:16px;font-family:Inter,system-ui,sans-serif}' +
    '.zt-gate .box{background:#fff;border-radius:18px;max-width:440px;width:100%;padding:28px;box-shadow:0 30px 80px -20px rgba(0,0,0,.4);position:relative}' +
    '.zt-gate h3{margin:0 0 6px;font-size:22px;letter-spacing:-.02em;color:#010101}' +
    '.zt-gate p.sub{margin:0 0 18px;color:#5A5450;font-size:14px;line-height:1.5}' +
    '.zt-gate label{display:block;margin:0 0 12px;font-size:13px;font-weight:600;color:#3A3532}' +
    '.zt-gate input{display:block;width:100%;box-sizing:border-box;margin-top:6px;height:44px;padding:0 12px;border:1px solid #E1DCD7;border-radius:10px;font:inherit;font-size:15px;font-weight:400}' +
    '.zt-gate input:focus{outline:2px solid #EE5566;border-color:transparent}' +
    '.zt-gate .go{width:100%;height:48px;border:0;border-radius:12px;background:#EE5566;color:#fff;font:inherit;font-size:15px;font-weight:600;cursor:pointer;margin-top:6px}' +
    '.zt-gate .go[disabled]{opacity:.6;cursor:default}' +
    '.zt-gate .x{position:absolute;right:14px;top:12px;border:0;background:none;font-size:22px;line-height:1;cursor:pointer;color:#7A736E}' +
    '.zt-gate .err{color:#C93347;font-size:13px;margin:8px 0 0;min-height:1em}' +
    '.zt-gate .fine{font-size:11px;color:#8F8984;margin:12px 0 0;line-height:1.5}';

  function gate(onDone) {
    if (unlocked()) return onDone();
    if (!document.getElementById('zt-gate-css')) {
      var st = document.createElement('style');
      st.id = 'zt-gate-css';
      st.textContent = GATE_CSS;
      document.head.appendChild(st);
    }
    var wrap = document.createElement('div');
    wrap.className = 'zt-gate';
    wrap.setAttribute('role', 'dialog');
    wrap.setAttribute('aria-modal', 'true');
    wrap.innerHTML =
      '<form class="box" novalidate><button type="button" class="x" aria-label="Close">×</button>' +
      '<h3>Download this checklist</h3><p class="sub">Tell us where to reach you, and your download starts right away.</p>' +
      '<label>First name<input name="firstname" autocomplete="given-name"></label>' +
      '<label>Work email *<input name="email" type="email" required autocomplete="email"></label>' +
      '<label>Company name *<input name="company" required autocomplete="organization"></label>' +
      '<label>Phone number *<input name="phone" type="tel" required autocomplete="tel"></label>' +
      '<button type="submit" class="go">Download</button><p class="err" aria-live="polite"></p>' +
      '<p class="fine">By providing a telephone number and submitting this form you are consenting to be contacted by SMS text message. Message &amp; data rates may apply. You can reply STOP to opt out of further messaging. Read our <a href="/privacy-policy">Privacy Policy</a>.</p></form>';
    document.body.appendChild(wrap);
    var form = wrap.querySelector('form');
    var err = wrap.querySelector('.err');
    var btn = wrap.querySelector('.go');
    var close = function () {
      wrap.remove();
    };
    wrap.querySelector('.x').addEventListener('click', close);
    wrap.addEventListener('click', function (e) {
      if (e.target === wrap) close();
    });
    form.querySelector('input').focus();
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = {};
      ['firstname', 'email', 'company', 'phone'].forEach(function (n) {
        v[n] = form.elements[n].value.trim();
      });
      if (!v.email || !v.company || !v.phone) return (err.textContent = 'Please fill in your email, company and phone number.');
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v.email)) return (err.textContent = 'Please enter a valid email address.');
      err.textContent = '';
      btn.disabled = true;
      var hutk = cookie('hubspotutk');
      var body = {
        fields: Object.keys(v)
          .filter(function (k) {
            return v[k];
          })
          .map(function (k) {
            return { objectTypeId: '0-1', name: k, value: v[k] };
          }),
        context: hutk ? { pageUri: location.href, pageName: document.title, hutk: hutk } : { pageUri: location.href, pageName: document.title },
      };
      fetch('https://api.hsforms.com/submissions/v3/integration/submit/' + HS_PORTAL + '/' + pageFormId(), {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(body),
      })
        .then(function (r) {
          if (r.ok) return;
          return r.json().then(
            function (d) {
              var t = ((d && d.errors) || []).map(function (x) {
                return x.errorType;
              });
              throw new Error(
                t.indexOf('INVALID_EMAIL') >= 0 || t.indexOf('BLOCKED_EMAIL') >= 0
                  ? 'Please use a valid work email address.'
                  : t.indexOf('INVALID_NUMBER') >= 0 || t.indexOf('NUMBER_OUT_OF_RANGE') >= 0
                    ? 'Please enter a valid phone number.'
                    : 'Something went wrong. Please try again or email hello@zentrades.pro.',
              );
            },
            function () {
              throw new Error('Something went wrong. Please try again or email hello@zentrades.pro.');
            },
          );
        })
        .then(function () {
          try {
            var st = storage();
            if (st) st.setItem(UNLOCK, '1');
          } catch (x) {}
          close();
          onDone();
        })
        .catch(function (x) {
          err.textContent = x && x.message ? x.message : 'Something went wrong. Please try again.';
          btn.disabled = false;
        });
    });
  }

  function initChecklist(root) {
    var form = root.querySelector('form');
    var key = STORE + root.dataset.formId;
    var store = storage();
    try {
      var saved = store && store.getItem(key);
      if (saved) restore(form, JSON.parse(saved));
    } catch (e) {}
    progress(root);
    form.addEventListener('input', function () {
      progress(root);
      try {
        if (store) store.setItem(key, JSON.stringify(serialize(form)));
      } catch (e) {}
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      submit(root, form, 'checklist');
    });
    root.querySelector('[data-action=clear]').addEventListener('click', function () {
      if (!confirm('Clear all answers on this checklist?')) return;
      form.reset();
      try {
        if (store) store.removeItem(key);
      } catch (e) {}
      progress(root);
    });
    root.querySelector('[data-action=print]').addEventListener('click', function () {
      gate(printChecklist);
    });
    function printChecklist() {
      // Print a copy placed directly on <body> (inputs keep their values and
      // checked state when cloned) so it starts at the top of the page.
      var holder = document.createElement('div');
      holder.className = 'zt-print-root';
      var stamp = document.createElement('p');
      stamp.className = 'printed-on';
      stamp.textContent = location.hostname + location.pathname + ' · ' + new Date().toLocaleDateString();
      holder.appendChild(stamp);
      holder.appendChild(root.cloneNode(true));
      document.body.appendChild(holder);
      document.documentElement.classList.add('zt-printing');
      var cleaned = false;
      var done = function () {
        if (cleaned) return;
        cleaned = true;
        document.documentElement.classList.remove('zt-printing');
        holder.remove();
        window.removeEventListener('afterprint', done);
      };
      // afterprint fires once the dialog closes (all current browsers).
      window.addEventListener('afterprint', done);
      window.print();
    }
  }

  function initForm(root) {
    var form = root.querySelector('form');
    sliders(root);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      submit(root, form, 'form');
    });
  }

  function initQuiz(root) {
    var form = root.querySelector('form');
    var results = JSON.parse(root.querySelector('.quiz-data').textContent);
    var out = root.querySelector('.quiz-result');
    progress(root);
    form.addEventListener('input', function () {
      progress(root);
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var p = progress(root);
      if (p.done < p.total) {
        out.hidden = false;
        out.innerHTML = '<p>Answer all ' + p.total + ' questions to see your match (' + p.done + ' so far).</p>';
        return;
      }
      // Personality quiz: the result picked most often wins; ties go to the earliest.
      var tally = {};
      var order = [];
      form.querySelectorAll('input:checked').forEach(function (i) {
        if (!(i.value in tally)) order.push(i.value);
        tally[i.value] = (tally[i.value] || 0) + 1;
      });
      var best = order.reduce(function (a, b) {
        return tally[b] > tally[a] ? b : a;
      }, order[0]);
      var r = results[best];
      if (!r) return;
      out.hidden = false;
      out.innerHTML = '<h3></h3><div class="desc"></div>';
      out.querySelector('h3').textContent = 'Your match: ' + r.title;
      out.querySelector('.desc').innerHTML = r.description;
      out.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
    root.querySelector('[data-action=clear]').addEventListener('click', function () {
      form.reset();
      out.hidden = true;
      progress(root);
    });
  }

  function start() {
    document.querySelectorAll('[data-zt-form]').forEach(function (root) {
      if (root.dataset.ready) return;
      root.dataset.ready = '1';
      var kind = root.dataset.ztForm;
      if (kind === 'checklist') initChecklist(root);
      else if (kind === 'quiz') initQuiz(root);
      else initForm(root);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
