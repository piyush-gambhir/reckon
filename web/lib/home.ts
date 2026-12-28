import { site } from './site';

const install = {
  title: 'Install',
  body: 'Get the code and run the setup script on macOS or Linux. It installs any tools you’re missing. On Windows, use WSL2.',
  command: site.installCommand,
};

/** The words on the home page. */
export const home = {
  heading: 'Your agent, in the right environment',
  intro: 'One company and one environment at a time. Nothing changes until you say yes.',
  open: {
    title: 'Open your agent',
    body: 'Claude Code or Codex starts in that company’s folder and stays in that environment.',
    command: 'reckon open acme/prod',
  },
  steps: [
    install,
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
  ],
};

/** Every tool it can reach. Logos are in public/brands. */
export const tools: { area: string; href: string; names: [name: string, logo: string][] }[] = [
  {
    area: 'Development',
    href: '/docs/commands/ci-cd',
    names: [
      ['GitHub', 'github'],
      ['Jenkins', 'jenkins'],
      ['Kubernetes', 'kubernetes'],
      ['AWS', 'aws'],
    ],
  },
  {
    area: 'Monitoring',
    href: '/docs/commands/observability',
    names: [
      ['CubeAPM', 'cubeapm'],
      ['Grafana', 'grafana'],
      ['Elasticsearch', 'es'],
      ['Nginx Proxy Manager', 'nginxpm'],
    ],
  },
  {
    area: 'Databases',
    href: '/docs/commands/data-and-infra',
    names: [
      ['PostgreSQL', 'postgres'],
      ['MySQL', 'mysql'],
      ['MongoDB', 'mongodb'],
      ['ClickHouse', 'clickhouse'],
      ['Redis', 'redis'],
      ['Kafka', 'kafka'],
    ],
  },
  {
    area: 'Product and growth',
    href: '/docs/commands/product-and-growth',
    names: [
      ['Jira', 'jira'],
      ['Linear', 'linear'],
      ['Clarity', 'clarity'],
      ['Search Console', 'gsc'],
      ['Bing', 'bing'],
      ['Google Workspace', 'google'],
    ],
  },
  {
    area: 'Business',
    href: '/docs/integrations/business',
    names: [
      ['Stripe', 'stripe'],
      ['Razorpay', 'razorpay'],
      ['Shopify', 'shopify'],
      ['Resend', 'resend'],
      ['Sentry', 'sentry'],
      ['Cloudflare', 'cloudflare'],
      ['Supabase', 'supabase'],
    ],
  },
  {
    area: 'Voice and support',
    href: '/docs/integrations/voice',
    names: [
      ['LiveKit', 'livekit'],
      ['Pipecat', 'pipecat'],
      ['WhatsApp', 'whatsapp'],
      ['Freshdesk', 'freshdesk'],
    ],
  },
];
