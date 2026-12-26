export const isTwin = id => id==="0-4" || id==="0-5"
export const bets = [1, 2, 5, 10, 20, 25, 50, 75, 100, 150, 200, 250, 300, 400, 500];
export const ranks = ["MIN", "MINOR", "MAXI", "MAJOR", "ROYAL", "MEGA", "GRAND"];
export const factors = [5, 10, 25, 50, 100, 250, 1000];
const paths = [
  [0, 0, 0, 0, 0],
  [1, 1, 1, 1, 1],
  [2, 2, 2, 2, 2],
  [0, 1, 2, 1, 0],
  [2, 1, 0, 1, 2],
];
export function score(grid) {
  let winnings = 0,
    pathsWon = [],
    wins = [];
  for (let path of paths) {
    let base = null,
      count = 0;
    for (let c = 0; c < 5; c++) {
      let id = grid[path[c] * 5 + c];
      if (id !== 7) {
        if (id > 3 || (base !== null && base !== id)) break;
        base = id;
      }
      count++;
    }
    if (count >= 3) {
      winnings += [0, 0, 0, 1, 3, 8][count];
      pathsWon.push(path.slice(0, count));
      wins.push(...path.slice(0, count).map((r, c) => r * 5 + c));
    }
  }
  return { winnings, paths: pathsWon, wins };
}
