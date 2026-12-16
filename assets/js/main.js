/* Sinergi Integrasi Indonesia — site behaviour.
   Mobile nav, footer year, and the contact form submission. */

(function () {
  'use strict';

  /* ---- Mobile navigation ---- */
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('nav');

  function closeNav() {
    nav.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open menu');
  }

  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    });

    nav.addEventListener('click', function (e) {
      if (e.target.closest('a') && nav.classList.contains('is-open')) closeNav();
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) {
        closeNav();
        toggle.focus();
      }
    });
  }

  /* ---- Footer year ---- */
  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  /* ---- Product catalogue filter ----
     The category menu shows one pillar at a time. Cards are hidden with the
     `hidden` attribute rather than a class, so a filtered-out card is removed
     from the accessibility tree too, not just painted away. */
  var grid = document.getElementById('prod-grid');
  var menu = document.querySelector('.cat-menu');

  if (grid && menu) {
    var cards = Array.prototype.slice.call(grid.querySelectorAll('.prod'));
    var count = document.getElementById('prod-count');

    function applyFilter(want) {
      var shown = 0;

      cards.forEach(function (card) {
        var match = want === 'all' || card.getAttribute('data-cat') === want;
        card.hidden = !match;
        if (match) shown++;
      });

      menu.querySelectorAll('.cat-menu__btn').forEach(function (btn) {
        btn.setAttribute('aria-pressed', String(btn.getAttribute('data-filter') === want));
      });

      if (count) {
        count.textContent = want === 'all'
          ? 'Showing all ' + shown + ' products'
          : 'Showing ' + shown + ' product' + (shown === 1 ? '' : 's') + ' in this category';
      }
    }

    menu.addEventListener('click', function (e) {
      var btn = e.target.closest('.cat-menu__btn');
      if (btn) applyFilter(btn.getAttribute('data-filter'));
    });

    applyFilter('all');
  }

  /* ---- Contact form ---- */
  var form = document.getElementById('contact-form');
  if (!form) return;

  var status = document.getElementById('form-status');
  var submit = document.getElementById('form-submit');
  var label = form.querySelector('.form__submit-label');
  var FALLBACK = 'contact@sinergiindonesia.com';

  // The form handler runs on our own cPanel hosting, which already has a
  // working mail transport. The site itself is served from Vercel, so this
  // is a cross-origin POST; contact.php allows only our two origins.
  var ENDPOINT = 'https://sinergiindonesia.com/contact.php';

  function show(kind, text) {
    status.textContent = text;
    status.className = 'form__status is-shown form__status--' + kind;
    status.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }

  function sending(on) {
    submit.disabled = on;
    submit.classList.toggle('is-sending', on);
    label.textContent = on ? 'Sending…' : 'Submit Your Enquiry';
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();

    var data = Object.fromEntries(new FormData(form).entries());

    // Validate here too, so the visitor gets an answer without a round trip.
    if (!data.name || !data.name.trim()) return show('err', 'Please tell us your name.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(data.email || '')) {
      return show('err', 'Please enter a valid email address so we can reply.');
    }
    if (!data.message || !data.message.trim()) return show('err', 'Please add a short message.');

    sending(true);
    status.className = 'form__status';

    fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    })
      .then(function (res) {
        return res.json().catch(function () { return {}; }).then(function (body) {
          return { ok: res.ok, body: body };
        });
      })
      .then(function (r) {
        if (r.ok) {
          form.reset();
          show('ok', 'Thank you — your message has been sent. We usually reply within one working day.');
        } else {
          show('err', r.body.error || ('Something went wrong. Please email ' + FALLBACK + '.'));
        }
      })
      .catch(function () {
        show('err', 'We could not reach the server. Please email ' + FALLBACK + ' directly.');
      })
      .finally(function () { sending(false); });
  });
})();
