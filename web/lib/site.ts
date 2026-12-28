export const site = {
  name: 'reckon',
  binary: 'reckon',
  repo: 'piyush-gambhir/reckon',
  tagline: 'Your coding agent, always in the right environment',
  description:
    'Reckon opens your coding agent in one company and one environment. It can use that environment’s tools and nothing else, and anything it wants to change waits for you.',
  accent: 'oklch(0.85 0.21 150)',
  accentHex: '#45f27f',
  /** The one bright colour that plays against the accent. It must carry dark text. */
  highlight: 'oklch(0.89 0.18 95)',
  installCommand:
    'git clone https://github.com/piyush-gambhir/reckon.git && cd reckon && bash scripts/setup.sh',
};

export const repositoryUrl = `https://github.com/${site.repo}`;
export const licenseUrl = `${repositoryUrl}/blob/main/LICENSE`;
export const projectDescription =
  'reckon is an independent, personal open-source agent workspace for development across orgs: environments, tool connections and saved work per org, read-only.';
export const siteMetadataDescription =
  'Independent personal open-source agent workspace: one org at a time, every tool through reckon run, read-only, with saved sessions and incident investigations.';
