// ================================================================
// MovePiece.js
// Peça: { type: 'p'|'r'|'n'|'b'|'q'|'k', color: 'w'|'b' }
// Board: Array 8x8 de peças ou null
// ================================================================

// ── Tabuleiro inicial ──────────────────────────────────────────
export function createInitialBoard() {
  const b = Array(8).fill(null).map(() => Array(8).fill(null));
  const back = ['r','n','b','q','k','b','n','r'];
  for (let i = 0; i < 8; i++) {
    b[0][i] = { type: back[i], color: 'b' };
    b[1][i] = { type: 'p',     color: 'b' };
    b[6][i] = { type: 'p',     color: 'w' };
    b[7][i] = { type: back[i], color: 'w' };
  }
  return b;
}

// ── Cópia profunda do tabuleiro ────────────────────────────────
function cloneBoard(board) {
  return board.map(row => row.map(p => p ? { ...p } : null));
}

// ── Dentro dos limites ─────────────────────────────────────────
function inB(r, c) { return r >= 0 && r <= 7 && c >= 0 && c <= 7; }

// ── Inimigo ────────────────────────────────────────────────────
function enemy(color) { return color === 'w' ? 'b' : 'w'; }

// ================================================================
// Geração de movimentos pseudo-legais (sem verificar xeque)
// ================================================================
function pseudoMoves(board, r, c, enPassant) {
  const piece = board[r][c];
  if (!piece) return [];
  const { type, color } = piece;
  const opp = enemy(color);
  const moves = [];

  const add = (tr, tc) => { if (inB(tr, tc)) moves.push([tr, tc]); };

  const slide = (dirs) => {
    for (const [dr, dc] of dirs) {
      for (let i = 1; i < 8; i++) {
        const tr = r + dr * i, tc = c + dc * i;
        if (!inB(tr, tc)) break;
        if (board[tr][tc] === null) { moves.push([tr, tc]); }
        else { if (board[tr][tc].color === opp) moves.push([tr, tc]); break; }
      }
    }
  };

  switch (type) {
    case 'p': {
      const dir = color === 'w' ? -1 : 1;
      const start = color === 'w' ? 6 : 1;
      // Avanço
      if (inB(r + dir, c) && !board[r + dir][c]) {
        moves.push([r + dir, c]);
        if (r === start && !board[r + 2 * dir][c]) moves.push([r + 2 * dir, c]);
      }
      // Capturas diagonais
      for (const dc of [-1, 1]) {
        const tr = r + dir, tc = c + dc;
        if (!inB(tr, tc)) continue;
        if (board[tr][tc] && board[tr][tc].color === opp) moves.push([tr, tc]);
        // En passant
        if (enPassant && enPassant[0] === tr && enPassant[1] === tc) moves.push([tr, tc]);
      }
      break;
    }
    case 'r': slide([[1,0],[-1,0],[0,1],[0,-1]]); break;
    case 'b': slide([[1,1],[1,-1],[-1,1],[-1,-1]]); break;
    case 'q': slide([[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]); break;
    case 'n':
      for (const [dr,dc] of [[-2,1],[-1,2],[1,2],[2,1],[2,-1],[1,-2],[-1,-2],[-2,-1]]) {
        const tr = r+dr, tc = c+dc;
        if (inB(tr,tc) && (!board[tr][tc] || board[tr][tc].color === opp)) moves.push([tr,tc]);
      }
      break;
    case 'k':
      for (const [dr,dc] of [[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]]) {
        const tr = r+dr, tc = c+dc;
        if (inB(tr,tc) && (!board[tr][tc] || board[tr][tc].color === opp)) moves.push([tr,tc]);
      }
      break;
  }
  return moves;
}

// ── Verifica se [tr,tc] está atacado por `attackerColor` ───────
function isAttacked(board, tr, tc, attackerColor) {
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const p = board[r][c];
      if (!p || p.color !== attackerColor) continue;
      // Usa pseudoMoves sem en passant para verificar ataque
      const moves = pseudoMoves(board, r, c, null);
      if (moves.some(([mr, mc]) => mr === tr && mc === tc)) return true;
    }
  }
  return false;
}

// ── Acha a posição do rei ───────────────────────────────────────
function findKing(board, color) {
  for (let r = 0; r < 8; r++)
    for (let c = 0; c < 8; c++)
      if (board[r][c] && board[r][c].type === 'k' && board[r][c].color === color)
        return [r, c];
  return null;
}

// ── Simula movimento e verifica se rei ficou em xeque ──────────
function moveLeavesCheck(board, fr, fc, tr, tc, color, enPassant) {
  const sim = cloneBoard(board);
  const piece = sim[fr][fc];

  // En passant: remove peão capturado
  if (piece.type === 'p' && enPassant && tr === enPassant[0] && tc === enPassant[1]) {
    const epRow = color === 'w' ? tr + 1 : tr - 1;
    sim[epRow][tc] = null;
  }

  sim[tr][tc] = piece;
  sim[fr][fc] = null;

  const king = findKing(sim, color);
  if (!king) return true;
  return isAttacked(sim, king[0], king[1], enemy(color));
}

// ================================================================
// getLegalMoves — movimentos legais de uma peça (exportado)
// ================================================================
export function getLegalMoves(board, r, c, turn, enPassant, castling) {
  const piece = board[r][c];
  if (!piece || piece.color !== turn) return [];

  let moves = pseudoMoves(board, r, c, enPassant)
    .filter(([tr, tc]) => !moveLeavesCheck(board, r, c, tr, tc, turn, enPassant));

  // Roque (adicionado aqui para o rei)
  if (piece.type === 'k') {
    const opp  = enemy(turn);
    const row  = turn === 'w' ? 7 : 0;
    const cr   = castling;
    const canK = turn === 'w' ? cr.wK : cr.bK;
    const canQ = turn === 'w' ? cr.wQ : cr.bQ;

    // Rei deve estar em e1/e8 e não em xeque
    if (r === row && c === 4 && !isAttacked(board, row, 4, opp)) {
      // Kingside: casas 5 e 6 livres e não atacadas, torre em 7
      if (canK &&
          !board[row][5] && !board[row][6] &&
          board[row][7] && board[row][7].type === 'r' && board[row][7].color === turn &&
          !isAttacked(board, row, 5, opp) && !isAttacked(board, row, 6, opp)) {
        moves.push([row, 6]);
      }
      // Queenside: casas 1,2,3 livres; casas 2,3 não atacadas; torre em 0
      if (canQ &&
          !board[row][1] && !board[row][2] && !board[row][3] &&
          board[row][0] && board[row][0].type === 'r' && board[row][0].color === turn &&
          !isAttacked(board, row, 2, opp) && !isAttacked(board, row, 3, opp)) {
        moves.push([row, 2]);
      }
    }
  }

  return moves;
}

// ================================================================
// applyMove — executa o movimento e retorna novo estado
// ================================================================
export function applyMove(board, fr, fc, tr, tc, turn, enPassant, castling) {
  const sim   = cloneBoard(board);
  const piece = sim[fr][fc];
  const opp   = enemy(turn);
  let captured  = null;
  let specialMove = null;
  let newEP     = null;
  const newCastling = { ...castling };

  // Peça capturada normalmente
  if (sim[tr][tc]) captured = sim[tr][tc];

  // En passant
  const isEP = piece.type === 'p' && enPassant && tr === enPassant[0] && tc === enPassant[1];
  if (isEP) {
    const epRow = turn === 'w' ? tr + 1 : tr - 1;
    captured = sim[epRow][tc];
    sim[epRow][tc] = null;
    specialMove = 'enpassant';
  }

  // Roque
  const isCastle = piece.type === 'k' && Math.abs(tc - fc) === 2;
  if (isCastle) {
    const rookCol = tc > fc ? 7 : 0;
    const newRookCol = tc > fc ? 5 : 3;
    sim[tr][newRookCol] = sim[tr][rookCol];
    sim[tr][rookCol] = null;
    specialMove = tc > fc ? 'castleK' : 'castleQ';
  }

  // Promoção de peão
  let pieceToPlace = { ...piece };
  if (piece.type === 'p' && (tr === 0 || tr === 7)) {
    pieceToPlace = { type: 'q', color: turn };
    specialMove = specialMove || 'promotion';
  }

  // Move a peça
  sim[tr][tc] = pieceToPlace;
  sim[fr][fc] = null;

  // Atualiza en passant target
  if (piece.type === 'p' && Math.abs(tr - fr) === 2) {
    newEP = [turn === 'w' ? tr + 1 : tr - 1, tc];
  }

  // Atualiza direitos de roque
  if (piece.type === 'k') {
    if (turn === 'w') { newCastling.wK = false; newCastling.wQ = false; }
    else              { newCastling.bK = false; newCastling.bQ = false; }
  }
  if (piece.type === 'r') {
    if (fr === 7 && fc === 0) newCastling.wQ = false;
    if (fr === 7 && fc === 7) newCastling.wK = false;
    if (fr === 0 && fc === 0) newCastling.bQ = false;
    if (fr === 0 && fc === 7) newCastling.bK = false;
  }
  // Se a torre adversária foi capturada também perde direito
  if (captured && captured.type === 'r') {
    if (tr === 7 && tc === 0) newCastling.wQ = false;
    if (tr === 7 && tc === 7) newCastling.wK = false;
    if (tr === 0 && tc === 0) newCastling.bQ = false;
    if (tr === 0 && tc === 7) newCastling.bK = false;
  }

  // Verifica fim de jogo (rei capturado)
  const kings = sim.flat().filter(p => p && p.type === 'k');
  const gameOver = kings.length < 2;

  // Gera notação
  const notation = buildNotation(piece, fr, fc, tr, tc, captured, specialMove);

  return {
    board: sim,
    enPassant: newEP,
    castling: newCastling,
    captured,
    specialMove,
    notation,
    gameOver,
  };
}

// ── Notação algébrica simplificada ─────────────────────────────
const SYMBOLS = {
  wp:'♙', wn:'♘', wb:'♗', wr:'♖', wq:'♕', wk:'♔',
  bp:'♟', bn:'♞', bb:'♝', br:'♜', bq:'♛', bk:'♚',
};
function colLetter(c) { return String.fromCharCode(97 + c); }
function rowNum(r)    { return 8 - r; }

function buildNotation(piece, fr, fc, tr, tc, captured, specialMove) {
  const sym = SYMBOLS[`${piece.color}${piece.type}`] || '';
  if (specialMove === 'castleK') return `${sym} O-O`;
  if (specialMove === 'castleQ') return `${sym} O-O-O`;
  const from = `${colLetter(fc)}${rowNum(fr)}`;
  const to   = `${colLetter(tc)}${rowNum(tr)}`;
  const sep  = (captured || specialMove === 'enpassant') ? 'x' : '→';
  const ep   = specialMove === 'enpassant' ? ' e.p.' : '';
  const promo = specialMove === 'promotion' ? '=♕' : '';
  return `${sym} ${from}${sep}${to}${ep}${promo}`;
}
