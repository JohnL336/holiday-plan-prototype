import Box from '@mui/material/Box'
import IconButton from '@mui/material/IconButton'
import Typography from '@mui/material/Typography'
import { createContext, use, useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { SECTION_TITLE, SLIDE } from './styles'
import { MOST, usePanelMotion } from './usePanelMotion'
import { t } from '../lang'
import { MonthPill, SettingsPill } from './MonthControl'
import { BackIcon } from './icons'

const STATUS =
  'M0 9h3v4H0ZM5 7h3v6H5ZM10 4h3v9h-3ZM15 1h3v12h-3ZM31.500 13l-2.800-3.200a4 4 0 0 1 5.600 0ZM26.500 7.300l-1.600-1.800a9.500 9.500 0 0 1 13.200 0l-1.600 1.800a7.200 7.200 0 0 0-10 0ZM46 1h18a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H46a2 2 0 0 1-2-2V3a2 2 0 0 1 2-2ZM67 5h2v4h-2Z'

interface Props {
  title: string
  onBack?: () => void
  /** Changes when the reader should be taken to the new heading. */
  id: string
  /** Facts: the sentence, amounts, charts, the account. Scrolls. */
  top: ReactNode
  /** The assistant: what it says, asks and answers, and the main buttons. Stays at the bottom. */
  panel: ReactNode
  /** Home: the title is a page title. It shrinks into the bar when the panel rises. */
  bigTitle?: boolean
  /** There is space left on this screen, so its facts get more white space. */
  roomy?: boolean
  /** The panel edits the amount in the lime chip, so it takes that colour. */
  lime?: boolean
  /** The first screen: a dark ink panel, so the place to start stands out. */
  ink?: boolean
}

/** The lower part of the panel on the current screen. `Actions` puts its buttons there. */
const FooterContext = createContext<HTMLElement | null>(null)

/** Kept outside the component, because every screen mounts a new one. */
let shown: string | undefined

/**
 * Facts on the page, the assistant on the panel.
 * Only the page scrolls. The panel is outside it, as tall as what the assistant has to say.
 */
export function Screen({ title, onBack, id, top, panel, bigTitle, roomy, lime, ink }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  const [footer, setFooter] = useState<HTMLElement | null>(null)
  const panelRef = useRef<HTMLElement>(null)
  usePanelMotion(panelRef, !!footer)
  useEffect(() => {
    const first = shown === undefined
    if (shown === id) return
    shown = id
    if (first) return
    ref.current?.scrollTo(0, 0)
    ref.current?.querySelector<HTMLElement>('h1')?.focus({ preventScroll: true })
  }, [id])

  return (
    <FooterContext value={footer}>
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
    {/* A new screen fades in here. The panel stays solid and only moves. */}
    <Box ref={ref} className="scroll" sx={{ animation: 'appear 250ms ease-out' }}>
    <Box className={roomy ? 'on-page roomy' : 'on-page'} sx={{ minHeight: '100%', display: 'flex', flexDirection: 'column', '& h1': { outline: 0 } }}>
      <Box className="frame-only" aria-hidden sx={{ height: 34, pt: '12px', pl: 'var(--space-32)', pr: 'var(--space-24)', justifyContent: 'space-between' }}>
        <Typography variant="body2"><span className="day-only">9:41</span><span className="night-only">21:41</span></Typography>
        <Box component="svg" viewBox="0 0 70 14" sx={{ width: 70, height: 14, mt: '4px', fill: 'currentColor' }}>
          <path d={STATUS} />
        </Box>
      </Box>
      <Box component="header" sx={{ height: 'var(--size-header)', display: 'flex', alignItems: 'center', px: 'var(--space-24)' }}>
        {/* Both sides take the same room, so the title is in the middle. Next to a wide right side, a long title moves left just enough to fit. */}
        <Box className={onBack && 'back'} sx={{ flex: '1 1 0', minWidth: onBack ? 48 : 0, transition: `min-width ${SLIDE}` }}>
          {onBack && <IconButton aria-label={t('Back', 'Назад')} onClick={onBack} sx={{ animation: 'appear 300ms ease-out', width: 40, height: 40, background: 'var(--color-bg-control)', position: 'relative', '&::after': { content: '""', position: 'absolute', inset: '-2px' }, '& svg': { width: 20, height: 20 } }}>
            <BackIcon />
          </IconButton>}
        </Box>
        <Typography
          variant="body2"
          component={bigTitle ? 'h1' : 'p'}
          tabIndex={bigTitle ? -1 : undefined}
          sx={{
            flexShrink: 0,
            whiteSpace: 'nowrap',
            m: 0,
            color: 'var(--color-text-primary)',
            ...(bigTitle && SECTION_TITLE),
            transition: `font-size ${SLIDE}`,
          }}
        >
          {title}
        </Typography>
        <Box sx={{ flex: '1 1 0', minWidth: 'max-content', display: 'flex', justifyContent: 'flex-end' }}>
          <Box className="pills" sx={{ pl: 'var(--space-8)', display: 'flex', gap: 'var(--space-8)' }}>
            <MonthPill />
            <SettingsPill />
          </Box>
        </Box>
      </Box>
      <Box sx={{ p: 'var(--space-8) var(--space-24) calc(var(--space-12) + var(--radius-panel))', display: 'flex', flexDirection: 'column', flexGrow: 1 }}>{top}</Box>
    </Box>
    </Box>
      <Box
        component="footer"
        ref={panelRef}
        className={lime ? 'on-panel lime' : ink ? 'on-panel ink' : 'on-panel'}
        // The page runs on behind the round corners.
        sx={{ flexShrink: 0, position: 'relative', mt: 'calc(-1 * var(--radius-panel))', maxHeight: `${MOST * 100}%`, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', overflow: 'clip', borderRadius: 'var(--radius-panel) var(--radius-panel) 0 0', transition: 'background-color 350ms ease-out' }}
      >
        {/* Scrolls only when a long answer meets a short phone. */}
        <Box sx={{ minHeight: 0, overflowY: 'auto', overscrollBehavior: 'none', scrollbarWidth: 'none' }}>{panel}</Box>
        <Box sx={{ flexShrink: 0, mt: 'auto', p: 'var(--space-20) var(--space-24) 0' }}>
          <Box ref={setFooter} />
          <HomeIndicator />
        </Box>
      </Box>
    </Box>
    </FooterContext>
  )
}

/** Opens and closes with the same movement as the panel. Inside the panel it is `still`, because the panel itself moves. */
export function Fold({ open, still, children }: { open: boolean; still?: boolean; children: ReactNode }) {
  return (
    <Box
      inert={!open}
      sx={{ display: 'grid', gridTemplateRows: open ? '1fr' : '0fr', opacity: open ? 1 : 0, visibility: open ? 'visible' : 'hidden', transition: still ? 'opacity 350ms ease-out' : `grid-template-rows ${SLIDE}, opacity 350ms ease-out, visibility 550ms` }}
    >
      <Box sx={{ minHeight: 0, overflow: 'clip', overflowClipMargin: '6px' }}>{children}</Box>
    </Box>
  )
}

/** Between the sentence and what follows it. */
/** Inside Facts, the gap between the facts is space enough. */
export const Divider = ({ inside }: { inside?: boolean }) => <Box aria-hidden sx={{ flexShrink: 0, height: 2, my: inside ? 0 : 'var(--gap-divider)', transition: `margin ${SLIDE}`, background: 'var(--color-divider)' }} />

/** Facts below the sentence. */
export function Facts({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <>
      <Divider />
      <Box className={className} sx={{ display: 'flex', flexDirection: 'column', gap: 'var(--gap-facts)', transition: `gap ${SLIDE}` }}>{children}</Box>
    </>
  )
}

/** What the assistant says, above the buttons. Gone when it has nothing to say. */
export function PanelBody({ children }: { children: ReactNode }) {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-16)', p: 'var(--space-20) var(--space-24) 0', '& > *': { animation: 'appear 350ms ease-out' }, '&:empty': { display: 'none' } }}>
      {children}
    </Box>
  )
}

/** Buttons and ask bar. Written with their screen, shown at the bottom of the panel. */
export function Actions({ children }: { children: ReactNode }) {
  const footer = use(FooterContext)
  return footer && createPortal(<Box className="actions" sx={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-12)' }}>{children}</Box>, footer)
}

export function Row({ children }: { children: ReactNode }) {
  return <Box sx={{ display: 'flex', gap: 'var(--space-8)', '& > .MuiButton-root': { flex: '1 1 0' } }}>{children}</Box>
}

function HomeIndicator() {
  return (
    <Box aria-hidden className="bottom-space">
      <Box className="frame-only" sx={{ width: 134, height: 5, m: '0 auto', borderRadius: 'var(--radius-full)', background: 'var(--color-text-primary)' }} />
    </Box>
  )
}
