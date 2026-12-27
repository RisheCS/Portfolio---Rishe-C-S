export const themes = [
  { id: 'dark', name: 'Midnight', color: '#66e5d0', background: '#0b111b' },
  { id: 'light', name: 'Daylight', color: '#087968', background: '#f4f6f4' },
  { id: 'forest', name: 'Forest', color: '#9be275', background: '#101a16' },
  { id: 'solar', name: 'Solar', color: '#ffc36a', background: '#21170f' },
  { id: 'nebula', name: 'Nebula', color: '#c5a2ff', background: '#171126' },
  { id: 'ocean', name: 'Ocean', color: '#126697', background: '#eaf5fb' },
  { id: 'terracotta', name: 'Terracotta', color: '#a44729', background: '#fbf0e6' },
  { id: 'iron', name: 'Iron Man', color: '#ffca68', background: '#180d10' },
] as const

export type Theme = typeof themes[number]['id']

export function isTheme(value: string | null): value is Theme {
  return themes.some(theme => theme.id === value)
}
