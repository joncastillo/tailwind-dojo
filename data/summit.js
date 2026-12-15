// Summit Smash: the floors. Each floor's ice block must be hidden in one particular way. `need` is what the block must
// be like afterwards, measured on a real copy of the row (does it still take up room, can it be seen, can it be tapped,
// does a screen reader still read it); `tokens` is for rules a still picture cannot show (a state, a breakpoint), where
// the classes themselves are read. `why` is said for each wrong choice that needs more than the table of facts.
const T = (...parts) => parts.map(part => new RegExp(`^${part}$`));

export const FLOORS = [
    { rule: 'Cracked ice. Remove it for everyone, gap and all, and screen readers should skip it too.', need: { space: false, seen: false, reads: false }, answer: 'hidden', choices: ['invisible', 'hidden', 'opacity-0', 'sr-only'],
        teach: 'hidden is display: none. The block leaves the layout completely, so neighbours close the gap, and screen readers skip it.' },
    { rule: 'Hide it, but keep its gap so the row does not jump. Nobody should be able to tap it or hear it.', need: { space: true, seen: false, tappable: false, reads: false }, answer: 'invisible', choices: ['hidden', 'opacity-0', 'sr-only', 'invisible'],
        teach: 'invisible is visibility: hidden. It keeps its room in the layout, cannot be tapped, and screen readers skip it.' },
    { rule: 'A real file input sits over a pretty button. Hide it from sight, keep its room, and keep it tappable.', need: { space: true, seen: false, tappable: true }, answer: 'opacity-0', choices: ['invisible', 'hidden', 'sr-only', 'opacity-0'],
        teach: 'opacity-0 only changes how it paints. The block stays in the layout and still takes taps, which is why it works for an invisible overlay.' },
    { rule: 'An icon button has a text label. Hide the label from eyes, leave no gap, and keep it for screen readers.', need: { seen: false, space: false, reads: true }, answer: 'sr-only', choices: ['opacity-0', 'hidden', 'invisible', 'sr-only'],
        teach: 'sr-only shrinks the element to one pixel and clips it, so nothing shows and nothing takes room, but screen readers still read it.' },
    { rule: 'Hide it from sight and keep the gap. Taps must fall through to what is behind, yet screen readers should still read it.', need: { space: true, seen: false, tappable: false, reads: true }, answer: 'opacity-0 pointer-events-none', choices: ['invisible', 'opacity-0', 'hidden pointer-events-none', 'opacity-0 pointer-events-none'],
        teach: 'opacity-0 hides the paint and keeps room and screen reader text. pointer-events-none then lets taps pass through.' },
    { rule: 'A "Skip to content" link. Hidden until a keyboard user tabs onto it, then it must show.', tokens: T('sr-only', 'focus:not-sr-only'), answer: 'sr-only focus:not-sr-only', choices: ['hidden focus:block', 'invisible focus:visible', 'sr-only focus:not-sr-only', 'sr-only'],
        teach: 'A hidden or invisible element cannot take focus, so a focus: variant never fires. sr-only stays focusable, and focus:not-sr-only brings it back.',
        why: { 'hidden focus:block': 'display: none cannot be focused, so focus:block never happens.', 'invisible focus:visible': 'visibility: hidden cannot be focused, so focus:visible never happens.', 'sr-only': 'It stays hidden even when focused: a keyboard user sees nothing.' } },
    { rule: 'Gone for everyone on a phone, shown again from the md breakpoint up.', tokens: [/^hidden$/, /^md:(block|flex|grid|inline|inline-block|inline-flex)$/], answer: 'hidden md:block', choices: ['md:hidden', 'sr-only md:not-sr-only', 'invisible md:visible', 'hidden md:block'],
        teach: 'Start with the phone: hidden. Then md:block restores a display from 768px up.',
        why: { 'md:hidden': 'That is the other way round: shown on phones, gone from md up.', 'sr-only md:not-sr-only': 'On a phone a screen reader would still read it, and the rule says gone for everyone.', 'invisible md:visible': 'It keeps its gap on a phone, and the rule says gone.' } },
    { rule: 'Shown on a phone, gone from the md breakpoint up.', tokens: T('md:hidden'), answer: 'md:hidden', choices: ['hidden md:block', 'max-md:hidden', 'md:invisible', 'md:hidden'],
        teach: 'md:hidden applies from 768px up, so a phone keeps it. max-md:hidden would remove it on phones instead.',
        why: { 'hidden md:block': 'That hides it on phones and shows it from md up, the other way round.', 'max-md:hidden': 'max-md: applies below 768px, so this hides it on phones.', 'md:invisible': 'It would keep its gap from md up, and the rule says gone.' } }
];

export const LINES = {
    good: ['Crack! Up you go.', 'The ice never saw it coming.', 'Smashed clean through.', 'Hammer time.', 'Next floor.'],
    bad: ['Bonk! Wrong kind of gone.', 'That ice held. Your head did not.', 'Ouch. The block is still in the way.', 'The climber slides back down.']
};
