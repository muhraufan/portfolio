// Writes assets/github.json: the last year of public GitHub contributions, for the Building section on the homepage.
// The deploy workflow runs it on every push and once a day. By hand: GH_TOKEN=$(gh auth token) node scripts/github-days.mjs
import { writeFileSync } from 'node:fs';

const LEVELS = { NONE: 0, FIRST_QUARTILE: 1, SECOND_QUARTILE: 2, THIRD_QUARTILE: 3, FOURTH_QUARTILE: 4 };
const query = '{ user(login: "muhraufan") { contributionsCollection { contributionCalendar { totalContributions weeks { contributionDays { date contributionCount contributionLevel } } } } } }';
const res = await fetch('https://api.github.com/graphql', {
  method: 'POST',
  headers: { Authorization: `Bearer ${process.env.GH_TOKEN}`, 'Content-Type': 'application/json', 'User-Agent': 'portfolio' },
  body: JSON.stringify({ query }),
});
const cal = (await res.json())?.data?.user?.contributionsCollection?.contributionCalendar;
const days = cal?.weeks.flatMap((w) => w.contributionDays) ?? [];
if (days.length < 300) throw new Error(`GitHub answered ${res.status} with ${days.length} days`);
writeFileSync(new URL('../assets/github.json', import.meta.url), JSON.stringify({
  start: days[0].date, total: cal.totalContributions,
  counts: days.map((d) => d.contributionCount), levels: days.map((d) => LEVELS[d.contributionLevel]).join(''),
}) + '\n');
console.log(`${days.length} days, ${cal.totalContributions} contributions`);
