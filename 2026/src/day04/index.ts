import run from 'aocrunner';

const parseInput = (rawInput: string) =>
  rawInput
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

const fitsPeriod = (barcode: string, period: number) => {
  const colors: string[] = [];
  for (let i = 0; i < barcode.length; i++) {
    const color = barcode[i];
    if (color === '?') continue;
    const slot = i % period;
    if (colors[slot] === undefined) colors[slot] = color;
    else if (colors[slot] !== color) return false;
  }
  return true;
};

const shortestInstructions = (barcode: string) => {
  for (let period = 1; period < barcode.length; period++) {
    if (fitsPeriod(barcode, period)) return period;
  }
  return barcode.length;
};

const part1 = (rawInput: string) => {
  const barcodes = parseInput(rawInput);

  let answer = 0;
  for (const barcode of barcodes) {
    answer += shortestInstructions(barcode);
  }
  return answer;
};

const part2 = (rawInput: string) => {
  const barcode = parseInput(rawInput).join('');

  return shortestInstructions(barcode);
};

run({
  part1: {
    tests: [
      {
        input: `
          rgbrgbrgbr
          ?rv
          o??v???y
          ??bg?v??
          ??b?????
          ???
        `,
        expected: 16,
      },
      {
        input: `rgbrgbrgbr`,
        expected: 3,
      },
      {
        input: `?rv`,
        expected: 2,
      },
      {
        input: `o??v???y`,
        expected: 5,
      },
      {
        input: `??bg?v??`,
        expected: 4,
      },
      {
        input: `??b?????`,
        expected: 1,
      },
      {
        input: `???`,
        expected: 1,
      },
    ],
    solution: part1,
  },
  part2: {
    tests: [
      {
        input: `
          rro??
          ?g
          ?g???
          ??r?????
          ??g?
          ??
          yy?v?o
          ???v
          b?g??
          ?y??v?or
          ????r?o
          ??
          ?????
          ?r??v?r
        `,
        expected: 16,
      },
    ],
    solution: part2,
  },
  trimTestInputs: true,
  onlyTests: false,
});
