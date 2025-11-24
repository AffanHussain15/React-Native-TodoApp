import {
  Image,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import React, { useState } from 'react';
import { useRoute } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';

const EditScreen = ({ navigation, route }) => {
  const { note, saveNotes } = route.params;
  const [title, setTitle] = useState(note.title);
  const [desc, setDesc] = useState(note.desc);

  const updated = async () => {
    if (!title.trim() || !desc.trim()) {
      alert('Please fill both fields!');
      return;
    }

    try {
      const stored = await AsyncStorage.getItem('notes');
      console.log('stored', stored);
      if (stored) {
        const notes = JSON.parse(stored);
        const updatedNotes = notes.map(n =>
          n.id === note.id
            ? { ...n, title: title.trim(), desc: desc.trim() , date: new Date().toISOString() }
            : n,
        );
        await AsyncStorage.setItem('notes', JSON.stringify(updatedNotes));
        saveNotes(updatedNotes);
        navigation.goBack();
      }
    } catch (error) {
      console.error(error);
      console.log('error', error);
    }
  };
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor="#FFFFFF" barStyle="dark-content" />
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Image
            style={styles.backarrow}
            source={require('../assets/back.png')}
          />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Edit Note</Text>
      </View>

      <View style={styles.inputCon}>
        <Text style={styles.label}>Title</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter title"
          placeholderTextColor="#999"
          value={title}
          onChangeText={setTitle}
        />
        <Text style={styles.label}>Description</Text>
        <TextInput
          style={styles.descInput}
          placeholder="Enter Description"
          placeholderTextColor="#999"
          value={desc}
          onChangeText={setDesc}
          numberOfLines={4}
          multiline
          maxLength={200}
          returnKeyType="done"
        />
      </View>
      <View style={styles.BtnCon}>
        <TouchableOpacity
          style={styles.cancelBtn}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.cancelBtnText}>Cancel</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={updated}
          disabled={!title.trim() || !desc.trim()}
          style={styles.saveBtn}
        >
          <Text style={styles.saveBtnText}>Save</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

export default EditScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 25,
    paddingTop: 15,
    backgroundColor: '#FFFFFF',
  },
  backButton: {
    width: 10,
    height: 18,
  },
  backarrow: {
    color: '#3DC0FA',
    width: '100%',
    height: '100%',
  },
  headerTitle: {
    flex: 1,
    fontSize: 20,
    color: '#333',
    textAlign: 'center',
    fontFamily: 'Poppins-SemiBold',
    alignSelf: 'center',
  },
  inputCon: {
    paddingHorizontal: 20,
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    paddingHorizontal: 10,
    paddingVertical: 8,
    color: '#333',
    borderWidth: 1,
    borderColor: '#E9ECEF',
    elevation: 2,
    fontSize: 18,
    fontFamily: 'Poppins-Medium',
  },

  descInput: {
    minHeight: 120,
    textAlignVertical: 'top',
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 16,
    color: '#333',
    borderWidth: 1,
    borderColor: '#E9ECEF',
    elevation: 2,
  },
  label: {
    fontSize: 17,
    fontFamily: 'Poppins-SemiBold',
    color: '#333',
    marginBottom: 5,
    marginTop: 10,
    paddingLeft: 5,
  },
  BtnCon: {
    position: 'absolute',
    bottom: 20,
    flexDirection: 'row',
    paddingHorizontal: 10,
  },
  cancelBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    alignItems: 'center',
    marginHorizontal: 8,
    elevation: 3,
    backgroundColor: '#F8F9FA',
    borderWidth: 1,
    borderColor: '#DEE2E6',
  },
  saveBtn: {
    backgroundColor: '#3DC0FA',
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    alignItems: 'center',
    marginHorizontal: 8,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#3DC0FA',
  },
  cancelBtnText: {
    color: '#6C757D',
    fontSize: 16,
    fontFamily: 'Poppins-SemiBold',
  },

  saveBtnText: {
    color: 'white',
    fontSize: 16,
    fontFamily: 'Poppins-SemiBold',
  },
});
