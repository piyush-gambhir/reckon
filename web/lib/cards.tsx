import {
  ACCENT,
  type CardData,
  CORAL,
  DEEP,
  DEEPER,
  FOG,
  HIGHLIGHT,
  INK,
  Line,
  R,
  SOFT,
  T,
} from '@/components/card-kit';

const builds = [
  ['#214', 'SUCCESS', '5m 41s'],
  ['#213', 'SUCCESS', '5m 37s'],
  ['#212', 'FAILURE', '3m 26s'],
];
const bars = [3, 1, 2, 5, 1, 3, 1, 1, 4, 2, 1, 3, 2, 1, 5, 1, 2, 3, 1, 4, 1, 2, 1, 3];

/** The ideas behind reckon, one per card. The facts are those of demo.json. */
export const cards: CardData[] = [
  {
    // A login that stays with reckon.
    command: 'reckon connect jenkins-prod --org acme --provider jenkins --for-env prod',
    fill: DEEP,
    dark: true,
    face: (
      <>
        <T y={38} size={23} weight={650} fill="#ffffff">
          jenkins-prod
        </T>
        <T y={56} size={12} fill={FOG}>
          Your agent never sees the login
        </T>
        <g transform="rotate(-14 100 112)">
          <circle
            cx="58"
            cy="112"
            r="23"
            strokeWidth="15"
            style={{ fill: 'none', stroke: ACCENT }}
          />
          <Line d="M84 112H164M138 114V132M160 114V128" width={15} color={ACCENT} />
        </g>
        <R x={12} y={166} w={176} h={40} r={9} fill={DEEPER} />
        <T x={24} y={183} size={11} fill={FOG}>
          JENKINS_TOKEN
        </T>
        {Array.from({ length: 12 }, (_, index) => (
          <circle key={index} cx={27 + index * 9} cy={195} r={2.8} style={{ fill: '#ffffff' }} />
        ))}
      </>
    ),
  },
  {
    // One saved read, printed like a receipt.
    command: 'reckon run jenkins -- build list checkout --limit 3',
    fill: '#ffffff',
    face: (
      <>
        <T y={38} size={23} weight={650}>
          <tspan x={16}>Builds for</tspan>
          <tspan x={16} dy={24}>
            checkout
          </tspan>
        </T>
        {builds.map(([number, status, time], index) => {
          const bad = status === 'FAILURE';
          return (
            <g key={number}>
              {bad ? <R x={10} y={81 + index * 24} w={180} h={23} r={6} fill="#ffd9d1" /> : null}
              {[
                [18, number, false],
                [64, status, false],
                [182, time, true],
              ].map(([x, text, end]) => (
                <T
                  key={String(text)}
                  x={Number(x)}
                  y={97 + index * 24}
                  size={12}
                  weight={bad ? 650 : 500}
                  fill={bad ? '#a3260d' : INK}
                  end={Boolean(end)}
                >
                  {text}
                </T>
              ))}
            </g>
          );
        })}
        {bars.map((width, index) => (
          <R key={index} x={16 + index * 7.07} y={166} w={width} h={24} fill={INK} />
        ))}
        <T y={204} size={10.5} fill={SOFT}>
          jenkins-prod
        </T>
        <T x={184} y={204} size={10.5} fill={SOFT} end>
          Reads only
        </T>
      </>
    ),
  },
  {
    // The pass an agent wears: one company, one environment.
    command: 'reckon open acme/prod',
    fill: ACCENT,
    face: (
      <>
        <R x={76} y={12} w={48} h={9} r={4.5} fill={INK} />
        <T x={12} y={82} size={68} weight={650}>
          acme
        </T>
        <R x={14} y={100} w={76} h={32} r={16} fill={INK} />
        <T x={52} y={122} size={21} weight={650} fill={ACCENT}>
          <tspan textAnchor="middle">prod</tspan>
        </T>
        {['Jenkins', 'CubeAPM', 'Search Console'].map((tool, index) => (
          <T key={tool} y={166 + index * 18} size={14} weight={600}>
            {tool}
          </T>
        ))}
        <g transform="translate(144 162)">
          <R w={42} h={42} r={10} fill={INK} />
          <Line d="M11 14l9 7.5-9 7.5" width={4} color={ACCENT} />
          <Line d="M24.5 28.5h7" width={4} color={ACCENT} />
        </g>
      </>
    ),
  },
  {
    // A change that waits for a person.
    command: 'reckon act apply a-20261218T101502Z-779a0b4e',
    fill: HIGHLIGHT,
    face: (
      <>
        <T y={48} size={36} weight={650}>
          <tspan x={14}>Needs</tspan>
          <tspan x={14} dy={34}>
            your yes
          </tspan>
        </T>
        <R x={12} y={98} w={176} h={52} r={10} fill="#ffffff" />
        <T x={24} y={117} size={11} fill={SOFT}>
          New bug in SHOP
        </T>
        <T x={24} y={136} size={13} weight={600}>
          Cart total is off by one cent
        </T>
        <T y={169} size={11}>
          Type globex to apply
        </T>
        <R x={12} y={176} w={176} h={32} r={9} fill={INK} />
        <T x={24} y={198} size={18} weight={600} fill="#ffffff">
          glob
        </T>
        <R x={61} y={183} w={8} h={18} r={1} fill={HIGHLIGHT} />
      </>
    ),
  },
  {
    // The morning summary across every company.
    command: 'reckon brief --all-orgs',
    fill: CORAL,
    face: (
      <>
        <path d="M66 74a34 34 0 0 1 68 0Z" style={{ fill: HIGHLIGHT }} />
        <Line
          d="M100 28V15M67 41 58 31M133 41l9-10M52 66 38 62M148 66l14-4"
          width={5}
          color={HIGHLIGHT}
        />
        <Line d="M16 76H184" width={5} />
        <T y={108} size={25} weight={650}>
          Good morning
        </T>
        {[
          ['acme', '1 open session'],
          ['globex', '1 change to approve'],
        ].map(([org, news], index) => (
          <g key={org}>
            <R x={12} y={120 + index * 44} w={176} h={40} r={9} fill="#ffffff" />
            <T x={24} y={137 + index * 44} size={13} weight={650}>
              {org}
            </T>
            <T x={24} y={152 + index * 44} size={11.5} fill={SOFT}>
              {news}
            </T>
          </g>
        ))}
      </>
    ),
  },
];
