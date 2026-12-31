import { useEffect, useRef, useState } from 'react'
import { Icon } from './Icons'
import { themes, type Theme } from './themes'

export function ThemePicker({ theme, onChange }: { theme: Theme; onChange: (theme: Theme, origin: DOMRect) => void }) {
  const [open, setOpen] = useState(false)
  const container = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const outside = (event: PointerEvent) => {
      if (!container.current?.contains(event.target as Node)) setOpen(false)
    }
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { setOpen(false); trigger.current?.focus() }
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('keydown', escape)
    }
  }, [open])

  return <div className="theme-picker" ref={container} onBlur={event => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOpen(false)
  }}>
    <button ref={trigger} className="theme-toggle" type="button" aria-label="Choose color theme" aria-expanded={open} aria-controls="theme-options" title="Choose color theme" onClick={() => setOpen(!open)}>
      <span className="theme-icon" key={theme}><Icon name="palette" size={20} /></span>
    </button>
    {open && <div id="theme-options" className="theme-options" aria-label="Color themes">
      <p>Color theme</p>
      {themes.filter(option => option.id === 'auric' || option.id === 'obsidian').map(option => <button type="button" key={option.id} aria-pressed={theme === option.id} onClick={() => {
        setOpen(false)
        trigger.current?.focus()
        if (option.id !== theme && trigger.current) onChange(option.id, trigger.current.getBoundingClientRect())
      }}>
        <span className="theme-swatch" style={{ background: option.color, borderColor: option.background }} />
        <span>{option.name}</span>
        {theme === option.id && <Icon name="check" size={17} />}
      </button>)}
    </div>}
  </div>
}
