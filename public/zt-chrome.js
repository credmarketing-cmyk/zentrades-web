// Behaviour for the site navigation rendered by lib/chrome.ts: desktop
// dropdowns (hover, click, keyboard), and the mobile menu.
(function () {
  // Offer banner: shows the offer's current stage, and is gone (with the
  // Santa hat and the snow) once the offer has ended.
  var now = Date.now();
  document.querySelectorAll('[data-zt-promo]').forEach(function (el) {
    if (now > Date.parse(el.getAttribute('data-end'))) return el.remove();
    var shown = false;
    el.querySelectorAll('[data-stage]').forEach(function (st) {
      var on = !shown && now < Date.parse(st.getAttribute('data-until'));
      if (on) shown = true;
      st.hidden = !on;
    });
  });
  // Menu promo: back to the gift card once the offer image's deadline passed.
  document.querySelectorAll('[data-zt-offer]').forEach(function (el) {
    if (now <= Date.parse(el.getAttribute('data-end'))) return;
    el.setAttribute('href', el.getAttribute('data-orig-href'));
    var img = el.querySelector('img');
    if (img) { img.src = el.getAttribute('data-orig-src'); img.alt = el.getAttribute('data-orig-alt'); }
    var go = el.querySelector('.promo-go');
    if (go) go.textContent = 'Learn more →';
  });
  document.querySelectorAll('[data-zt-xmas]').forEach(function (el) {
    if (now > Date.parse(el.getAttribute('data-end'))) el.remove();
  });
  var season = document.querySelector('[data-zt-season]');
  if (season && now > Date.parse(season.getAttribute('data-end'))) {
    document.querySelectorAll('.zt-hat, [data-zt-xmas]').forEach(function (h) {
      h.remove();
    });
    season = null;
  }
  // Light snow: a few slow, faint flakes that never block clicks. Not for
  // visitors who prefer reduced motion.
  if (season && !document.querySelector('.zt-snow') && !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) {
    var css = document.createElement('style');
    css.textContent =
      '.zt-snow{position:fixed;inset:0;pointer-events:none;z-index:2147483000;overflow:hidden}' +
      '.zt-snow i{position:absolute;top:-12px;border-radius:50%;background:#fff;box-shadow:0 0 3px rgba(150,170,200,.6);animation:zt-fall linear infinite}' +
      '@keyframes zt-fall{0%{transform:translate3d(0,-12px,0)}100%{transform:translate3d(var(--dx),105vh,0)}}';
    document.head.appendChild(css);
    var snow = document.createElement('div');
    snow.className = 'zt-snow';
    snow.setAttribute('aria-hidden', 'true');
    var n = window.innerWidth < 640 ? 10 : 18;
    for (var i = 0; i < n; i++) {
      var f = document.createElement('i');
      var size = 3 + Math.random() * 4;
      f.style.cssText =
        'left:' + (Math.random() * 100).toFixed(1) + '%;width:' + size.toFixed(1) + 'px;height:' + size.toFixed(1) + 'px;opacity:' + (0.35 + Math.random() * 0.4).toFixed(2) +
        ';--dx:' + ((Math.random() - 0.5) * 120).toFixed(0) + 'px;animation-duration:' + (14 + Math.random() * 14).toFixed(1) + 's;animation-delay:' + (-Math.random() * 28).toFixed(1) + 's';
      snow.appendChild(f);
    }
    document.body.appendChild(snow);
  }

  function init(nav) {
    if (nav.dataset.ready) return;
    nav.dataset.ready = '1';
    var openLi = null;
    var timer;

    function close() {
      clearTimeout(timer);
      if (!openLi) return;
      openLi.querySelector('.trigger').setAttribute('aria-expanded', 'false');
      openLi.querySelector('.drop').hidden = true;
      openLi = null;
    }

    function open(li) {
      clearTimeout(timer);
      if (openLi === li) return;
      close();
      var drop = li.querySelector('.drop');
      if (!drop) return;
      drop.hidden = false;
      drop.style.transform = '';
      li.querySelector('.trigger').setAttribute('aria-expanded', 'true');
      openLi = li;
      // Keep the panel on screen.
      var over = drop.getBoundingClientRect().right - (document.documentElement.clientWidth - 20);
      if (over > 0) drop.style.transform = 'translateX(' + -over + 'px)';
    }

    function closeSoon() {
      clearTimeout(timer);
      timer = setTimeout(close, 140);
    }

    nav.querySelectorAll('.menu > li').forEach(function (li) {
      var trigger = li.querySelector('.trigger');
      if (!li.querySelector('.drop')) {
        li.addEventListener('mouseenter', closeSoon);
        return;
      }
      li.addEventListener('mouseenter', function () {
        open(li);
      });
      trigger.addEventListener('click', function (e) {
        e.preventDefault();
        if (openLi === li) close();
        else open(li);
      });
      trigger.addEventListener('focus', function () {
        open(li);
      });
    });
    nav.addEventListener('mouseleave', closeSoon);

    var burger = nav.querySelector('.burger');
    var sheet = nav.querySelector('.sheet');
    function setSheet(on) {
      if (!sheet || !burger) return;
      sheet.hidden = !on;
      burger.setAttribute('aria-expanded', String(on));
      nav.classList.toggle('is-open', on);
      document.documentElement.style.overflow = on ? 'hidden' : '';
      if (on) nav.style.setProperty('--zt-nav-h', Math.max(nav.getBoundingClientRect().bottom, 0) + 'px');
    }
    if (burger) {
      burger.addEventListener('click', function () {
        setSheet(sheet.hidden);
      });
    }
    nav.querySelectorAll('.acc-btn[aria-expanded]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var on = btn.getAttribute('aria-expanded') !== 'true';
        nav.querySelectorAll('.acc-btn[aria-expanded="true"]').forEach(function (other) {
          if (other === btn) return;
          other.setAttribute('aria-expanded', 'false');
          other.nextElementSibling.hidden = true;
        });
        btn.setAttribute('aria-expanded', String(on));
        btn.nextElementSibling.hidden = !on;
      });
    });
    if (sheet) {
      sheet.addEventListener('click', function (e) {
        if (e.target.closest('a')) setSheet(false);
      });
    }

    document.addEventListener('click', function (e) {
      if (!nav.contains(e.target)) close();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        close();
        setSheet(false);
      }
    });
  }

  function start() {
    document.querySelectorAll('[data-zt-nav]').forEach(init);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
