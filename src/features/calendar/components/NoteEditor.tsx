import type { ReactElement } from 'react'
import { useCallback,useEffect, useMemo, useRef, useState } from 'react'

import { CALENDAR_LIMITS, parseRangeKey, useCalendar } from '@/features/calendar'

type SaveStatus = 'idle' | 'saving' | 'saved'

interface NoteEditorProps {
  noteKey: string
  selectedNoteLabel: string
  selectionHint: string
  currentYear: number
  currentMonth: number
}

export function NoteEditor({ noteKey, selectedNoteLabel, selectionHint, currentYear, currentMonth }: NoteEditorProps): ReactElement {
  const { notes, saveNote, deleteNote } = useCalendar()

  const [noteDraft, setNoteDraft] = useState('')
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('idle')
  const [savedNoteKey, setSavedNoteKey] = useState<string | null>(null)
  const [pendingSave, setPendingSave] = useState<{ key: string; value: string } | null>(null)
  const [shakeTrigger, setShakeTrigger] = useState(0)
  // Bumping this as a `key` forces a full remount of the editor panel on date switch,
  // which triggers the entry animation without needing a CSS transition workaround.
  const [noteKeyVersion, setNoteKeyVersion] = useState(0)
  
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  // Per-key draft cache so switching dates doesn't lose unsaved work.
  // Not pruned — low risk since note strings are small, but cap this if storage becomes a concern.
  const draftByKey = useRef<Record<string, string>>({})

  // On date switch: restore that key's draft, reset transient UI state, and trigger crossfade.
  // notes is intentionally excluded — re-syncing from the store would overwrite unsaved edits.
   
  useEffect(() => {
    setNoteDraft(draftByKey.current[noteKey] ?? notes[noteKey] ?? '')
    setSaveStatus('idle')
    setPendingSave(null)
    setNoteKeyVersion((v) => v + 1)
    // notes is intentionally excluded — re-syncing from the store would overwrite unsaved edits.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [noteKey])

  // Process pending saves with 240ms debounce
  useEffect(() => {
    if (!pendingSave) {
      return undefined
    }

    const timeoutId = window.setTimeout(() => {
      saveNote(pendingSave.key, pendingSave.value)
      setSavedNoteKey(pendingSave.key)
      setSaveStatus('saved')
      setPendingSave(null)
      // Clear the draft so the textarea resets after a successful save
      setNoteDraft('')
    }, 240)

    return () => {
      window.clearTimeout(timeoutId)
    }
  }, [pendingSave, saveNote])

  useEffect(() => {
    if (saveStatus === 'saved') {
      textareaRef.current?.focus()
      const timer = window.setTimeout(() => setSaveStatus('idle'), 2000)
      return () => window.clearTimeout(timer)
    }
    return undefined
  }, [saveStatus])

  const noteMaxLength = CALENDAR_LIMITS.maxNoteLength
  const canSaveNote = noteKey !== 'unselected' && noteDraft.trim().length > 0 && saveStatus !== 'saving'
  const charsRemaining = noteMaxLength - noteDraft.length

  const onNoteChange = useCallback((value: string) => {
    const atLimit = value.length >= noteMaxLength
    const sliced = value.slice(0, noteMaxLength)
    if (atLimit) setShakeTrigger((n) => n + 1)
    setSaveStatus('idle')
    setNoteDraft(sliced)
    
    // Prune cache if it grows too large (e.g., > 50 entries) to prevent unbounded growth
    if (!(noteKey in draftByKey.current) && Object.keys(draftByKey.current).length >= 50) {
      const oldestKey = Object.keys(draftByKey.current)[0]
      if (oldestKey) {
        const { [oldestKey]: _dropped, ...remaining } = draftByKey.current
        draftByKey.current = remaining
      }
    }
    
    draftByKey.current[noteKey] = sliced
  }, [noteKey, noteMaxLength])

  const onSaveNote = () => {
    if (!canSaveNote) return
    setSaveStatus('saving')
    setPendingSave({ key: noteKey, value: noteDraft.trim() })
    // Drop the draft for this key now that a save is committed
    const { [noteKey]: _dropped, ...remaining } = draftByKey.current
    draftByKey.current = remaining
  }

  const onDeleteRecentNote = (key: string) => {
    deleteNote(key)
    if (savedNoteKey === key) {
      setSavedNoteKey(null)
      setSaveStatus('idle')
    }
    if (key === noteKey) {
      setNoteDraft('')
    }
  }

  const recentNotes = useMemo(() => {
    const currentViewDate = new Date(currentYear, currentMonth - 1, 1).getTime()

    return Object.entries(notes)
      .filter(([key, value]) => key !== 'unselected' && value.trim().length > 0)
      .map(([key, value]) => {
        const { start } = parseRangeKey(key)
        const distance = Math.abs(start.getTime() - currentViewDate)
        return { key, value, distance }
      })
      .sort((a, b) => a.distance - b.distance)
      .slice(0, 6)
      .map((item) => ({
        ...item,
        isFresh: item.key === savedNoteKey && saveStatus === 'saved',
      }))
  }, [notes, currentYear, currentMonth, savedNoteKey, saveStatus])

  const saveButtonLabel = saveStatus === 'saving' ? 'Saving...' : saveStatus === 'saved' ? 'Saved' : 'Save note'
  const saveFeedbackLabel = saveStatus === 'saving' ? 'Saving note...' : saveStatus === 'saved' ? 'Note saved successfully.' : 'Notes are stored per selected date or range.'
  const saveButtonClassName = canSaveNote ? 'bg-primary text-white cursor-pointer hover:bg-primary-700 hover:scale-[1.02] hover:shadow-soft active:scale-[0.97] transition-all duration-200' : 'bg-muted-300 text-surface/60 cursor-not-allowed opacity-60'
  const saveFeedbackClassName = saveStatus === 'saved' ? 'bg-primary-50 text-primary-700 animate-fade-in' : 'bg-muted-100 text-muted'

  return (
    <aside 
      className="flex flex-col space-y-4 rounded-panel border border-muted-300 bg-surface p-4 shadow-soft sm:p-5"
      style={{ paddingBottom: 'calc(1rem + env(safe-area-inset-bottom))' }}
    >
      <div className="flex flex-col space-y-1">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-primary-700">Notes</h2>
        </div>
        <div className="flex items-start gap-2">
          {selectedNoteLabel === selectionHint && (
            <svg className="mt-1 h-3.5 w-3.5 text-muted/40" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
          )}
          <p className="text-sm leading-relaxed text-muted/70">{selectedNoteLabel}</p>
        </div>
      </div>

      {noteKey === 'unselected' ? (
        /* Empty state */
        <div className="flex flex-1 flex-col items-center justify-center gap-3 py-8 text-center animate-fade-in">
          <svg className="h-10 w-10 text-muted/30" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          <p className="text-sm font-medium text-muted/50">Select a date to start planning</p>
          <p className="text-[11px] text-muted/30">Click any date or drag to select a range</p>
        </div>
      ) : (
        <div key={noteKeyVersion} className="animate-note-in flex flex-col space-y-3">
          <label className="block space-y-2">
            <span className="text-xs font-semibold uppercase tracking-wide text-muted">Write a note</span>
            <textarea
              ref={textareaRef}
              value={noteDraft}
              onChange={(event) => onNoteChange(event.target.value)}
              onInput={(e) => {
                const el = e.currentTarget
                el.style.height = 'auto'
                el.style.height = `${el.scrollHeight}px`
              }}
              maxLength={noteMaxLength}
              rows={4}
              className="w-full min-h-[7rem] resize-none rounded-card border border-muted-300 bg-surface-elevated px-3 py-2 text-sm text-primary-700 outline-none transition duration-200 ring-primary focus:ring-2 overflow-hidden"
              placeholder="Capture planning context for this date or range"
            />
          </label>

          <div className="flex items-center justify-between text-xs">
            <span
              key={shakeTrigger}
              className={`${charsRemaining <= 20 ? 'text-accent-700' : 'text-muted'} ${charsRemaining === 0 ? 'animate-shake font-semibold' : ''}`}
            >
              {charsRemaining} characters left
            </span>
            <button
              type="button"
              onClick={onSaveNote}
              disabled={!canSaveNote}
              className={`rounded-card px-3 py-2 font-semibold text-surface transition-all duration-300 hover:-translate-y-0.5 hover:shadow-soft disabled:cursor-not-allowed disabled:bg-muted-300 ${saveButtonClassName} ${saveButtonLabel === 'Saved' ? 'scale-105 bg-green-600 shadow-lg' : ''}`}
            >
              {saveButtonLabel}
            </button>
          </div>

          <div className={`rounded-card px-3 py-2 text-sm transition-all duration-300 ${saveFeedbackClassName}`}>
            {saveFeedbackLabel}
          </div>
        </div>
      )}

      <div className="space-y-2">
        <h3 className="text-sm font-semibold uppercase tracking-wide text-muted">Recent notes</h3>
        <ul className="space-y-2">
          {recentNotes.length === 0 ? (
            <li className="rounded-card bg-muted-100 px-3 py-2 text-sm text-muted">No notes yet.</li>
          ) : (
            recentNotes.map((item) => (
              <li
                key={item.key}
                className={`overflow-hidden rounded-card bg-muted-100 px-3 py-2 text-sm text-primary-700 ${item.isFresh ? 'animate-fade-in ring-1 ring-primary/15' : ''}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted">{item.key.replace('__', ' - ')}</p>
                  <button
                    type="button"
                    onClick={() => onDeleteRecentNote(item.key)}
                    className="rounded-full border border-muted-300 bg-surface px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-muted transition hover:border-accent hover:text-accent-700"
                  >
                    Delete
                  </button>
                </div>
                <p className="whitespace-pre-wrap break-words">{item.value}</p>
              </li>
            ))
          )}
        </ul>
      </div>
    </aside>
  )
}
