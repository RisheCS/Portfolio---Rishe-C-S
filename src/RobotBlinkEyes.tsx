import type { ReactNode } from 'react'

export function RobotBlinkEyes({ fill, children }: { fill: string; children: ReactNode }) {
  return <>
    <g className="robot-eyes" fill={fill}>{children}</g>
    <g className="robot-closed-eyes" fill="none" stroke={fill} strokeWidth="4" strokeLinecap="round">
      <path d="M132 128 Q142 113 152 128 M196 128 Q206 113 216 128" />
    </g>
  </>
}
