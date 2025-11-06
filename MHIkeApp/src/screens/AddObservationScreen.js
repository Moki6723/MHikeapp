import React, { useState } from 'react';
import { View, Text, TextInput, Image, ScrollView, Alert, TouchableOpacity, StyleSheet, ImageBackground } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import Ionicons from '@expo/vector-icons/Ionicons';
import db from '../database/db';

export default function AddObservationScreen({ route, navigation }) {
  const { hikeId } = route.params;
  const [note, setNote] = useState('');
  const [comments, setComments] = useState('');
  const [time, setTime] = useState('');
  const [imageUri, setImageUri] = useState(null);

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      allowsEditing: true,
      quality: 0.8,
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
    });
    if (!result.canceled) setImageUri(result.assets[0].uri);
  };

  const saveObservation = async () => {
    if (!note.trim() || !time.trim()) {
      Alert.alert('Missing information', 'Please enter Note and Time.');
      return;
    }

    try {
      await db.runAsync(
        'INSERT INTO observations (hikeId, note, comments, time, imageUri) VALUES (?, ?, ?, ?, ?)',
        [hikeId, note, comments, time, imageUri]
      );
      Alert.alert('Saved successfully', 'Observation added!');
      if (global.reloadHikes) await global.reloadHikes();
      navigation.goBack();
    } catch (err) {
      Alert.alert('Error', err.message);
    }
  };

  const bg =
    'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1000&q=80';

  return (
    <ImageBackground source={{ uri: bg }} style={local.bg}>
      <ScrollView contentContainerStyle={local.overlay}>
        <View style={local.form}>
          <Text style={local.header}>Add Observation</Text>

          <TextInput
            style={local.input}
            placeholder="🗒 Note"
            value={note}
            onChangeText={setNote}
          />
          <TextInput
            style={local.input}
            placeholder="💬 Comments"
            value={comments}
            onChangeText={setComments}
          />
          <TextInput
            style={local.input}
            placeholder="🕒 Time"
            value={time}
            onChangeText={setTime}
          />

          {imageUri ? <Image source={{ uri: imageUri }} style={local.image} /> : null}

          <TouchableOpacity style={local.pickBtn} onPress={pickImage}>
            <Ionicons name="image-outline" size={20} color="#fff" />
            <Text style={local.pickText}>Select Photo</Text>
          </TouchableOpacity>

          <TouchableOpacity style={local.saveBtn} onPress={saveObservation}>
            <Ionicons name="save-outline" size={20} color="#fff" />
            <Text style={local.saveText}>Save Observation</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </ImageBackground>
  );
}

const local = StyleSheet.create({
  bg: { flex: 1 },
  overlay: { padding: 20, backgroundColor: 'rgba(0,0,0,0.45)' },
  form: { backgroundColor: 'rgba(255,255,255,0.9)', borderRadius: 10, padding: 15 },
  header: { fontSize: 22, fontWeight: 'bold', marginBottom: 10, textAlign: 'center', color: '#333' },
  input: { backgroundColor: '#fff', borderRadius: 8, padding: 10, marginVertical: 6 },
  pickBtn: {
    flexDirection: 'row',
    backgroundColor: '#1976D2',
    padding: 10,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 10,
  },
  pickText: { color: '#fff', marginLeft: 6, fontWeight: 'bold' },
  image: { width: '100%', height: 180, borderRadius: 10, marginVertical: 10 },
  saveBtn: {
    flexDirection: 'row',
    backgroundColor: '#2E7D32',
    padding: 12,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 15,
  },
  saveText: { color: '#fff', marginLeft: 6, fontWeight: 'bold', fontSize: 16 },
});
