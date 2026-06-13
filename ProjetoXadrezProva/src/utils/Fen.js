const PIECE_MAP = {
  r: 'black_rook',
  n: 'black_knight',
  b: 'black_bishop',
  q: 'black_queen',
  k: 'black_king',
  p: 'black_pawn',
  R: 'white_rook',
  N: 'white_knight',
  B: 'white_bishop',
  Q: 'white_queen',
  K: 'white_king',
  P: 'white_pawn',
};

const REVERSE_MAP = {};
Object.entries(PIECE_MAP).forEach(([k, v]) => {
  REVERSE_MAP[v] = k;
});

export const INITIAL_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR';

export function fenToPositions(fen) {
  const rows = fen.split(' ')[0].split('/');
  const positions = Array.from({ length: 8 }, () => Array(8).fill(undefined));

  rows.forEach((row, rowIndex) => {
    let col = 0;
    for (const char of row) {
      if (!isNaN(char)) {
        col += parseInt(char);
      } else {
        positions[rowIndex][col] = PIECE_MAP[char];
        col++;
      }
    }
  });

  return positions;
}

export function positionsToFen(positions) {
  return positions
    .map(row => {
      let fen = '';
      let empty = 0;
      for (const cell of row) {
        if (cell === undefined) {
          empty++;
        } else {
          if (empty > 0) {
            fen += empty;
            empty = 0;
          }
          fen += REVERSE_MAP[cell] || '';
        }
      }
      if (empty > 0) fen += empty;
      return fen;
    })
    .join('/');
}
