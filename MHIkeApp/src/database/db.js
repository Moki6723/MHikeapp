import * as SQLite from 'expo-sqlite';
import * as FileSystem from 'expo-file-system/legacy';
import * as DocumentPicker from 'expo-document-picker';
import * as Sharing from 'expo-sharing';
import { Alert } from 'react-native';

const db = SQLite.openDatabaseSync('mhike.db');

export const initDB = async () => {
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS hikes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT,
      location TEXT,
      date TEXT,
      parking INTEGER,
      lengthKm REAL,
      difficulty TEXT,
      description TEXT,
      highGain INTEGER,
      peopleGroup INTEGER
    );

    CREATE TABLE IF NOT EXISTS observations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      hikeId INTEGER,
      note TEXT,
      comments TEXT,
      time TEXT,
      imageUri TEXT
    );
  `);
  console.log('Database ready');
};

export const exportDataToJSON = async () => {
  try {
    const hikes = await db.getAllAsync('SELECT * FROM hikes');
    const observations = await db.getAllAsync('SELECT * FROM observations');
    const bundle = { hikes, observations };
    const json = JSON.stringify(bundle, null, 2);

    const timestamp = new Date().toISOString().replace(/[-T:.Z]/g, '').slice(0, 14);
    const fileName = `mhike_export_${timestamp}.json`;
    const filePath = FileSystem.documentDirectory + fileName;

    await FileSystem.writeAsStringAsync(filePath, json, { encoding: 'utf8' });

    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(filePath, { mimeType: 'application/json' });
    } else {
      Alert.alert('Export Success!', `File saved temporarily: ${filePath}`);
    }
    console.log('JSON exported:', filePath);
  } catch (err) {
    console.error('Export error:', err);
    Alert.alert('Lỗi Export', err.message);
  }
};

export const importDataFromJSON = async () => {
  try {
    const res = await DocumentPicker.getDocumentAsync({ type: 'application/json' });
    if (res.canceled) return false;

    const fileUri = res.assets[0].uri;
    const json = await FileSystem.readAsStringAsync(fileUri, { encoding: 'utf8' });
    const data = JSON.parse(json);

    await db.execAsync('DELETE FROM observations;');
    await db.execAsync('DELETE FROM hikes;');

    const hikeIdMap = {};
    for (const h of data.hikes) {
      const result = await db.runAsync(
        'INSERT INTO hikes (name, location, date, parking, lengthKm, difficulty, description, highGain, peopleGroup) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [h.name, h.location, h.date, h.parking, h.lengthKm, h.difficulty, h.description, h.highGain, h.peopleGroup]
      );
      hikeIdMap[h.id] = result.lastInsertRowId;
    }

    for (const o of data.observations) {
      const newHikeId = hikeIdMap[o.hikeId];
      if (!newHikeId) continue;
      await db.runAsync(
        'INSERT INTO observations (hikeId, note, comments, time, imageUri) VALUES (?, ?, ?, ?, ?)',
        [newHikeId, o.note, o.comments, o.time, o.imageUri]
      );
    }

    console.log('Import successful (hikes + observations)');
    Alert.alert('Import successful', 'Data has been loaded into the system.');
    return true;
  } catch (err) {
    console.error('Import error:', err);
    Alert.alert('Error Import', err.message);
  }
};

export default db;
