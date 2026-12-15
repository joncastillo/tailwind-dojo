// Daruma Drop: the jumps. Daruma comes off a ramp already tumbling, so he arrives at the landing pad turned by `spin`
// degrees. The pad is tilted `pad` degrees, sits `gap` px away from where he would come down (translate-x-N moves
// N x 4px) and is `padScale` times his width (scale-N is a percentage). The player picks the classes that put him
// right: rotate = pad - spin, move = gap, scale = padScale. `rows` says which of the three are in play.
export const ROTATE = [-90, -45, -12, -6, 6, 12, 45, 90];
export const MOVE = [-12, -8, 8, 10, 12, 16];   // translate-x steps; a step is 0.25rem = 4px
export const SCALE = [50, 75, 90, 110, 125];

export const JUMPS = [
    { rows: ['rotate'], pad: 0, need: -45, teach: 'rotate-45 turns him 45 degrees clockwise, so he needs the same number with a minus to turn back.' },
    { rows: ['rotate'], pad: 0, need: 12, teach: 'A minus sign in front of the class flips the direction: -rotate-12 is counter-clockwise, rotate-12 is clockwise.' },
    { rows: ['rotate'], pad: 12, need: -45, teach: 'The pad is tilted too. He has to end up turned the same amount as the pad, not upright: his tumble plus the class must equal the pad.' },
    { rows: ['rotate'], pad: -6, need: 45, teach: 'The pad can tilt the other way. Do the sum: tumble + class = pad tilt.' },
    { rows: ['rotate', 'move'], pad: 0, need: -90, gap: 48, teach: 'translate-x-12 is 12 spacing steps, and one step is 0.25rem (4px): 12 x 4 = 48px to the right.' },
    { rows: ['rotate', 'move'], pad: 6, need: -45, gap: -32, teach: 'A minus on translate-x goes left. -translate-x-8 is 8 x 4 = 32px back.' },
    { rows: ['rotate', 'move', 'scale'], pad: 0, need: 12, gap: 40, padScale: 0.75, teach: 'scale-75 is 75% of his size. Scale grows or shrinks the element around its centre without moving the layout.' },
    { rows: ['rotate', 'move', 'scale'], pad: 12, need: -90, gap: -48, padScale: 1.25, teach: 'All three at once: rotate, translate and scale are separate classes that combine on one element.' }
];

export const rotateClass = deg => `${deg < 0 ? '-' : ''}rotate-${Math.abs(deg)}`;
export const moveClass = step => `${step < 0 ? '-' : ''}translate-x-${Math.abs(step)}`;
export const scaleClass = pct => `scale-${pct}`;

export const LINES = {
    good: ['Stuck the landing.', 'Daruma approves.', 'Flat as a tatami.', 'Judges: nine point five.', 'He did not even wobble.'],
    bad: ['That is not a landing, that is a fall.', 'Daruma rolls away, offended.', 'The pad is fine. He is not.', 'Back to the ramp.']
};
