import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, Dimensions, Platform } from 'react-native';
import Square from './Square';
import { getLegalMoves, applyMove, createInitialBoard } from '../utils/MovePiece';

const screenWidth = Platform.OS === 'web' ? 500 : Dimensions.get('window').width;
const BOARD_MAX = screenWidth > 600 ? 480 : Math.min(screenWidth - 32, 480);
const SIZE = Math.floor(BOARD_MAX / 8);

const FILE_LABELS = ['a','b','c','d','e','f','g','h'];
const RANK_LABELS = ['8','7','6','5','4','3','2','1'];

export default function Board({ onMove, onCapture, onGameOver, onTurnChange }) {
  const [board, setBoard]           = useState(() => createInitialBoard());
  const [selected, setSelected]     = useState(null);   // [r, c] ou null
  const [turn, setTurn]             = useState('w');
  const [enPassant, setEnPassant]   = useState(null);   // [r, c] casa alvo EP
  const [castling, setCastling]     = useState({ wK: true, wQ: true, bK: true, bQ: true });
  const [legalMoves, setLegalMoves] = useState([]);     // [[r,c], ...]

  const onPressSquare = useCallback((r, c) => {
    const piece = board[r][c];

    // — Já tem peça selecionada —
    if (selected) {
      const [sr, sc] = selected;

      // Clicou na mesma casa → deseleciona
      if (sr === r && sc === c) {
        setSelected(null);
        setLegalMoves([]);
        return;
      }

      // Clicou em outra peça própria → troca seleção
      if (piece && piece.color === turn) {
        const moves = getLegalMoves(board, r, c, turn, enPassant, castling);
        setSelected([r, c]);
        setLegalMoves(moves);
        return;
      }

      // Tenta mover para (r, c)
      const isLegal = legalMoves.some(([mr, mc]) => mr === r && mc === c);
      if (isLegal) {
        const result = applyMove(board, sr, sc, r, c, turn, enPassant, castling);
        setBoard(result.board);
        setEnPassant(result.enPassant);
        setCastling(result.castling);
        setTurn(t => t === 'w' ? 'b' : 'w');
        setSelected(null);
        setLegalMoves([]);

        // Callbacks para App.js
        const nextTurn = turn === 'w' ? 'b' : 'w';
        if (onMove) onMove(result.notation);
        if (onTurnChange) onTurnChange(nextTurn);
        if (result.captured && onCapture) onCapture(result.captured);
        if (result.gameOver && onGameOver) onGameOver(turn);
        return;
      }

      // Clique inválido → deseleciona
      setSelected(null);
      setLegalMoves([]);
      return;
    }

    // — Nenhuma peça selecionada — seleciona se for minha peça
    if (piece && piece.color === turn) {
      const moves = getLegalMoves(board, r, c, turn, enPassant, castling);
      setSelected([r, c]);
      setLegalMoves(moves);
    }
  }, [board, selected, turn, enPassant, castling, legalMoves, onMove, onCapture, onGameOver, onTurnChange]);

  const isLight = (r, c) => (r + c) % 2 === 0;

  return (
    <View style={styles.wrapper}>
      {/* Rótulos de fileira */}
      <View style={styles.ranks}>
        {RANK_LABELS.map(l => (
          <Text key={l} style={[styles.label, { height: SIZE, lineHeight: SIZE }]}>{l}</Text>
        ))}
      </View>

      <View>
        {/* Tabuleiro */}
        <View style={[styles.board, { width: SIZE * 8, height: SIZE * 8 }]}>
          {board.map((row, r) => (
            <View key={r} style={styles.row}>
              {row.map((piece, c) => (
                <Square
                  key={`${r}-${c}`}
                  size={SIZE}
                  piece={piece}
                  isLight={isLight(r, c)}
                  isActive={selected && selected[0] === r && selected[1] === c}
                  isPossible={legalMoves.some(([mr, mc]) => mr === r && mc === c)}
                  onPress={() => onPressSquare(r, c)}
                />
              ))}
            </View>
          ))}
        </View>

        {/* Rótulos de coluna */}
        <View style={[styles.files, { width: SIZE * 8 }]}>
          {FILE_LABELS.map(l => (
            <Text key={l} style={[styles.label, { width: SIZE, textAlign: 'center' }]}>{l}</Text>
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper:  { flexDirection: 'row', alignItems: 'flex-start' },
  ranks:    { justifyContent: 'space-around', alignItems: 'center', paddingRight: 2 },
  files:    { flexDirection: 'row', marginTop: 2 },
  label:    { color: '#aaa', fontSize: 10, textAlign: 'center' },
  board: {
    borderWidth: 3,
    borderColor: '#3a2a14',
    borderRadius: 2,
    overflow: 'hidden',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  row: { flexDirection: 'row' },
});
