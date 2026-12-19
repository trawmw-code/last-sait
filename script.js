/* ===== НАСТРОЙКИ (меняются тут) ===== */
const TELEGRAM = 'trawmw';              // ваш ник в Telegram без @
const WORK_VIDEOS = ['', '', '', '', '', ''];  // ссылки на ролики для 6 работ (YouTube, VK, Rutube, файл...)
const FORMINIT_ID = 'w1j3xgirutk';      // ID формы из Forminit (Идентификатор формы)
/* Одобренные отзывы, которые видят ВСЕ посетители. Новые отзывы приходят в Forminit,
   проверьте их и скопируйте сюда по образцу: */
/* --- Общая база отзывов (Supabase, бесплатно). Инструкция — в файле supabase-setup.sql.
   Пока поля пустые, отзыв сохраняется только в браузере того, кто его написал. --- */
const SUPABASE_URL = 'https://kedbjxacivsbetkqkzxn.supabase.co';               // например https://abcdxyz.supabase.co
const SUPABASE_KEY = 'sb_publishable_cRzgUnumv8J6eP9E65cHHQ_gkojdLAo';               // публичный ключ «anon public»
const AUTO_PUBLISH = false;            // true — отзыв сразу виден всем; false — после вашего одобрения
const APPROVED_REVIEWS = [
    // { name: 'Иван', project: 'Love Story, 2025', stars: 5, text: 'Текст отзыва' },
];

(() => {
'use strict';
document.documentElement.classList.add('js');
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const inView = (el, cb, t = .3) => new IntersectionObserver(e => cb(e[0].isIntersecting), { threshold: t }).observe(el);
const pad = n => String(n + 1).padStart(2, '0');
const wrap = (i, n) => (i + n) % n;
const PLAY = '<svg viewBox="0 0 24 24"><polygon points="6,4 20,12 6,20"/></svg>', PAUSE = '<svg viewBox="0 0 24 24"><rect x="6" y="5" width="4" height="14"/><rect x="14" y="5" width="4" height="14"/></svg>';

/* ===== Telegram ===== */
const tg = 'https://t.me/' + TELEGRAM;
$$('[data-tg]').forEach(a => { a.href = tg; a.target = '_blank'; a.rel = 'noopener'; });
$$('[data-tg-handle]').forEach(a => a.textContent = '@' + TELEGRAM);
const hero1 = $('.hero-actions .btn-primary'), hero2 = $('.hero-actions .btn-outline');
if (hero1) { hero1.href = tg; hero1.target = '_blank'; hero1.rel = 'noopener'; }
if (hero2) hero2.href = '#works';
/* пробел перед <br>, чтобы на телефоне, где переносы скрыты, слова не слипались */
$$('.hero-description br').forEach(b => b.before(' '));
$('#year').textContent = new Date().getFullYear();

/* ===== Меню и ползунок на плёнке ===== */
const links = $$('.nav-item'), strip = $('.film-strip');
const mlinks = $$('#navOffcanvas .nav-link');
const setNav = id => [...links, ...mlinks].forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + id));
const navIO = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && setNav(e.target.id)), { rootMargin: '-45% 0px -45% 0px' });
links.forEach(a => { const s = $(a.getAttribute('href')); if (s) navIO.observe(s); });

/* ===== Адаптивное меню: Bootstrap offcanvas + jQuery ===== */
const J = window.jQuery, BS = window.bootstrap;
if (J && BS) {
    const $menu = J('#navOffcanvas');
    /* по клику закрываем меню и после закрытия плавно прокручиваем к разделу */
    $menu.on('click', 'a.nav-link', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        $menu.one('hidden.bs.offcanvas', () => target && target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }));
        BS.Offcanvas.getOrCreateInstance($menu[0]).hide();
    });
    matchMedia('(max-width: 900px)').addEventListener('change', e => { if (!e.matches) BS.Offcanvas.getOrCreateInstance($menu[0]).hide(); });

    /* кнопка «наверх»: плавно появляется и исчезает */
    const $top = J('#backTop');
    J(window).on('scroll', () => J(window).scrollTop() > 600 ? $top.fadeIn(200) : $top.fadeOut(200));
    $top.on('click', () => {
        const $html = J('html').css('scroll-behavior', 'auto');
        J('html, body').stop().animate({ scrollTop: 0 }, 600, () => $html.css('scroll-behavior', ''));
    });
}

/* ===== Плёнка-переход между 1 и 2 страницей ===== */
const reel = $('#filmReel'), band = $('#filmTransition');
const pos = ['50% 30%', '50% 62%', '40% 45%'];
reel.innerHTML = Array.from({ length: 14 }, (_, i) => `<div class="reel-frame"><img src="${i % 2 ? 'пленка.jpg' : 'пленка2.jpg'}" alt="" style="object-position:${pos[i % 3]}" loading="lazy"></div>`).join('');
let tick = false;
const onScroll = () => {
    tick = false;
    const max = document.documentElement.scrollHeight - innerHeight;
    const prog = max > 0 ? Math.min(1, scrollY / max) : 0;
    strip.style.setProperty('--marker-y', (12 + prog * 76) + 'vh'); strip.style.setProperty('--marker-p', prog);
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) setNav('contacts');
    if (reduce) return;
    const r = band.getBoundingClientRect(), p = Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight + r.height)));
    reel.style.setProperty('--reel-x', -p * Math.min(Math.max(0, reel.offsetWidth - innerWidth), 900) + 'px');
};
addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(onScroll); } }, { passive: true });
onScroll();

/* ===== Страница 3: полароиды ===== */
(() => {
    const deck = $('#polaroidDeck'), cards = $$('.skill-polaroid', deck), n = cards.length;
    const detail = $('#skillDetail'), prog = $('#skillProgress'), playBtn = $('#skillPlay'), stage = $('#polaroidStage');
    const slots = [['0px', '0px', '-1.5deg', 1], ['20px', '12px', '4deg', .97], ['-18px', '22px', '-5deg', .94]];
    $('#skillsStrip').innerHTML = cards.map((c, i) => `<button type="button" class="skill-thumb" style="--r:${[-4, 3, -2, 4, -3, 2][i % 6]}deg" aria-label="${c.dataset.title}"><img src="${$('img', c).getAttribute('src')}" alt=""><span>${$('.skill-polaroid__caption', c).textContent}</span></button>`).join('');
    const thumbs = $$('.skill-thumb');
    let cur = 0, busy = false, timer, playing = !reduce, hover = false, seen = false;
    const place = (c, d) => { const s = slots[Math.min(d, 2)]; c.style.setProperty('--x', s[0]); c.style.setProperty('--y', s[1]); c.style.setProperty('--rot', s[2]); c.style.setProperty('--s', s[3]); c.style.zIndex = n - d; c.classList.toggle('is-active', d === 0); c.classList.toggle('is-hidden', d > 2); };
    const layout = skip => { cards.forEach((c, i) => i !== skip && place(c, wrap(i - cur, n))); thumbs.forEach((t, i) => t.classList.toggle('is-current', i === cur)); };
    const fill = () => { const c = cards[cur]; $('.skill-detail__num', detail).textContent = pad(cur); $('.skill-detail__count', detail).textContent = '/ ' + pad(n - 1); $('.skill-detail__title', detail).textContent = c.dataset.title; $('.skill-detail__text', detail).textContent = c.dataset.text; $('.skill-detail__tags', detail).innerHTML = c.dataset.tags.split('|').map(t => `<li>${t}</li>`).join(''); };
    const schedule = () => { clearTimeout(timer); prog.classList.remove('is-running'); if (!playing || hover || !seen) return; void prog.offsetWidth; prog.classList.add('is-running'); timer = setTimeout(() => go(cur + 1, 1), 4500); };
    function go(t, dir) {
        t = wrap(t, n); if (t === cur || busy) return; busy = true;
        const old = cards[cur], oi = cur; cur = t;
        detail.classList.add('is-swap'); setTimeout(() => { fill(); detail.classList.remove('is-swap'); }, 200);
        if (dir > 0) {
            old.classList.remove('is-active'); old.classList.add('is-leaving-right'); layout(oi);
            setTimeout(() => { old.classList.add('no-transition'); old.classList.remove('is-leaving-right'); place(old, wrap(oi - cur, n)); void old.offsetWidth; old.classList.remove('no-transition'); busy = false; }, 620);
        } else {
            const inc = cards[cur]; inc.classList.add('no-transition', 'is-leaving-left'); inc.style.zIndex = n + 1; void inc.offsetWidth; inc.classList.remove('no-transition'); layout(cur);
            requestAnimationFrame(() => { inc.classList.remove('is-leaving-left'); place(inc, 0); setTimeout(() => busy = false, 620); });
        }
        schedule();
    }
    const setPlay = v => { playing = v; playBtn.innerHTML = v ? PAUSE : PLAY; playBtn.setAttribute('aria-pressed', v); schedule(); };
    $('#skillNext').onclick = () => go(cur + 1, 1); $('#skillPrev').onclick = () => go(cur - 1, -1); playBtn.onclick = () => setPlay(!playing);
    thumbs.forEach((t, i) => t.onclick = () => go(i, i > cur ? 1 : -1));
    let sx = null;
    deck.addEventListener('pointerdown', e => sx = e.clientX);
    deck.addEventListener('pointerup', e => { if (sx === null) return; const dx = e.clientX - sx; sx = null; Math.abs(dx) > 50 ? (dx < 0 ? go(cur + 1, 1) : go(cur - 1, -1)) : go(cur + 1, 1); });
    deck.addEventListener('keydown', e => { if (e.key === 'ArrowRight') go(cur + 1, 1); if (e.key === 'ArrowLeft') go(cur - 1, -1); });
    stage.addEventListener('mouseenter', () => { hover = true; schedule(); }); stage.addEventListener('mouseleave', () => { hover = false; schedule(); });
    inView($('#skills'), v => { seen = v; schedule(); });
    fill(); layout(); setPlay(playing);
})();

/* ===== Страница 4: кинотеатр ===== */
(() => {
    const tickets = $$('.ticket'), n = tickets.length, row = $('#ticketsRow'), img = $('#screenImage'), screen = $('#cinemaScreen'), fillBar = $('#cinemaProgressFill'), auto = $('#cinemaAutoPlay');
    const ph = t => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 90"><defs><radialGradient id="g"><stop offset="0" stop-color="#7a0000"/><stop offset="1" stop-color="#120303"/></radialGradient></defs><rect width="160" height="90" fill="url(#g)"/><text x="80" y="50" fill="#fff" fill-opacity=".7" font-family="Georgia,serif" font-size="9" text-anchor="middle">${t}</text></svg>`);
    const works = tickets.map(t => { const m = $('.ticket__meta', t).textContent.split('•').map(s => s.trim()); return { src: $('.ticket__img', t).getAttribute('src'), title: $('.ticket__title', t).textContent, genre: $('.ticket__genre', t).textContent, year: m[0], dur: m[1] }; });
    $$('.ticket__img').forEach((im, i) => im.addEventListener('error', () => { im.src = ph(works[i].title); }, { once: true }));
    img.addEventListener('error', () => { img.src = ph(works[cur].title); }, { once: true });
    let cur = 0, timer, playing = false, t0 = performance.now(), live = false;
    const text = (id, v) => $(id).textContent = v;
    function select(i, scroll = true) {
        cur = wrap(i, n); t0 = performance.now();
        tickets.forEach((t, k) => t.classList.toggle('is-active', k === cur));
        img.classList.add('is-changing');
        setTimeout(() => { img.src = works[cur].src; img.alt = works[cur].title; img.classList.remove('is-changing'); }, 350);
        const w = works[cur];
        text('#screenTitle', w.title); text('#creditsTitle', w.title); text('#screenGenre', w.genre); text('#screenYear', w.year); text('#screenDuration', w.dur); text('#cinemaCounter', pad(cur) + ' / ' + pad(n - 1));
        screen.classList.toggle('no-video', !WORK_VIDEOS[cur]);
        if (scroll) { const rr = row.getBoundingClientRect(), tr = tickets[cur].getBoundingClientRect(); row.scrollTo({ left: row.scrollLeft + tr.left - rr.left - (rr.width - tr.width) / 2, behavior: 'smooth' }); }
        schedule();
    }
    function schedule() { clearTimeout(timer); fillBar.classList.remove('is-running'); if (!playing) return; void fillBar.offsetWidth; fillBar.classList.add('is-running'); timer = setTimeout(() => select(cur + 1), 5000); }
    tickets.forEach((t, i) => t.onclick = () => select(i, false));
    $('#cinemaNext').onclick = () => select(cur + 1); $('#cinemaPrev').onclick = () => select(cur - 1);
    auto.onclick = () => { playing = !playing; auto.innerHTML = playing ? PAUSE : PLAY; schedule(); };
    const play = $('#screenPlayBtn'), label = $('.screen-play-label');
    const open = () => { if (WORK_VIDEOS[cur]) window.open(WORK_VIDEOS[cur], '_blank', 'noopener'); };
    play.onclick = open; label.style.cursor = 'pointer'; label.onclick = open;
    const clock = () => { if (!live) return; const f = Math.floor((performance.now() - t0) / 40), p = x => String(x).padStart(2, '0'); text('#screenTime', `${p(Math.floor(f / 90000) % 100)}:${p(Math.floor(f / 1500) % 60)}:${p(Math.floor(f / 25) % 60)}:${p(f % 25)}`); requestAnimationFrame(clock); };
    inView(screen, v => { live = v && !reduce; clock(); });
    select(0, false);
})();

/* ===== Страница 5: отзывы ===== */
const reviews = (() => {
    const wrapEl = $('.review-card-wrap'), picks = $('#reviewPicks'), stage = $('#reviewsStage');
    const KEY = 'myReviews', useDb = !!(SUPABASE_URL && SUPABASE_KEY);
    const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
    const loadMine = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };
    const saveMine = a => { try { localStorage.setItem(KEY, JSON.stringify(a.slice(-5))); } catch { } };
    const make = r => {
        const a = document.createElement('article'), k = Math.min(5, Math.max(1, +r.stars || 5));
        a.className = 'review' + (r.mine ? ' review--mine' : '');
        a.innerHTML = `<p class="review__stars">${'★'.repeat(k)}${'☆'.repeat(5 - k)}</p><p class="review__text">${esc(r.text)}</p><div class="review__author"><span class="review__avatar">${esc(([...r.name.trim()][0] || '•').toUpperCase())}</span><div><p class="review__name">${esc(r.name)}</p><p class="review__project">${esc(r.project || '')}</p></div></div>`;
        return a;
    };
    let items, btns, n, cur = 0, timer, hover = false, seen = false;
    const show = i => { cur = wrap(i, n); items.forEach((r, k) => r.classList.toggle('is-active', k === cur)); btns.forEach((b, k) => b.classList.toggle('is-current', k === cur)); $('#reviewCounter').textContent = pad(cur) + ' / ' + pad(n - 1); clearTimeout(timer); if (!reduce && seen && !hover) timer = setTimeout(() => show(cur + 1), 8000); };
    const rebuild = () => {
        items = $$('.review'); n = items.length;
        picks.innerHTML = items.map(r => `<button type="button" class="review-pick"><span class="review__avatar">${$('.review__avatar', r).textContent}</span><span><b>${$('.review__name', r).textContent}</b><small>${$('.review__project', r).textContent}</small></span></button>`).join('');
        btns = $$('.review-pick'); btns.forEach((b, i) => b.onclick = () => show(i));
    };
    APPROVED_REVIEWS.forEach(r => wrapEl.append(make(r)));
    loadMine().forEach(r => wrapEl.append(make({ ...r, mine: true })));
    rebuild();
    $('#reviewNext').onclick = () => show(cur + 1); $('#reviewPrev').onclick = () => show(cur - 1);
    stage.addEventListener('mouseenter', () => { hover = true; show(cur); }); stage.addEventListener('mouseleave', () => { hover = false; show(cur); });
    inView(stage, v => { seen = v; show(cur); }, .4);

    const dbHeaders = { apikey: SUPABASE_KEY, Authorization: 'Bearer ' + SUPABASE_KEY };
    /* общая база: подгружаем одобренные отзывы, они видны всем посетителям и не пропадают после обновления */
    if (useDb && window.jQuery) {
        window.jQuery.ajax({ url: SUPABASE_URL + '/rest/v1/reviews', headers: dbHeaders, dataType: 'json',
            data: { select: 'name,project,stars,text', approved: 'eq.true', order: 'created_at.asc', limit: 50 } })
            .done(rows => {
                if (!Array.isArray(rows)) return;
                const have = new Set(rows.map(r => r.text));
                saveMine(loadMine().filter(m => !have.has(m.text)));          // свои «на проверке», уже одобренные, убираем
                $$('.review--mine').filter(el => have.has($('.review__text', el).textContent)).forEach(el => el.remove());
                rows.forEach(r => wrapEl.append(make(r)));
                rebuild(); show(Math.min(cur, n - 1));
            });
    }
    return {
        useDb,
        /* сохранить отзыв в общую базу (если она подключена) */
        save: r => window.jQuery.ajax({ method: 'POST', url: SUPABASE_URL + '/rest/v1/reviews', contentType: 'application/json',
            headers: { ...dbHeaders, Prefer: 'return=minimal' }, data: JSON.stringify({ ...r, approved: AUTO_PUBLISH }) }),
        /* показать отзыв в карусели сразу */
        add(r) {
            if (useDb && AUTO_PUBLISH) wrapEl.append(make(r));                // виден всем, лежит в базе
            else { saveMine([...loadMine(), r]); wrapEl.append(make({ ...r, mine: true })); }   // «на проверке»
            rebuild(); show(n - 1);
        }
    };
})();

/* ===== Формы (jQuery + Bootstrap): отправка в Forminit ===== */
if (J && BS) (() => {
    const ENDPOINT = 'https://forminit.com/f/' + FORMINIT_ID;
    const toast = BS.Toast.getOrCreateInstance(J('#appToast')[0], { delay: 6000 });
    const notify = text => { J('#appToast .toast-body').text(text); toast.show(); };
    /* Forminit: POST с данными формы (ajax из jQuery) */
    const sendForminit = fd => J.ajax({ method: 'POST', url: ENDPOINT, data: fd, processData: false, contentType: false, headers: { Accept: 'application/json' }, dataType: 'text' });
    const attempt = x => { const d = J.Deferred(); x.then(() => d.resolve(true), () => d.resolve(false)); return d.promise(); };

    const bind = ($form, build, extra, done) => {
        const $btn = $form.find('[type=submit]'), $spin = $btn.find('.spinner-border'), $label = $btn.find('.btn-label'), text0 = $label.text(), $st = $form.find('.fb-status');
        const say = (msg, kind) => $st.removeClass('d-none alert-success alert-danger alert-info').addClass('alert-' + kind).text(msg).hide().slideDown(200);
        const busy = on => { $btn.prop('disabled', on); $spin.toggleClass('d-none', !on); $label.text(on ? 'Отправляем…' : text0); };
        let last = 0;
        /* счётчик символов в поле сообщения */
        $form.find('textarea').on('input', function () { J(this).closest('.fb-field').find('.fb-count span').text(this.value.length); }).trigger('input');
        $form.on('submit', function (e) {
            e.preventDefault();
            if ($form.find('[name=website]').val()) return;                        // ловушка для ботов
            $form.addClass('was-validated');                                        // подсветка полей Bootstrap
            if (!this.checkValidity()) return say('Проверьте поля, отмеченные красным.', 'danger');
            if (Date.now() - last < 30000) return say('Подождите немного перед повторной отправкой.', 'info');
            const v = Object.fromEntries($form.serializeArray().map(o => [o.name, o.value.trim()]));
            busy(true); $st.addClass('d-none');
            J.when(attempt(sendForminit(build(v))), ...(extra ? [attempt(extra(v))] : [])).done((...res) => {
                busy(false);
                if (!res.some(Boolean)) return say('Не удалось отправить. Попробуйте позже или напишите в Telegram.', 'danger');
                last = Date.now(); this.reset(); $form.removeClass('was-validated').find('textarea').trigger('input'); $st.addClass('d-none');
                done(v);
            });
        });
    };
    const fd = (v, map) => { const f = new FormData(); Object.entries(map).forEach(([k, name]) => v[k] && f.append(name, v[k])); return f; };

    bind(J('#contactForm'), v => { const f = fd(v, { name: 'fi-sender-fullName', email: 'fi-sender-email', message: 'fi-text-message', shoot: 'fi-text-shoot' }); f.append('fi-text-type', 'Обратная связь'); return f; },
        null, () => notify('Спасибо! Сообщение отправлено, я скоро отвечу.'));

    bind(J('#reviewForm'), v => { const f = fd(v, { name: 'fi-sender-fullName', text: 'fi-text-message', project: 'fi-text-project', stars: 'fi-text-rating' }); f.append('fi-text-type', 'Отзыв'); return f; },
        v => reviews.useDb ? reviews.save({ name: v.name, project: v.project, stars: +v.stars, text: v.text }) : J.Deferred().resolve().promise(),
        v => {
            reviews.add({ name: v.name, project: v.project, stars: +v.stars, text: v.text });
            BS.Modal.getOrCreateInstance(J('#reviewModal')[0]).hide();
            document.getElementById('reviews').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
            notify(reviews.useDb && AUTO_PUBLISH ? 'Спасибо! Ваш отзыв опубликован.' : 'Спасибо за отзыв! Он отправлен Марине и появится у всех после проверки.');
        });
})();

/* ===== Страница 6: титры появляются по очереди ===== */
inView($('#creditsList'), v => v && $('#creditsList').classList.add('is-visible'), .4);
})();
