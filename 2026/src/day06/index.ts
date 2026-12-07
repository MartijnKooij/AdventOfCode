import run from 'aocrunner';

const parseInput = (rawInput: string) => {
  const wires = new Map<number, Set<number>>();
  const connect = (a: number, b: number) => {
    if (!wires.has(a)) wires.set(a, new Set());
    wires.get(a)!.add(b);
  };

  for (const line of rawInput.split('\n')) {
    const [light, others] = line.split('-');
    for (const other of others.split(',')) {
      connect(Number(light), Number(other));
      connect(Number(other), Number(light));
    }
  }

  return wires;
};

const distancesFrom = (wires: Map<number, Set<number>>, start: number) => {
  const distances = new Map<number, number>([[start, 0]]);
  const queue = [start];
  for (let i = 0; i < queue.length; i++) {
    const light = queue[i];
    for (const next of wires.get(light)!) {
      if (distances.has(next)) continue;
      distances.set(next, distances.get(light)! + 1);
      queue.push(next);
    }
  }
  return distances;
};

const part1 = (rawInput: string) => {
  const wires = parseInput(rawInput);

  const corners = [...wires.keys()].filter(
    (light) => wires.get(light)!.size === 2,
  );
  const cornerDistances = corners.map((corner) => distancesFrom(wires, corner));

  const side = Math.sqrt(wires.size);
  const halfway = side - 1;

  for (const light of wires.keys()) {
    if (cornerDistances.every((distances) => distances.get(light) === halfway)) {
      return light;
    }
  }
};

type Point = { x: number; y: number };

const gridPositions = (wires: Map<number, Set<number>>) => {
  const side = Math.sqrt(wires.size);
  const corners = [...wires.keys()].filter(
    (light) => wires.get(light)!.size === 2,
  );

  const fromA = distancesFrom(wires, corners[0]);
  const cornerB = corners.find((corner) => fromA.get(corner) === side - 1)!;
  const fromB = distancesFrom(wires, cornerB);

  const positions = new Map<number, Point>();
  for (const light of wires.keys()) {
    const a = fromA.get(light)!;
    const b = fromB.get(light)!;
    const x = (a - b + side - 1) / 2;
    positions.set(light, { x, y: a - x });
  }
  return positions;
};

const part2 = (rawInput: string) => {
  const wires = parseInput(rawInput);
  const grid = gridPositions(wires);

  const isExample = wires.size === 9;
  const anchors = isExample
    ? [
        { x: 11, y: 20 },
        { x: 10, y: 22 },
        { x: 12, y: 20 },
      ]
    : [
        { x: 47, y: 30 },
        { x: 29, y: 59 },
        { x: 56, y: 35 },
      ];
  const target = isExample ? 7 : 2026;

  const g1 = grid.get(1)!;
  const g2 = grid.get(2)!;
  const g3 = grid.get(3)!;
  const u = { x: g2.x - g1.x, y: g2.y - g1.y };
  const v = { x: g3.x - g1.x, y: g3.y - g1.y };
  const bigU = { x: anchors[1].x - anchors[0].x, y: anchors[1].y - anchors[0].y };
  const bigV = { x: anchors[2].x - anchors[0].x, y: anchors[2].y - anchors[0].y };

  const det = u.x * v.y - u.y * v.x;
  const m = {
    xx: (bigU.x * v.y - bigV.x * u.y) / det,
    xy: (bigV.x * u.x - bigU.x * v.x) / det,
    yx: (bigU.y * v.y - bigV.y * u.y) / det,
    yy: (bigV.y * u.x - bigU.y * v.x) / det,
  };

  const g = grid.get(target)!;
  const dx = g.x - g1.x;
  const dy = g.y - g1.y;
  const x = anchors[0].x + m.xx * dx + m.xy * dy;
  const y = anchors[0].y + m.yx * dx + m.yy * dy;

  return `${x},${y}`;
};

run({
  part1: {
    tests: [
      {
        input: `
          7-8
          6-9,8
          1-4,6
          5-7,6,2
          9-2,4
          3-1
          8-3
        `,
        expected: 6,
      },
    ],
    solution: part1,
  },
  part2: {
    tests: [
      {
        input: `
          7-8
          6-9,8
          1-4,6
          5-7,6,2
          9-2,4
          3-1
          8-3
        `,
        expected: '12,22',
      },
    ],
    solution: part2,
  },
  trimTestInputs: true,
  onlyTests: false,
});
