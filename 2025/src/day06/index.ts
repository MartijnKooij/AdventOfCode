import run from 'aocrunner';
import { AocMap } from '../utils/map.js';

const parseInput = (rawInput: string) => new AocMap(rawInput, ' ');

const part1 = (rawInput: string) => {
  const input = parseInput(rawInput);
  let answer = 0;

  for (let x = 0; x < input.columns; x++) {
    const operator = input.get(x, input.rows - 1);
    let subAnswer = Number(input.get(x, 0));
    for (let y = 1; y < input.rows - 1; y++) {
      const value = input.get(x, y);
      subAnswer = operator === '+' ? subAnswer + Number(value) : subAnswer * Number(value);
      // console.log(`  Row ${y}: ${value} => ${subAnswer}`);
    }
    // console.log(`Column ${x}: ${subAnswer} (${operator})`);
    answer += subAnswer;
  }

  return answer;
};

const part2 = (rawInput: string) => {
  const input = parseInput(rawInput);
  let answer = 0;

  for (let x = 0; x < input.columns; x++) {
    const operator = input.get(x, input.rows - 1);
    const values = [];
    for (let y = 0; y < input.rows - 1; y++) {
      values.push(Number(input.get(x, y)));
    }
    values.sort((a, b) => a - b);

    console.log(`Column ${x} values sorted: ${values.join(', ')}`);

    answer += 1;
  }

  return answer;
};

run({
  part1: {
    tests: [
      {
        input: `123 328  51 64 
 45 64  387 23 
  6 98  215 314
*   +   *   +  
`,
        expected: 4277556,
      },
    ],
    solution: part1,
  },
  part2: {
    tests: [
      {
        input: `123 328  51 64 
 45 64  387 23 
  6 98  215 314
*   +   *   +  
`,
        expected: 3263827,
      },
    ],
    solution: part2,
  },
  trimTestInputs: true,
  onlyTests: true,
});
