import run from 'aocrunner';

const parseInput = (rawInput: string) =>
  rawInput.match(/\[[^\]]+\]/g)!.map((button) => button.slice(1, -1));

const press = (value: bigint, button: string): bigint => {
  if (button === 'oct') return BigInt(value.toString(8));
  if (button === 'bksp') return value < 10n ? 0n : value / 10n;
  if (button.startsWith('*')) return value * BigInt(button.slice(1));
  if (button.startsWith('/')) return value / BigInt(button.slice(1));
  if (button.includes('->')) {
    const [from, to] = button.split('->');
    return BigInt(value.toString().split(from).join(to));
  }
  return value === 0n ? BigInt(button) : BigInt(value.toString() + button);
};

const reachable = (
  buttons: string[],
  presses = Infinity,
  maxValue?: bigint,
) => {
  const seen = new Set<bigint>([0n]);
  let frontier = [0n];
  for (let step = 0; step < presses && frontier.length > 0; step++) {
    const next: bigint[] = [];
    for (const value of frontier) {
      for (const button of buttons) {
        const result = press(value, button);
        if (maxValue !== undefined && result > maxValue) continue;
        if (!seen.has(result)) {
          seen.add(result);
          next.push(result);
        }
      }
    }
    frontier = next;
  }
  return seen;
};

const part1 = (rawInput: string) => {
  const buttons = parseInput(rawInput);

  let answer = 0n;
  for (const value of reachable(buttons, 3)) answer += value;
  return Number(answer);
};

const part2 = (rawInput: string) => {
  const buttons = parseInput(rawInput);

  let answer = 0n;
  for (const value of reachable(buttons, Infinity, 9999n)) answer += value;
  return Number(answer);
};

run({
  part1: {
    tests: [
      {
        input: `[9] [*9] [/2] [1->9] [oct] [bksp]`,
        expected: 4268,
      },
    ],
    solution: part1,
  },
  part2: {
    tests: [
      {
        input: `[9] [*9] [/2] [1->9] [oct] [bksp]`,
        expected: 35332647,
      },
    ],
    solution: part2,
  },
  trimTestInputs: true,
  onlyTests: false,
});
