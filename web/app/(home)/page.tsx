import { ArrowRight } from 'lucide-react';
import type { Viewport } from 'next';
import Link from 'next/link';
import type { CSSProperties, ReactNode } from 'react';
import { Approval } from '@/components/approval';
import { CardFan } from '@/components/card-fan';
import { CommandLine } from '@/components/command-line';
import { DotField } from '@/components/dot-field';
import { Fold } from '@/components/fold';
import { Output } from '@/components/output';
import { Places } from '@/components/places';
import { ProductIcon } from '@/components/product-icon';
import { SavedWork } from '@/components/saved-work';
import { SetupCard } from '@/components/setup-card';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';
import demo from '@/lib/demo.json';
import { home, tools } from '@/lib/home';
import { siteUrl } from '@/lib/shared';
import { licenseUrl, repositoryUrl, site, siteMetadataDescription } from '@/lib/site';
import { getOtherSuiteProjects } from '@/lib/suite';
import { fieldColor } from '@/lib/theme-color';
import { cn } from '@/lib/utils';

/** The page opens on the hero, so the browser's bar starts in its colour. */
export const viewport: Viewport = { colorScheme: 'dark', themeColor: fieldColor };

const others = getOtherSuiteProjects(site.repo);
const steps = [...home.steps, home.open];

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
      {/* Without scripts nothing can switch, so everything shows. */}
      <noscript>
        <style>{`
          .setup .invisible, .places [role=tabpanel] { visibility: visible !important; grid-area: auto !important }
          .saved { display: flex !important; flex-direction: column }
          .saved > li > div { visibility: visible !important; display: flex !important }
          .saved .saved-more { display: block !important }
        `}</style>
      </noscript>
      <SiteHeader overField />
      <main className="grid flex-1 gap-12 pb-12 sm:gap-28 sm:pb-28">
        <section className="hero">
          <div className="wrap flex flex-col items-center pt-5 text-center sm:pt-8">
            <h1 className="display">{home.heading}</h1>
            <p className="mb-6 mt-4 max-w-[52rem] text-balance text-[1.0625rem] leading-normal sm:mb-7 sm:mt-5 sm:text-xl">
              {home.intro}
            </p>
            <SetupCard />
          </div>
          <DotField />
        </section>

        <section id="examples" className="wrap">
          <h2 className="title">One place at a time</h2>
          <p className="mb-6 mt-3 max-w-[44rem] text-lg text-soft sm:mb-8">
            Open the agent somewhere else and different tools answer. Pick a place to see what
            works there and what is refused. The companies are made up.
          </p>
          <Places />
        </section>

        <section className="overflow-x-clip">
          <div className="wrap text-center">
            <h2 className="title">Five ideas, five commands</h2>
            <p className="mt-3 text-balance text-lg text-soft">
              Pick a card to copy its command.{' '}
              <span className="motion-reduce:hidden">Or throw it.</span>
            </p>
          </div>
          <CardFan />
        </section>

        <section className="wrap">
          <h2 className="title">It can ask. Only you can approve.</h2>
          <p className="mb-6 mt-3 max-w-[44rem] text-lg text-soft sm:mb-8">
            Agents read freely and change nothing. When something needs to change, the agent
            prepares it and you say yes in your own terminal.
          </p>
          <Approval />
        </section>

        <section className="wrap">
          <h2 className="title">It picks up where it left off</h2>
          <p className="mb-6 mt-3 max-w-[44rem] text-lg text-soft sm:mb-8">
            Work is saved, so the next session starts from what the last one learned. Each company
            has its own folder, so nothing from one ends up in another.
          </p>
          <SavedWork />
          <p className="mt-6 max-w-[60rem] leading-relaxed text-soft">
            <Command>reckon history</Command> lists earlier sessions,{' '}
            <Command>reckon report</Command> writes one up, and <Command>reckon log</Command> shows
            what ran and what was refused.{' '}
            <Link href="/docs/investigations" className="text-link">
              How saved work is kept
            </Link>
          </p>
        </section>

        <section className="wrap">
          <h2 className="title">Made for agents first</h2>
          <p className="mb-6 mt-3 max-w-[44rem] text-lg text-soft sm:mb-8">
            An agent works better when it knows where it stands and can’t reach the wrong thing.
          </p>
          <div className="grid gap-3 lg:grid-cols-[1.35fr_1fr] lg:grid-rows-2">
            <Proof
              title="It knows where it is"
              body="The first command of every task says which company and environment this is, which tools are ready and what’s still open."
              {...demo.preflight}
              wide
              className="lg:row-span-2"
            />
            <Proof
              title="It never holds your logins"
              body="Reckon adds the right login for one command at a time. Setting one up is your job, not the agent’s."
              {...demo.login}
            />
            <Proof
              title="It can only read"
              body="Reckon checks what a command does before it runs. A delete never gets as far as Jenkins."
              {...demo.delete}
            />
          </div>
          <p className="mt-6 flex flex-wrap gap-x-7">
            <Link href="/docs/agents" className={moreLink}>
              How agents use it
            </Link>
            {/* A file, not a page here, so the router must stay out of it. */}
            <a href={`${siteUrl}/llms.txt`} className={moreLink}>
              llms.txt
            </a>
          </p>
        </section>

        <section className="wrap">
          <h2 className="title">The tools you already use</h2>
          <p className="mb-6 mt-3 max-w-[44rem] text-lg text-soft sm:mb-8">
            Reckon runs each tool’s own command line with the right login. Database commands ask you
            first, every time.{' '}
            <Link href="/docs/connections" className="text-link">
              How connections work
            </Link>
          </p>
          <ul className="grid rounded-2xl max-sm:bg-raised max-sm:py-2 sm:gap-3 md:grid-cols-2">
            {tools.map(({ area, href, names }) => (
              <li key={area} className="px-4 pb-2.5 sm:rounded-3xl sm:bg-raised sm:p-7">
                <h3>
                  <Link
                    href={href}
                    className="group inline-flex min-h-11 items-center gap-2 font-semibold tracking-[-0.015em] hover:text-accent-ink sm:text-xl"
                  >
                    {area}
                    <ArrowRight className="size-4 text-soft group-hover:text-accent-ink" />
                  </Link>
                </h3>
                <ul
                  className={cn(
                    'flex flex-wrap gap-x-4 gap-y-2 sm:mt-3 sm:grid sm:grid-cols-2 sm:gap-3',
                    names.length > 4 && 'sm:grid-cols-3 md:max-lg:grid-cols-2',
                  )}
                >
                  {names.map(([name, logo]) => (
                    <li key={name} className="flex min-w-0 items-center gap-2 sm:gap-3">
                      <ProductIcon lazy name={logo} className="size-6 sm:size-11 sm:rounded-xl sm:p-2" />
                      <span className="min-w-0 text-sm font-medium leading-tight sm:text-[0.9375rem]">
                        {name}
                      </span>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </section>

        <Section
          id="setup"
          title="Set it up yourself"
          intro={
            <>
              Your agent can do most of this, but you fill in the logins and open it. The{' '}
              <Link href="/docs/quickstart" className="text-link">
                quick start
              </Link>{' '}
              explains each step.
            </>
          }
        >
          <ol className="grid gap-5 sm:gap-8">
            {steps.map(({ title, body, command }, index) => (
              <li key={title} className="grid grid-cols-[3rem_minmax(0,1fr)]">
                <span
                  aria-hidden="true"
                  className="grid size-8 place-items-center rounded-full bg-accent text-[0.9375rem] font-semibold text-on-accent"
                >
                  {index + 1}
                </span>
                <div>
                  <h3 className="text-lg font-semibold leading-8">{title}</h3>
                  {/* The hero's card has the first and the last command already. */}
                  {index === 0 || index === steps.length - 1 ? (
                    <Fold label="Show the command">
                      <StepDetail body={body} command={command} />
                    </Fold>
                  ) : (
                    <StepDetail body={body} command={command} />
                  )}
                </div>
              </li>
            ))}
          </ol>
        </Section>

        <Section
          title="The command lines behind it"
          intro="Reckon runs on its own, but these were made to go with it. Each one works without Reckon too."
        >
          <ul className="grid grid-cols-2 gap-2">
            {others.map(({ name, href, about, logo, accent }) => (
              <li key={name}>
                <a
                  href={href}
                  style={{ '--sister': accent } as CSSProperties}
                  className="sister flex h-full items-center gap-3 rounded-xl p-3 sm:gap-4 sm:p-4"
                >
                  <ProductIcon lazy name={logo} className="size-9 p-1.5" />
                  <span className="min-w-0">
                    <span className="block font-semibold leading-snug max-sm:text-sm">{name}</span>
                    <span className="block sister-about text-[0.9375rem] leading-snug max-sm:sr-only">
                      {about}
                    </span>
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

const moreLink = 'text-link inline-flex min-h-11 items-center';

function Command({ children }: { children: string }) {
  return <code className="whitespace-nowrap font-mono text-[0.875em] text-ink">{children}</code>;
}

function StepDetail({ body, command }: { body: string; command: string }) {
  return (
    <>
      <p className="mb-3 mt-1 leading-relaxed text-soft">{body}</p>
      <CommandLine command={command} />
    </>
  );
}

function Proof({
  title,
  body,
  command,
  output,
  wide = false,
  className,
}: {
  title: string;
  body: string;
  command: string;
  output: string;
  /** Long output in columns: it scrolls sideways. */
  wide?: boolean;
  className?: string;
}) {
  const terminal = (
    <pre
      tabIndex={wide ? 0 : undefined}
      aria-label={wide ? 'Output' : undefined}
      className={cn(
        'terminal flex-1 rounded-xl bg-page px-4 py-3.5',
        wide ? 'overflow-x-auto' : 'whitespace-pre-wrap [overflow-wrap:anywhere]',
      )}
    >
      {command}
      {'\n'}
      <span className="text-soft">
        <Output text={output} />
      </span>
    </pre>
  );

  return (
    <div className={cn('flex min-w-0 flex-col rounded-3xl bg-raised p-4 sm:p-7', className)}>
      <h3 className="text-xl font-semibold tracking-[-0.015em]">{title}</h3>
      <p className="mb-4 mt-1.5 leading-relaxed text-soft sm:mb-5">{body}</p>
      <Fold label={wide ? `See ${command}` : 'See the refusal'}>{terminal}</Fold>
    </div>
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
    <section
      id={id}
      className="wrap grid gap-x-16 gap-y-7 lg:grid-cols-[22rem_minmax(0,1fr)]"
    >
      <div className="lg:sticky lg:top-24 lg:self-start">
        <h2 className="title">{title}</h2>
        <p className="mt-3 max-w-[34rem] leading-relaxed text-soft">{intro}</p>
      </div>
      <div className="min-w-0">{children}</div>
    </section>
  );
}
