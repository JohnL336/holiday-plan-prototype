import Box from '@mui/material/Box'
import ButtonBase from '@mui/material/ButtonBase'
import Typography from '@mui/material/Typography'
import type { ReactNode } from 'react'
import { EditIcon } from './icons'

export type Colour = 'payday' | 'june' | 'goal'

interface WordProps {
  colour: Colour
  children: string
  was?: string
  selected?: boolean
  /** Not marked yet, while it is being spoken. */
  plain?: boolean
  onClick?: () => void
  label?: string
}

/** An amount or date in the sentence. With onClick it is a control and shows a pencil. */
export function PlanWord({ colour, children, was, selected, plain, onClick, label }: WordProps) {
  const look = {
    display: 'inline-block',
    font: 'inherit',
    letterSpacing: 'inherit',
    lineHeight: 'inherit',
    verticalAlign: 'baseline',
    whiteSpace: 'nowrap',
    // Digits of one width, so the chip fits its amount and stays still while the amount changes.
    fontVariantNumeric: 'tabular-nums',
    // The same gap to the letters on all four sides. Letters carry a little space on their right.
    pl: '0.2em',
    pr: '0.16em',
    borderRadius: 'var(--radius-marker)',
    background: plain ? 'transparent' : `var(--color-marker-${colour})`,
    color: plain ? 'inherit' : `var(--color-marker-${colour}-label)`,
    transition: 'background-color 300ms, color 300ms',
    outline: selected ? '3px solid var(--color-border-strong)' : 0,
    outlineOffset: '-1.5px',
    // Colours the line's 32 px, not the whole 46 px pitch.
    boxDecorationBreak: 'clone',
  } as const
  return (
    <>
      {was && (
        <Box component="s" className="was" sx={{ fontSize: '1.0625rem', fontWeight: 500, lineHeight: 0, letterSpacing: 0, color: 'var(--color-text-secondary)', mr: 'var(--space-6)' }}>
          {was}
        </Box>
      )}
      {onClick ? (
        <ButtonBase
          onClick={onClick}
          aria-label={label}
          sx={{ ...look, position: 'relative', '&::after': { content: '""', position: 'absolute', inset: '-7px -2px' } }}
        >
          {children}
          <EditIcon aria-hidden sx={{ fontSize: '0.72em', ml: '0.2em', mr: '0.06em', verticalAlign: '-0.04em' }} />
        </ButtonBase>
      ) : (
        <Box component="span" sx={look}>{children}</Box>
      )}
    </>
  )
}

/** Real text, so it reads and wraps like a sentence. */
export function Sentence({ size = 'medium', children }: { size?: 'large' | 'medium'; children: ReactNode }) {
  return (
    <Typography
      variant={size === 'large' ? 'h2' : 'h3'}
      component="h1"
      tabIndex={-1}
      sx={{ '--pitch': `var(--pitch-${size})`, lineHeight: 'var(--pitch)', '& > span, & > button, & > .stop > span': { lineHeight: size === 'large' ? '38px' : '32px' } }}
    >
      {children}
    </Typography>
  )
}

/** Keeps the full stop with its word. */
export const Stop = ({ children }: { children: ReactNode }) => (
  <Box component="span" className="stop" sx={{ whiteSpace: 'nowrap', lineHeight: 'inherit !important' }}>
    {children}.
  </Box>
)
