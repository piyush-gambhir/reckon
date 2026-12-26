import { Mark } from '@/components/mark';

/** A login that stays with Reckon. */
function LoginCard() {
  return (
    <div className="slip bg-[#2c3136]" style={{ color: '#f1f1ef' }}>
      <p className="slip-title">jenkins-prod</p>
      <p className="mt-[0.5em] text-[1.05em] text-[#b9bec5]">Login kept by Reckon</p>
      <svg viewBox="0 0 170 96" className="my-auto w-full -rotate-12">
        <g fill="none" stroke="var(--site-accent)" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="40" cy="48" r="28" strokeWidth="16" />
          <path d="M70 48h84M122 50v24M150 50v18" strokeWidth="16" />
        </g>
      </svg>
      <p className="slip-mono rounded-[0.6em] bg-black/25 px-[0.9em] py-[0.7em]">
        JENKINS_TOKEN
        <br />
        <span className="tracking-[0.12em] text-[#b9bec5]">••••••••••••</span>
      </p>
    </div>
  );
}

/** One saved read, printed like a receipt. */
function ReadCard() {
  const builds = [
    ['#214', 'SUCCESS', '5m 41s'],
    ['#213', 'SUCCESS', '5m 37s'],
    ['#212', 'FAILURE', '3m 26s'],
  ];
  return (
    <div className="slip bg-white">
      <p className="slip-title">Builds for checkout</p>
      <ul className="slip-mono mt-[2em]">
        {builds.map(([number, status, time]) => (
          <li
            key={number}
            className={`flex justify-between rounded-[0.5em] px-[0.7em] py-[0.6em] ${status === 'FAILURE' ? 'bg-[#ffd9d1] font-semibold text-[#a3260d]' : ''}`}
          >
            <span>{number}</span>
            <span>{status}</span>
            <span>{time}</span>
          </li>
        ))}
      </ul>
      <svg viewBox="0 0 170 34" className="mt-auto w-full" preserveAspectRatio="none">
        {[3, 1, 2, 5, 1, 3, 1, 1, 4, 2, 1, 3, 2, 1, 5, 1, 2, 3, 1, 4, 1, 2, 1, 3].map(
          (width, index) => (
            <rect key={index} x={index * 7.1} width={width} height="34" fill="#14161a" />
          ),
        )}
      </svg>
      <p className="slip-mono mt-[0.9em] flex justify-between">
        <span>jenkins-prod</span>
        <span>18 Dec 09:41</span>
      </p>
    </div>
  );
}

/** The pass an agent wears: one company, one environment. */
function PassCard() {
  return (
    <div className="slip bg-(--site-accent)">
      <span className="mx-auto h-[0.8em] w-[4.6em] rounded-full bg-[#0e0f10]" />
      <p className="mt-[0.55em] text-[5.2em] font-semibold leading-none tracking-[-0.065em]">acme</p>
      <p className="mt-[0.35em] self-start rounded-full bg-[#14161a] px-[0.7em] py-[0.15em] text-[1.7em] font-semibold leading-snug tracking-[-0.03em] text-(--site-accent)">
        prod
      </p>
      <ul className="mt-auto text-[1.2em] font-medium leading-[1.55]">
        <li>Jenkins</li>
        <li>CubeAPM</li>
        <li>Search Console</li>
      </ul>
      <Mark className="absolute bottom-[1.5em] right-[1.5em] size-[3.4em]" />
    </div>
  );
}

/** A change that waits for a person. */
function ApprovalCard() {
  return (
    <div className="slip bg-[#ffd166]">
      <p className="slip-title">
        Needs
        <br />
        your yes
      </p>
      <div className="mt-[1.6em] rounded-[0.7em] bg-white/55 p-[1em]">
        <p className="text-[0.95em]">New bug in SHOP</p>
        <p className="mt-[0.3em] text-[1.25em] font-semibold leading-[1.2] tracking-[-0.02em]">
          Cart total is off by one cent
        </p>
      </div>
      <p className="mt-auto text-[0.95em]">Type globex to apply</p>
      <p className="mt-[0.35em] flex items-center rounded-[0.5em] bg-[#14161a] px-[0.65em] py-[0.35em] font-mono text-[1.6em] text-white">
        glob
        <span className="ml-[0.08em] h-[1.1em] w-[0.55em] bg-[#ffd166]" />
      </p>
    </div>
  );
}

/** The wrong environment, turned away. */
function RefusedCard() {
  return (
    <div className="slip bg-[#ff7f66]">
      <svg viewBox="0 0 100 100" className="mx-auto mt-[0.4em] w-[62%]">
        <circle cx="50" cy="50" r="48" fill="#14161a" />
        <rect x="20" y="41" width="60" height="18" rx="4" fill="#ff7f66" />
      </svg>
      <p className="slip-title mt-auto">Not from here</p>
      <p className="slip-mono mt-[0.9em]">
        jenkins-uat belongs to uat; this context is acme/prod
      </p>
    </div>
  );
}

/** The morning summary across every company. */
function BriefCard() {
  const orgs = [
    ['acme', '2 open sessions'],
    ['globex', '1 change to approve'],
  ];
  return (
    <div className="slip bg-[#a8d5ff]">
      <svg
        viewBox="0 0 200 104"
        className="absolute inset-x-0 top-0 w-full"
        fill="none"
        stroke="#14161a"
        strokeWidth="5"
        strokeLinecap="round"
      >
        <path d="M62 92a38 38 0 0 1 76 0Z" fill="#fff2b8" stroke="none" />
        <path d="M100 40V24M63 55 52 43M137 55l11-12M46 90H30M154 90h16" stroke="#fff2b8" />
        <path d="M22 93h156" />
      </svg>
      <p className="slip-title mt-[4.9em]">Good morning</p>
      <ul className="mt-auto grid gap-[0.6em]">
        {orgs.map(([org, news]) => (
          <li key={org} className="rounded-[0.7em] bg-white/50 px-[0.9em] py-[0.6em]">
            <span className="block text-[1.2em] font-semibold leading-tight">{org}</span>
            {news}
          </li>
        ))}
      </ul>
    </div>
  );
}

export const heroCards = [
  <LoginCard key="login" />,
  <ReadCard key="read" />,
  <PassCard key="pass" />,
  <ApprovalCard key="approval" />,
  <RefusedCard key="refused" />,
  <BriefCard key="brief" />,
];
