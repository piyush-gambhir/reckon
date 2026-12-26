import { Badge, Box, Canvas, Draw, Move, type SceneProps, Text, Traveller } from '@/components/scene-kit';
import { sessions } from '@/lib/sessions';

const tools = [
  { name: 'Jenkins', detail: 'prod', org: 'acme', reach: [0] },
  { name: 'Jenkins', detail: 'uat', org: 'acme', reach: [1] },
  { name: 'CubeAPM', detail: 'shared', org: 'acme', reach: [0, 1] },
  { name: 'Search Console', detail: 'company', org: 'acme', reach: [0, 1] },
  { name: 'Jenkins', detail: 'company', org: 'globex', reach: [2] },
  { name: 'Jira', detail: 'company', org: 'globex', reach: [2] },
];
/** The tool each context is refused, by index above. CubeAPM belongs to acme. */
const refused = [1, 0, 2];
const top = (index: number) => 26 + index * 50 + (index > 3 ? 32 : 0);
const cable = (index: number) => {
  const y = top(index) + 21;
  return `M120 188C190 188 180 ${y} 262 ${y}`;
};

/** Cables plug into the tools this context owns, and into nothing else. */
export function Scene({ session, step }: SceneProps) {
  return (
    <Canvas>
      {tools.map((tool, index) => {
        const open = tool.reach.includes(session);
        const tried = step >= 2 && refused[session] === index;
        return (
          <g key={index}>
            <Draw d={cable(index)} on={open} color="accent" width={4} delay={index * 90} time={800} />
            <Traveller path={cable(index)} on={open && step >= 1} delay={index * 260} time={1900} />
            <g transform={`translate(262 ${top(index)})`}>
              <g className="scene-fill" style={{ opacity: open || tried ? 1 : 0.4 }}>
                <Box w={212} h={42} stroke={tried ? 'bad' : open ? 'accent' : undefined} />
                <Text x={16} y={27} size={15} bold={open}>
                  {tool.name}
                </Text>
                <Text x={196} y={27} size={13} anchor="end" color="soft">
                  {tool.detail}
                </Text>
              </g>
              <Move scale={tried ? 1 : 0} y={21} show={tried} delay={150}>
                <Badge kind="bad" r={12} />
              </Move>
            </g>
          </g>
        );
      })}
      {[
        { org: 'acme', y: 16 },
        { org: 'globex', y: 248 },
      ].map(({ org, y }) => (
        <Text key={org} x={474} y={y} size={13} anchor="end" color="soft" mono>
          {org}
        </Text>
      ))}
      <rect x="6" y="140" width="124" height="96" rx="16" fill="#17191c" />
      <path d="M52 168 66 180 52 192M72 194H86" fill="none" stroke="var(--site-accent)" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <text x="68" y="220" fontSize="13" fontFamily="var(--font-mono)" textAnchor="middle" fill="#ffffff">
        {sessions[session].ask}
      </text>
    </Canvas>
  );
}
