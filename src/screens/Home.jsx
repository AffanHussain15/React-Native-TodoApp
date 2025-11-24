import {
  Alert,
  Button,
  FlatList,
  Image,
  Modal,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  Touchable,
  TouchableOpacity,
  View,
} from 'react-native';
import React, {useEffect, useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import { SwipeListView } from 'react-native-swipe-list-view';

const Home = () => {
  const [modalVisible, setModalVisible] = useState(false);
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [data, setData] = useState([]);
  const [search, setSearch] = useState('');
  const navigation = useNavigation();

  const COLORS = [
    '#f0a1bb',
    '#ae62ac',
    '#4b47a3',
    '#403b68',
    '#F8BBD9',
    '#CE93D8',
    '#B39DDB',
    '#C5E1A5',
    '#FFCCBC',
  ];

  useEffect(() => {
    getNotes();
  }, []);

  const getNotes = async () => {
    try {
      const getNote = await AsyncStorage.getItem('notes');

      if (getNote) {
        const parsedNote  =JSON.parse(getNote)
        const sortedNote = parsedNote.sort((a,b) => 
         new Date(b.date) - new Date(a.date)
        )
        setData(sortedNote)
      };
    } catch (error) {
      console.error(error);
    }
  };

  const saveNotes = async note => {
    try {
      const sortedNotes = note.sort((a, b) => 
      new Date(b.date) - new Date(a.date)
    );
      await AsyncStorage.setItem('notes', JSON.stringify(sortedNotes));
      setData(sortedNotes);
    } catch (e) {
      console.error(e);
    }
  };

  const save = () => {
    if (!title || !desc) return;
    const newNote = {
      id: Date.now().toString(),
      title: title,
      desc: desc,
      date: new Date().toISOString()
      // date: new Date().toLocaleString('en-US', {
      //   day: '2-digit',
      //   month: 'short',
      //   hour: 'numeric',
      //   minute: 'numeric',
      //   hour12: true,
      // }),
    };
    const savedata = [ ...data , newNote];
    saveNotes(savedata);
    setTitle('');
    setDesc('');
    setModalVisible(false);
  };

  const filteredData = data.filter(
    note =>
      note.title.toLowerCase().includes(search.toLowerCase()) ||
      note.desc.toLowerCase().includes(search.toLowerCase()),
  );

  //   const handleDeleteItem = id => {
  //     Alert.alert('Delete Item', 'Are you sure you want to delete this Notes!', [
  //       { text: 'cancel', style: 'cancel' },
  //       {
  //         text: 'delete',
  //         onPress: () => {
  //           const updated = items.filter((item = item.id !== id));
  //           setItems(updatedItems);
  //         },
  //         style: 'destructive',
  //       },
  //     ]);
  //   };

  //   console.log('title', title);
  //   console.log('desc', desc);
  //   console.log('save', save);

  const handleDelete = id => {
    const updatedNotes = data.filter(note => note.id !== id);
    setData(updatedNotes);
    AsyncStorage.setItem('notes', JSON.stringify(updatedNotes));
  };

  const renderHiddenItem = ({ item, index }) => {
    const color = COLORS[index % COLORS.length];
    return (
      <View style={styles.rowBack}>
        <TouchableOpacity
          style={[styles.deleteBtn, { backgroundColor: color }]}
          onPress={() => handleDelete(item.id)}
        >
          <Image
            style={styles.deleteIcon}
            source={require('../assets/delete.png')}
          />
        </TouchableOpacity>
      </View>
    );
  };

  const renderItem = ({ item, index }) => {
    const color = COLORS[index % COLORS.length];
    const formatDate = new Date(item.date).toLocaleString('en-US',{
        day: '2-digit',
        month: 'short',
        hour: 'numeric',
        minute: 'numeric',
        hour12: true,
    } )
    return (
      <TouchableOpacity
        activeOpacity={0.8}
        style={[styles.notesCard, { backgroundColor: color }]}
        onPress={() =>
          navigation.navigate('EditScreen', {
            note: item,
            saveNotes,
          })
        }
      >
        <View style={styles.notes}>
          <Text style={styles.date}>{formatDate}</Text>
          <Text style={styles.title}>{item.title}</Text>
          <Text style={styles.desc}>{item.desc.trim()}</Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor="#FFFFFF" barStyle="dark-content" />
      <View style={styles.textCon2}>
        <Text style={styles.heading}>My Notes</Text>
        <Text style={styles.text1}>Your daily notes that reminds you</Text>
      </View>
      <View style={styles.searchCon}>
        <View style={styles.searchInputCon}>
          <View style={styles.searchIconCon}>
            <Image
              style={styles.searchIcon}
              source={require('../assets/searchicon.png')}
            />
          </View>
          <TextInput
            value={search}
            onChangeText={setSearch}
            style={styles.searchInput}
            placeholder="Search"
          />
        </View>
      </View>
      <SwipeListView
        data={filteredData}
        renderItem={renderItem}
        renderHiddenItem={renderHiddenItem}
        keyExtractor={item => item.id}
        showsVerticalScrollIndicator={false}
        rightOpenValue={-80}
        disableRightSwipe={true}
      />
      <TouchableOpacity
        style={styles.plusBtnCon}
        onPress={() => setModalVisible(true)}
      >
        <Text style={styles.plusText}>+</Text>
      </TouchableOpacity>
      <Modal
        onRequestClose={() => {
          setModalVisible(false);
        }}
        animationType="slide"
        visible={modalVisible}
      >
        <View style={styles.modalCon}>
          <View style={styles.modalCon2}>
            <Text style={styles.text2}>Add Notes</Text>
            <View style={styles.textCon}>
              <TextInput
                style={styles.titleText}
                value={title}
                onChangeText={setTitle}
                placeholder="Title"
              />
              <TextInput
                style={styles.descText}
                value={desc}
                onChangeText={setDesc}
                placeholder="Description"
                numberOfLines={4}
                multiline
                maxLength={200}
              />
            </View>

            <View style={styles.btnCon}>
              <TouchableOpacity
                style={styles.closeBtn}
                onPress={() => setModalVisible(false)}
              >
                <Text>Close</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={save} style={styles.saveBtn}>
                <Text>Save Notes</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

export default Home;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  modalCon: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalCon2: {
    width: '90%',
    backgroundColor: '#FFFFFF',
    elevation: 10,
    borderRadius: 20,
    paddingVertical: 10,
  },
  text2: {
    fontSize: 20,
    fontFamily: 'Poppins-Medium',
    textAlign: 'center',
    marginVertical: 10,
  },
  titleText: {
    backgroundColor: '#F8F9FA',
    borderWidth: 1,
    borderColor: '#E9ECEF',
    borderRadius: 15,
    marginBottom: 10,
    paddingHorizontal: 10,
  },
  textCon: {
    paddingHorizontal: 10,
  },
  descText: {
    backgroundColor: '#F8F9FA',
    borderWidth: 1,
    borderColor: '#E9ECEF',
    borderRadius: 15,
    minHeight: 120,
    marginBottom: 10,
    textAlignVertical: 'top',
    paddingHorizontal: 10,
  },
  btnCon: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
  },
  closeBtn: {
    backgroundColor: '#E9ECEF',
    paddingHorizontal: 25,
    paddingVertical: 10,
    borderRadius: 15,
    alignItems: 'center',
  },
  saveBtn: {
    backgroundColor: '#c4dcf5ff',
    paddingHorizontal: 25,
    paddingVertical: 10,
    borderRadius: 15,
    alignItems: 'center',
  },
  plusBtnCon: {
    backgroundColor: 'blue',
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'absolute',
    bottom: 20,
    left: '46%',
  },
  plusText: {
    fontSize: 30,
    color: '#FFFFFF',
  },
  searchIconCon: {
    width: 18,
    height: 18,
    // marginLeft: 20,
  },
  searchIcon: {
    width: '100%',
    height: '100%',
  },
  searchCon: {
    paddingHorizontal: 15,
    marginTop: 10,
    marginBottom: 20,
  },
  searchInputCon: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E9ECEF',
    borderRadius: 25,
    // height: 45,
    paddingHorizontal: 15,
    marginVertical: 10,
  },
  searchInput: {
    width: '90%',
    marginLeft: 5,
    fontFamily: 'Poppins-Regular',
    marginTop: 3,
  },
  notesCard: {
    flex: 1,
    flexDirection: 'row',
    padding: 15,
    paddingBottom: 35,
    alignItems: 'center',
    borderTopLeftRadius: 35,
    elevation: 3,
    overflow: 'hidden',
    marginBottom: -28,
    paddingLeft: 25,
  },
  notes: {
    flex: 1,
  },
  heading: {
    fontSize: 20,
    color: '#000000',
    fontFamily: 'Poppins-Bold',
  },
  text1: {
    color: '#cfcfcf',
    fontSize: 15,
    fontFamily: 'Poppins-SemiBold',
  },
  textCon2: {
    paddingHorizontal: 20,
    marginTop: 20,
  },
  date: {
    fontSize: 12,
    color: '#FFFFFF',
    fontFamily: 'Poppins-Regular',
    marginBottom: 3,
  },
  title: {
    fontSize: 18,
    color: '#FFFFFF',
    fontFamily: 'Poppins-SemiBold',
  },
  desc: {
    fontSize: 14,
    color: '#FFFFFF',
    fontFamily: 'Poppins-Regular',
  },
  rowBack: {
    alignItems: 'center',
    backgroundColor: '#fff',
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingRight: 15,
    borderRadius: 12,
    marginVertical: 6,
    position: 'absolute',
    top: 35,
    right: 10,
  },

  deleteBtn: {
    // backgroundColor: '#fff',
    borderRadius: 50,
    width: 45,
    height: 45,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 5,
  },

  deleteIcon: {
    width: 20,
    height: 20,
    tintColor: '#FFFFFF',
  },
});
