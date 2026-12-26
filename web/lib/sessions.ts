import demo from './demo.json';

const reach = [
  'It can use Jenkins prod, CubeAPM and Search Console. Jenkins uat and everything at globex are out of reach.',
  'Same company, other environment. Now Jenkins uat answers, and Jenkins prod is out of reach.',
  'Another company. Only its own Jenkins and Jira are here, and nothing from acme.',
];

/** Each context, with one command that works and one that is refused. */
export const sessions = demo.contexts.map(({ org, env, read, refused }, index) => ({
  ask: `${org}/${env}`,
  steps: [read, refused],
  answer: reach[index],
}));
