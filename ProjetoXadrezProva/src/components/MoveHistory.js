import React, { useRef, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
} from 'react-native';

export default function MoveHistory({ moves }) {
  const scrollRef = useRef(null);

  // Rola automaticamente para o final quando uma nova jogada é adicionada
  useEffect(() => {
    if (scrollRef.current && moves.length > 0) {
      scrollRef.current.scrollToEnd({ animated: true });
    }
  }, [moves.length]);

  // Agrupa as jogadas em pares (turno brancas + turno pretas)
  const pairs = [];
  for (let i = 0; i < moves.length; i += 2) {
    pairs.push({
      number: Math.floor(i / 2) + 1,
      white: moves[i],
      black: moves[i + 1] || null,
    });
  }

  if (moves.length === 0) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>📋 Histórico de Jogadas</Text>
        <Text style={styles.empty}>Nenhuma jogada ainda...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>📋 Histórico de Jogadas</Text>
      <View style={styles.header}>
        <Text style={[styles.col, styles.headerText]}>#</Text>
        <Text style={[styles.colMove, styles.headerText]}>⬜ Brancas</Text>
        <Text style={[styles.colMove, styles.headerText]}>⬛ Pretas</Text>
      </View>
      <ScrollView ref={scrollRef} style={styles.scroll} showsVerticalScrollIndicator={false}>
        {pairs.map((pair, idx) => (
          <View
            key={idx}
            style={[styles.row, idx % 2 === 0 ? styles.rowEven : styles.rowOdd]}
          >
            <Text style={[styles.col, styles.numText]}>{pair.number}.</Text>
            <Text style={[styles.colMove, styles.whiteMove]}>{pair.white}</Text>
            <Text style={[styles.colMove, styles.blackMove]}>
              {pair.black || ''}
            </Text>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1e2a1e',
    borderRadius: 10,
    padding: 10,
    marginTop: 8,
  },
  title: {
    color: '#EEEED2',
    fontWeight: 'bold',
    fontSize: 13,
    marginBottom: 6,
    textAlign: 'center',
    letterSpacing: 0.5,
  },
  header: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#769656',
    paddingBottom: 4,
    marginBottom: 2,
  },
  headerText: {
    color: '#769656',
    fontSize: 11,
    fontWeight: 'bold',
  },
  scroll: {
    maxHeight: 160,
  },
  row: {
    flexDirection: 'row',
    paddingVertical: 3,
    paddingHorizontal: 2,
    borderRadius: 4,
  },
  rowEven: {
    backgroundColor: 'transparent',
  },
  rowOdd: {
    backgroundColor: 'rgba(255,255,255,0.04)',
  },
  col: {
    width: 28,
    fontSize: 12,
  },
  colMove: {
    flex: 1,
    fontSize: 12,
  },
  numText: {
    color: '#888',
  },
  whiteMove: {
    color: '#EEEED2',
  },
  blackMove: {
    color: '#aaa',
  },
  empty: {
    color: '#666',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 8,
  },
});
