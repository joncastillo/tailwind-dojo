// Small DOM helpers and the frame every game runs in: score bar, pause, countdown, results.
import { sfx } from './sfx.js';
import { fx } from './fx.js';
import { cameo } from './cameo.js';
import { BANTER } from '../../data/cameos.js';

const any = list => list[Math.floor(Math.random() * list.length)];

export const esc = text => String(text ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);

export function h(html) {
    const template = document.createElement('template');
    template.innerHTML = html.trim();
    return template.content.firstElementChild;
}

// Calls fn(dt) every frame. Falls back to timers where animation frames do not run (hidden tabs, tests).
export function ticker(fn) {
    let stopped = false;
    let last = performance.now();
    let pending = false;
    const step = () => {
        pending = false;
        if (stopped) return;
        const now = performance.now();
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        fn(dt);
        schedule();
    };
    const schedule = () => {
        if (pending || stopped) return;
        pending = true;
        let done = false;
        const once = () => {
            if (done) return;
            done = true;
            step();
        };
        requestAnimationFrame(once);
        setTimeout(once, 34);
    };
    schedule();
    return () => {
        stopped = true;
    };
}

export const starsHtml = (count, max = 3, size = 'text-xl') =>
    Array.from({ length: max }, (_, index) => `<span class="${size} ${index < count ? 'text-neon-gold drop-shadow-[0_0_8px_rgba(255,210,74,0.8)]' : 'text-white/15'}">&#9733;</span>`).join('');

export function toast(html, tone = 'cyan') {
    let box = document.getElementById('toasts');
    if (!box) {
        box = h('<div id="toasts" class="pointer-events-none fixed right-5 bottom-5 z-[70] flex flex-col items-end gap-2"></div>');
        document.body.append(box);
    }
    const colors = { cyan: 'border-neon-cyan/50', gold: 'border-neon-gold/60', pink: 'border-neon-pink/60' };
    const node = h(`<div class="animate-rise rounded-xl border ${colors[tone] || colors.cyan} bg-void-900/95 px-4 py-2.5 text-sm shadow-xl shadow-black/40">${html}</div>`);
    box.append(node);
    setTimeout(() => node.animate([{ opacity: 1 }, { opacity: 0, transform: 'translateX(20px)' }], { duration: 400, fill: 'forwards' }), 3000);
    setTimeout(() => node.remove(), 3450);
}

// The frame around a game. Games put their playfield into shell.body and read shell.paused.
export function createShell(root, { title, subtitle = '', accent = 'neon-cyan', stats = [] }) {
    const el = h(`
<section class="absolute inset-0 flex flex-col bg-void-950">
  <header class="relative z-20 flex items-center gap-2 border-b border-white/10 bg-void-900/80 px-3 pt-[max(0.5rem,env(safe-area-inset-top))] pb-2 backdrop-blur sm:gap-4 sm:px-5 sm:py-3">
    <button data-act="pause" aria-label="Pause" class="grid size-11 shrink-0 place-items-center rounded-xl border border-white/15 text-slate-300 hover:bg-white/10 sm:flex sm:h-auto sm:w-auto sm:gap-1 sm:rounded-lg sm:px-3 sm:py-1.5 sm:text-sm" title="Pause (Esc)">&#10074;&#10074;<kbd class="hidden rounded bg-white/10 px-1.5 text-xs sm:inline">Esc</kbd></button>
    <div class="min-w-0 flex-1">
      <p class="hidden truncate text-xs font-semibold tracking-[0.2em] text-${accent} uppercase sm:block">${esc(subtitle)}</p>
      <h2 class="truncate text-sm leading-tight font-bold sm:text-lg">${esc(title)}</h2>
    </div>
    <div class="flex shrink-0 items-center gap-1.5 sm:gap-2">
      ${stats.map(stat => `<div class="min-w-15 rounded-xl border border-white/10 bg-black/30 px-2 py-1 text-right sm:min-w-20 sm:px-3"><p class="text-xs font-semibold tracking-wider text-slate-400 uppercase max-sm:tracking-normal">${esc(stat.label)}</p><p data-stat="${stat.id}" class="font-mono text-base leading-tight font-bold tabular-nums sm:text-lg">0</p></div>`).join('')}
    </div>
  </header>
  <div data-body class="relative min-h-0 flex-1"></div>
</section>`);
    root.append(el);
    cameo.reset();
    const body = el.querySelector('[data-body]');
    const shell = {
        el, body, paused: false, over: false,
        onQuit: null, onRetry: null, onPauseChange: null,
        stat(id, value) {
            const node = el.querySelector(`[data-stat="${id}"]`);
            if (node) node.innerHTML = value;
            if (id === 'streak' || id === 'combo') cameo.streak(value);
        },
        bump(id) {
            el.querySelector(`[data-stat="${id}"]`)?.animate([{ transform: 'scale(1.35)', color: '#ffd24a' }, { transform: 'scale(1)' }], { duration: 300 });
        },
        pause() {
            if (shell.paused || shell.over) return;
            shell.paused = true;
            shell.onPauseChange?.(true);
            const overlay = h(`
<div data-overlay="pause" class="absolute inset-0 z-30 grid place-items-center bg-void-950/75 backdrop-blur-sm">
  <div class="animate-pop w-[min(20rem,calc(100vw-2rem))] rounded-3xl border border-white/10 bg-void-900 p-6 text-center shadow-2xl">
    <h3 class="text-2xl font-bold">Paused</h3>
    <p class="mt-1 mb-5 text-sm text-slate-400">${esc(any(BANTER.paused))}</p>
    <div class="flex flex-col gap-2">
      <button data-act="resume" class="rounded-xl bg-neon-cyan px-4 py-2.5 font-bold text-void-950 hover:brightness-110">Resume</button>
      <button data-act="retry" class="rounded-xl border border-white/15 px-4 py-2.5 font-semibold hover:bg-white/10">Restart</button>
      <button data-act="quit" class="rounded-xl border border-white/15 px-4 py-2.5 font-semibold hover:bg-white/10">Back to the map</button>
    </div>
  </div>
</div>`);
            el.append(overlay);
            overlay.querySelector('[data-act="resume"]').focus();
        },
        resume() {
            if (!shell.paused) return;
            el.querySelector('[data-overlay="pause"]')?.remove();
            shell.paused = false;
            shell.onPauseChange?.(false);
        },
        async countdown(seconds = 3) {
            const overlay = h('<div class="pointer-events-none absolute inset-0 z-30 grid place-items-center"></div>');
            el.append(overlay);
            for (let n = seconds; n > 0; n--) {
                overlay.innerHTML = `<p class="animate-pop text-9xl font-black text-white drop-shadow-[0_0_30px_rgba(94,242,255,0.8)]">${n}</p>`;
                sfx.count();
                await new Promise(resolve => setTimeout(resolve, 650));
            }
            overlay.innerHTML = `<p class="animate-pop px-4 text-center text-7xl font-black text-neon-lime drop-shadow-[0_0_30px_rgba(182,255,74,0.8)] sm:text-8xl">${any(BANTER.go)}</p>`;
            sfx.go();
            setTimeout(() => overlay.remove(), 450);
        },
        // Shows the results and resolves with the button the player chose: retry, map or next.
        results({ won, title, score, stars, lines = [], review = [], best, improved, hasNext }) {
            shell.over = true;
            el.querySelector('[data-overlay="pause"]')?.remove();
            // Short figures become tiles; a long one (a rule, a note) gets its own full-width line so it can wrap.
            const tiles = lines.filter(([, value]) => String(value).length <= 12);
            const notes = lines.filter(([, value]) => String(value).length > 12);
            const glow = won ? '182,255,74' : '255,79,216';
            const overlay = h(`
<div class="absolute inset-0 z-40 flex items-end justify-center bg-void-950/80 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-sm sm:items-center sm:p-6">
  <div class="animate-pop relative flex max-h-full w-full max-w-xl flex-col overflow-hidden rounded-3xl border border-white/10 bg-void-900 shadow-2xl">
    <div class="pointer-events-none absolute inset-x-0 top-0 h-56" style="background:radial-gradient(ellipse 70% 100% at 50% 0%, rgba(${glow},0.22), transparent)"></div>
    <div class="relative shrink-0 px-5 pt-5 text-center sm:px-7 sm:pt-7">
      <p class="text-[11px] font-bold tracking-[0.3em] uppercase sm:text-xs ${won ? 'text-neon-lime' : 'text-neon-pink'}">${esc(any(won ? BANTER.won : BANTER.failed))}</p>
      <h3 class="mt-1 text-2xl font-black sm:text-3xl">${esc(title)}</h3>
      <div data-stars class="my-2 flex justify-center gap-2 sm:my-3 sm:gap-3">${starsHtml(0, 3, 'text-5xl sm:text-6xl')}</div>
      <p data-score class="font-mono text-5xl leading-none font-black tabular-nums sm:text-6xl">0</p>
      <p class="mt-2 mb-4 text-sm text-slate-400">${improved?.score ? '<span class="rounded-full bg-neon-gold/15 px-3 py-1 text-xs font-bold tracking-wider text-neon-gold uppercase">New best</span>' : `Best ${(best || 0).toLocaleString()}`}</p>
    </div>
    <div class="relative min-h-0 flex-1 overflow-y-auto px-5 pb-5 sm:px-7" style="mask-image:linear-gradient(to bottom, #000 calc(100% - 18px), transparent);-webkit-mask-image:linear-gradient(to bottom, #000 calc(100% - 18px), transparent)">
      ${tiles.length ? `<dl class="grid gap-2 ${tiles.length % 3 === 0 ? 'grid-cols-3' : 'grid-cols-2'}">${tiles.map(([label, value], index) => `<div class="${tiles.length % 3 !== 0 && tiles.length % 2 === 1 && index === tiles.length - 1 ? 'col-span-2 ' : ''}rounded-2xl border border-white/5 bg-black/30 px-3.5 py-2.5"><dt class="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">${esc(label)}</dt><dd class="mt-0.5 font-mono text-xl font-black">${esc(value)}</dd></div>`).join('')}</dl>` : ''}
      ${notes.length ? `<dl class="mt-2 space-y-2">${notes.map(([label, value]) => `<div class="rounded-2xl border border-white/5 bg-black/20 px-3.5 py-2.5"><dt class="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">${esc(label)}</dt><dd class="mt-0.5 text-sm leading-snug text-slate-200">${esc(value)}</dd></div>`).join('')}</dl>` : ''}
      ${review.length ? `<div class="mt-4"><p class="mb-2 text-[11px] font-bold tracking-widest text-slate-400 uppercase">Worth another look &middot; ${review.length}</p><ul class="space-y-2 text-sm">${review.map(item => `<li class="rounded-2xl border border-white/5 border-l-neon-pink/70 bg-black/30 px-3.5 py-2.5" style="border-left-width:3px"><span class="text-slate-300">${esc(item.q)}</span> <span class="text-slate-500">&rarr;</span> <code class="font-bold text-neon-cyan">${esc(item.a)}</code>${item.note ? `<p class="mt-1 text-xs leading-snug text-slate-500">${esc(item.note)}</p>` : ''}</li>`).join('')}</ul></div>` : ''}
    </div>
    <div class="relative grid shrink-0 grid-cols-2 gap-2 border-t border-white/10 bg-void-900/95 p-3 sm:p-4">
      ${hasNext && stars > 0 ? '<button data-act="next" class="col-span-2 rounded-2xl bg-neon-cyan px-4 py-3.5 text-lg font-black text-void-950 shadow-[0_0_24px_rgba(94,242,255,0.35)] active:scale-[0.98] hover:brightness-110">Next game &rarr;</button>' : ''}
      <button data-act="retry" class="rounded-2xl border border-white/15 bg-white/5 px-4 py-3 font-semibold active:scale-[0.98] hover:bg-white/10">Retry <kbd class="ml-1 hidden rounded bg-white/10 px-1.5 text-xs sm:inline">R</kbd></button>
      <button data-act="map" class="rounded-2xl border border-white/15 bg-white/5 px-4 py-3 font-semibold active:scale-[0.98] hover:bg-white/10">Map</button>
    </div>
  </div>
</div>`);
            el.append(overlay);
            cameo.show(won ? (stars === 3 ? 'flawless' : 'win') : 'fail', { where: 'corner', force: true, delay: 700 + stars * 380 });
            const starBox = overlay.querySelector('[data-stars]');
            // The score counts up while the stars arrive.
            const scoreEl = overlay.querySelector('[data-score]');
            const countStart = performance.now();
            const countUp = now => {
                const part = Math.min(1, (now - countStart) / 900);
                scoreEl.textContent = Math.round(score * (1 - (1 - part) ** 3)).toLocaleString();
                if (part < 1 && scoreEl.isConnected) requestAnimationFrame(countUp);
            };
            requestAnimationFrame(countUp);
            for (let index = 0; index < stars; index++) {
                setTimeout(() => {
                    starBox.innerHTML = starsHtml(index + 1, 3, 'text-5xl sm:text-6xl');
                    starBox.children[index].animate([{ transform: 'scale(2.2) rotate(-30deg)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], { duration: 380, easing: 'cubic-bezier(.2,1.5,.4,1)' });
                    sfx.star(index);
                    const { x, y } = fx.center(starBox.children[index]);
                    fx.burst(x, y, { count: 18, colors: ['#ffd24a', '#fff3b0'], speed: 220, gravity: 120 });
                }, 450 + index * 380);
            }
            if (won) {
                sfx.win();
                if (stars === 3) setTimeout(() => fx.confetti(), 1500);
            } else {
                sfx.lose();
            }
            return new Promise(resolve => {
                overlay.addEventListener('click', event => {
                    const act = event.target.closest('[data-act]')?.dataset.act;
                    if (act) resolve(act);
                });
                shell.resolveResults = resolve;
                (overlay.querySelector('[data-act="next"]') || overlay.querySelector('[data-act="retry"]')).focus();
            });
        },
        destroy() {
            document.removeEventListener('keydown', onKey, true);
            cameo.clear();
            el.remove();
        }
    };

    function onKey(event) {
        if (event.key === 'Escape') {
            event.preventDefault();
            if (shell.over) return shell.resolveResults?.('map');
            shell.paused ? shell.resume() : shell.pause();
        } else if (shell.over && (event.key === 'r' || event.key === 'R') && document.activeElement?.tagName !== 'INPUT') {
            shell.resolveResults?.('retry');
        }
    }
    document.addEventListener('keydown', onKey, true);
    el.addEventListener('click', event => {
        const act = event.target.closest('[data-act]')?.dataset.act;
        if (act === 'pause') shell.pause();
        if (act === 'resume') shell.resume();
        if (act === 'retry' && !shell.over) shell.onRetry?.();
        if (act === 'quit') shell.onQuit?.();
    });
    window.addEventListener('blur', () => !window.__autotest && shell.pause(), { once: true });
    return shell;
}
