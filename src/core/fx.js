// Particles, beams and floating text, drawn on one canvas over everything.
const canvas = document.getElementById('fx');
const ctx = canvas.getContext('2d');
const particles = [];
const beams = [];
const texts = [];
const rings = [];
let running = false;
let last = 0;

function resize() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = window.innerWidth * ratio;
    canvas.height = window.innerHeight * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
}
resize();
window.addEventListener('resize', resize);

function loop(now) {
    // The first frame's timestamp can be older than the moment the loop was woken: never run time backwards.
    const dt = Math.max(0, Math.min(0.05, (now - last) / 1000 || 0.016));
    last = now;
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    ctx.globalCompositeOperation = 'lighter';

    for (let index = beams.length - 1; index >= 0; index--) {
        const beam = beams[index];
        beam.life -= dt;
        if (beam.life <= 0) {
            beams.splice(index, 1);
            continue;
        }
        const alpha = beam.life / beam.max;
        ctx.strokeStyle = beam.color;
        ctx.lineCap = 'round';
        for (const [width, opacity] of [[14, 0.15], [6, 0.45], [2, 1]]) {
            ctx.globalAlpha = alpha * opacity;
            ctx.lineWidth = width;
            ctx.beginPath();
            ctx.moveTo(beam.x1, beam.y1);
            ctx.lineTo(beam.x2, beam.y2);
            ctx.stroke();
        }
    }

    for (let index = rings.length - 1; index >= 0; index--) {
        const ring = rings[index];
        ring.life -= dt;
        if (ring.life <= 0) {
            rings.splice(index, 1);
            continue;
        }
        // A shockwave: fast at first, then easing out while it thins and fades.
        const t = Math.min(1, Math.max(0, 1 - ring.life / ring.max));
        const ease = 1 - (1 - t) ** 3;
        ctx.globalAlpha = (1 - t) * 0.85;
        ctx.strokeStyle = ring.color;
        ctx.lineWidth = Math.max(1, ring.width * (1 - t));
        ctx.beginPath();
        ctx.arc(ring.x, ring.y, ring.r0 + (ring.r1 - ring.r0) * ease, 0, Math.PI * 2);
        ctx.stroke();
    }

    for (let index = particles.length - 1; index >= 0; index--) {
        const p = particles[index];
        p.life -= dt;
        if (p.life <= 0) {
            particles.splice(index, 1);
            continue;
        }
        p.vy += p.gravity * dt;
        p.vx *= 1 - p.drag * dt;
        p.vy *= 1 - p.drag * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        const alpha = Math.min(1, p.life / p.max * 1.4);
        const solid = p.kind === 'smoke' || p.kind === 'chunk';
        ctx.globalCompositeOperation = solid ? 'source-over' : 'lighter';
        if (p.kind === 'spark') {
            // A streak along its own direction of travel.
            ctx.globalAlpha = alpha;
            ctx.strokeStyle = p.color;
            ctx.lineCap = 'round';
            ctx.lineWidth = p.size * (0.5 + 0.5 * alpha);
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p.x - p.vx * 0.045, p.y - p.vy * 0.045);
            ctx.stroke();
        } else if (p.kind === 'smoke') {
            ctx.globalAlpha = alpha * 0.4;
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size * (1 + (1 - p.life / p.max) * 2.2), 0, Math.PI * 2);
            ctx.fill();
        } else if (p.kind === 'chunk') {
            p.rot += p.spin * dt;
            ctx.globalAlpha = Math.min(1, alpha * 1.3);
            ctx.fillStyle = p.color;
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rot);
            ctx.fillRect(-p.size / 2, -p.size * 0.3, p.size, p.size * 0.6);
            ctx.restore();
        } else {
            ctx.globalAlpha = alpha;
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size * (0.4 + 0.6 * alpha), 0, Math.PI * 2);
            ctx.fill();
        }
    }

    ctx.globalCompositeOperation = 'source-over';
    for (let index = texts.length - 1; index >= 0; index--) {
        const t = texts[index];
        t.life -= dt;
        if (t.life <= 0) {
            texts.splice(index, 1);
            continue;
        }
        t.y -= 40 * dt;
        const age = 1 - t.life / t.max;
        ctx.globalAlpha = Math.min(1, t.life * 2);
        ctx.font = `800 ${t.size * (age < 0.15 ? 0.6 + age * 2.7 : 1)}px "Segoe UI", system-ui, sans-serif`;
        ctx.textAlign = 'center';
        ctx.lineWidth = 4;
        ctx.strokeStyle = 'rgba(0,0,0,0.6)';
        ctx.strokeText(t.text, t.x, t.y);
        ctx.fillStyle = t.color;
        ctx.fillText(t.text, t.x, t.y);
    }
    ctx.globalAlpha = 1;

    if (particles.length || beams.length || texts.length || rings.length) {
        requestAnimationFrame(loop);
    } else {
        running = false;
    }
}

function wake() {
    if (running) return;
    running = true;
    last = performance.now();
    requestAnimationFrame(loop);
}

export const fx = {
    // kind: 'dot' (default), 'spark' (a streak), 'chunk' (a tumbling dark fragment) or 'smoke'. from and arc limit the
    // directions to a fan (radians; 0 is right, -PI/2 is up); the default is all round.
    burst(x, y, { count = 26, colors = ['#5ef2ff', '#ff4fd8', '#ffd24a', '#ffffff'], speed = 320, size = 4, gravity = 260, life = 0.9, drag = 1.6, kind = 'dot', from = 0, arc = Math.PI * 2 } = {}) {
        for (let index = 0; index < count; index++) {
            const angle = from + Math.random() * arc;
            const velocity = speed * (0.3 + Math.random() * 0.7);
            particles.push({
                x, y, vx: Math.cos(angle) * velocity, vy: Math.sin(angle) * velocity, gravity, drag,
                size: size * (0.5 + Math.random()), color: colors[index % colors.length], life: life * (0.6 + Math.random() * 0.6), max: life,
                kind, rot: Math.random() * 6.28, spin: (Math.random() - 0.5) * 18
            });
        }
        wake();
    },
    ring(x, y, r1, { color = '#ffd9a0', width = 6, life = 0.45, r0 = 6 } = {}) {
        rings.push({ x, y, r0, r1, color, width, life, max: life });
        wake();
    },
    // An explosion's loose parts around one point: a shockwave, embers, streaking sparks, tumbling fragments and smoke.
    // scale 1 suits a drone; up throws everything into the upper half (a crash on the ground).
    blast(x, y, scale = 1, { up = false, colors = ['#ffd24a', '#ff9a3c', '#ff4f2a', '#ffffff'] } = {}) {
        const room = particles.length > 450 ? 0.4 : 1;
        const fan = up ? { from: -Math.PI * 0.95, arc: Math.PI * 0.9 } : {};
        const count = n => Math.max(2, Math.round(n * scale * room));
        const reach = Math.sqrt(scale);
        this.ring(x, y, 150 * scale, { width: 7 * reach, life: 0.45 });
        this.ring(x, y, 85 * scale, { color: '#ffffff', width: 4 * reach, life: 0.3 });
        this.burst(x, y, { count: count(26), colors, speed: 380 * reach, size: 3.4, gravity: 380, life: 1.1, drag: 2.2, ...fan });
        this.burst(x, y, { count: count(16), colors: ['#ffffff', '#ffe9a8', '#ffd24a'], speed: 700 * reach, size: 2.2, gravity: 520, life: 0.55, drag: 1.1, kind: 'spark', ...fan });
        this.burst(x, y, { count: count(7), colors: ['#1b1330', '#33264f', '#262a3c'], speed: 320 * reach, size: 8, gravity: 720, life: 1.2, drag: 0.8, kind: 'chunk', ...fan });
        this.burst(x, y, { count: count(6), colors: ['#2a2438', '#3b2f4d', '#241c33'], speed: 80 * reach, size: 15, gravity: -45, life: 1.3, drag: 1.4, kind: 'smoke', ...fan });
    },
    beam(x1, y1, x2, y2, color = '#5ef2ff', life = 0.22) {
        beams.push({ x1, y1, x2, y2, color, life, max: life });
        wake();
    },
    text(x, y, text, color = '#ffd24a', size = 26, life = 1) {
        texts.push({ x, y, text, color, size, life, max: life });
        wake();
    },
    confetti(count = 140) {
        for (let index = 0; index < count; index++) {
            particles.push({
                x: Math.random() * window.innerWidth, y: -20 - Math.random() * 200, vx: (Math.random() - 0.5) * 120, vy: 80 + Math.random() * 200,
                gravity: 120, drag: 0.4, size: 3 + Math.random() * 4, color: ['#5ef2ff', '#ff4fd8', '#ffd24a', '#b6ff4a', '#a48bff'][index % 5],
                life: 2.5 + Math.random() * 1.5, max: 3.5
            });
        }
        wake();
    },
    center(element) {
        const rect = element.getBoundingClientRect();
        return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
    },
    shake(element, strength = 10) {
        element.animate([
            { transform: `translate(${strength}px, ${-strength / 2}px)` }, { transform: `translate(${-strength}px, ${strength / 2}px)` },
            { transform: `translate(${strength / 2}px, ${strength / 3}px)` }, { transform: 'translate(0, 0)' }
        ], { duration: 280, easing: 'ease-out' });
    },
    clear() {
        particles.length = 0;
        beams.length = 0;
        texts.length = 0;
        rings.length = 0;
    }
};
