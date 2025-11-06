import React from 'react';
import { View, Text, Pressable } from 'react-native';
import styles from '../theme/styles';

export default function ObservationCard({ item, onEdit, onDelete }) {
  return (
    <View style={styles.card}>
      <Text style={styles.title}>{item.observation}</Text>
      <Text style={styles.subtitle}>{item.time}</Text>
      {item.comments ? <Text>{item.comments}</Text> : null}
      <View style={styles.btnRow}>
        <Pressable onPress={onEdit} style={{ backgroundColor: '#eef2ff', padding: 6, borderRadius: 8 }}>
          <Text style={{ color: '#3730a3', fontWeight: '600' }}>Edit</Text>
        </Pressable>
        <Pressable onPress={onDelete} style={{ backgroundColor: '#fee2e2', padding: 6, borderRadius: 8 }}>
          <Text style={{ color: '#b91c1c', fontWeight: '600' }}>Delete</Text>
        </Pressable>
      </View>
    </View>
  );
}
