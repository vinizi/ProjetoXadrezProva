import React from 'react';
import { View, Text, Pressable, Platform, StyleSheet } from 'react-native';

// Símbolos Unicode para cada peça
const PIECES = {
  wr: '♖', wn: '♘', wb: '♗', wq: '♕', wk: '♔', wp: '♙',
  br: '♜', bn: '♞', bb: '♝', bq: '♛', bk: '♚', bp: '♟',
};

export default function Square({ size, piece, isLight, isActive, isPossible, onPress }) {
  const bgColor = isActive
    ? '#f6f669'
    : isLight ? '#f0d9b5' : '#b58863';

  const code  = piece ? `${piece.color}${piece.type}` : null;
  const symbol = code ? PIECES[code] : null;
  const isWhite = piece && piece.color === 'w';

  const fs = size * 0.75;

  return (
    <Pressable
      onPress={onPress}
      style={{ width: size, height: size, backgroundColor: bgColor,
               justifyContent: 'center', alignItems: 'center' }}
    >
      {/* Peça */}
      {symbol && (
        Platform.OS === 'web' ? (
          <span style={{
            fontSize: fs,
            lineHeight: 1,
            userSelect: 'none',
            color: isWhite ? '#ffffff' : '#000000',
            WebkitTextStroke: isWhite ? '1.2px #1a1a1a' : '0.5px #555',
            textShadow: isWhite
              ? '0 1px 4px rgba(0,0,0,0.9), 0 0 2px rgba(0,0,0,1)'
              : '0 1px 2px rgba(255,255,255,0.3)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            zIndex: 2,
          }}>
            {symbol}
          </span>
        ) : (
          <Text style={{
            fontSize: fs,
            textAlign: 'center',
            textAlignVertical: 'center',
            includeFontPadding: false,
            color: isWhite ? '#ffffff' : '#1a1a1a',
            textShadowColor: isWhite ? 'rgba(0,0,0,0.9)' : 'rgba(255,255,255,0.4)',
            textShadowOffset: { width: 0.5, height: 1 },
            textShadowRadius: 2,
          }}>
            {symbol}
          </Text>
        )
      )}

      {/* Dot — movimento possível em casa vazia */}
      {isPossible && !piece && (
        <View style={{
          width: size * 0.30,
          height: size * 0.30,
          borderRadius: size * 0.15,
          backgroundColor: 'rgba(0,0,0,0.25)',
          position: 'absolute',
        }} />
      )}

      {/* Anel — captura possível */}
      {isPossible && piece && (
        <View style={{
          width: size * 0.90,
          height: size * 0.90,
          borderRadius: size * 0.45,
          borderWidth: size * 0.07,
          borderColor: 'rgba(0,0,0,0.30)',
          position: 'absolute',
        }} />
      )}
    </Pressable>
  );
}
