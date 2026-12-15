// Tank Fit: a tank has to drive through a gate in a wall, and the gate is exactly as wide as the tank should be.
// The size classes are put on a real tank inside a real lane (or two lanes of different widths), so fractions, caps
// and floors behave as they do on a page, and the result is measured, not worked out in the game's head. Eight levels
// go from w-N to fractions, then w-full with max-w and min-w across two lane widths, then size-N with a height gate.
import { esc } from '../core/ui.js';
import { fx } from '../core/fx.js';
import { sfx } from '../core/sfx.js';
import { precompile, tokensOf } from '../core/tw.js';
import { createRain } from '../core/rain.js';
import { LEVELS, LINES } from '../../data/tankfit.js';

export const meta = { stats: [{ id: 'score', label: 'Score' }, { id: 'streak', label: 'Streak' }, { id: 'lives', label: 'Lives' }] };

const LIVES = 3;
const TANK = 'grid min-h-10 place-items-center rounded-lg border-2 border-lime-200/70 bg-linear-to-b from-lime-400 to-lime-700 text-2xl shadow-lg';
const pick = list => list[Math.floor(Math.random() * list.length)];

export default async function tankfit(shell, game, api) {
    shell.body.innerHTML = `
<div data-root class="relative h-full overflow-hidden select-none">
  <div data-sky class="absolute inset-0"></div>
  <div class="absolute inset-0 bg-void-950/60"></div>
  <div class="relative mx-auto flex h-full max-w-3xl flex-col gap-2 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:gap-3 sm:p-5">
    <div class="shrink-0 rounded-2xl border border-white/10 bg-void-900/80 px-4 py-2.5 backdrop-blur">
      <p data-count class="text-xs font-bold tracking-[0.2em] text-neon-lime uppercase"></p>
      <p data-rule class="mt-1 text-[15px] leading-snug font-medium text-slate-100 sm:text-base"></p>
    </div>
    <div data-stage class="relative min-h-40 flex-1 overflow-y-auto overflow-x-hidden rounded-2xl bg-black/30 p-2 ring-1 ring-white/15">
      <div data-lanes class="flex min-h-full flex-col justify-center gap-3"></div>
      <div data-verdict class="mt-2 hidden rounded-xl bg-black/80 px-3 py-2 text-sm leading-snug text-slate-200"></div>
    </div>
    <div class="shrink-0 rounded-2xl border border-white/10 bg-void-900/80 p-3 backdrop-blur">
      <div data-choices class="grid grid-cols-2 gap-2"></div>
      <button data-continue class="hidden h-12 w-full rounded-xl bg-neon-lime font-display text-base font-black tracking-wide text-void-950 outline-0 active:scale-[0.98]">NEXT GATE</button>
    </div>
  </div>
</div>`;
    const $ = selector => shell.body.querySelector(selector);
    const stage = $('[data-stage]');
    const lanes = $('[data-lanes]');
    const choices = $('[data-choices]');
    const verdict = $('[data-verdict]');
    const continueButton = $('[data-continue]');
    const sky = createRain($('[data-sky]'), { url: '/art/game-sling.webp', still: true, rain: 0.7, drops: 0.25 });
    const { holder } = await precompile(LEVELS.flatMap(level => level.choices.flatMap(choice => tokensOf(choice))));

    let score = 0;
    let streak = 0;
    let bestStreak = 0;
    let lives = LIVES;
    let cleared = 0;
    let levelIndex = -1;
    let level = null;
    let scale = 1;
    let busy = true;
    let ended = false;
    let finished = null;
    const review = [];
    const timers = [];
    const after = (ms, fn) => timers.push(setTimeout(fn, ms));
    const live = () => level && !busy && !ended && !shell.paused && !shell.over;

    function updateStats() {
        shell.stat('score', score.toLocaleString());
        shell.stat('streak', `${streak}`);
        shell.stat('lives', Array.from({ length: LIVES }, (_, index) => `<span class="${index < lives ? 'text-neon-pink' : 'text-white/15'}">&#9829;</span>`).join(''));
    }

    // One lane in real pixels, shrunk to fit the stage as a whole: the wall with its gate under the tank.
    function laneHtml(lane, index, classes = '') {
        const side = (lane.w - lane.gate) / 2;
        const height = level.gh || 20;
        return `
<div class="mx-auto" style="width:${lane.w * scale}px">
  <p class="mb-1 text-xs font-semibold text-slate-400">${level.lanes.length > 1 ? `Lane ${index + 1}: ` : ''}lane ${lane.w}px, gate <span class="font-bold text-neon-lime">${lane.gate}px</span></p>
  <div style="width:${lane.w}px;zoom:${scale}">
    <div data-lane style="width:${lane.w}px"><div data-tank class="${TANK} ${classes} mx-auto">&#128737;&#65039;</div></div>
    <div class="mt-2 flex" style="width:${lane.w}px;height:${height}px"><div class="rounded-sm bg-slate-500" style="width:${side}px"></div><div class="flex-1 border-x-2 border-dashed border-neon-lime/60"></div><div class="rounded-sm bg-slate-500" style="width:${side}px"></div></div>
  </div>
</div>`;
    }

    function nextLevel() {
        if (ended) return;
        levelIndex++;
        if (levelIndex >= LEVELS.length || lives <= 0) return finish();
        level = LEVELS[levelIndex];
        busy = false;
        verdict.classList.add('hidden');
        continueButton.classList.add('hidden');
        choices.classList.remove('hidden');
        const widest = Math.max(...level.lanes.map(lane => lane.w));
        scale = Math.min(1, (stage.clientWidth - 24) / widest);
        $('[data-count]').textContent = `Gate ${levelIndex + 1} of ${LEVELS.length}`;
        $('[data-rule]').textContent = level.gh
            ? `Fit the tank through the ${level.lanes[0].gate}px by ${level.gh}px gate, exactly.`
            : level.lanes.length > 1 ? 'One tank, two lanes of different widths. Fit the gate in both, exactly.' : `Make the tank exactly ${level.lanes[0].gate}px wide to fit the gate.`;
        lanes.innerHTML = level.lanes.map((lane, index) => laneHtml(lane, index)).join('');
        choices.innerHTML = level.choices.map(choice => `<button data-choice="${esc(choice)}" class="min-h-14 rounded-xl border border-white/15 bg-black/30 px-2 py-2 font-mono text-[13px] leading-snug break-all outline-0 active:scale-[0.97]">${esc(choice)}</button>`).join('');
        updateStats();
        sfx.whoosh();
    }

    // The classes go on the real tank in each lane; its size is read back off the page.
    function sizes(classes) {
        lanes.innerHTML = level.lanes.map((lane, index) => laneHtml(lane, index, classes)).join('');
        return [...lanes.querySelectorAll('[data-tank]')].map(tank => {
            const box = tank.getBoundingClientRect();
            return { w: box.width / scale, h: box.height / scale };
        });
    }
    const fits = (measured, lane) => Math.abs(measured.w - lane.gate) <= 1 && (!level.gh || Math.abs(measured.h - level.gh) <= 1);

    function choose(classes) {
        if (!live()) return;
        busy = true;
        const measured = sizes(classes);
        const ok = level.lanes.every((lane, index) => fits(measured[index], lane));
        choices.querySelectorAll('[data-choice]').forEach(button => {
            button.disabled = true;
            const mine = button.dataset.choice === classes;
            button.style.opacity = mine || button.dataset.choice === level.answer ? '1' : '0.4';
            button.style.borderColor = button.dataset.choice === level.answer ? '#b6ff4a' : mine ? '#ff4fd8' : '';
        });
        const facts = level.lanes.map((lane, index) => {
            const got = measured[index];
            const gap = Math.round(got.w - lane.gate);
            const word = Math.abs(gap) <= 1 ? 'fits' : gap > 0 ? `${gap}px too wide` : `${-gap}px too narrow`;
            const height = level.gh ? `, ${Math.round(got.h)}px tall${Math.abs(got.h - level.gh) <= 1 ? '' : ' (needs ' + level.gh + ')'}` : '';
            return `<span class="rounded-md px-1.5 py-0.5 text-xs font-bold ${Math.abs(gap) <= 1 && (!level.gh || Math.abs(got.h - level.gh) <= 1) ? 'bg-neon-lime/20 text-neon-lime' : 'bg-neon-pink/20 text-neon-pink'}">${level.lanes.length > 1 ? `Lane ${index + 1}: ` : ''}${Math.round(got.w)}px wide${height}, ${word}</span>`;
        }).join(' ');
        const tank = lanes.querySelector('[data-tank]');
        const center = fx.center(tank);
        if (ok) {
            streak++;
            bestStreak = Math.max(bestStreak, streak);
            cleared++;
            const gained = 150 + Math.min(streak - 1, 5) * 30;
            score += gained;
            sfx.hit(Math.min(streak, 7));
            fx.burst(center.x, center.y, { count: 30, colors: ['#b6ff4a', '#ffffff', '#ffd24a'] });
            fx.text(center.x, center.y - 36, `+${gained}`, '#b6ff4a', 28, 0.9);
            shell.bump('score');
            shell.bump('streak');
            lanes.querySelectorAll('[data-tank]').forEach(node => node.animate([{ translate: '0 0' }, { translate: '0 42px' }], { duration: 600, easing: 'ease-in', fill: 'forwards' }));
            verdict.innerHTML = `<b class="text-neon-lime">${esc(pick(LINES.good))}</b> <code class="font-bold text-neon-cyan">${esc(classes)}</code><div class="mt-1 flex flex-wrap gap-1">${facts}</div><p class="mt-1 text-xs text-slate-300">${esc(level.teach)}</p>`;
        } else {
            streak = 0;
            lives--;
            sfx.hurt();
            fx.shake(stage, 10);
            shell.bump('lives');
            lanes.querySelectorAll('[data-tank]').forEach(node => node.animate([{ translate: '0 0' }, { translate: '0 14px' }, { translate: '0 4px' }, { translate: '0 12px' }], { duration: 450, easing: 'ease-out', fill: 'forwards' }));
            const why = level.why?.[classes] ? `${level.why[classes]} ` : '';
            review.push({ q: level.lanes.map(lane => `lane ${lane.w}px, gate ${lane.gate}px`).join(' and ') + (level.gh ? `, ${level.gh}px tall` : ''), a: level.answer, note: `You chose ${classes}. ${why}${level.teach}` });
            verdict.innerHTML = `<b class="text-neon-pink">${esc(pick(LINES.bad))}</b> <code class="font-bold text-neon-cyan">${esc(classes)}</code><div class="mt-1 flex flex-wrap gap-1">${facts}</div><p class="mt-1 text-xs text-slate-300">${esc(why)}The answer was <code class="text-neon-lime">${esc(level.answer)}</code>. ${esc(level.teach)}</p>`;
        }
        verdict.classList.remove('hidden');
        stage.scrollTo?.({ top: stage.scrollHeight, behavior: 'smooth' });
        updateStats();
        after(800, () => {
            if (ended) return;
            choices.classList.add('hidden');
            continueButton.classList.remove('hidden');
        });
    }

    const onClick = event => {
        const button = event.target.closest('[data-choice]');
        if (button) choose(button.dataset.choice);
        else if (event.target.closest('[data-continue]') && !continueButton.classList.contains('hidden') && !ended) {
            continueButton.classList.add('hidden');
            nextLevel();
        }
    };
    shell.body.addEventListener('click', onClick);

    api.test?.({
        current: () => (live() ? { answer: level.answer } : null),
        choose,
        next: () => {
            if (!continueButton.classList.contains('hidden')) {
                continueButton.classList.add('hidden');
                nextLevel();
            }
        }
    });

    function finish() {
        if (ended) return;
        ended = true;
        const survived = lives > 0;
        const stars = survived && lives === LIVES ? 3 : survived ? 2 : cleared >= 4 ? 1 : 0;
        finished({
            won: stars > 0, score, stars,
            lines: [['Gates cleared', `${cleared} / ${LEVELS.length}`], ['Scrapes', `${LIVES - Math.max(0, lives)}`], ['Best streak', `${bestStreak}`], ['Lives left', `${Math.max(0, lives)} / ${LIVES}`], ['Stars', 'finish: 2 · no scrapes: 3']],
            review
        });
    }

    shell.onCleanup = () => {
        timers.forEach(clearTimeout);
        sky.destroy();
        holder.remove();
    };

    const done = new Promise(resolve => {
        finished = resolve;
    });
    updateStats();
    await shell.countdown();
    if (shell.destroyed) return done;
    nextLevel();
    return done;
}

export async function bot(hooks) {
    const current = hooks.current();
    if (current) hooks.choose(current.answer);
    else hooks.next();
}
