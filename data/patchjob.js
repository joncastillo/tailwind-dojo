// Patch Job: the palette, the order of rounds and what the landlord says.
export const SHADES = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];

// In the order of the color wheel, so neighbours on the slider are the hues that are easy to mix up.
export const HUES = ['red', 'orange', 'amber', 'yellow', 'lime', 'green', 'emerald', 'teal', 'cyan', 'sky', 'blue', 'indigo', 'violet', 'purple', 'fuchsia', 'pink', 'rose'];

// Opacity steps, as in bg-sky-500/40. 100 is the class with no slash.
export const ALPHAS = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100];

// sliders: what the player tunes; show: the sliders on screen (the others are locked on the right value).
// pool: 'basic' draws the wall's hue from eight easy-to-tell hues, 'all' from every one on the slider.
// named: the wall's class is spelled out above it (the first rounds teach the names; the rest test them).
// time is in seconds; a first play gets a little more.
export const PLAN = [
    { mode: 'shade', sliders: ['shade'], show: ['hue', 'shade'], pool: 'basic', named: true, time: 24 },
    { mode: 'shade', sliders: ['shade'], show: ['hue', 'shade'], pool: 'basic', named: true, time: 22 },
    { mode: 'shade', sliders: ['shade'], show: ['hue', 'shade'], pool: 'basic', time: 20 },
    { mode: 'hue', sliders: ['hue'], show: ['hue', 'shade'], pool: 'basic', named: true, time: 22 },
    { mode: 'hue', sliders: ['hue'], show: ['hue', 'shade'], pool: 'basic', time: 20 },
    { mode: 'hue', sliders: ['hue'], show: ['hue', 'shade'], pool: 'all', time: 20 },
    { mode: 'both', sliders: ['hue', 'shade'], show: ['hue', 'shade'], pool: 'basic', time: 24 },
    { mode: 'both', sliders: ['hue', 'shade'], show: ['hue', 'shade'], pool: 'all', time: 22 },
    { mode: 'alpha', sliders: ['alpha'], show: ['shade', 'alpha'], pool: 'all', named: true, time: 22 },
    { mode: 'glass', sliders: ['shade', 'alpha'], show: ['shade', 'alpha'], pool: 'all', time: 24 },
    { mode: 'boss', sliders: ['hue', 'shade', 'alpha'], show: ['hue', 'shade', 'alpha'], pool: 'all', time: 30 },
    { mode: 'boss', sliders: ['hue', 'shade', 'alpha'], show: ['hue', 'shade', 'alpha'], pool: 'all', time: 28 }
];

// The eight hues that are easy to tell apart, used while the names are still new.
export const BASIC_HUES = ['red', 'orange', 'yellow', 'green', 'sky', 'violet', 'pink', 'teal'];

// What a shade number means, for the lesson under every round.
export const shadeWord = shade => shade <= 100 ? 'almost white' : shade === 200 ? 'pastel' : shade <= 400 ? 'light' : shade === 500 ? 'the base colour' : shade <= 700 ? 'strong' : shade <= 900 ? 'dark' : 'almost black';

export const MODE_TEXT = {
    named: 'Learning round: match the class shown below.',
    shade: 'Slide the shade until the patch vanishes.',
    hue: 'Right shade, wrong hue. Fix the hue.',
    both: 'Hue and shade are both off.',
    alpha: 'See-through paint. Match the opacity.',
    glass: 'Shade and opacity are both off.',
    boss: 'Everything is off. Mix all three.'
};

export const TIPS = {
    hue: 'The word is the hue. Neighbours on the slider are the ones people mix up.',
    shade: 'The number is the shade: 50 is nearly white, 950 nearly black.',
    alpha: 'The slash is opacity: /40 is 40% paint, 60% of what is behind it.'
};

export const QUIPS = {
    exact: ['The landlord suspects nothing.', 'What hole? There was never a hole.', 'Deposit: safe.', 'Invisible. You were never here.', 'The landlord nods and moves on.'],
    close: ['The landlord squints, then shrugs.', 'It passes in bad light.', 'Close enough if nobody leans in.'],
    miss: ['The landlord is taking photos.', 'That is a rectangle of a different color.', 'There goes the deposit.'],
    slow: ['The landlord walked in mid-stroke.', 'Too slow. The paint is still wet.']
};
