// Tank Fit: the levels. A lane is `w` px wide and has a gate `gate` px wide; the tank must come out exactly gate wide
// in every lane (to within a pixel). The size classes are put on a real tank in a real lane of that width, so
// fractions, caps and floors do what they really do. A level with `gh` also has a gate that tall, and the tank's height
// is judged too. One step of the spacing scale is 4px.
export const LEVELS = [
    { lanes: [{ w: 320, gate: 128 }], choices: ['w-28', 'w-36', 'w-1/3', 'w-32'], answer: 'w-32',
        teach: 'w-32 is 32 steps of 0.25rem: 32 x 4 = 128px, whatever the lane is.' },
    { lanes: [{ w: 320, gate: 160 }], choices: ['w-1/3', 'w-2/3', 'w-1/2', 'w-1/4'], answer: 'w-1/2',
        teach: 'A fraction is a share of the lane. Half of 320px is 160px.' },
    { lanes: [{ w: 288, gate: 96 }], choices: ['w-1/4', 'w-2/5', 'w-1/2', 'w-1/3'], answer: 'w-1/3',
        teach: 'A third of 288px is 96px. Work out the share first: 96 / 288 = 1/3.' },
    { lanes: [{ w: 360, gate: 216 }], choices: ['w-1/2', 'w-2/3', 'w-3/4', 'w-3/5'], answer: 'w-3/5',
        teach: '216 / 360 = 0.6, which is 3/5. Fractions are shares of the parent, so the same class gives a different width in a different lane.' },
    { lanes: [{ w: 240, gate: 240 }, { w: 480, gate: 320 }], choices: ['w-full', 'w-xs', 'w-1/2 max-w-xs', 'w-full max-w-xs'], answer: 'w-full max-w-xs',
        teach: 'w-full fills the lane, and max-w-xs (20rem = 320px) caps it. When both are set the smaller wins: 240px in the narrow lane, 320px in the wide one.',
        why: { 'w-xs': 'A fixed 320px is too wide for the 240px lane: it overflows.', 'w-full': 'It fills the wide lane to 480px, past the 320px gate.', 'w-1/2 max-w-xs': 'Half of each lane is 120px and 240px, both short of the gate.' } },
    { lanes: [{ w: 200, gate: 200 }, { w: 400, gate: 256 }], choices: ['w-64', 'w-full max-w-48', 'w-1/2 max-w-64', 'w-full max-w-64'], answer: 'w-full max-w-64',
        teach: 'max-w-64 is 16rem = 256px. The tank fills the 200px lane (smaller than the cap) and stops at 256px in the 400px lane.',
        why: { 'w-64': 'A fixed 256px overflows the 200px lane.', 'w-full max-w-48': 'The cap is 192px, short of the gate in the wide lane.', 'w-1/2 max-w-64': 'Half the narrow lane is only 100px.' } },
    { lanes: [{ w: 200, gate: 128 }, { w: 400, gate: 200 }], choices: ['w-1/2', 'min-w-32', 'w-1/2 max-w-32', 'w-1/2 min-w-32'], answer: 'w-1/2 min-w-32',
        teach: 'w-1/2 would give 100px and 200px. min-w-32 is a floor of 128px, so the narrow lane lifts to 128px and the wide lane keeps its 200px: the larger one wins.',
        why: { 'w-1/2': 'It gives 100px in the narrow lane, short of the 128px gate.', 'min-w-32': 'Alone it only sets a floor, and a block with no width fills the whole lane.', 'w-1/2 max-w-32': 'A cap can only shrink: 100px and 128px.' } },
    { lanes: [{ w: 320, gate: 192 }], gh: 192, choices: ['size-3/5', 'w-48 h-24', 'size-full', 'size-48'], answer: 'size-48',
        teach: 'size-48 sets width and height together: 192px by 192px. size-3/5 would get the width right, but a percentage height needs a parent with a set height, and this lane has none.',
        why: { 'size-3/5': 'The width is 60% of the lane, but the lane has no set height, so the percentage height does nothing.', 'w-48 h-24': 'The width is right and the height is only 96px.', 'size-full': 'Full width is the whole 320px lane.' } }
];

export const LINES = {
    good: ['Through the gate without a scratch.', 'A perfect fit.', 'Not a pixel to spare.', 'The gate guard salutes.', 'Snug as armour.'],
    bad: ['Clang! It does not fit.', 'Stuck in the gate.', 'The wall wins this one.', 'Back out and try again.']
};
