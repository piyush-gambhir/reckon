import {
  ArrowRight as StartArrow,
  Terminal as ShellIcon,
  BookOpen as GuideIcon,
  Play as DemoIcon,
} from 'lucide-react';
import { ProductIcon } from '@/components/product-icon';
import Link from 'next/link';
import type { CSSProperties, ReactNode } from 'react';
import { AgentStage } from '@/components/agent-stage';
import { CardFan } from '@/components/card-fan';
import { CommandLine } from '@/components/command-line';
import { Gate } from '@/components/gate';
import { Handoff, HandoffButton } from '@/components/handoff';
import { heroCards } from '@/components/hero-cards';
import { Mark } from '@/components/mark';
import { Output } from '@/components/output';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';
import demo from '@/lib/demo.json';
import { siteUrl } from '@/lib/shared';
import { licenseUrl, repositoryUrl, site, siteMetadataDescription } from '@/lib/site';
import { getOtherSuiteProjects } from '@/lib/suite';

const others = getOtherSuiteProjects(site.repo);

const gets = [
  {
    title: 'It knows where it is',
    body: 'The first command of every task says which company and environment this is, which tools are ready and what’s still open.',
    command: 'reckon preflight',
  },
  {
    title: 'One way to reach every tool',
    body: 'Reckon adds the right login for that one command. The agent is never handed a password or key.',
    command: 'reckon run jenkins -- build list checkout',
  },
];

const kept = [
  {
    title: 'Every read',
    body: 'Each command an agent runs in a session is saved with its result, the connection it used and the time.',
    command: 'reckon log',
  },
  {
    title: 'What it found',
    body: 'Notes point to the reads they came from, so you can check a claim instead of trusting it.',
    command: 'reckon report <session>',
  },
  {
    title: 'Earlier sessions',
    body: 'Work outlives the chat. Look through earlier sessions and pick one up again.',
    command: 'reckon history',
  },
  {
    title: 'A morning summary',
    body: 'One digest across every company you work in.',
    command: 'reckon brief --all-orgs',
  },
];

const logos: Record<string, string> = {
  GitHub: 'github',
  Jenkins: 'jenkins',
  Kubernetes: 'kubernetes',
  AWS: 'aws',
  CubeAPM: 'cubeapm',
  Grafana: 'grafana',
  Elasticsearch: 'es',
  'Nginx Proxy Manager': 'nginxpm',
  PostgreSQL: 'postgres',
  MySQL: 'mysql',
  MongoDB: 'mongodb',
  ClickHouse: 'clickhouse',
  Redis: 'redis',
  Kafka: 'kafka',
  Jira: 'jira',
  Linear: 'linear',
  Clarity: 'clarity',
  'Search Console': 'gsc',
  Bing: 'bing',
  'Google Workspace': 'google',
  Stripe: 'stripe',
  Razorpay: 'razorpay',
  Shopify: 'shopify',
  Resend: 'resend',
  Sentry: 'sentry',
  Cloudflare: 'cloudflare',
  Supabase: 'supabase',
  LiveKit: 'livekit',
  Pipecat: 'pipecat',
  WhatsApp: 'whatsapp',
  Freshdesk: 'freshdesk',
};
const tools = [
  {
    area: 'Development',
    names: ['GitHub', 'Jenkins', 'Kubernetes', 'AWS'],
    href: '/docs/commands/ci-cd',
  },
  {
    area: 'Monitoring',
    names: ['CubeAPM', 'Grafana', 'Elasticsearch', 'Nginx Proxy Manager'],
    href: '/docs/commands/observability',
  },
  {
    area: 'Databases',
    names: ['PostgreSQL', 'MySQL', 'MongoDB', 'ClickHouse', 'Redis', 'Kafka'],
    href: '/docs/commands/data-and-infra',
  },
  {
    area: 'Product and growth',
    names: ['Jira', 'Linear', 'Clarity', 'Search Console', 'Bing', 'Google Workspace'],
    href: '/docs/commands/product-and-growth',
  },
  {
    area: 'Business',
    names: ['Stripe', 'Razorpay', 'Shopify', 'Resend', 'Sentry', 'Cloudflare', 'Supabase'],
    href: '/docs/integrations/business',
  },
  {
    area: 'Voice and support',
    names: ['LiveKit', 'Pipecat', 'WhatsApp', 'Freshdesk'],
    href: '/docs/integrations/voice',
  },
];

const steps = [
  {
    title: 'Install',
    body: 'Get the code and run the setup script on macOS or Linux. It installs any tools you’re missing. On Windows, use WSL2.',
    command:
      'git clone https://github.com/piyush-gambhir/reckon.git && cd reckon && bash scripts/setup.sh',
  },
  {
    title: 'Add a company',
    body: 'Give it a short name and list its environments.',
    command: 'reckon org add acme --envs prod,uat,dev',
  },
  {
    title: 'Connect a tool',
    body: 'Reckon creates a private file for the login. You fill it in; the agent never sees it.',
    command: 'reckon connect jenkins-prod --org acme --provider jenkins --for-env prod',
  },
  {
    title: 'Open your agent',
    body: 'Claude Code or Codex starts in that company’s folder and stays in that environment.',
    command: 'reckon open acme/prod',
  },
];

const structuredData = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'SoftwareApplication',
      '@id': `${siteUrl}/#software-application`,
      name: site.name,
      applicationCategory: 'DeveloperApplication',
      operatingSystem: ['macOS', 'Linux', 'Windows with WSL2'],
      license: licenseUrl,
      url: siteUrl,
      sameAs: [repositoryUrl],
      description: siteMetadataDescription,
      relatedLink: others.map(({ href }) => href),
      featureList: [
        'Structured JSON output for agents, plus YAML in wired CLIs that support it',
        'Read-only safety through roles, safeguards, allowlists, and approval prompts',
        'Non-interactive automation through shell commands and agent runtime flag passthrough',
        'Works with any coding agent or agent harness that can run shell commands',
      ],
      keywords: [
        'coding agent',
        'AI agent CLI',
        'agent harness',
        'MCP-free shell integration',
        'terminal automation',
        'reckon automation',
      ],
    },
    {
      '@type': 'WebSite',
      '@id': `${siteUrl}/#website`,
      name: site.name,
      url: siteUrl,
      inLanguage: 'en',
      sameAs: [repositoryUrl],
      description: siteMetadataDescription,
      relatedLink: others.map(({ href }) => href),
    },
  ],
};

export default function HomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, '\\u003c'),
        }}
      />

      <main className="flex-1">
        <section className="hero">
          <SiteHeader overHero />
          <div className="hero-copy wrap flex flex-col items-center pt-14 text-center sm:pt-16">
            <h1>Your agent, in the right environment</h1>
            <p>
              Open your coding agent in one company and environment at a time. You approve changes
              before they run.
            </p>
            <div className="hero-actions">
              <HandoffButton />
            </div>
          </div>
          <a className="print-scene" href="#examples">
            <span>
              <strong>Tool access</strong>Switch environments
            </span>
          </a>
        </section>
        <nav className="shortcuts" aria-label="Explore the product">
          <a href="#setup">
            <ShellIcon />
            Setup
          </a>
          <a href="#examples">
            <DemoIcon />
            Examples
          </a>
          <Link href="/docs">
            <GuideIcon />
            Docs
          </Link>
        </nav>

        <Section
          title="One place at a time"
          intro="Open the agent somewhere else and different tools answer. Pick a place to see what works there and what is refused."
        >
          <AgentStage />
          <p className="mt-4 text-sm leading-relaxed text-soft">
            Sample organizations with real Reckon output. Agent guide ·{' '}
            <a href={`${siteUrl}/llms.txt`} className="text-link font-mono">
              llms.txt
            </a>
            .
          </p>
        </Section>
        <section className="print-cards" aria-label="Product cards">
          <CardFan cards={heroCards} />
        </section>

        <Section
          title="Made for agents first"
          intro={
            <>
              An agent works better when it knows where it stands and can’t reach the wrong thing.{' '}
              <Link href="/docs/agents" className="text-link">
                How agents use it
              </Link>
            </>
          }
        >
          <Facts items={gets} />
        </Section>

        <section className="mt-24 bg-raised py-20 text-white sm:mt-32 sm:py-28">
          <div className="wrap">
            <h2 className="max-w-[18ch] text-balance text-4xl font-semibold leading-[1.05] tracking-[-0.035em] sm:text-6xl">
              It can ask. Only you can approve.
            </h2>
            <p className="mb-10 mt-5 max-w-[40rem] text-lg leading-relaxed text-[#b9bec5]">
              Agents read freely and change nothing. When something needs to change, the agent
              prepares it and you say yes in your own terminal.
            </p>
            <Gate />
            <div className="mt-16 grid gap-4 lg:grid-cols-2">
              <Terminal
                title="The agent’s terminal"
                runs={[demo.delete, demo.prepare, demo.selfApply]}
              />
              <Terminal title="Your terminal" runs={[demo.apply]} note />
            </div>
          </div>
        </section>

        <Section
          title="It picks up where it left off"
          intro="Work is saved, so the next session starts from what the last one learned. Each company has its own folder for knowledge, sessions and notes, so nothing from one ends up in another."
        >
          <Facts items={kept} />
        </Section>

        <Section
          title="The tools you already use"
          intro={
            <>
              Reckon runs each tool’s own command line with the right login. Database commands ask
              you first, every time.{' '}
              <Link href="/docs/connections" className="text-link">
                How connections work
              </Link>
            </>
          }
        >
          <ul className="grid gap-2">
            {tools.map(({ area, names, href }) => (
              <li
                key={area}
                className="grid gap-x-10 gap-y-1 rounded-xl bg-raised px-5 py-4 sm:px-6 md:grid-cols-[14rem_1fr] md:items-baseline"
              >
                <Link href={href} className="text-link justify-self-start text-soft">
                  {area}
                </Link>
                <div className="flex flex-wrap gap-2">
                  {names.map((name) => (
                    <span
                      key={name}
                      className="inline-flex items-center gap-2 rounded-xl bg-lift py-2 pl-2 pr-3 text-sm"
                    >
                      <ProductIcon name={logos[name]} />
                      {name}
                    </span>
                  ))}
                </div>
              </li>
            ))}
          </ul>
        </Section>

        <Section
          id="setup"
          title="Set it up"
          intro={
            <>
              Hand it to your agent, or run four commands yourself. The{' '}
              <Link href="/docs/quickstart" className="text-link">
                quick start
              </Link>{' '}
              explains each one.
            </>
          }
        >
          <Handoff />
          <ol className="mt-12 grid gap-x-16 gap-y-10 md:grid-cols-2">
            {steps.map(({ title, body, command }, index) => (
              <li key={title} className="flex flex-col">
                <h3 className="text-lg font-semibold">
                  <span className="mr-2.5 text-brand">{index + 1}</span>
                  {title}
                </h3>
                <p className="mb-4 mt-1 leading-relaxed text-soft">{body}</p>
                <CommandLine command={command} className="mt-auto" />
              </li>
            ))}
          </ol>
        </Section>

        <Section
          title="The command lines behind it"
          intro="Reckon runs on its own, but these were made to go with it. Each one works without Reckon too."
        >
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {others.map(({ name, href, about, accent }) => (
              <li key={name}>
                <a
                  href={href}
                  style={{ '--sister': accent, '--site-accent': accent } as CSSProperties}
                  className="sister flex h-full items-center gap-4 rounded-xl p-4"
                >
                  <Mark className="size-10 shrink-0" />
                  <span>
                    <span className="block font-semibold">{name}</span>
                    <span className="block text-[0.9375rem] leading-snug">{about}</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </Section>
      </main>
      <SiteFooter />
    </>
  );
}

function Facts({ items }: { items: { title: string; body: string; command: string }[] }) {
  return (
    <dl className="grid gap-3 md:grid-cols-2">
      {items.map(({ title, body, command }) => (
        <div key={title} className="rounded-2xl bg-raised p-6">
          <dt className="text-lg font-semibold">{title}</dt>
          <dd className="mt-1 leading-relaxed text-soft">
            {body}
            <code className="mt-3 block font-mono text-[0.8125rem] text-ink">{command}</code>
          </dd>
        </div>
      ))}
    </dl>
  );
}

function Terminal({
  title,
  runs,
  note = false,
}: {
  title: string;
  runs: { command: string; output: string }[];
  note?: boolean;
}) {
  return (
    <figure className="flex min-w-0 flex-col">
      <figcaption className="mb-2.5 font-semibold">{title}</figcaption>
      <div className="terminal flex-1 rounded-xl bg-[#26292e] px-4 py-5 sm:px-6">
        {runs.map(({ command, output }, index) => (
          <pre
            key={command}
            className={`whitespace-pre-wrap [overflow-wrap:anywhere] ${index ? 'mt-5' : ''}`}
          >
            <span className="term-key select-none">$ </span>
            {command}
            {'\n'}
            <Output text={output} />
          </pre>
        ))}
        {note ? (
          <p className="mt-6 font-sans text-[0.9375rem] leading-relaxed text-[#a4a9b0]">
            For production you type the company’s name, so a stray Enter can’t change anything.
          </p>
        ) : null}
      </div>
    </figure>
  );
}

function Section({
  id,
  title,
  intro,
  children,
}: {
  id?: string;
  title: string;
  intro: ReactNode;
  children: ReactNode;
}) {
  return (
    <section id={id} className="wrap scroll-mt-4 pt-24 last:pb-24 sm:pt-32 sm:last:pb-32">
      <h2 className="max-w-[20ch] text-balance text-4xl font-semibold leading-[1.05] tracking-[-0.035em] sm:text-5xl">
        {title}
      </h2>
      <p className="mt-4 max-w-[40rem] text-lg leading-relaxed text-soft">{intro}</p>
      <div className="mt-10">{children}</div>
    </section>
  );
}
