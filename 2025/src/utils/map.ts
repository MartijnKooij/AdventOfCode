export class AocMap {
  private data: string[][];

  constructor(data: string, splitColumnsBy = '') {
    this.data = data.split('\n').map((l) => l.trim().split(splitColumnsBy).filter((v) => v !== ''));
  }

  get values(): string[][] {
    return this.data;
  }

  get rows() {
    return this.data.length;
  }

  get columns() {
    return this.data[0].length;
  }

  get(x: number, y: number) {
    return this.data[y][x];
  }

  tryGet(x: number, y: number) {
    if (x < 0 || x >= this.columns || y < 0 || y >= this.rows) {
      return null;
    }

    return this.get(x, y);
  }

  getSurrounding(x: number, y: number) {
    const positions = [
      { x: -1, y: -1 },
      { x: 0, y: -1 },
      { x: 1, y: -1 },
      { x: -1, y: 0 },
      { x: 1, y: 0 },
      { x: -1, y: 1 },
      { x: 0, y: 1 },
      { x: 1, y: 1 },
    ];

    return positions.map((p) => this.tryGet(x + p.x, y + p.y)).filter((v) => v !== null);
  }

  set(x: number, y: number, value: string) {
    this.data[y][x] = value;
  }

  trySet(x: number, y: number, value: string) {
    if (x < 0 || x >= this.columns || y < 0 || y >= this.rows) {
      return;
    }
    this.data[y][x] = value;
  }

  find(value: string) {
    for (let y = 0; y < this.rows; y++) {
      for (let x = 0; x < this.columns; x++) {
        if (this.get(x, y) === value) {
          return { x, y };
        }
      }
    }

    return null;
  }

  toString() {
    return this.data.map((row) => row.join('')).join('\n');
  }

  insertRow(rowIndex: number, value: string) {
    this.data.splice(rowIndex, 0, Array(this.columns).fill(value));
  }

  insertRows(rowIndex: number, value: string, rows: number) {
    for (let r = 1; r < rows; r++) {
      this.insertRow(rowIndex, value);
    }
  }

  insertColumn(columnIndex: number, value: string) {
    for (let r = 0; r < this.rows; r++) {
      this.data[r].splice(columnIndex, 0, value);
    }
  }

  replaceRow(rowIndex: number, value: string[]) {
    this.data[rowIndex] = value;
  }

  insertColumns(columnIndex: number, value: string, columns: number) {
    for (let c = 1; c < columns; c++) {
      this.insertColumn(columnIndex, value);
    }
  }
}
