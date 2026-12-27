// The workshop: a chapter's building exercise. The learner puts real classes on a real page (the ramen shop in
// data/build.js) one step at a time, by typing them or tapping chips, and watches the page change as they go.
// Whatever passed stays on the page, so chapter by chapter the whole site gets built.
// Checking is done in a second, hidden copy of the page: the typed classes and the model answer are both put
// on the target at five screen widths, one inside each breakpoint band, and every computed style is compared. So p-6 passes where px-6 py-6 was
// expected, and a typo or a class that changes something else does not.
import { h, esc } from './core/ui.js';
import { sfx } from './core/sfx.js';
import { fx } from './core/fx.js';
import { cameo } from './core/cameo.js';
import { state, save } from './core/state.js';
import { tokensOf, findRule } from './core/tw.js';
import { createSandbox, setScene, applyValues, elements, resize, settled } from './core/sandbox.js';
import { BUILDS, page, stepsUpTo } from '../data/build.js';

const WIDTHS = [390, 700, 800, 1100, 1300]; // the widths an answer is judged at: one inside every breakpoint band
const SIZES = { phone: 390, laptop: 1024 }; // the widths the preview can show
const PLAIN = /^(sm|md|lg|xl|2xl|max-(sm|md|lg|xl|2xl)|min-\[[^\]]+\]|max-\[[^\]]+\])$/;
// Classes whose variants only show in a state (hover, focus, a setting): they cannot be read from a page at
// rest, so they have to be present as written.
const stateful = token => token.split(':').slice(0, -1).some(variant => !PLAIN.test(variant));
const shuffle = list => list.map(item => [Math.random(), item]).sort((a, b) => a[0] - b[0]).map(pair => pair[1]);

// The classes on every target once the given steps are done: what the learner typed, or the model answer.
function classMap(steps) {
    const map = {};
    for (const step of steps) map[step.t] = `${map[step.t] || ''} ${state.build?.[step.id] || step.answer}`.trim();
    return map;
}
const sceneOf = map => page((t, given = '') => `data-t="${t}" class="${`${given} ${map[t] || ''}`.trim()}"`);

// The finished page as a file that works on its own.
export function exportHtml(chapters) {
    const map = classMap(stepsUpTo(chapters));
    const body = page((t, given = '') => `class="${`${given} ${map[t] || ''}`.trim()}"`, location.origin);
    return `<!doctype html>\n<html lang="en">\n<head>\n  <meta charset="utf-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1">\n  <title>Maneki Ramen</title>\n  <script src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4"></script>\n</head>\n<body>\n${body}\n</body>\n</html>\n`;
}

export function runBuild(root, chapters, chapterIndex) {
    const chapter = chapters[chapterIndex];
    const build = BUILDS[chapter.id];
    const before = stepsUpTo(chapters, chapter.id);
    const steps = build.steps.map(([t, answer, say, decoys], index) => ({ id: `${chapter.id}-${index + 1}`, t, answer, say, decoys }));
    state.build ||= {};
    let index = Math.max(0, steps.findIndex(step => !state.build[step.id]));
    if (steps.every(step => state.build[step.id])) index = 0;
    let size = matchMedia('(min-width: 1024px)').matches ? 'laptop' : 'phone';
    let busy = false;
    let misses = 0;

    const el = h(`
<section class="absolute inset-0 z-30 flex flex-col bg-void-950">
  <header class="flex shrink-0 items-center gap-2.5 border-b border-white/10 bg-void-900/95 px-3 pt-[max(0.5rem,env(safe-area-inset-top))] pb-2 sm:gap-3 sm:px-4">
    <div class="grid size-9 shrink-0 place-items-center rounded-xl font-display text-base font-black text-void-950" style="background:${chapter.color}">${chapterIndex + 1}</div>
    <div class="min-w-0 flex-1">
      <h2 class="truncate text-base leading-tight font-bold">${esc(build.title)}</h2>
      <div class="mt-1 flex items-center gap-2">
        <div data-dots class="flex gap-1"></div>
        <span class="truncate text-[10px] font-bold tracking-[0.2em] text-slate-500 uppercase">Workshop &middot; Maneki Ramen</span>
      </div>
    </div>
    <div class="flex shrink-0 overflow-hidden rounded-xl border border-white/15 text-sm font-bold">
      <button data-size="phone" aria-label="Phone width" class="h-10 px-3 outline-0">&#128241;</button>
      <button data-size="laptop" aria-label="Laptop width" class="h-10 px-3 outline-0">&#128187;</button>
    </div>
    <button data-act="close" aria-label="Close workshop" class="grid size-10 shrink-0 place-items-center rounded-xl border border-white/15 text-slate-300 hover:bg-white/10">&#10005;</button>
  </header>
  <div class="flex min-h-0 flex-1 flex-col lg:flex-row">
    <div data-stage class="relative min-h-0 flex-1 overflow-hidden bg-[radial-gradient(ellipse_at_50%_0%,#1b1b3d,#0b0b1a_70%)] lg:flex-[1.5]">
      <div data-frame class="absolute left-1/2 origin-top overflow-hidden"></div>
      <div data-spot class="pointer-events-none absolute rounded-lg opacity-0 transition-[left,top,width,height,opacity] duration-200" style="box-shadow:0 0 0 100vmax rgba(5,5,20,0.62)">
        <span data-spotlabel class="absolute rounded-md bg-fuchsia-500 px-2 py-0.5 text-[11px] font-black tracking-wide whitespace-nowrap text-white"></span>
      </div>
      <span data-width class="pointer-events-none absolute right-2 bottom-2 rounded-md bg-black/70 px-2 py-0.5 font-mono text-[11px] text-slate-300"></span>
    </div>
    <div class="flex shrink-0 flex-col gap-2.5 border-t border-white/10 bg-void-900 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:p-4 lg:w-[26rem] lg:shrink-0 lg:justify-center lg:gap-4 lg:border-t-0 lg:border-l lg:pb-4">
      <div data-panel class="flex min-h-0 flex-col gap-2.5"></div>
      <div data-footer class="flex shrink-0 items-center gap-2">
        <button data-act="hint" class="h-12 rounded-xl border border-white/15 px-4 font-semibold hover:bg-white/10">Hint</button>
        <p data-say class="min-w-0 flex-1 text-xs leading-snug text-slate-400 sm:text-sm"></p>
        <button data-act="check" class="h-12 shrink-0 rounded-xl px-6 font-black text-void-950 hover:brightness-110 disabled:opacity-40" style="background:${chapter.color}">Check</button>
      </div>
    </div>
  </div>
  <div data-judge class="pointer-events-none absolute top-0 left-0 size-0 overflow-hidden opacity-0" aria-hidden="true"></div>
</section>`);
    root.append(el);
    const $ = selector => el.querySelector(selector);
    const stage = $('[data-stage]');
    const frame = $('[data-frame]');
    const panel = $('[data-panel]');
    const preview = createSandbox(frame, { w: SIZES.phone, h: 600 });
    const judgeBox = createSandbox($('[data-judge]'), { w: 390, h: 800 });

    return new Promise(resolve => {
        const typed = () => panel.querySelector('[data-input]')?.value || '';
        const baseMap = () => classMap([...before, ...steps.slice(0, index)]);

        let scale = 1;
        function fit() {
            const width = SIZES[size];
            const phone = size === 'phone';
            const gap = 14;
            scale = Math.min(1, (stage.clientWidth - gap * 2) / width);
            const room = Math.max(160, stage.clientHeight - gap * 2);
            frame.style.top = `${gap}px`;
            frame.style.transform = `translateX(-50%) scale(${scale})`;
            frame.style.borderRadius = phone ? '26px' : '10px';
            frame.style.boxShadow = `0 0 0 ${phone ? 7 : 3}px #26264a, 0 24px 60px rgba(0,0,0,0.65)`;
            resize(preview, { w: width, h: Math.floor(room / scale) });
            $('[data-width]').textContent = `${phone ? 'Phone' : 'Laptop'} \u00b7 ${width}px`;
            el.querySelectorAll('[data-size]').forEach(button => {
                button.style.background = button.dataset.size === size ? 'rgba(255,255,255,0.15)' : '';
            });
        }

        // A dimmed veil with a hole over the part being styled, followed every frame: the page changes as you type.
        const spot = $('[data-spot]');
        const spotLabel = $('[data-spotlabel]');
        let frameId = 0;
        function follow() {
            frameId = requestAnimationFrame(follow);
            const step = steps[index];
            const nodes = step && preview.doc ? elements(preview, step.t).filter(node => node.isConnected) : [];
            if (!nodes.length) {
                spot.style.opacity = '0';
                return;
            }
            const view = frame.getBoundingClientRect();
            const base = stage.getBoundingClientRect();
            let left = Infinity;
            let top = Infinity;
            let right = -Infinity;
            let bottom = -Infinity;
            for (const node of nodes) {
                const box = node.getBoundingClientRect();
                if (!box.width && !box.height) continue;
                left = Math.min(left, view.left + box.left * scale);
                top = Math.min(top, view.top + box.top * scale);
                right = Math.max(right, view.left + box.right * scale);
                bottom = Math.max(bottom, view.top + box.bottom * scale);
            }
            left = Math.max(left - 4, view.left);
            top = Math.max(top - 4, view.top);
            right = Math.min(right + 4, view.right);
            bottom = Math.min(bottom + 4, view.bottom);
            if (!(right > left && bottom > top)) {
                spot.style.opacity = '0';
                return;
            }
            Object.assign(spot.style, { opacity: '1', left: `${left - base.left}px`, top: `${top - base.top}px`, width: `${right - left}px`, height: `${bottom - top}px` });
            spotLabel.textContent = `${step.t}${nodes.length > 1 ? ` \u00d7 ${nodes.length}` : ''}`;
            const beside = base.right - right > 120;
            Object.assign(spotLabel.style, beside ? { left: 'calc(100% + 6px)', top: '0px', bottom: '' } : top - base.top > 26 ? { left: '0px', top: '-24px', bottom: '' } : { left: '0px', top: '', bottom: '-24px' });
        }

        function showTarget() {
            const nodes = elements(preview, steps[index]?.t);
            preview.doc.querySelectorAll('[data-now]').forEach(node => node.removeAttribute('data-now'));
            nodes.forEach(node => node.setAttribute('data-now', ''));
            // The page is still being styled when a step opens, so put the target in view now and again once it settles.
            const scroll = () => {
                const scroller = preview.doc?.scrollingElement;
                if (!nodes[0]?.isConnected || !scroller) return;
                const box = nodes[0].getBoundingClientRect();
                const room = preview.win.innerHeight;
                scroller.scrollTop += box.height < room - 80 ? box.top - (room - box.height) / 2 : box.top - 56;
            };
            scroll();
            setTimeout(scroll, 200);
            setTimeout(scroll, 700);
        }

        function apply() {
            const step = steps[index];
            if (!step) return;
            applyValues(preview, { [step.t]: typed() });
            const code = panel.querySelector('[data-code]');
            const base = elements(preview, step.t)[0]?.dataset.base || '';
            if (code) code.textContent = base ? `already on it: ${base}` : 'nothing on it yet';
            panel.querySelectorAll('[data-chip]').forEach(chip => {
                const on = tokensOf(typed()).includes(chip.dataset.chip);
                chip.style.background = on ? chapter.color : '';
                chip.style.color = on ? '#0b0b1a' : '';
            });
        }

        function render() {
            const step = steps[index];
            misses = 0;
            setScene(preview, sceneOf(baseMap()));
            if (!preview.doc.getElementById('now-style')) {
                const style = preview.doc.createElement('style');
                style.id = 'now-style';
                style.textContent = '[data-now]{outline:2px dashed #ff4fd8 !important;outline-offset:3px !important}';
                preview.doc.head.append(style);
            }
            $('[data-dots]').innerHTML = steps.map((item, at) => `<span class="size-2 rounded-full" style="background:${state.build[item.id] ? chapter.color : at === index ? '#ffffff' : 'rgba(255,255,255,0.18)'}"></span>`).join('');
            $('[data-footer]').classList.toggle('hidden', !step);
            say('');
            if (!step) return renderDone();
            // A step about wider screens is shown on the wider screen.
            const wide = /(^|\s)(md|lg|xl|2xl):/.test(step.answer);
            if (wide && size !== 'laptop') {
                size = 'laptop';
                fit();
            }
            const count = elements(preview, step.t).length;
            const chips = shuffle([...new Set([...tokensOf(step.answer), ...step.decoys])]);
            panel.innerHTML = `
<div>
  <p class="text-[11px] font-bold tracking-widest uppercase" style="color:${chapter.color}">Step ${index + 1} of ${steps.length}</p>
  <p class="mt-1 text-[15px] leading-snug font-medium text-slate-100 sm:text-base">${esc(step.say)}</p>
</div>
<label class="block rounded-xl border border-white/15 bg-black/40 px-3 py-1.5 focus-within:border-white/40">
  <span data-code class="block truncate font-mono text-[11px] leading-5 text-slate-500"></span>
  <input data-input type="text" value="${esc(state.build[step.id] || '')}" placeholder="type classes, or tap them below" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false" aria-label="Classes for this part of the page" class="block h-9 w-full bg-transparent font-mono text-base text-white outline-0 placeholder:text-slate-600">
</label>
<div class="flex flex-wrap content-start gap-1.5">${chips.map(chip => `<button data-chip="${esc(chip)}" class="h-9 rounded-lg border border-white/15 px-2.5 font-mono text-[13px] outline-0 active:scale-95">${esc(chip)}</button>`).join('')}</div>`;
            apply();
            showTarget();
            if (!matchMedia('(pointer: coarse)').matches) panel.querySelector('[data-input]').focus();
        }

        function renderDone() {
            preview.doc.querySelectorAll('[data-now]').forEach(node => node.removeAttribute('data-now'));
            preview.doc.scrollingElement.scrollTop = 0;
            const last = chapterIndex === chapters.length - 1;
            panel.innerHTML = `
<div class="flex items-start gap-3">
  <img src="/art/cameo-cat.webp" alt="" class="size-16 shrink-0 object-contain">
  <div><p class="text-lg font-black">${last ? 'The page is finished.' : 'That part is built.'}</p>
  <p class="mt-0.5 text-sm leading-snug text-slate-300">${last ? 'Every class on Maneki Ramen is one you put there. Copy the file out and open it anywhere: it is a real web page.' : 'Chef Maneki approves. Scroll the page: everything you have built so far is on it.'}</p></div>
</div>
<div class="grid gap-2">
  <button data-act="copy" class="h-11 rounded-xl border border-white/20 font-bold hover:bg-white/10">Copy the page as HTML</button>
  <div class="grid grid-cols-2 gap-2">
    <button data-act="again" class="h-11 rounded-xl border border-white/20 font-bold hover:bg-white/10">Do it again</button>
    <button data-act="close" class="h-11 rounded-xl font-black text-void-950" style="background:${chapter.color}">Back to the map</button>
  </div>
</div>
<p data-say-done class="min-h-5 text-sm text-slate-400"></p>`;
        }

        const say = (html, tone = 'text-slate-400') => {
            const node = panel.querySelector('[data-say-done]') || $('[data-say]');
            node.className = `${node.hasAttribute('data-say-done') ? 'min-h-5 text-sm' : 'min-w-0 flex-1 text-xs leading-snug sm:text-sm'} ${tone}`;
            node.innerHTML = html;
        };

        // Every computed style of the target, at each width.
        async function snapshot(step, classes) {
            setScene(judgeBox, sceneOf(baseMap()));
            applyValues(judgeBox, { [step.t]: classes });
            await settled(judgeBox, classes, 900);
            const shots = [];
            for (const width of WIDTHS) {
                resize(judgeBox, { w: width, h: 800 });
                for (const node of elements(judgeBox, step.t)) {
                    const style = judgeBox.win.getComputedStyle(node);
                    const values = {};
                    for (const name of style) if (!name.startsWith('--')) values[name] = style.getPropertyValue(name);
                    shots.push(values);
                }
            }
            return shots;
        }

        async function judge(step, classes) {
            const tokens = tokensOf(classes);
            if (!tokens.length) return { ok: false, say: 'Nothing on it yet. Type a class or tap a chip.' };
            const mine = await snapshot(step, classes);
            const unknown = tokens.filter(token => !findRule(token, judgeBox.doc));
            if (unknown.length) return { ok: false, say: `Tailwind does not know <code class="text-neon-pink">${esc(unknown[0])}</code>. It made no CSS for it.` };
            const theirs = await snapshot(step, step.answer);
            const differs = new Set();
            theirs.forEach((values, at) => {
                for (const name in values) if (values[name] !== mine[at]?.[name]) differs.add(name);
            });
            const needed = tokensOf(step.answer).filter(stateful).filter(token => !tokens.includes(token));
            if (!differs.size && !needed.length) return { ok: true };
            if (!differs.size) {
                const variant = needed[0].split(':').slice(0, -1).join(':');
                return { ok: false, say: `It looks right standing still, but this step is about a state. Something is missing for <code class="text-neon-gold">${esc(variant)}:</code>` };
            }
            // Name what is still off, shortest names first: they are the readable ones (color, not border-block-end-color).
            const names = [...differs].filter(name => !/^(inline-size|block-size|perspective-origin|transform-origin|width|height)$/.test(name) && !/block|inline/.test(name)).sort((a, b) => a.length - b.length).slice(0, 3);
            return { ok: false, say: `Not yet. Still different from the brief: <b class="text-white">${esc((names.length ? names : [...differs].slice(0, 2)).join(', '))}</b>.` };
        }

        async function check() {
            const step = steps[index];
            if (busy || !step) return;
            busy = true;
            $('[data-act="check"]').disabled = true;
            say('Checking on a phone, a tablet and a laptop&hellip;');
            const result = await judge(step, typed());
            busy = false;
            $('[data-act="check"]').disabled = false;
            if (!el.isConnected) return;
            if (result.ok) {
                state.build[step.id] = tokensOf(typed()).join(' ');
                sfx.perfect();
                const { x, y } = fx.center(stage);
                fx.burst(x, y, { count: 30, colors: [chapter.color, '#ffffff', '#ffd24a'] });
                index++;
                if (index >= steps.length) {
                    state.built = { ...state.built, [chapter.id]: true };
                    fx.confetti(120);
                    sfx.win();
                    cameo.show('flawless', { force: true, delay: 400 });
                }
                save();
                render();
            } else {
                misses++;
                sfx.miss();
                fx.shake(panel.querySelector('[data-input]'), 6);
                say(result.say, 'text-neon-pink');
            }
        }

        function hint() {
            const step = steps[index];
            if (!step) return;
            const need = tokensOf(step.answer);
            const have = tokensOf(typed());
            const next = need.find(token => !have.includes(token));
            misses++;
            say(misses < 2 || !next ? `It takes ${need.length} class${need.length === 1 ? '' : 'es'}. The pink dashed outline on the page is the part you are styling.` : `One of them is <code class="text-neon-gold">${esc(next)}</code>.`, 'text-neon-gold');
        }

        function close() {
            document.removeEventListener('keydown', onKey, true);
            window.removeEventListener('resize', fit);
            cancelAnimationFrame(frameId);
            el.remove();
            resolve(steps.every(step => state.build[step.id]) ? 'done' : 'closed');
        }

        const onKey = event => {
            if (event.key === 'Escape') {
                event.preventDefault();
                event.stopPropagation();
                close();
            } else if (event.key === 'Enter' && steps[index]) {
                event.preventDefault();
                event.stopPropagation();
                check();
            } else {
                event.stopPropagation();   // typing here must not drive the map behind
            }
        };
        document.addEventListener('keydown', onKey, true);
        window.addEventListener('resize', fit);
        el.addEventListener('input', event => event.target.matches('[data-input]') && apply());
        el.addEventListener('click', async event => {
            const chip = event.target.closest('[data-chip]');
            const act = event.target.closest('[data-act]')?.dataset.act;
            const sized = event.target.closest('[data-size]');
            if (chip) {
                const input = panel.querySelector('[data-input]');
                const tokens = tokensOf(input.value);
                const at = tokens.indexOf(chip.dataset.chip);
                if (at === -1) tokens.push(chip.dataset.chip);
                else tokens.splice(at, 1);
                input.value = tokens.join(' ');
                sfx.click();
                apply();
            } else if (sized) {
                size = sized.dataset.size;
                fit();
                showTarget();
            } else if (act === 'check') check();
            else if (act === 'hint') hint();
            else if (act === 'close') close();
            else if (act === 'again') {
                steps.forEach(step => delete state.build[step.id]);
                save();
                index = 0;
                render();
            } else if (act === 'copy') {
                const html = exportHtml(chapters);
                try {
                    await navigator.clipboard.writeText(html);
                    say(`Copied: ${html.length.toLocaleString()} characters of HTML. Paste it into a file called index.html and open it.`, 'text-neon-lime');
                } catch {
                    say('This browser would not let the page be copied.', 'text-neon-pink');
                }
            }
        });

        Promise.all([preview.ready, judgeBox.ready]).then(() => {
            if (!el.isConnected) return;
            fit();
            render();
            follow();
        });
        // For the self-test: the judge and the steps.
        el.__build = { steps, judge, goto: at => ((index = at), render()), check, setTyped: text => ((panel.querySelector('[data-input]').value = text), apply()) };
    });
}
