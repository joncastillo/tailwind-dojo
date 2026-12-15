// Summit Smash: the climber needs the ice block above his head hidden in one particular way. Each floor states a rule
// (gone for everyone, keep the gap, keep it tappable, keep it for screen readers, a skip link, a breakpoint), four classes
// are on offer, and the one tapped goes on the real block. A copy of the row off screen is measured with and without the
// class: does the neighbour move (does it still take room), can it be seen, tapped, read out. A pass is a block that
// matches the rule, and the facts for the choice are shown after.
import { esc } from '../core/ui.js';
import { fx } from '../core/fx.js';
import { sfx } from '../core/sfx.js';
import { tokensOf } from '../core/tw.js';
import { precompile } from '../core/tw.js';
import { createRain } from '../core/rain.js';
import { FLOORS, LINES } from '../../data/summit.js';

export const meta = { stats: [{ id: 'score', label: 'Score' }, { id: 'streak', label: 'Streak' }, { id: 'lives', label: 'Lives' }] };

const LIVES = 3;
const BLOCK = 'grid size-14 shrink-0 place-items-center rounded-lg border border-white/50 bg-linear-to-br from-sky-100 to-sky-400 text-xl text-sky-900 shadow-[inset_0_2px_6px_rgba(255,255,255,0.7)]';
const pick = list => list[Math.floor(Math.random() * list.length)];
const FACTS = [['space', 'Takes room'], ['seen', 'Can be seen'], ['tappable', 'Takes taps'], ['reads', 'Screen readers read it']];

export default async function summit(shell, game, api) {
    shell.body.innerHTML = `
<div data-root class="relative h-full overflow-hidden select-none">
  <div data-sky class="absolute inset-0"></div>
  <div class="absolute inset-0 bg-void-950/55"></div>
  <div class="relative mx-auto flex h-full max-w-3xl flex-col gap-2 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:gap-3 sm:p-5">
    <div class="shrink-0 rounded-2xl border border-white/10 bg-void-900/80 px-4 py-2.5 backdrop-blur">
      <p data-count class="text-xs font-bold tracking-[0.2em] text-neon-cyan uppercase"></p>
      <p data-rule class="mt-1 text-[15px] leading-snug font-medium text-slate-100 sm:text-base"></p>
    </div>
    <div data-stage class="relative min-h-36 flex-1 overflow-hidden rounded-2xl ring-1 ring-white/15">
      <div class="absolute inset-0 bg-linear-to-b from-sky-300/10 to-void-950/70"></div>
      <div data-next class="absolute inset-x-0 top-[8%] flex justify-center gap-2 opacity-30"></div>
      <div data-row class="absolute inset-x-0 top-[34%] flex justify-center gap-2"></div>
      <div class="absolute inset-x-6 top-[34%] mt-[3.75rem] h-1.5 rounded-full bg-white/30"></div>
      <div data-climber class="absolute left-1/2 -ml-8 text-6xl leading-none drop-shadow-[0_4px_8px_rgba(0,0,0,0.6)]" style="top:calc(34% + 4.4rem)">&#129495;</div>
      <div data-verdict class="absolute inset-x-2 bottom-2 hidden rounded-xl bg-black/80 px-3 py-2 text-sm leading-snug text-slate-200 backdrop-blur"></div>
    </div>
    <div class="shrink-0 rounded-2xl border border-white/10 bg-void-900/80 p-3 backdrop-blur">
      <div data-choices class="grid grid-cols-2 gap-2"></div>
      <button data-continue class="mt-2 hidden h-12 w-full rounded-xl bg-neon-cyan font-display text-base font-black tracking-wide text-void-950 outline-0 active:scale-[0.98]">NEXT FLOOR</button>
    </div>
  </div>
</div>`;
    const $ = selector => shell.body.querySelector(selector);
    const stage = $('[data-stage]');
    const row = $('[data-row]');
    const nextRow = $('[data-next]');
    const climber = $('[data-climber]');
    const choices = $('[data-choices]');
    const verdict = $('[data-verdict]');
    const continueButton = $('[data-continue]');
    const sky = createRain($('[data-sky]'), { url: '/art/game-stopper.webp', still: true, rain: 0.7, drops: 0.25 });
    const { holder } = await precompile(FLOORS.flatMap(floor => floor.choices.flatMap(choice => tokensOf(choice))));

    let score = 0;
    let streak = 0;
    let bestStreak = 0;
    let lives = LIVES;
    let cleared = 0;
    let floorIndex = -1;
    let floor = null;
    let busy = true;
    let ended = false;
    let finished = null;
    const review = [];
    const timers = [];
    const after = (ms, fn) => timers.push(setTimeout(fn, ms));
    const live = () => floor && !busy && !ended && !shell.paused && !shell.over;

    function updateStats() {
        shell.stat('score', score.toLocaleString());
        shell.stat('streak', `${streak}`);
        shell.stat('lives', Array.from({ length: LIVES }, (_, index) => `<span class="${index < lives ? 'text-neon-pink' : 'text-white/15'}">&#9829;</span>`).join(''));
    }

    // A copy of the row off screen, measured: the block with the classes against the same block with none.
    const probeRow = classes => {
        const probe = document.createElement('div');
        probe.style.cssText = 'position:fixed;left:-9999px;top:0;display:flex;gap:8px;width:400px';
        probe.innerHTML = `<div class="${BLOCK}"></div><div data-t class="${BLOCK} ${classes}">T</div><div data-c class="${BLOCK}"></div>`;
        document.body.append(probe);
        return probe;
    };
    function measure(classes) {
        const base = probeRow('');
        const baseX = base.querySelector('[data-c]').getBoundingClientRect().left;
        base.remove();
        const probe = probeRow(classes);
        const target = probe.querySelector('[data-t]');
        const style = getComputedStyle(target);
        const box = target.getBoundingClientRect();
        const neighbour = probe.querySelector('[data-c]').getBoundingClientRect().left;
        const shown = style.display !== 'none' && style.visibility === 'visible';
        const tiny = box.width <= 2 || box.height <= 2;
        const result = {
            space: Math.abs(neighbour - baseX) < 0.5,
            seen: shown && Number(style.opacity) > 0.02 && !tiny,
            tappable: shown && style.pointerEvents !== 'none' && !tiny,
            reads: style.display !== 'none' && style.visibility === 'visible'
        };
        probe.remove();
        return result;
    }
    const passes = (classes, facts) => {
        if (floor.tokens) return floor.tokens.every(rule => tokensOf(classes).some(token => rule.test(token)));
        return Object.entries(floor.need).every(([key, value]) => facts[key] === value);
    };

    function blocksHtml(targetClass = '') {
        return [0, 1, 2, 3, 4].map(index => `<div ${index === 2 ? `data-target class="${BLOCK} ${targetClass} animate-pulse ring-2 ring-neon-cyan"` : `class="${BLOCK}"`}>${index === 2 ? '&#10052;&#65039;' : ''}</div>`).join('');
    }

    function nextFloor() {
        if (ended) return;
        floorIndex++;
        if (floorIndex >= FLOORS.length || lives <= 0) return finish();
        floor = FLOORS[floorIndex];
        busy = false;
        verdict.classList.add('hidden');
        continueButton.classList.add('hidden');
        choices.classList.remove('hidden');
        climber.style.transition = '';
        climber.style.transform = '';
        row.innerHTML = blocksHtml();
        nextRow.innerHTML = [0, 1, 2, 3, 4].map(() => `<div class="${BLOCK}"></div>`).join('');
        $('[data-count]').textContent = `Floor ${floorIndex + 1} of ${FLOORS.length}`;
        $('[data-rule]').textContent = floor.rule;
        choices.innerHTML = floor.choices.map(choice => `<button data-choice="${esc(choice)}" class="min-h-14 rounded-xl border border-white/15 bg-black/30 px-2 py-2 font-mono text-[13px] leading-snug break-all outline-0 active:scale-[0.97]">${esc(choice)}</button>`).join('');
        updateStats();
        sfx.whoosh();
    }

    function choose(classes) {
        if (!live()) return;
        busy = true;
        const facts = measure(classes);
        const ok = passes(classes, facts);
        const target = row.querySelector('[data-target]');
        target.className = `${BLOCK} ${classes} ring-2 ring-neon-cyan`;
        choices.querySelectorAll('[data-choice]').forEach(button => {
            const mine = button.dataset.choice === classes;
            button.disabled = true;
            button.style.opacity = mine || button.dataset.choice === floor.answer ? '1' : '0.4';
            button.style.borderColor = button.dataset.choice === floor.answer ? '#b6ff4a' : mine ? '#ff4fd8' : '';
        });
        const factsHtml = FACTS.map(([key, label]) => `<span class="rounded-md px-1.5 py-0.5 text-xs font-bold ${facts[key] ? 'bg-neon-lime/20 text-neon-lime' : 'bg-white/10 text-slate-400'}">${facts[key] ? '&#10003;' : '&#10005;'} ${label}</span>`).join(' ');
        const center = fx.center(target);
        if (ok) {
            streak++;
            bestStreak = Math.max(bestStreak, streak);
            cleared++;
            const gained = 150 + Math.min(streak - 1, 5) * 30;
            score += gained;
            sfx.hit(Math.min(streak, 7));
            sfx.boom();
            fx.burst(center.x, center.y, { count: 30, colors: ['#bfe9ff', '#ffffff', '#7dd3fc', '#5ef2ff'], speed: 380 });
            fx.text(center.x, center.y - 40, `+${gained}`, '#5ef2ff', 28, 0.9);
            shell.bump('score');
            shell.bump('streak');
            climber.style.transition = 'transform 0.6s cubic-bezier(.3,1.4,.5,1)';
            climber.style.transform = 'translateY(-4.6rem)';
            verdict.innerHTML = `<b class="text-neon-lime">${esc(pick(LINES.good))}</b> <code class="font-bold text-neon-cyan">${esc(classes)}</code><br><div class="mt-1 flex flex-wrap gap-1">${factsHtml}</div><p class="mt-1 text-xs text-slate-300">${esc(floor.teach)}</p>`;
        } else {
            streak = 0;
            lives--;
            sfx.hurt();
            fx.shake(stage, 10);
            shell.bump('lives');
            climber.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-1.2rem)', offset: 0.3 }, { transform: 'translateY(0.4rem) rotate(-20deg)' }, { transform: 'none' }], { duration: 650 });
            const why = floor.why?.[classes] ? ` ${floor.why[classes]}` : '';
            review.push({ q: floor.rule, a: floor.answer, note: `You chose ${classes}.${why} ${floor.teach}` });
            verdict.innerHTML = `<b class="text-neon-pink">${esc(pick(LINES.bad))}</b> <code class="font-bold text-neon-cyan">${esc(classes)}</code><br><div class="mt-1 flex flex-wrap gap-1">${factsHtml}</div><p class="mt-1 text-xs text-slate-300">${esc(why.trim() || '')} The answer was <code class="text-neon-lime">${esc(floor.answer)}</code>. ${esc(floor.teach)}</p>`;
        }
        verdict.classList.remove('hidden');
        updateStats();
        after(900, () => {
            if (ended) return;
            choices.classList.add('hidden');
            continueButton.classList.remove('hidden');
            continueButton.focus?.();
        });
    }

    const onClick = event => {
        const button = event.target.closest('[data-choice]');
        if (button) choose(button.dataset.choice);
        else if (event.target.closest('[data-continue]') && !continueButton.classList.contains('hidden') && !ended) {
            continueButton.classList.add('hidden');
            nextFloor();
        }
    };
    shell.body.addEventListener('click', onClick);

    api.test?.({
        current: () => (live() ? { answer: floor.answer } : null),
        choose,
        next: () => {
            if (!continueButton.classList.contains('hidden')) {
                continueButton.classList.add('hidden');
                nextFloor();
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
            lines: [['Floors cleared', `${cleared} / ${FLOORS.length}`], ['Bonks', `${LIVES - Math.max(0, lives)}`], ['Best streak', `${bestStreak}`], ['Lives left', `${Math.max(0, lives)} / ${LIVES}`], ['Stars', 'finish: 2 · no bonks: 3']],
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
    nextFloor();
    return done;
}

// Taps the right class, reads the verdict, climbs on.
export async function bot(hooks) {
    const current = hooks.current();
    if (current) hooks.choose(current.answer);
    else hooks.next();
}
