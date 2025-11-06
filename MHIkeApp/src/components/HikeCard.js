import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function HikeCard({ hike }) {
  return (
    <View style={styles.card}>
      <Text style={styles.title}>{hike.name}</Text>
      <Text>{hike.location}</Text>
      <Text>{hike.date}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    padding: 12,
    marginBottom: 8,
    borderRadius: 10,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 2,
  },
  title: { fontWeight: 'bold', fontSize: 16 },
});
