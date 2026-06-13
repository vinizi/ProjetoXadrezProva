import React, { useState, useCallback } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  SafeAreaView, Alert, Platform, ScrollView,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import Board from './src/components/Board';

const PIECE_LABEL = {
  wp:'♙', wn:'♘', wb:'♗', wr:'♖', wq:'♕', wk:'♔',
  bp:'♟', bn:'♞', bb:'♝', br:'♜', bq:'♛', bk:'♚',
};

function pieceKey(p) { return p ? `${p.color}${p.type}` : null; }

function confirmReset(onConfirm) {
  if (Platform.OS === 'web') {
    if (window.confirm('Reiniciar a partida?')) onConfirm();
  } else {
    Alert.alert('Novo Jogo', 'Deseja reiniciar?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Reiniciar', style: 'destructive', onPress: onConfirm },
    ]);
  }
}

export default function App() {
  const [turn, setTurn]             = useState('w');
  const [moveHistory, setMoveHistory] = useState([]);
  const [capturedW, setCapturedW]   = useState([]);  // brancas capturadas (pelo preto)
  const [capturedB, setCapturedB]   = useState([]);  // pretas capturadas (pelo branco)
  const [gameOver, setGameOver]     = useState(false);
  const [resetKey, setResetKey]     = useState(0);

  const handleReset = useCallback(() => {
    confirmReset(() => {
      setTurn('w');
      setMoveHistory([]);
      setCapturedW([]);
      setCapturedB([]);
      setGameOver(false);
      setResetKey(k => k + 1);
    });
  }, []);

  const handleMove = useCallback((notation) => {
    setMoveHistory(h => [...h, notation]);
  }, []);

  const handleCapture = useCallback((piece) => {
    if (!piece) return;
    if (piece.color === 'w') setCapturedW(c => [...c, piece]);
    else                      setCapturedB(c => [...c, piece]);
  }, []);

  const handleGameOver = useCallback((winner) => {
    setGameOver(true);
    const label = winner === 'w' ? 'Brancas ⬜' : 'Pretas ⬛';
    setTimeout(() => {
      if (Platform.OS === 'web') {
        if (window.confirm(`🏆 ${label} venceram!\n\nNovo jogo?`)) {
          setTurn('w'); setMoveHistory([]); setCapturedW([]); setCapturedB([]);
          setGameOver(false); setResetKey(k => k + 1);
        }
      } else {
        Alert.alert('🏆 Fim de Jogo!', `${label} venceram!`, [{
          text: 'Novo Jogo', onPress: () => {
            setTurn('w'); setMoveHistory([]); setCapturedW([]); setCapturedB([]);
            setGameOver(false); setResetKey(k => k + 1);
          }
        }]);
      }
    }, 200);
  }, []);

  const isWhite = turn === 'w';

  // Agrupa histórico em pares
  const pairs = [];
  for (let i = 0; i < moveHistory.length; i += 2)
    pairs.push({ n: Math.floor(i/2)+1, w: moveHistory[i], b: moveHistory[i+1] || '' });

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="light" />

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>♟ Xadrez</Text>
        <TouchableOpacity style={styles.resetBtn} onPress={handleReset}>
          <Text style={styles.resetText}>↺ Novo Jogo</Text>
        </TouchableOpacity>
      </View>

      {/* Indicador de turno */}
      <View style={[styles.turnBar, isWhite ? styles.turnW : styles.turnB]}>
        <Text style={[styles.turnText, !isWhite && styles.turnTextLight]}>
          {gameOver ? '🏆 Jogo encerrado' : isWhite ? '⬜ Vez das Brancas' : '⬛ Vez das Pretas'}
        </Text>
      </View>

      {/* Peças capturadas pelo preto */}
      <View style={styles.captureRow}>
        <Text style={styles.captureLabel}>⬛ capturou: </Text>
        <Text style={styles.captureIcons}>{capturedW.map(p => PIECE_LABEL[pieceKey(p)] || '').join(' ')}</Text>
      </View>

      {/* Tabuleiro */}
      <View style={styles.boardWrap}>
        <Board
          key={resetKey}
          onMove={handleMove}
          onCapture={handleCapture}
          onGameOver={handleGameOver}
          onTurnChange={setTurn}
        />
      </View>

      {/* Peças capturadas pelo branco */}
      <View style={styles.captureRow}>
        <Text style={styles.captureLabel}>⬜ capturou: </Text>
        <Text style={styles.captureIcons}>{capturedB.map(p => PIECE_LABEL[pieceKey(p)] || '').join(' ')}</Text>
      </View>

      {/* Histórico */}
      <View style={styles.histBox}>
        <Text style={styles.histTitle}>📋 Histórico de Jogadas</Text>
        {pairs.length === 0 ? (
          <Text style={styles.histEmpty}>Nenhuma jogada ainda...</Text>
        ) : (
          <ScrollView style={styles.histScroll} showsVerticalScrollIndicator={false}>
            <View style={styles.histHeader}>
              <Text style={[styles.histCol, styles.histN, styles.histHdrTxt]}>#</Text>
              <Text style={[styles.histCol, styles.histHdrTxt]}>⬜ Brancas</Text>
              <Text style={[styles.histCol, styles.histHdrTxt]}>⬛ Pretas</Text>
            </View>
            {pairs.map((p, i) => (
              <View key={i} style={[styles.histRow, i%2===1 && styles.histRowAlt]}>
                <Text style={[styles.histCol, styles.histN, styles.histNumTxt]}>{p.n}.</Text>
                <Text style={[styles.histCol, styles.histMoveTxt]}>{p.w}</Text>
                <Text style={[styles.histCol, styles.histMoveTxt]}>{p.b}</Text>
              </View>
            ))}
          </ScrollView>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:          { flex: 1, backgroundColor: '#1a1a2e', paddingHorizontal: 10 },
  header:        { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 10 },
  title:         { color: '#f0d9b5', fontSize: 22, fontWeight: 'bold' },
  resetBtn:      { backgroundColor: '#b58863', paddingHorizontal: 14, paddingVertical: 7, borderRadius: 8 },
  resetText:     { color: '#fff', fontSize: 13, fontWeight: 'bold' },
  turnBar:       { borderRadius: 8, paddingVertical: 8, alignItems: 'center', marginBottom: 6 },
  turnW:         { backgroundColor: '#f0d9b5' },
  turnB:         { backgroundColor: '#2d2d2d', borderWidth: 1, borderColor: '#555' },
  turnText:      { fontWeight: 'bold', fontSize: 14, color: '#1a1a1a' },
  turnTextLight: { color: '#f0d9b5' },
  captureRow:    { flexDirection: 'row', alignItems: 'center', minHeight: 24, paddingHorizontal: 4 },
  captureLabel:  { color: '#888', fontSize: 11 },
  captureIcons:  { color: '#f0d9b5', fontSize: 15, letterSpacing: 2 },
  boardWrap:     { alignItems: 'center', marginVertical: 4 },
  histBox:       { flex: 1, backgroundColor: '#1e2a1e', borderRadius: 10, padding: 10, marginTop: 6 },
  histTitle:     { color: '#f0d9b5', fontWeight: 'bold', fontSize: 13, textAlign: 'center', marginBottom: 6 },
  histEmpty:     { color: '#666', fontSize: 12, textAlign: 'center' },
  histScroll:    { maxHeight: 130 },
  histHeader:    { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: '#b58863', paddingBottom: 3, marginBottom: 2 },
  histHdrTxt:    { color: '#b58863', fontWeight: 'bold', fontSize: 11 },
  histRow:       { flexDirection: 'row', paddingVertical: 2 },
  histRowAlt:    { backgroundColor: 'rgba(255,255,255,0.04)' },
  histCol:       { flex: 1, fontSize: 12 },
  histN:         { flex: 0, width: 24 },
  histNumTxt:    { color: '#888' },
  histMoveTxt:   { color: '#f0d9b5' },
});
