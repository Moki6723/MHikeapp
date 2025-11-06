import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  TextInput,
  Alert,
  ImageBackground,
  StyleSheet,
} from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import Ionicons from '@expo/vector-icons/Ionicons';
import db, { initDB, exportDataToJSON, importDataFromJSON } from '../database/db';
import HikeCard from '../components/HikeCard';
import styles from '../theme/styles';

export default function HikeListScreen({ navigation }) {
  const [hikes, setHikes] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [query, setQuery] = useState('');
  const isFocused = useIsFocused();

  const loadHikes = async () => {
    try {
      const data = await db.getAllAsync('SELECT * FROM hikes ORDER BY id DESC');
      setHikes(data);
      setFiltered(data);
      console.log('Loaded hikes:', data.length);
    } catch (err) {
      console.error('Error loading hikes:', err);
    }
  };

  useEffect(() => {
    (async () => {
      await initDB();
      await loadHikes();
      global.reloadHikes = loadHikes;
    })();
  }, [isFocused]);

  const handleSearch = (text) => {
    setQuery(text);
    if (!text.trim()) return setFiltered(hikes);
    const q = text.toLowerCase();
    const result = hikes.filter(
      (h) =>
        (h.name && h.name.toLowerCase().includes(q)) ||
        (h.location && h.location.toLowerCase().includes(q))
    );
    setFiltered(result);
  };

  const handleImport = async () => {
    try {
      const ok = await importDataFromJSON();
      if (ok) await loadHikes();
    } catch (err) {
      Alert.alert('Import error', err.message);
    }
  };

  const deleteHike = async (id) => {
    Alert.alert('Confirm deletion', 'Are you sure you want to delete this Hike?', [
      { text: 'Cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await db.runAsync('DELETE FROM hikes WHERE id = ?', [id]);
            await db.runAsync('DELETE FROM observations WHERE hikeId = ?', [id]);
            await loadHikes();
            Alert.alert('Deleted', 'Hike has been removed.');
          } catch (err) {
            Alert.alert('Error', 'This hike cannot be deleted.');
          }
        },
      },
    ]);
  };

  const background =
    'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1000&q=80';

  return (
    <ImageBackground source={{ uri: background }} style={local.bg}>
      <View style={local.overlay}>
        {/* Header */}
        <View style={local.headerRow}>
          <Text style={local.title}>My Hikes</Text>
          <View style={local.headerIcons}>
            <TouchableOpacity onPress={exportDataToJSON} style={local.iconTop}>
              <Ionicons name="cloud-upload-outline" size={24} color="#fff" />
            </TouchableOpacity>
            <TouchableOpacity onPress={handleImport} style={local.iconTop}>
              <Ionicons name="cloud-download-outline" size={24} color="#fff" />
            </TouchableOpacity>
          </View>
        </View>

        <View style={local.searchBar}>
          <Ionicons name="search" size={20} color="#777" style={{ marginRight: 8 }} />
          <TextInput
            placeholder="Search by name or location..."
            placeholderTextColor="#aaa"
            style={local.searchInput}
            value={query}
            onChangeText={handleSearch}
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={() => handleSearch('')}>
              <Ionicons name="close-circle" size={20} color="#888" />
            </TouchableOpacity>
          )}
        </View>

        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={{ paddingBottom: 80 }}
          renderItem={({ item }) => (
            <View style={local.cardRow}>
              <TouchableOpacity
                style={{ flex: 1 }}
                onPress={() => navigation.navigate('HikeDetail', { hike: item })}
              >
                <HikeCard hike={item} />
              </TouchableOpacity>

              <TouchableOpacity
                style={local.iconButton}
                onPress={() => navigation.navigate('EditHike', { hike: item })}
              >
                <Ionicons name="create-outline" size={22} color="#1976D2" />
              </TouchableOpacity>

              <TouchableOpacity style={local.iconButton} onPress={() => deleteHike(item.id)}>
                <Ionicons name="trash-outline" size={22} color="#D32F2F" />
              </TouchableOpacity>
            </View>
          )}
          ListEmptyComponent={
            <Text style={{ textAlign: 'center', color: '#ddd', marginTop: 20 }}>
              No hikes found.
            </Text>
          }
        />

        <TouchableOpacity
          style={local.fab}
          onPress={() => navigation.navigate('AddHike')}
          activeOpacity={0.8}
        >
          <Ionicons name="add" size={32} color="#fff" />
        </TouchableOpacity>
      </View>
    </ImageBackground>
  );
}

const local = StyleSheet.create({
  bg: { flex: 1, resizeMode: 'cover' },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', padding: 14 },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 10,
  },
  headerIcons: { flexDirection: 'row' },
  iconTop: { marginHorizontal: 6 },
  title: { fontSize: 28, fontWeight: 'bold', color: '#fff' },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
  },
  searchInput: { flex: 1, fontSize: 16, color: '#333' },
  cardRow: { flexDirection: 'row', alignItems: 'center' },
  iconButton: { paddingHorizontal: 6 },
  fab: {
    position: 'absolute',
    bottom: 25,
    right: 25,
    backgroundColor: '#2E7D32',
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 6,
  },
});
