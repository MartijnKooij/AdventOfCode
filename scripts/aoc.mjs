#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const userAgent = 'personal advent-of-code helper script (node fetch)';

const usage = () => {
  console.log(`Usage:
  node scripts/aoc.mjs prepare <day> [year]   create src/dayXX, fetch input.txt and puzzle.md
  node scripts/aoc.mjs puzzle <day> [year]    fetch puzzle.md again (part 2 shows after part 1 is solved)
  node scripts/aoc.mjs run <day> [year]       type-check the year (when package.json has a typecheck script), build and
                                              run the day once (tests, and the real input when onlyTests is false), then
                                              print the stored result, solved and attempts of both parts
  node scripts/aoc.mjs visual <day> [year]    put input.txt into src/dayXX/visual.html, save it as visual.temp.html
                                              (gitignored), load it in headless Chrome, print the page's
                                              answers (compared with the stored run results) and console
                                              errors, and save screenshots: one per step for the real input
                                              and for the example, and the last step at phone width

[year] defaults to the current year. The script works from any folder.`);
  process.exit(1);
};

const [command, dayArg, yearArg] = process.argv.slice(2);
const day = Number(dayArg);
const year = yearArg ? Number(yearArg) : new Date().getFullYear();
if (!command || !Number.isInteger(day) || day < 1 || day > 25) usage();

const yearDir = path.join(repoRoot, String(year));
const dayName = `day${String(day).padStart(2, '0')}`;
const dayDir = path.join(yearDir, 'src', dayName);

if (!fs.existsSync(yearDir)) {
  console.error(`No folder for ${year}. Set up the year first, see CONTRIBUTING.md.`);
  process.exit(1);
}

const readSessionKey = () => {
  const envFile = path.join(yearDir, '.env');
  const match = fs.existsSync(envFile) && fs.readFileSync(envFile, 'utf8').match(/^AOC_SESSION_KEY=(.+)$/m);
  if (!match) {
    console.error(`No AOC_SESSION_KEY in ${year}/.env`);
    process.exit(1);
  }
  return match[1].trim();
};

const fetchText = async (url) => {
  const res = await fetch(url, {
    headers: { cookie: `session=${readSessionKey()}`, 'User-Agent': userAgent },
  });
  if (res.status === 404) throw new Error(`${url} is not available yet (404)`);
  if (res.status === 400 || res.status === 500) throw new Error(`${url} refused the session key (${res.status}), renew AOC_SESSION_KEY in ${year}/.env`);
  if (!res.ok) throw new Error(`${url} answered ${res.status}`);
  return res.text();
};

const decodeEntities = (text) =>
  text
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&');

const htmlToMarkdown = (html) => {
  const blocks = [];
  const withPlaceholders = html.replace(/<pre><code>([\s\S]*?)<\/code><\/pre>/g, (_, code) => {
    blocks.push('```\n' + decodeEntities(code.replace(/<[^>]+>/g, '')).replace(/\n$/, '') + '\n```');
    return `\n@@BLOCK${blocks.length - 1}@@\n`;
  });

  const markdown = decodeEntities(
    withPlaceholders
      .replace(/<h2[^>]*>([\s\S]*?)<\/h2>/g, '\n## $1\n\n')
      .replace(/<a [^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g, '[$2]($1)')
      .replace(/<\/?em[^>]*>/g, '**')
      .replace(/<\/?code>/g, '`')
      .replace(/<li>/g, '- ')
      .replace(/<\/li>/g, '\n')
      .replace(/<\/p>/g, '\n\n')
      .replace(/<[^>]+>/g, ''),
  );

  return markdown
    .replace(/@@BLOCK(\d+)@@/g, (_, i) => blocks[Number(i)])
    .replace(/\n{3,}/g, '\n\n')
    .trim();
};

const fetchPuzzle = async () => {
  const html = await fetchText(`https://adventofcode.com/${year}/day/${day}`);
  // AoC answers 200 with the logged-out page when the session cookie is expired.
  if (!html.includes('<div class="user">')) {
    throw new Error(`adventofcode.com did not accept the session key, renew AOC_SESSION_KEY in ${year}/.env`);
  }
  const parts = [...html.matchAll(/<article class="day-desc">([\s\S]*?)<\/article>/g)].map((m) => htmlToMarkdown(m[1]));
  const answers = [...html.matchAll(/<p>Your puzzle answer was <code>([^<]*)<\/code>/g)].map((m) => m[1]);

  const sections = parts.map((part, i) => {
    const answer = answers[i] ? `\n\n> Solved. The accepted answer for part ${i + 1} is \`${decodeEntities(answers[i])}\`.` : '';
    return part + answer;
  });

  const status = parts.length === 1 ? 'Only part 1 is visible. Part 2 shows after part 1 is solved.' : 'Both parts are visible.';
  const content = `# Advent of Code ${year} day ${day}\n\n_${status}_\n\n${sections.join('\n\n')}\n`;
  fs.writeFileSync(path.join(dayDir, 'puzzle.md'), content);
  console.log(`Saved ${year}/src/${dayName}/puzzle.md (${parts.length} part${parts.length === 1 ? '' : 's'}, ${answers.length} solved)`);
};

const fetchInput = async () => {
  const inputPath = path.join(dayDir, 'input.txt');
  if (fs.existsSync(inputPath) && fs.statSync(inputPath).size > 0) {
    console.log(`${year}/src/${dayName}/input.txt is already there`);
    return;
  }
  const body = await fetchText(`https://adventofcode.com/${year}/day/${day}/input`);
  fs.writeFileSync(inputPath, body.replace(/\n$/, ''));
  console.log(`Saved ${year}/src/${dayName}/input.txt`);
};

const createDayFromTemplate = () => {
  if (fs.existsSync(dayDir)) {
    console.log(`${year}/src/${dayName} is already there`);
    return;
  }
  fs.cpSync(path.join(yearDir, 'src', 'template'), dayDir, { recursive: true });
  fs.writeFileSync(path.join(dayDir, 'input.txt'), '');
  fs.writeFileSync(
    path.join(dayDir, 'README.md'),
    `# 🎄 Advent of Code ${year} - day ${day} 🎄\n\n## Info\n\nTask description: [link](https://adventofcode.com/${year}/day/${day})\n\n## Notes\n\n...`,
  );
  console.log(`Created ${year}/src/${dayName} from the template`);
};

const typecheck = () => {
  const packageJson = JSON.parse(fs.readFileSync(path.join(yearDir, 'package.json'), 'utf8'));
  if (!packageJson.scripts?.typecheck) return;
  const check = spawnSync('yarn', ['typecheck'], { cwd: yearDir, stdio: 'inherit' });
  if (check.status !== 0) {
    console.error(`Type check failed for ${year}, fix the errors above first`);
    process.exit(check.status ?? 1);
  }
};

const printStoredResults = () => {
  const stored = JSON.parse(fs.readFileSync(path.join(yearDir, '.aocrunner.json'), 'utf8')).days[day - 1];
  for (const part of ['part1', 'part2']) {
    const { solved, result, attempts } = stored[part];
    console.log(`Stored ${part}: result ${result}, solved ${solved}, attempts ${JSON.stringify(attempts)}`);
  }
};

const run = () => {
  typecheck();
  const build = spawnSync(
    'npx',
    ['esbuild', `src/${dayName}/index.ts`, '--format=esm', `--outdir=dist/${dayName}`, '--platform=node', '--target=node16', '--sourcemap', '--log-level=warning'],
    { cwd: yearDir, stdio: 'inherit' },
  );
  if (build.status !== 0) process.exit(build.status ?? 1);
  const result = spawnSync('yarn', ['node', `dist/${dayName}/index.js`], { cwd: yearDir, stdio: 'inherit' });
  printStoredResults();
  process.exit(result.status ?? 1);
};

const chromePath = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

const visual = () => {
  const templatePath = path.join(dayDir, 'visual.html');
  if (!fs.existsSync(templatePath)) {
    console.error(`No ${year}/src/${dayName}/visual.html`);
    process.exit(1);
  }
  const input = fs.readFileSync(path.join(dayDir, 'input.txt'), 'utf8');
  const page = fs.readFileSync(templatePath, 'utf8').replace(`'__AOC_INPUT__'`, () => JSON.stringify(input));
  const pagePath = path.join(dayDir, 'visual.temp.html');
  fs.writeFileSync(pagePath, page);
  console.log(`Saved ${year}/src/${dayName}/visual.temp.html`);

  if (!fs.existsSync(chromePath)) {
    console.log('No Google Chrome found, open the page to check it');
    return;
  }
  const check = spawnSync(
    chromePath,
    ['--headless', '--disable-gpu', '--enable-logging=stderr', '--v=0', '--virtual-time-budget=5000', '--dump-dom', `file://${pagePath}`],
    { encoding: 'utf8', timeout: 60000 },
  );
  const answers = check.stdout.match(/<output ([^>]*id="answers"[^>]*)>([\s\S]*?)<\/output>/);
  console.log(`Page answers: ${answers ? answers[2] : 'none (the page has no <output id="answers">)'}`);
  if (answers && input.trim()) console.log(compareAnswers(answers[2]));
  const errors = check.stderr.split('\n').filter((line) => /CONSOLE|Uncaught/.test(line));
  console.log(errors.length ? `Console:\n${errors.join('\n')}` : 'Console: no messages');

  const steps = Number(answers?.[1].match(/data-steps="(\d+)"/)?.[1] ?? 0);
  if (!steps) return;
  const screenshot = (shotName, hash, size = '1100,800') =>
    spawnSync(
      chromePath,
      ['--headless', '--disable-gpu', '--hide-scrollbars', `--window-size=${size}`, `--screenshot=${path.join(dayDir, shotName)}`, `file://${pagePath}#${hash}`],
      { stdio: 'ignore', timeout: 60000 },
    );
  for (let step = 1; step <= steps; step++) {
    if (input.trim()) screenshot(`visual-${step}.temp.png`, `${step}`);
    screenshot(`visual-example-${step}.temp.png`, `example${step}`);
  }
  // Headless Chrome lays out at least 500px wide and crops a smaller window, so 500 is the narrowest honest shot.
  screenshot('visual-narrow.temp.png', `${input.trim() ? '' : 'example'}${steps}`, '500,900');
  const shots = [input.trim() && `visual-1 to ${steps}`, `visual-example-1 to ${steps}`, 'visual-narrow'].filter(Boolean);
  console.log(`Screenshots in ${year}/src/${dayName}: ${shots.map((name) => `${name}.temp.png`).join(', ')}`);
};

const compareAnswers = (text) => {
  const page = text.match(/real: part1=(\S*) part2=([^;\s]*)/);
  if (!page) return 'Answers: MISMATCH, the page has no "real: part1=… part2=…"';
  const stored = JSON.parse(fs.readFileSync(path.join(yearDir, '.aocrunner.json'), 'utf8')).days[day - 1];
  const problems = [];
  ['part1', 'part2'].forEach((part, i) => {
    const run = stored[part].result;
    if (run !== null && String(run) !== page[i + 1]) problems.push(`${part} page ${page[i + 1]}, run ${run}`);
  });
  return problems.length ? `Answers: MISMATCH (${problems.join('; ')})` : 'Answers: match (with the stored run results)';
};

try {
  if (command === 'prepare') {
    createDayFromTemplate();
    await fetchInput();
    await fetchPuzzle();
  } else if (command === 'puzzle') {
    await fetchPuzzle();
  } else if (command === 'run') {
    run();
  } else if (command === 'visual') {
    visual();
  } else {
    usage();
  }
} catch (error) {
  console.error(error.message);
  process.exit(1);
}
