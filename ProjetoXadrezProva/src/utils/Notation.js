// Converte coluna (0-7) para letra (a-h)
function colToLetter(col) {
  return String.fromCharCode(97 + col);
}

// Converte linha (0-7) para número do xadrez (8-1)
function rowToNumber(row) {
  return 8 - row;
}

const PIECE_SYMBOL = {
  white_pawn: '♙',
  white_rook: '♖',
  white_knight: '♘',
  white_bishop: '♗',
  white_queen: '♕',
  white_king: '♔',
  black_pawn: '♟',
  black_rook: '♜',
  black_knight: '♞',
  black_bishop: '♝',
  black_queen: '♛',
  black_king: '♚',
};

/**
 * Gera a notação da jogada
 * Suporta roque e en passant
 */
export function buildMoveNotation(piece, fromRow, fromCol, toRow, toCol, isCapture, specialMove) {
  const symbol = PIECE_SYMBOL[piece] || '';

  // Roque
  if (specialMove === 'castleK') return `${symbol} O-O`;
  if (specialMove === 'castleQ') return `${symbol} O-O-O`;

  const from = `${colToLetter(fromCol)}${rowToNumber(fromRow)}`;
  const to = `${colToLetter(toCol)}${rowToNumber(toRow)}`;
  const sep = (isCapture || specialMove === 'enpassant') ? 'x' : '→';
  const epTag = specialMove === 'enpassant' ? ' e.p.' : '';

  return `${symbol} ${from}${sep}${to}${epTag}`;
}
