/** How long a title or panel takes to move between screens. */
export const SLIDE = '550ms cubic-bezier(0.3, 0, 0.1, 1)'

/** "Savings goals" and "New goal" on the first screen. */
export const SECTION_TITLE = { fontSize: '1.375rem', lineHeight: '28px', fontWeight: 600, letterSpacing: '-0.01em' } as const

/** The look of the small buttons in the top bar. The touch area is 44 px high. */
export const PILL = { flexShrink: 0, height: 32, borderRadius: 'var(--radius-full)', background: 'var(--color-bg-control)', position: 'relative', touchAction: 'manipulation', '&::after': { content: '""', position: 'absolute', inset: '-6px -4px' }, '& .MuiSvgIcon-root': { width: 18, height: 18 } } as const

/** Second buttons on the panel: a line instead of a fill. */
export const outline = { '&&, &&:hover': { background: 'none', boxShadow: 'inset 0 0 0 2px var(--color-border-choice)' } }
