// Daruma Drop: Daruma comes off a ramp already tumbling, so he is going to arrive at the landing pad turned by some
// number of degrees. Pick the rotate, translate and scale classes that put him right: turned to match the pad's tilt,
// shifted over to the pad, sized to fit it. Every class is applied for real to the doll on the pad, and the landing is
// judged from the numbers the classes stand for. The point is the sign of a rotate, what a translate step is worth in
// pixels, and that rotate, translate and scale are separate classes that combine.
import { esc } from '../core/ui.js';
import { fx } from '../core/fx.js';
import { sfx } from '../core/sfx.js';
import { precompile } from '../core/tw.js';
import { createRain } from '../core/rain.js';
import { JUMPS, ROTATE, MOVE, SCALE, LINES, rotateClass, moveClass, scaleClass } from '../../data/ramp.js';

export const meta = { stats: [{ id: 'score', label: 'Score' }, { id: 'streak', label: 'Streak' }, { id: 'lives', label: 'Lives' }] };

const LIVES = 3;
const SIZE = 64;                       // Daruma's width in px
const pick = list => list[Math.floor(Math.random() * list.length)];
const ROWS = {
    rotate: { label: 'Rotate', values: ROTATE, name: rotateClass },
    move: { label: 'Move', values: MOVE, name: moveClass },
    scale: { label: 'Size', values: SCALE, name: scaleClass }
};
const norm = deg => ((deg % 360) + 540) % 360 - 180;   // -180 to 180

export default async function ramp(shell, game, api) {
    shell.body.innerHTML = `
<div data-root class="relative h-full overflow-hidden select-none">
  <div data-sky class="absolute inset-0"></div>
  <div class="absolute inset-0 bg-void-950/55"></div>
  <div class="relative mx-auto flex h-full max-w-3xl flex-col gap-2 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:gap-3 sm:p-5">
    <div class="shrink-0 rounded-2xl border border-white/10 bg-void-900/80 px-4 py-2.5 backdrop-blur">
      <div class="flex items-baseline justify-between gap-2"><p data-count class="text-xs font-bold tracking-[0.2em] text-neon-pink uppercase"></p><p data-tip class="text-xs font-semibold text-slate-400"></p></div>
      <div data-facts class="mt-1.5 flex flex-wrap gap-1 text-[13px]"></div>
    </div>
    <div data-stage class="relative min-h-32 flex-1 overflow-hidden rounded-2xl ring-1 ring-white/15">
      <div class="absolute inset-0 bg-linear-to-b from-void-900/30 to-void-950/70"></div>
      <div data-ground class="absolute inset-x-0 bottom-0 h-[18%] border-t border-white/10 bg-void-950/80"></div>
      <div data-ramp class="absolute bg-neon-pink/70" style="clip-path:polygon(0 100%,100% 100%,100% 0)"></div>
      <div data-pad class="absolute rounded-sm bg-neon-lime shadow-[0_0_18px_rgba(182,255,74,0.7)]"></div>
      <span data-padlabel class="pointer-events-none absolute rounded bg-black/60 px-1.5 py-0.5 font-mono text-xs text-neon-lime"></span>
      <div data-ghost class="pointer-events-none absolute opacity-50"><div data-ghostspin><img src="/art/cameo-daruma.webp" alt="" draggable="false" class="size-16 object-contain [filter:grayscale(1)_brightness(1.6)]"></div></div>
      <div data-want class="pointer-events-none absolute hidden opacity-60"><div data-wantclass class="transition-all duration-300"><div data-wantspin><img src="/art/cameo-daruma.webp" alt="" draggable="false" class="size-16 object-contain [filter:hue-rotate(90deg)_saturate(2)]"></div></div></div>
      <div data-fly class="absolute top-0 left-0"><div data-body class="transition-all duration-500 ease-out"><div data-spin><img src="/art/cameo-daruma.webp" alt="Daruma" draggable="false" class="size-16 object-contain drop-shadow-[0_6px_10px_rgba(0,0,0,0.6)]"></div></div></div>
      <p data-verdict class="absolute inset-x-2 top-2 hidden rounded-xl bg-black/75 px-3 py-2 text-center text-sm leading-snug text-slate-200 backdrop-blur"></p>
    </div>
    <div class="shrink-0 rounded-2xl border border-white/10 bg-void-900/80 p-3 backdrop-blur">
      <div data-rows></div>
      <div class="mt-2 flex items-center justify-between gap-2"><code data-readout class="min-w-0 truncate font-mono text-sm text-slate-300"></code></div>
      <div class="mt-2 flex gap-2">
        <button data-hint class="h-12 shrink-0 rounded-xl border border-neon-gold/50 bg-neon-gold/10 px-4 text-sm font-bold text-neon-gold outline-0 active:scale-[0.97] disabled:opacity-30">&#128161; Hint</button>
        <button data-go class="h-12 flex-1 rounded-xl bg-neon-pink font-display text-base font-black tracking-wide text-void-950 outline-0 transition-transform duration-100 active:scale-[0.97] disabled:opacity-40">LAUNCH</button>
      </div>
    </div>
  </div>
</div>`;
    const $ = selector => shell.body.querySelector(selector);
    const stage = $('[data-stage]');
    const rows = $('[data-rows]');
    const fly = $('[data-fly]');
    const body = $('[data-body]');
    const spin = $('[data-spin]');
    const ghost = $('[data-ghost]');
    const ghostSpin = $('[data-ghostspin]');
    const want = $('[data-want]');
    const wantClass = $('[data-wantclass]');
    const wantSpin = $('[data-wantspin]');
    const pad = $('[data-pad]');
    const padLabel = $('[data-padlabel]');
    const verdict = $('[data-verdict]');
    const goButton = $('[data-go]');
    const hintButton = $('[data-hint]');
    const sky = createRain($('[data-sky]'), { url: '/art/game-sling.webp', still: true, rain: 0.7, drops: 0.25 });
    const everyClass = [...ROTATE.map(rotateClass), ...MOVE.map(moveClass), ...SCALE.map(scaleClass)];
    const { holder } = await precompile(everyClass);

    let score = 0;
    let streak = 0;
    let bestStreak = 0;
    let lives = LIVES;
    let landed = 0;
    let crashes = 0;
    let jumpIndex = -1;
    let jump = null;
    let chosen = {};
    let hinted = false;
    let busy = true;
    let ended = false;
    let finished = null;
    let world = null;
    const review = [];
    const timers = [];
    const after = (ms, fn) => timers.push(setTimeout(fn, ms));
    const live = () => jump && !busy && !ended && !shell.paused && !shell.over;

    function updateStats() {
        shell.stat('score', score.toLocaleString());
        shell.stat('streak', `${streak}`);
        shell.stat('lives', Array.from({ length: LIVES }, (_, index) => `<span class="${index < lives ? 'text-neon-pink' : 'text-white/15'}">&#9829;</span>`).join(''));
    }

    // The stage in px: the ramp on the left, the pad on the right, the doll comes down gap px before the pad.
    function layout() {
        const width = stage.clientWidth;
        const height = stage.clientHeight;
        const ground = height * 0.82;
        const padWidth = SIZE * (jump?.padScale || 1);
        const padX = width * 0.72;
        const landX = padX - (jump?.gap || 0);
        world = { width, height, ground, padX, padWidth, landX, restY: ground - SIZE / 2 - 8, rampX: width * 0.1, rampTop: ground - 54 };
        Object.assign($('[data-ramp]').style, { left: `${world.rampX - 10}px`, top: `${world.rampTop}px`, width: `${SIZE * 1.6}px`, height: `${ground - world.rampTop}px` });
        Object.assign(pad.style, { left: `${padX - padWidth / 2}px`, top: `${ground - 2}px`, width: `${padWidth}px`, height: '10px', transform: `rotate(${jump?.pad || 0}deg)` });
        Object.assign(padLabel.style, { left: `${padX - 28}px`, top: `${ground + 14}px` });
        padLabel.textContent = `pad ${jump?.pad || 0}°`;
        place(ghost, landX, world.restY);
        place(want, landX, world.restY);
    }
    const place = (el, x, y) => {
        el.style.left = `${x - SIZE / 2}px`;
        el.style.top = `${y - SIZE / 2}px`;
    };
    const setFly = (x, y) => {
        fly.style.transform = `translate(${x - SIZE / 2}px, ${y - SIZE / 2}px)`;
    };

    const classesOf = () => jump.rows.map(row => chosen[row]).filter(Boolean);
    const needOf = row => (row === 'rotate' ? rotateClass(jump.need) : row === 'move' ? moveClass(jump.gap / 4) : scaleClass(Math.round(jump.padScale * 100)));

    // One tab per row (Rotate, Move, Size) with that row's classes under it, so three rows take no more room than one.
    let active = 'rotate';
    function drawControls() {
        active = jump.rows[0];
        refresh();
    }
    function refresh() {
        const row = active;
        rows.innerHTML = `
<div class="flex gap-1.5">${jump.rows.map(name => `<button data-tab="${name}" class="flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg border text-sm font-bold outline-0 ${name === row ? 'border-neon-pink bg-neon-pink/15 text-white' : 'border-white/15 text-slate-400'}">${ROWS[name].label}${chosen[name] ? '<span class="size-2 rounded-full bg-neon-lime"></span>' : ''}</button>`).join('')}</div>
<div class="mt-2 flex min-h-[7.5rem] flex-wrap content-start gap-1.5">${ROWS[row].values.map(value => { const name = ROWS[row].name(value); const on = chosen[row] === name; return `<button data-chip="${name}" data-r="${row}" class="h-10 rounded-lg border px-2.5 font-mono text-[13px] outline-0 active:scale-95 ${on ? 'border-neon-pink bg-neon-pink text-void-950' : 'border-white/15'}">${esc(name)}</button>`; }).join('')}</div>`;
        const list = classesOf();
        $('[data-readout]').textContent = list.length ? `class="${list.join(' ')}"` : 'pick a class under each tab';
        goButton.disabled = !live() || list.length < jump.rows.length;
        hintButton.disabled = !live() || hinted;
        // The first jumps show a green ghost of how he would sit with the classes picked so far.
        const training = jumpIndex < 2;
        want.classList.toggle('hidden', !training || !list.length);
        if (training) preview(list);
    }
    function preview(list) {
        wantClass.className = `transition-all duration-300 ${list.join(' ')}`;
        wantSpin.style.rotate = `${jump.pad - jump.need}deg`;
    }

    function nextJump() {
        if (ended) return;
        jumpIndex++;
        if (jumpIndex >= JUMPS.length || lives <= 0) return finish();
        jump = { ...JUMPS[jumpIndex] };
        jump.spin = jump.pad - jump.need;
        chosen = {};
        hinted = false;
        busy = false;
        verdict.classList.add('hidden');
        body.className = 'transition-all duration-500 ease-out';
        spin.style.rotate = '';
        ghostSpin.style.rotate = `${jump.spin}deg`;
        $('[data-count]').textContent = `Jump ${jumpIndex + 1} of ${JUMPS.length}`;
        $('[data-tip]').textContent = jump.rows.length === 1 ? 'rotate' : jump.rows.length === 2 ? 'rotate + translate' : 'rotate + translate + scale';
        const facts = [`Tumbles in at <b class="text-white">${jump.spin}&deg;</b>`, `Pad tilt <b class="text-neon-lime">${jump.pad}&deg;</b>`];
        if (jump.gap) facts.push(`Pad is <b class="text-white">${Math.abs(jump.gap)}px</b> ${jump.gap > 0 ? 'ahead' : 'behind'}`);
        if (jump.padScale) facts.push(`Pad is <b class="text-white">${Math.round(jump.padScale * 100)}%</b> of his width`);
        $('[data-facts]').innerHTML = facts.map(text => `<span class="rounded-md bg-black/40 px-2 py-0.5 text-slate-300">${text}</span>`).join('');
        // The rows change how much room the stage has, so they go in first and the stage is measured after.
        drawControls();
        layout();
        setFly(world.rampX + SIZE * 0.5, world.rampTop - SIZE / 2 + 6);
        updateStats();
        sfx.whoosh();
    }

    function hint() {
        if (!live() || hinted) return;
        hinted = true;
        const need = jump.need;
        verdict.innerHTML = `Rotate: <b class="text-neon-gold">${jump.spin}&deg; + class = ${jump.pad}&deg;</b>, so the class turns him <b class="text-white">${need}&deg;</b>. Half points.`;
        verdict.classList.remove('hidden');
        sfx.lock();
        refresh();
    }

    // The flight: up the ramp's lip, over, down to where he comes down, tumbling all the way; then the picked classes
    // act on him while he stands there, and the landing is judged from the numbers they stand for.
    function launch() {
        if (!live() || classesOf().length < jump.rows.length) return;
        busy = true;
        goButton.disabled = true;
        hintButton.disabled = true;
        verdict.classList.add('hidden');
        want.classList.add('hidden');
        sfx.whoosh();
        const startX = world.rampX + SIZE * 0.5;
        const startY = world.rampTop - SIZE / 2 + 6;
        const apex = Math.min(startY, world.restY) - world.height * 0.34;
        const midX = (startX + world.landX) / 2;
        const flight = fly.animate([
            { transform: `translate(${startX - SIZE / 2}px, ${startY - SIZE / 2}px)` },
            { transform: `translate(${midX - SIZE / 2}px, ${apex - SIZE / 2}px)`, offset: 0.5, easing: 'ease-in' },
            { transform: `translate(${world.landX - SIZE / 2}px, ${world.restY - SIZE / 2}px)` }
        ], { duration: 1200, easing: 'ease-out', fill: 'forwards' });
        spin.animate([{ rotate: '0deg' }, { rotate: `${jump.spin + 360}deg` }], { duration: 1200, easing: 'ease-out', fill: 'forwards' });
        flight.onfinish = () => {
            if (ended || !fly.isConnected) return;
            setFly(world.landX, world.restY);
            fly.getAnimations().forEach(animation => animation.cancel());
            spin.getAnimations().forEach(animation => animation.cancel());
            spin.style.rotate = `${jump.spin}deg`;
            sfx.step();
            body.className = `transition-all duration-500 ease-out ${classesOf().join(' ')}`;
            after(650, judge);
        };
    }

    function judge() {
        if (ended) return;
        const picked = { rotate: valueOf('rotate'), move: valueOf('move'), scale: valueOf('scale') };
        const okRotate = Math.abs(norm(jump.spin + picked.rotate - jump.pad)) < 0.5;
        const okMove = !jump.gap || picked.move * 4 === jump.gap;
        const okScale = !jump.padScale || picked.scale / 100 === jump.padScale;
        const wrong = [];
        if (!okRotate) wrong.push('rotate');
        if (!okMove) wrong.push('move');
        if (!okScale) wrong.push('scale');
        const { x, y } = fx.center(fly);
        const facts = jump.rows.map(row => factOf(row)).join('<br>');
        if (!wrong.length) {
            streak++;
            bestStreak = Math.max(bestStreak, streak);
            landed++;
            const gained = Math.round(150 * (1 + Math.min(streak - 1, 5) * 0.15) * (hinted ? 0.5 : 1));
            score += gained;
            sfx.hit(Math.min(streak, 7));
            fx.burst(x, y, { count: 34, colors: ['#ff4fd8', '#ffffff', '#ffd24a', '#b6ff4a'] });
            fx.text(x, y - 44, `+${gained}`, '#b6ff4a', 28, 0.9);
            shell.bump('score');
            shell.bump('streak');
            verdict.innerHTML = `<b class="text-neon-lime">${esc(pick(LINES.good))}</b><br><span class="text-slate-300">${facts}</span><br><span class="text-xs text-slate-400">${esc(jump.teach)}</span>`;
        } else {
            streak = 0;
            lives--;
            crashes++;
            sfx.hurt();
            fx.shake(stage, 10);
            shell.bump('lives');
            body.animate([{ translate: '0 0' }, { translate: '30px 6px', rotate: '40deg' }, { translate: '70px 14px', rotate: '110deg' }], { duration: 650, easing: 'ease-in', fill: 'forwards' });
            const answer = jump.rows.map(row => needOf(row)).join(' ');
            review.push({ q: `Tumble ${jump.spin}°, pad ${jump.pad}°${jump.gap ? `, pad ${jump.gap > 0 ? 'ahead' : 'behind'} by ${Math.abs(jump.gap)}px` : ''}${jump.padScale ? `, pad ${Math.round(jump.padScale * 100)}% wide` : ''}`, a: answer, note: `You picked ${classesOf().join(' ')}. ${jump.teach}` });
            verdict.innerHTML = `<b class="text-neon-pink">${esc(pick(LINES.bad))}</b> It needed <code class="font-bold text-neon-cyan">${esc(answer)}</code>.<br><span class="text-xs text-slate-400">${esc(jump.teach)}</span>`;
        }
        verdict.classList.remove('hidden');
        updateStats();
        after(wrong.length ? 4200 : 3000, nextJump);
    }
    const valueOf = row => {
        const name = chosen[row];
        if (!name) return 0;
        const match = name.match(/(-?)[a-z-]+-(\d+)$/);
        return (match[1] ? -1 : 1) * Number(match[2]);
    };
    function factOf(row) {
        const name = chosen[row];
        if (row === 'rotate') return `<code class="text-neon-cyan">${name}</code> = rotate: ${valueOf('rotate')}deg`;
        if (row === 'move') return `<code class="text-neon-cyan">${name}</code> = ${valueOf('move')} x 0.25rem = ${valueOf('move') * 4}px`;
        return `<code class="text-neon-cyan">${name}</code> = ${valueOf('scale')}% of his size`;
    }

    const onClick = event => {
        const chip = event.target.closest('[data-chip]');
        if (chip && live()) {
            const row = chip.dataset.r;
            chosen[row] = chosen[row] === chip.dataset.chip ? undefined : chip.dataset.chip;
            if (!chosen[row]) delete chosen[row];
            else active = jump.rows.find(name => !chosen[name]) || active;
            sfx.click();
            refresh();
        } else if (event.target.closest('[data-tab]') && live()) {
            active = event.target.closest('[data-tab]').dataset.tab;
            sfx.click();
            refresh();
        } else if (event.target.closest('[data-go]')) launch();
        else if (event.target.closest('[data-hint]')) hint();
    };
    const onKey = event => {
        if (event.key === 'Enter' && live()) {
            event.preventDefault();
            launch();
        }
    };
    const onResize = () => {
        if (!jump) return;
        layout();
        if (!busy) setFly(world.rampX + SIZE * 0.5, world.rampTop - SIZE / 2 + 6);
    };
    const watcher = new ResizeObserver(onResize);
    watcher.observe(stage);
    shell.body.addEventListener('click', onClick);
    document.addEventListener('keydown', onKey);
    window.addEventListener('resize', onResize);

    api.test?.({
        current: () => (live() ? { rows: jump.rows, answer: Object.fromEntries(jump.rows.map(row => [row, needOf(row)])) } : null),
        choose(row, name) {
            if (!live()) return;
            chosen[row] = name;
            refresh();
        },
        launch
    });

    function finish() {
        if (ended) return;
        ended = true;
        const survived = lives > 0;
        const stars = survived && crashes === 0 ? 3 : survived ? 2 : landed >= 4 ? 1 : 0;
        finished({
            won: stars > 0, score, stars,
            lines: [['Landed', `${landed} / ${JUMPS.length}`], ['Crashes', `${crashes}`], ['Best streak', `${bestStreak}`], ['Lives left', `${Math.max(0, lives)} / ${LIVES}`], ['Stars', 'finish: 2 · no crashes: 3']],
            review
        });
    }

    shell.onCleanup = () => {
        document.removeEventListener('keydown', onKey);
        window.removeEventListener('resize', onResize);
        watcher.disconnect();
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
    nextJump();
    return done;
}

export async function bot(hooks) {
    const current = hooks.current();
    if (!current) return;
    for (const row of current.rows) hooks.choose(row, current.answer[row]);
    hooks.launch();
}
