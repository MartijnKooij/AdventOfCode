# src/day07/index.ts

- Point · type · L3-L3 — type Point = { x: number; y: number };
- Rule · type · L5-L8 — type Rule = | { name: string; kind: 'at'; point: Point } | { name: string; kind: 'offset'; from: string; dx: number; dy: number } | { name: string; kind: 'between'; a: string; b: string };
- parseInput · function · L10-L41 — parseInput = (rawInput: string)
- apply · function · L43-L52 — apply = (rule: Rule, known: Map<string, Point>): Point | undefined
- locateAll · function · L54-L69 — locateAll = (rules: Rule[])
- part1 · function · L71-L76 — part1 = (rawInput: string)
- toEquations · function · L80-L120 — toEquations = (rules: Rule[])
- column · function · L82-L85 — column = (name: string)
- solveFor · function · L122-L156 — solveFor = (rules: Rule[], name: string): Point | undefined
- clean · function · L154-L154 — clean = (value: number)
- part2 · function · L158-L162 — part2 = (rawInput: string)
