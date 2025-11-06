import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ImageBackground,
  Alert,
} from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useIsFocused } from '@react-navigation/native';
import db from '../database/db';

export default function HikeDetailScreen({ route, navigation }) {
  const { hike } = route.params;
  const [observations, setObservations] = useState([]);
  const isFocused = useIsFocused();

  const loadObservations = async () => {
    try {
      const data = await db.getAllAsync('SELECT * FROM observations WHERE hikeId = ?', [hike.id]);
      setObservations(data);
      console.log('Loaded observations:', data.length);
    } catch (err) {
      console.error('Load error:', err);
    }
  };

  useEffect(() => {
    if (isFocused) loadObservations();
  }, [isFocused]);

  const deleteObservation = (id) => {
    Alert.alert('Delete Observation', 'Are you sure you want to delete this observation?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await db.runAsync('DELETE FROM observations WHERE id = ?', [id]);
          await loadObservations();
          Alert.alert('Deleted', 'Observation has been removed.');
        },
      },
    ]);
  };

  const bgImg =
    'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1000&q=80';

  return (
    <ImageBackground source={{ uri: bgImg }} style={local.bg}>
      <ScrollView contentContainerStyle={local.overlay}>
        <View style={local.card}>
          <Text style={local.title}>{hike.name}</Text>
          <Text style={local.text}>📍 {hike.location}</Text>
          <Text style={local.text}>📅 {hike.date}</Text>
          <Text style={local.text}>🎚 Difficulty: {hike.difficulty}</Text>
          <Text style={local.text}>📏 Length: {hike.lengthKm} km</Text>
          <Text style={local.text}>🏔 Elevation Gain: {hike.highGain} m</Text>
          <Text style={local.text}>👥 Group: {hike.peopleGroup} people</Text>
          <Text style={[local.text, { marginTop: 10 }]}>📝 {hike.description}</Text>
        </View>

        <View style={local.section}>
          <Text style={local.subHeader}>Observations</Text>
          {observations.length === 0 ? (
            <Text style={local.noText}>No observations yet.</Text>
          ) : (
            observations.map((o) => (
              <View key={o.id} style={local.obsCard}>
                {o.imageUri ? <Image source={{ uri: o.imageUri }} style={local.obsImg} /> : null}

                <View style={{ flex: 1 }}>
                  <Text style={local.obsText}>🕒 {o.time}</Text>
                  <Text style={local.obsText}>🗒 {o.note}</Text>
                  <Text style={local.obsText}>💬 {o.comments}</Text>
                </View>

                <View style={local.obsActions}>
                  <TouchableOpacity
                    onPress={() => navigation.navigate('EditObservation', { observation: o })}
                  >
                    <Ionicons name="create-outline" size={22} color="#1976D2" />
                  </TouchableOpacity>

                  <TouchableOpacity onPress={() => deleteObservation(o.id)}>
                    <Ionicons name="trash-outline" size={22} color="#D32F2F" />
                  </TouchableOpacity>
                </View>
              </View>
            ))
          )}
        </View>
        <TouchableOpacity
          style={local.addObsBtn}
          onPress={() => navigation.navigate('AddObservation', { hikeId: hike.id })}
        >
          <Ionicons name="add-circle-outline" size={24} color="#fff" />
          <Text style={local.addObsText}>Add Observation</Text>
        </TouchableOpacity>
      </ScrollView>
    </ImageBackground>
  );
}

const local = StyleSheet.create({
  bg: { flex: 1 },
  overlay: { backgroundColor: 'rgba(0,0,0,0.45)', padding: 15 },
  card: {
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderRadius: 12,
    padding: 15,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 5,
  },
  title: { fontSize: 22, fontWeight: 'bold', marginBottom: 8, color: '#2E7D32' },
  text: { fontSize: 15, marginBottom: 4, color: '#333' },
  section: { marginTop: 10 },
  subHeader: { fontSize: 18, fontWeight: 'bold', color: '#fff', marginBottom: 8 },
  noText: { color: '#ddd', textAlign: 'center', marginVertical: 10 },
  obsCard: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.85)',
    borderRadius: 10,
    padding: 8,
    marginBottom: 10,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  obsImg: { width: 80, height: 80, borderRadius: 8, marginRight: 10 },
  obsText: { color: '#333', fontSize: 14 },
  obsActions: {
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 60,
    marginLeft: 6,
  },
  addObsBtn: {
    flexDirection: 'row',
    backgroundColor: '#1976D2',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 25,
    paddingVertical: 12,
    marginTop: 15,
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
  },
  addObsText: { color: '#fff', marginLeft: 8, fontWeight: 'bold', fontSize: 16 },
});
