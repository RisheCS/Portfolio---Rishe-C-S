import { RobotBlinkEyes } from './RobotBlinkEyes'
export function IronRobot() {
  const arm = <>
    <circle cx="108" cy="199" r="16" fill="url(#iron-joint)" stroke="#e3a54f" strokeWidth="2" />
    <path d="M103 188q-16 4-25 29l17 13q16-8 24-26l-4-12Z" fill="url(#iron-red)" stroke="#6a211d" strokeWidth="2" />
    <path d="M100 191q-10 6-16 19l14 5 15-17Z" fill="url(#iron-gold)" stroke="#9a562c" strokeWidth="1.5" />
  </>
  const forearm = <>
    <circle cx="87" cy="225" r="10" fill="url(#iron-joint)" stroke="#b58a52" strokeWidth="2" />
    <path d="m77 222 18 5 5 9-10 27-20-7-2-12Z" fill="url(#iron-red)" stroke="#72241e" strokeWidth="2" />
    <path d="m78 229 13 4-6 19-12-4Z" fill="url(#iron-gold)" stroke="#a35d30" strokeWidth="1.5" />
    <path d="m80 237 9 3m-11 3 8 3" stroke="#633526" strokeWidth="2" strokeLinecap="round" />
  </>
  const restHand = <path d="M73 255q-4 8 1 17l8 8q5 2 7-2l-5-8q9 6 12 0 1-6-8-13Z" fill="url(#iron-gold)" stroke="#84502d" strokeWidth="2" />
  return <>
    <defs>
      <linearGradient id="iron-red" x1="0" y1="0" x2="1" y2="1">
        <stop stopColor="#ff8a58" /><stop offset=".27" stopColor="#d94030" /><stop offset=".66" stopColor="#92221f" /><stop offset="1" stopColor="#511820" />
      </linearGradient>
      <linearGradient id="iron-gold" x1="0" y1="0" x2=".85" y2="1">
        <stop stopColor="#fff0b8" /><stop offset=".32" stopColor="#edbc65" /><stop offset=".7" stopColor="#c58038" /><stop offset="1" stopColor="#83502b" />
      </linearGradient>
      <linearGradient id="iron-joint" x1="0" y1="0" x2="1" y2="1">
        <stop stopColor="#5d5960" /><stop offset=".5" stopColor="#302831" /><stop offset="1" stopColor="#171922" />
      </linearGradient>
      <radialGradient id="iron-core"><stop stopColor="#f0ffff" /><stop offset=".45" stopColor="#8cf3ff" /><stop offset="1" stopColor="#238bd1" /></radialGradient>
    </defs>
    <g className="robot-ground" fill="none">
      <ellipse cx="176" cy="339" rx="91" ry="13" stroke="#ffca68" strokeOpacity=".26" strokeDasharray="4 6" />
      <ellipse cx="176" cy="339" rx="73" ry="8" stroke="#76e8ff" strokeOpacity=".55" />
    </g>
    <g className="robot-float">
      <g className="robot-thruster">
        <path d="M156 299q-2 15 11 27l9 15 8-17q14-11 10-25Z" fill="url(#robot-flame)" />
        <path className="robot-flame-core" d="M165 301q-1 13 10 29 10-13 11-29Z" fill="#b7f7ff" />
      </g>
      <g transform="translate(350 0) scale(-1 1)">
        <g className="robot-wave-arm">
          {arm}
          <g className="robot-wave-forearm">
            {forearm}
            <g className="robot-hand-rest">{restHand}</g>
            <g className="robot-hand-open" fill="url(#iron-gold)" stroke="#84502d" strokeWidth="1.7" strokeLinejoin="round">
              <path d="M73 254q-5 7-2 16l3 12q2 4 5 1l-1-12 4 16q3 3 5 0l-2-16 5 13q3 3 5-1l-3-15 4 6q4 3 5-1l-5-13q-4-7-10-7Z" />
              <circle cx="84" cy="263" r="4" fill="url(#iron-core)" />
            </g>
          </g>
        </g>
      </g>
      <g className="robot-rest-arm">{arm}{forearm}{restHand}</g>
      <path d="m139 248 72 0-4 29-31 25-31-25Z" fill="url(#iron-joint)" stroke="#6c3528" strokeWidth="2" />
      <path d="m148 267 28 13 27-13-5 17-22 17-22-17Z" fill="url(#iron-red)" stroke="#a66732" strokeWidth="2" />
      <path d="m115 194 23-17 37-5 37 5 23 17-8 45-25 27-27 12-27-12-25-27Z" fill="url(#iron-red)" stroke="#70251e" strokeWidth="2.5" />
      <path d="m120 194 21-13 26 4-8 15-29 9Zm110 0-21-13-26 4 8 15 29 9Z" fill="url(#iron-gold)" stroke="#a25c2e" strokeWidth="1.5" />
      <path d="m126 219 18 8 10 25-20-13Zm98 0-18 8-10 25 20-13Z" fill="url(#iron-gold)" stroke="#9b532a" strokeWidth="1.5" />
      <path d="m153 201 22-11 22 11 10 22-10 23-22 13-22-13-10-23Z" fill="url(#iron-joint)" stroke="#e1a254" strokeWidth="3" />
      <circle cx="175" cy="222" r="19" fill="url(#iron-gold)" stroke="#643e2a" strokeWidth="2" />
      <circle cx="175" cy="222" r="14" fill="url(#iron-core)" stroke="#baf9ff" strokeWidth="2" />
      <path d="m175 211 10 17h-20Z" fill="#eaffff" stroke="#53c6e7" strokeWidth="1.5" />
      <path d="m151 257 24 11 24-11m-37 13 13 6 13-6" fill="none" stroke="#f0b763" strokeWidth="2" strokeLinecap="round" />
      <path d="M154 166v15l21 8 21-8v-15Z" fill="url(#iron-joint)" />
      <g className="robot-head">
        <path d="m101 111 12-28 26-15 36-7 36 7 26 15 12 28-2 34-18 23-28 13-26 4-26-4-28-13-18-23Z" fill="url(#iron-red)" stroke="#72231e" strokeWidth="2.5" />
        <path d="m111 107 12-20 23-11 29-6 29 6 23 11 12 20-10-6-23-12-31-5-31 5-23 12Z" fill="#ed6543" opacity=".75" />
        <path d="m119 105 19-14 22 3 15-9 15 9 22-3 19 14 3 34-14 24-23 11-22 4-22-4-23-11-14-24Z" fill="url(#iron-gold)" stroke="#985328" strokeWidth="2" />
        <path d="m138 92 18 6 9 15-18-5-19 2Zm74 0-18 6-9 15 18-5 19 2Z" fill="#f7d580" stroke="#a96b34" strokeWidth="1.5" />
        <path d="m124 114 20-4 20 7-6 13-24-3Zm102 0-20-4-20 7 6 13 24-3Z" fill="url(#iron-joint)" stroke="#734529" strokeWidth="2" />
        <g className="robot-eye-track">
          <RobotBlinkEyes fill="#a1f5ff">
            <path d="m129 116 15-2 16 5-5 5-20-2Zm92 0-15-2-16 5 5 5 20-2Z" />
          </RobotBlinkEyes>
        </g>
        <path d="m164 117 11-10 11 10-5 17-6 5-6-5Z" fill="url(#iron-gold)" stroke="#a45e2d" strokeWidth="1.5" />
        <path d="m124 134 16 8 10 17-15-8Zm102 0-16 8-10 17 15-8Z" fill="#a65d30" />
        <path className="robot-mouth-rest" d="m159 150 16-3 16 3-5 6h-22Z" fill="url(#iron-joint)" stroke="#8a542d" strokeWidth="1.5" />
        <g className="robot-speaking-mouth"><ellipse cx="175" cy="152" rx="11" ry="5" fill="#493129" /><ellipse cx="175" cy="151" rx="7" ry="2" fill="#8ceeff" /></g>
        <path d="m157 165 18 5 18-5m-81-46-4 16 8 11m122-27 4 16-8 11" fill="none" stroke="#7e3a22" strokeWidth="2" strokeLinecap="round" />
      </g>
    </g>
  </>
}
