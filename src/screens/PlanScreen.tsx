import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import { useCallback, useEffect, useMemo } from 'react'
import { AdjustSheet } from '../components/AdjustSheet'
import { AskBar, Wave } from '../components/AskBar'
import { PlanChart } from '../components/Charts'
import { PlanWord, Sentence, Stop } from '../components/PlanWord'
import { ClashCard, Heard } from '../components/Rows'
import { Actions, Facts, PanelBody, Row, Screen } from '../components/Screen'
import { UndoIcon } from '../components/icons'
import { t } from '../lang'
import { atEnd, clash, endOf, eur, fixedMonthly, dateOf, goalDate, keepNow, minMonthly, reason, understand, work, type Plan } from '../plan'
import { cancel as micOff, listen as micOn, stop, useSpeech } from '../speech'
import type { ScreenProps } from './StartScreens'
import { outline } from '../components/styles'

/** The plan as one sentence. `was` shows the old amounts next to the new ones. */
export function PlanSentence({ plan, was, selected, onEdit }: { plan: Plan; was?: Plan; selected?: boolean; onEdit?: () => void }) {
  const now = work(plan)
  const old = was && (was.monthly !== plan.monthly || endOf(was) !== endOf(plan)) ? work(was) : undefined
  const edit = onEdit && { onClick: onEdit, label: t(`${eur(plan.monthly)} every payday, change`, `${eur(plan.monthly)} с каждой зарплаты, изменить`) }
  const monthly = <PlanWord colour="payday" was={old && was!.monthly !== plan.monthly ? eur(was!.monthly) : undefined} selected={selected} {...edit}>{eur(plan.monthly)}</PlanWord>
  // While she changes the amount, the bonus stays in the sentence even at €0, so the lines below do not jump.
  const june = (now.fromJune > 0 || (selected && plan.june)) && <PlanWord colour="june" was={old && old.fromJune !== now.fromJune ? eur(old.fromJune) : undefined}>{eur(now.fromJune)}</PlanWord>
  const total = <PlanWord colour="goal" was={old && old.total !== now.total ? eur(old.total) : undefined}>{eur(now.total)}</PlanWord>
  const date = <Stop><PlanWord colour="goal" was={old && endOf(was!) !== endOf(plan) ? goalDate(was!) : undefined}>{goalDate(plan)}</PlanWord></Stop>
  return (
    <Sentence>
      {t(
        <>Save {monthly} every payday, {june && <>plus {june} from your&nbsp;June&nbsp;bonus, </>}to have {total} by {date}</>,
        <>По {monthly} с&nbsp;каждой зарплаты{june && <> и&nbsp;{june} из&nbsp;июньской премии</>}&nbsp;— это {total} к&nbsp;{date}</>,
      )}
    </Sentence>
  )
}

/**
 * Plan, Adjust, Listening and the spoken change are one screen with four modes,
 * so the sentence and the chart never jump and nothing is lost between them.
 */
export function PlanScreen({ state, update }: ScreenProps) {
  const { mode, was, heard, running, limit, month } = state
  const plan = useMemo<Plan>(() => ({ ...state.plan, keep: limit }), [state.plan, limit])
  /** The plan would leave less than she always keeps, so that comes before approving. */
  const off = clash({ ...plan, held: undefined }, month, limit)
  const fixed = fixedMonthly(plan)
  const before: Plan = { ...plan, monthly: was, end: state.wasEnd ?? plan.end }
  // The plan before this change, kept while the change goes on.
  const start = mode === 'read' ? { was: plan.monthly, wasEnd: plan.end } : { was }

  const change = useCallback(
    (words: string) => {
      const a = understand(words, plan)
      const next = a.end ? atEnd(plan, a.end) : a.to === undefined ? undefined : { ...plan, monthly: a.to }
      // What she always keeps comes before any other comment on the amount.
      const over = next && clash({ ...next, held: undefined }, month, limit)
      const result = { words, result: over ? `${a.text.split(/(?<=\.) /)[0]} ${t(`It would leave ${eur(over.left)}, under your ${eur(limit)}.`, `Останется ${eur(over.left)}, а нужно ${eur(limit)}.`)}` : a.text }
      const was = mode === 'read' ? { was: plan.monthly, wasEnd: plan.end } : {}
      if (next) update({ mode: 'voice', ...was, plan: next, heard: result })
      else update({ mode: 'read', plan: mode === 'listen' ? { ...plan, monthly: state.was } : plan, heard: result })
    },
    [plan, mode, state.was, month, limit, update],
  )
  const example = fixed ? t('Can I save less every month?', 'Можно откладывать меньше?') : plan.monthly > minMonthly(plan) ? t('A bit less every month', 'Чуть меньше каждый месяц') : t('A bit more every month', 'Чуть больше каждый месяц')
  const listen = () => {
    micOn('plan', example)
    update({ mode: 'listen', ...start, heard: null })
  }
  const cancel = () => {
    micOff()
    update({ mode: 'read', plan: before, heard: null })
  }
  const accept = () => update({ mode: 'read', was: plan.monthly, wasEnd: plan.end, heard: null })
  const openSlider = () => update({ mode: 'adjust', ...start, heard: null })

  const back =
    mode !== 'read' ? cancel : () => update(running ? { screen: 'running', heard: null } : { screen: 'free', heard: null })

  return (
    <Screen
      id={`plan/${mode}`}
      title={running ? t('Change plan', 'Новая сумма') : t('Your plan', 'Ваш план')}
      onBack={back}
      lime={mode === 'adjust'}
      top={
        <>
          <PlanSentence plan={plan} was={mode === 'voice' ? before : undefined} selected={mode === 'adjust'} onEdit={mode === 'listen' || fixed ? undefined : openSlider} />
          <Facts className="planned"><PlanChart plan={plan} keepJune={mode === 'adjust' && plan.june} /></Facts>
        </>
      }
      panel={
        <PanelBody>
          {mode === 'adjust' && <AdjustSheet plan={{ ...plan, held: undefined }} limit={limit} month={month} was={was} onChange={(monthly) => update({ plan: { ...plan, monthly } })} onDone={accept} onCancel={cancel} onMic={listen} />}
          {mode === 'listen' && <Listening onDone={change} onCancel={cancel} />}
          {mode === 'voice' && (
            <>
              {heard && <Heard spoken={heard.words} result={heard.result} />}
              <Actions>
                <Row>
                  <Button variant="contained" onClick={accept}>{t('Change to', 'Изменить на')} {plan.monthly === was && endOf(before) !== endOf(plan) ? dateOf(endOf(plan)) : eur(plan.monthly)}</Button>
                  <Button variant="outlined" sx={{ flex: '0 0 auto !important', ...outline }} startIcon={<UndoIcon />} onClick={cancel}>{t('Undo', 'Вернуть')}</Button>
                </Row>
                <AskBar prompt={t('Say another change', 'Скажите ещё раз')} onMic={listen} />
              </Actions>
            </>
          )}
          {mode === 'read' && (
            <>
              {heard ? <Heard spoken={heard.words} result={heard.result} onClose={() => update({ heard: null })} /> : !off && <Typography>{reason(plan)}</Typography>}
              {off && <ClashCard clash={off} limit={limit} onKeep={(limit) => update({ limit, running: running && keepNow(running, month, limit), plan: { ...plan, keep: limit }, heard: null })} onPlan={(to) => update({ plan: { ...to, held: plan.held }, heard: null })} />}
              <Actions>
                {!off && <Row><Button variant="contained" onClick={() => update({ screen: 'approve', heard: null })}>{t('Review and approve', 'Проверить и подтвердить')}</Button></Row>}
                <AskBar prompt={fixed ? t('Ask about this plan', 'Спросите о плане') : t('Or say a change', 'Или скажите, что изменить')} onMic={listen} />
              </Actions>
            </>
          )}
        </PanelBody>
      }
    />
  )
}

/** Her words appear while she speaks, then the change is shown. */
function Listening({ onDone, onCancel }: { onDone: (words: string) => void; onCancel: () => void }) {
  const { on, text } = useSpeech('plan', onDone)
  // After a reload the microphone is off, so there is nothing to wait for.
  useEffect(() => {
    if (!on) onCancel()
    // Only when it opens.
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  // The phone's own Back also turns the microphone off.
  useEffect(() => {
    window.addEventListener('popstate', micOff)
    return () => window.removeEventListener('popstate', micOff)
  }, [])
  return (
    <>
      <Heard spoken={text ? `${text}…` : '…'} result={t('Listening. Nothing changes until you confirm.', 'Слушаю. Без вашего согласия ничего не изменится.')} />
      <Actions>
        <Row>
          <Button variant="contained" onClick={() => (on ? stop() : onCancel())}>{t('Done', 'Готово')}</Button>
          <Button variant="outlined" sx={{ flex: '0 0 auto !important', ...outline }} onClick={onCancel}>{t('Cancel', 'Отмена')}</Button>
        </Row>
        <Wave />
      </Actions>
    </>
  )
}
