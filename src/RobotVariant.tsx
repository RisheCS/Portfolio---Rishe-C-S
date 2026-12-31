import { RobotBlinkEyes } from './RobotBlinkEyes'
import type { Theme } from './themes'

type Variant = Exclude<Theme, 'dark' | 'iron' | 'auric' | 'obsidian'>

const designs: Record<Variant, { head: string; visor: string; body: string; emblem: string; crest: string }> = {
  light: {
    head: 'M96 115q4-31 34-39l45-9 45 9q30 8 34 39l-3 26q-7 25-34 34l-42 7-42-7q-27-9-34-34Z',
    visor: 'M105 119q3-17 23-20l47-5 47 5q20 3 23 20l-4 19q-7 16-27 19l-39 4-39-4q-20-3-27-19Z',
    body: 'M117 193q11-14 32-18h52q21 4 32 18l-5 45q-7 30-53 42-46-12-53-42Z',
    emblem: 'M175 207a12 12 0 1 0 0 24 12 12 0 1 0 0-24m0-5v-4m0 42v-4m-19-17h-5m48 0h-5m-33-13-4-4m36 36-4-4m0-28 4-4m-36 36 4-4',
    crest: 'M149 72l-8-21m62 21 8-21m-75-4a5 5 0 1 0 10 0 5 5 0 1 0-10 0m70 0a5 5 0 1 0 10 0 5 5 0 1 0-10 0',
  },
  forest: {
    head: 'M100 126q-6-32 17-50 22 2 58-19 36 21 58 19 23 18 17 50l-8 25q-22 25-67 30-45-5-67-30Z',
    visor: 'M109 120q9-17 32-22l34-7 34 7q23 5 32 22l-8 19q-23 19-58 22-35-3-58-22Z',
    body: 'M117 190q27-15 58-16 31 1 58 16l-11 48q-17 30-47 43-30-13-47-43Z',
    emblem: 'M159 235q-5-25 34-34 1 25-27 34m-8 7 28-30',
    crest: 'M175 64q-9-15 0-30 12 13 0 30Z',
  },
  solar: {
    head: 'M94 106l20-24 27-5 9-13h50l9 13 27 5 20 24-7 41-28 25-46 9-46-9-28-25Z',
    visor: 'M106 115l20-18 49 3 49-3 20 18-8 25-25 15-36 6-36-6-25-15Z',
    body: 'M115 194l27-17h66l27 17-9 54-30 24-21 8-21-8-30-24Z',
    emblem: 'M175 208a12 12 0 1 0 0 24 12 12 0 1 0 0-24m0-7v-5m0 49v-5m-19-20h-5m49 0h-5m-34-14-4-4m32 32-4-4m0-24 4-4m-32 32 4-4',
    crest: 'M175 66l-11-18 11-12 11 12Z',
  },
  nebula: {
    head: 'M91 118l26-27 18-20 40-13 40 13 18 20 26 27-13 30-37 24-34 9-34-9-37-24Z',
    visor: 'M105 120l24-17 46-9 46 9 24 17-14 23-30 15-26 5-26-5-30-15Z',
    body: 'M115 192l60-18 60 18-21 50-39 39-39-39Z',
    emblem: 'M175 200l5 15 18 6-18 5-5 17-6-17-18-5 18-6Z',
    crest: 'M175 64l-13-19 13-16 13 16Z',
  },
  ocean: {
    head: 'M94 121q0-57 81-57t81 57l-5 27q-14 32-76 34-62-2-76-34Z',
    visor: 'M106 121q0-24 27-28 42-9 84 0 27 4 27 28l-5 18q-9 19-64 22-55-3-64-22Z',
    body: 'M116 194q19-17 59-18 40 1 59 18l-7 45q-12 32-52 41-40-9-52-41Z',
    emblem: 'M155 219a20 20 0 1 0 40 0 20 20 0 1 0-40 0m6 0a14 14 0 1 0 28 0 14 14 0 1 0-28 0m14 0 10-9',
    crest: 'M175 65v-17l14-7m0 0 6 3',
  },
  terracotta: {
    head: 'M100 113q6-38 42-43l33-9 33 9q36 5 42 43l5 14-8 22q-19 26-72 32-53-6-72-32l-8-22Z',
    visor: 'M107 120l18-18 50-9 50 9 18 18-8 20q-20 18-60 22-40-4-60-22Z',
    body: 'M120 190q22-14 55-14 33 0 55 14l-4 43q-6 27-29 42h-44q-23-15-29-42Z',
    emblem: 'M155 207h40m-36 7 8 9-8 9m32-18-8 9 8 9m-23-9h14m-24 15h34',
    crest: 'M161 66v-8q14-10 28 0v8m-14-13V40',
  },
}

function HeadEquipment({ theme }: { theme: Variant }) {
  const shell = { fill: 'url(#variant-shell)', stroke: 'var(--robot-edge)', strokeWidth: 2 }
  const trim = { fill: 'none', stroke: 'var(--robot-trim)', strokeWidth: 2, strokeLinecap: 'round' as const }
  switch (theme) {
    case 'light': return <g fill="url(#variant-side)" stroke="var(--robot-edge)" strokeWidth="2">
      <path d="M107 108l-18 5-6 15 8 16 16 3Z M243 108l18 5 6 15-8 16-16 3Z" />
      <path d="M90 121h10m-12 7h12m160-7h-10m12 7h-12" {...trim} />
    </g>
    case 'forest': return <g {...shell}>
      <path d="M107 126q-22-3-28-29 23 2 32 23Z M243 126q22-3 28-29-23 2-32 23Z" />
      <path d="M85 104l20 18m160-18-20 18" {...trim} />
    </g>
    case 'solar': return <g {...shell}>
      <path d="M105 103l-20 4-5 17 5 25 20 5Z M245 103l20 4 5 17-5 25-20 5Z" />
      <path d="M88 115h12m-14 8h14m-14 8h14m-12 8h12m150-24h12m-12 8h14m-14 8h14m-14 8h12" {...trim} />
    </g>
    case 'nebula': return <g {...shell}>
      <path d="M108 105 79 87l8 40 21 17Z M242 105l29-18-8 40-21 17Z" />
      <path d="m80 89 24 34-17 4m183-38-24 34 17 4" {...trim} />
    </g>
    case 'ocean': return <g {...shell}>
      <rect x="79" y="101" width="29" height="51" rx="13" /><rect x="242" y="101" width="29" height="51" rx="13" />
      <circle cx="92" cy="126" r="9" fill="url(#variant-side)" /><circle cx="258" cy="126" r="9" fill="url(#variant-side)" />
      <path d="M88 126h8m-4-4v8m162-4h8m-4-4v8" {...trim} />
    </g>
    case 'terracotta': return <g {...shell}>
      <path d="M105 111 87 118l-3 22 20 9Z M245 111l18 7 3 22-20 9Z" />
      <path d="M90 124l10-5m-11 12 11-5m-10 12 10-5m160-9-10-5m11 12-11-5m10 12-10-5" {...trim} />
    </g>
  }
}

function HelmetDetail({ theme }: { theme: Variant }) {
  const lines = { fill: 'none', stroke: 'var(--robot-trim)', strokeWidth: 2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }
  switch (theme) {
    case 'light': return <path d="M112 98q63-34 126 0M128 84q47-20 94 0" {...lines} />
    case 'forest': return <g {...lines}>
      <path d="M105 104q33-6 70-37 37 31 70 37M175 67v24m-28-7 20 7m36-7-20 7" />
    </g>
    case 'solar': return <g {...lines}>
      <path d="M121 88h24l8-13h44l8 13h24M151 82h48m-42-5h36" />
      <circle cx="113" cy="104" r="3" /><circle cx="237" cy="104" r="3" />
    </g>
    case 'nebula': return <g {...lines}>
      <path d="M94 117l42-35 39-18 39 18 42 35M136 82l10 15m68-15-10 15M175 64v26" />
    </g>
    case 'ocean': return <g {...lines}>
      <path d="M110 99q65-46 130 0M132 81q43-17 86 0M111 149q64 30 128 0" />
      <circle cx="118" cy="92" r="2.5" /><circle cx="232" cy="92" r="2.5" />
    </g>
    case 'terracotta': return <g {...lines}>
      <path d="M106 103q69-25 138 0M113 95q62-22 124 0M137 80l-5 12m86-12 5 12M116 151l13 6m105-6-13 6" />
    </g>
  }
}

function ArmDetail({ theme }: { theme: Variant }) {
  const paths: Record<Variant, string> = {
    light: 'M78 241l13 6',
    forest: 'M83 242q2-10 12-12-1 12-12 16Z',
    solar: 'M76 236l17 6m-18 0 16 6m-16 0 14 5',
    nebula: 'M81 235l12 5-8 12-9-6Z',
    ocean: 'M75 239q7-5 15 4m-16 3q7-5 15 4',
    terracotta: 'M76 237l17 7m-18-1 16 7m-16-1 13 6',
  }
  return <path d={paths[theme]} fill="none" stroke="var(--robot-trim)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
}

export function RobotVariant({ theme }: { theme: Variant }) {
  const design = designs[theme]
  const panels: Record<Variant, string> = {
    light: '',
    forest: 'M139 204q17-9 36-10 19 1 36 10l-9 32-27 24-27-24Z',
    solar: 'M139 202h72l5 9-8 34-33 13-33-13-8-34Z',
    nebula: 'M175 194l38 25-38 42-38-42Z',
    ocean: 'M175 194a26 26 0 1 1 0 52 26 26 0 1 1 0-52Z',
    terracotta: 'M143 200q32-11 64 0l-3 39-29 15-29-15Z',
  }
  const arm = <g>
    <circle cx="108" cy="199" r="16" fill="url(#variant-side)" stroke="var(--robot-edge)" strokeWidth="2" />
    <path d="M105 191q-15 3-25 27l14 13q17-7 24-25Z" fill="url(#variant-shell)" stroke="var(--robot-edge)" strokeWidth="2" />
    <circle cx="87" cy="225" r="11" fill="url(#variant-side)" stroke="var(--robot-edge)" strokeWidth="2" />
    <path d="M77 223q-9 17-6 33l18 8q11-15 9-34Z" fill="url(#variant-shell)" stroke="var(--robot-edge)" strokeWidth="2" />
    <ArmDetail theme={theme} />
    <path d="M73 255q-4 7 1 17l8 8q5 2 7-2l-5-8q9 6 12 0 1-6-8-13Z" fill="url(#variant-shell)" stroke="var(--robot-edge)" strokeWidth="2" />
  </g>
  return <>
    <defs>
      <linearGradient id="variant-shell" x1="0" y1="0" x2="1" y2="1">
        <stop stopColor="var(--robot-metal-light)" /><stop offset=".48" stopColor="var(--robot-metal)" /><stop offset="1" stopColor="var(--robot-edge)" />
      </linearGradient>
      <linearGradient id="variant-side" x1="0" y1="0" x2="1" y2="1">
        <stop stopColor="var(--robot-metal)" /><stop offset="1" stopColor="#192638" />
      </linearGradient>
    </defs>
    <g className="robot-ground">
      <ellipse cx="176" cy="339" rx="107" ry="19" fill="url(#robot-ground)" />
      <ellipse cx="176" cy="339" rx="73" ry="8" stroke="var(--robot-light)" strokeOpacity=".45" />
      <ellipse cx="176" cy="339" rx="91" ry="13" stroke="var(--robot-light)" strokeOpacity=".18" strokeDasharray="4 6" />
    </g>
    <g className="robot-float">
      <g className="robot-thruster">
        <ellipse cx="176" cy="318" rx="25" ry="25" fill="url(#robot-flame-glow)" />
        <path d="M158 300q-2 13 9 23l9 17 7-15q15-12 11-25Z" fill="url(#robot-flame)" />
        <path className="robot-flame-core" d="M165 302q-1 12 8 20l3 10 5-13q7-9 6-17Z" fill="var(--robot-light)" />
      </g>
      <g transform="translate(350 0) scale(-1 1)">
        <g className="robot-wave-arm">
          <circle cx="108" cy="199" r="16" fill="url(#variant-side)" stroke="var(--robot-edge)" strokeWidth="2" />
          <path d="M105 191q-15 3-25 27l14 13q17-7 24-25Z" fill="url(#variant-shell)" stroke="var(--robot-edge)" strokeWidth="2" />
          <g className="robot-wave-forearm">
            <circle cx="87" cy="225" r="11" fill="url(#variant-side)" stroke="var(--robot-edge)" strokeWidth="2" />
            <path d="M77 223q-9 17-6 33l18 8q11-15 9-34Z" fill="url(#variant-shell)" stroke="var(--robot-edge)" strokeWidth="2" />
            <ArmDetail theme={theme} />
            <path className="robot-hand-rest" d="M73 255q-4 7 1 17l8 8q5 2 7-2l-5-8q9 6 12 0 1-6-8-13Z" fill="url(#variant-shell)" stroke="var(--robot-edge)" strokeWidth="2" />
            <path className="robot-hand-open" d="M73 254q-5 7-2 16l3 12q2 4 5 1l-1-12 4 16q3 3 5 0l-2-16 5 13q3 3 5-1l-3-15 4 6q4 3 5-1l-5-13q-4-7-10-7Z" fill="url(#variant-shell)" stroke="var(--robot-edge)" strokeWidth="2" />
          </g>
        </g>
      </g>
      <g className="robot-rest-arm">{arm}</g>
      <path d="M138 251q-8 25 12 41l26 12 29-13q19-16 11-42Z" fill="url(#variant-side)" stroke="var(--robot-edge)" strokeWidth="2" />
      <path d={design.body} fill="url(#variant-shell)" stroke="var(--robot-edge)" strokeWidth="2.5" />
      {theme === 'light' && <g stroke="var(--robot-trim)" strokeWidth="2" strokeLinecap="round">
        <path d="M126 196l17-7m64 0 17 7M147 263l28 9 28-9" />
        <circle cx="175" cy="220" r="23" fill="url(#robot-glass)" />
      </g>}
      {theme !== 'light' && <path d={panels[theme]} fill="url(#robot-glass)" stroke="var(--robot-edge)" strokeWidth="2" />}
      {theme === 'solar' && <path d="M122 196l12-5m82 5-12-5M147 266h56" fill="none" stroke="var(--robot-trim)" strokeWidth="2.5" />}
      {theme === 'nebula' && <path d="M115 196l21 31-13 15m112-46-21 31 13 15" fill="none" stroke="var(--robot-trim)" strokeWidth="2" />}
      {theme === 'terracotta' && <path d="M126 192q49 14 98 0m-93 58q44 20 88 0" fill="none" stroke="var(--robot-trim)" strokeWidth="2" />}
      <path d={design.emblem} stroke="var(--robot-light)" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M152 174v-15h46v15q-22 12-46 0Z" fill="url(#variant-side)" />
      <g className="robot-head">
        <path d={design.crest} fill="var(--robot-light)" stroke="var(--robot-light)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        <HeadEquipment theme={theme} />
        <path d={design.head} fill="url(#variant-shell)" stroke="var(--robot-edge)" strokeWidth="2.5" />
        <HelmetDetail theme={theme} />
        <path d={design.visor} fill="url(#robot-glass)" stroke="var(--robot-edge)" strokeWidth="3" />
        <g className="robot-eye-track">
          <RobotBlinkEyes fill="var(--robot-light)">
            {theme === 'terracotta' ? <>
              <circle cx="142" cy="122" r="7" /><circle cx="208" cy="122" r="7" />
            </> : theme === 'nebula' ? <>
              <path d="m142 113 12 9-12 9-12-9Zm66 0 12 9-12 9-12-9Z" />
            </> : theme === 'ocean' ? <>
              <circle cx="142" cy="122" r="8" /><circle cx="208" cy="122" r="8" />
            </> : theme === 'forest' ? <>
              <path d="M129 126q8-15 25-9-7 14-25 9Zm67-9q17-6 25 9-18 5-25-9Z" />
            </> : theme === 'light' ? <>
              <path d="M128 118h27l-4 11h-19Zm66 0h27l-4 11h-19Z" />
            </> : <>
              <rect x="132" y="117" width="21" height="12" rx={theme === 'solar' || theme === 'nebula' ? 2 : 6} />
              <rect x="196" y="117" width="21" height="12" rx={theme === 'solar' || theme === 'nebula' ? 2 : 6} />
            </>}
          </RobotBlinkEyes>
        </g>
        <path className="robot-mouth-rest" d="M163 142q12 7 24 0" stroke="var(--robot-light)" strokeWidth="2.5" strokeLinecap="round" />
        <g className="robot-speaking-mouth">
          <ellipse cx="175" cy="144" rx="10" ry="5" fill="var(--robot-light)" />
          <ellipse cx="175" cy="143" rx="6" ry="2" fill="var(--robot-glass, #173e48)" />
        </g>
      </g>
    </g>
  </>
}
