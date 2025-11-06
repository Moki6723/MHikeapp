import React, { useState } from 'react';
import { View, Text, TextInput, Switch, ScrollView, Alert, StyleSheet, ImageBackground, TouchableOpacity } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import db from '../database/db';

export default function AddHikeScreen({ navigation }) {
  const [name, setName] = useState('');
  const [location, setLocation] = useState('');
  const [date, setDate] = useState('');
  const [parking, setParking] = useState(false);
  const [lengthKm, setLengthKm] = useState('');
  const [difficulty, setDifficulty] = useState('');
  const [description, setDescription] = useState('');
  const [highGain, setHighGain] = useState('');
  const [peopleGroup, setPeopleGroup] = useState('');

  const saveHike = async () => {
    if (!name.trim() || !location.trim() || !date.trim()) {
      Alert.alert('Missing information', 'Please enter Name, Location and Date.');
      return;
    }
    try {
      await db.runAsync(
        `INSERT INTO hikes (name, location, date, parking, lengthKm, difficulty, description, highGain, peopleGroup)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [name, location, date, parking ? 1 : 0, parseFloat(lengthKm) || 0, difficulty, description, parseInt(highGain) || 0, parseInt(peopleGroup) || 0]
      );
      Alert.alert('Added successfully', 'Hike has been added!');
      if (global.reloadHikes) await global.reloadHikes();
      navigation.goBack();
    } catch (err) {
      Alert.alert('Error', err.message);
    }
  };

  return (
    <ImageBackground
      source={{ uri: 'https://images.unsplash.com/photo-1521295121783-8a321d551ad2?auto=format&fit=crop&w=1000&q=80' }}
      style={styles.bg}
    >
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.header}>Add New Hike</Text>
        <View style={styles.form}>
          {[
            ['Name', name, setName],
            ['Location', location, setLocation],
            ['Date', date, setDate],
            ['Length (km)', lengthKm, setLengthKm],
            ['Difficulty', difficulty, setDifficulty],
            ['Description', description, setDescription],
            ['Elevation Gain (m)', highGain, setHighGain],
            ['Group Size', peopleGroup, setPeopleGroup],
          ].map(([label, value, setter]) => (
            <View key={label} style={{ marginBottom: 12 }}>
              <Text style={styles.label}>{label}</Text>
              <TextInput
                style={styles.input}
                value={value}
                placeholder={`Enter ${label}...`}
                placeholderTextColor="#aaa"
                onChangeText={setter}
              />
            </View>
          ))}
          <View style={styles.switchRow}>
            <Text style={styles.label}>Parking Available?</Text>
            <Switch value={parking} onValueChange={setParking} />
          </View>

          <TouchableOpacity style={styles.saveBtn} onPress={saveHike}>
            <Ionicons name="save-outline" size={22} color="#fff" />
            <Text style={styles.saveText}>Save Hike</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1 },
  container: { padding: 20, backgroundColor: 'rgba(0,0,0,0.4)' },
  header: { color: '#fff', fontSize: 26, fontWeight: 'bold', textAlign: 'center', marginBottom: 15 },
  form: { backgroundColor: 'rgba(255,255,255,0.9)', borderRadius: 10, padding: 15 },
  label: { color: '#333', fontWeight: 'bold', marginBottom: 4 },
  input: { backgroundColor: '#f9f9f9', borderRadius: 8, padding: 10, fontSize: 15 },
  switchRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 10 },
  saveBtn: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', backgroundColor: '#2E7D32', paddingVertical: 12, borderRadius: 25, marginTop: 20 },
  saveText: { color: '#fff', fontSize: 16, marginLeft: 8, fontWeight: 'bold' },
});
