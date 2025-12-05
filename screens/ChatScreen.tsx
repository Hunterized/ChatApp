import React, { useEffect, useState, useRef } from "react";
import {
  View, 
  Text, 
  TextInput, 
  FlatList, 
  StyleSheet, 
  Image, 
  TouchableOpacity, 
  ActivityIndicator,
  Alert,
  Animated,
  SafeAreaView,
  StatusBar
} from "react-native";
import { launchImageLibrary } from 'react-native-image-picker';
import { auth, firestore } from "../firebase";
import { FirebaseFirestoreTypes } from '@react-native-firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';

type MessageType = {
  id: string;
  text: string;
  user: string;
  imageUrl?: string; 
  createdAt: FirebaseFirestoreTypes.Timestamp | null;
};

export default function ChatScreen() {
  const user = auth().currentUser;
  const currentUser = user?.displayName || user?.email || "Anonymous";

  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<MessageType[]>([]);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    // 1. Hybrid Load
    const loadLocalMessages = async () => {
      try {
        const stored = await AsyncStorage.getItem('chat_history');
        if (stored) setMessages(JSON.parse(stored));
      } catch (e) { console.log("Failed to load local history"); }
    };
    loadLocalMessages();

    // 2. Firebase Listener
    const unsub = firestore()
      .collection("messages")
      .orderBy("createdAt", "desc")
      .onSnapshot((snapshot) => {
        const list: MessageType[] = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...(doc.data() as Omit<MessageType, "id">),
        }));
        setMessages(list);
        AsyncStorage.setItem('chat_history', JSON.stringify(list)).catch(console.error);
      });

    return unsub;
  }, []);

  const sendMessage = async (base64String: string | null = null) => {
    if (!message.trim() && !base64String) return;
    try {
      await firestore().collection("messages").add({
        text: message, 
        user: currentUser,
        imageUrl: base64String, 
        createdAt: firestore.FieldValue.serverTimestamp(),
      });
      setMessage("");
    } catch (error) {
      Alert.alert("Error", "Message too big or failed to send.");
    }
  };

  const selectImage = () => {
    launchImageLibrary(
        { mediaType: 'photo', includeBase64: true, maxWidth: 600, maxHeight: 600, quality: 0.5 }, 
        (response) => {
            if (response.didCancel || !response.assets) return;
            setUploading(true);
            const asset = response.assets[0];
            if (asset.base64) {
                const base64Img = `data:image/jpeg;base64,${asset.base64}`;
                sendMessage(base64Img).finally(() => setUploading(false));
            } else {
                setUploading(false);
                Alert.alert("Error", "Could not process image.");
            }
        }
    );
  };

  const renderItem = ({ item }: { item: MessageType }) => {
    const isMe = item.user === currentUser;
    return (
      <View style={[styles.msgWrapper, isMe ? styles.wrapperMe : styles.wrapperOther]}>
        {!isMe && <Text style={styles.senderName}>{item.user}</Text>}
        
        <View style={[styles.msgBox, isMe ? styles.myMsg : styles.otherMsg]}>
          {item.imageUrl && (
            <Image 
                source={{ uri: item.imageUrl }} 
                style={styles.chatImage} 
                resizeMode="cover"
            />
          )}

          {item.text ? <Text style={styles.msgText}>{item.text}</Text> : null}
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      
      {/* HEADER */}
      <View style={styles.header}>
         <Text style={styles.headerTitle}>💬 Group Chat</Text>
         <TouchableOpacity onPress={() => auth().signOut()} style={styles.logoutBtn}>
            <Text style={styles.logoutText}>Logout</Text>
         </TouchableOpacity>
      </View>

      <FlatList
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        inverted
        contentContainerStyle={{ paddingHorizontal: 15, paddingBottom: 20 }}
      />

      {/* INPUT AREA */}
      <View style={styles.inputContainer}>
        <View style={styles.inputWrapper}>
            <TouchableOpacity onPress={selectImage} style={styles.iconBtn} disabled={uploading}>
                {uploading ? <ActivityIndicator size="small" color="#4A90E2"/> : <Text style={styles.iconText}>📷</Text>}
            </TouchableOpacity>
            
            <TextInput
                style={styles.input}
                placeholder="Type a message..."
                placeholderTextColor="#999"
                value={message}
                onChangeText={setMessage}
                multiline
            />
            
            <TouchableOpacity onPress={() => sendMessage(null)} style={styles.sendBtn}>
                <Text style={styles.sendText}>➤</Text>
            </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { 
      flex: 1, 
      backgroundColor: "#f2f2f2" // Light grey background
  },
  
  // Header
  header: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    padding: 15, 
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    elevation: 2 
  },
  headerTitle: { 
      fontSize: 20, 
      fontWeight: '800', 
      color: '#333' 
  },
  logoutBtn: { 
      padding: 8, 
      backgroundColor: '#fee', 
      borderRadius: 8 
  },
  logoutText: { 
      color: 'red', 
      fontWeight: '600', 
      fontSize: 12 
  },

  msgWrapper: {
      marginVertical: 5,
      width: "100%", 
  },
  wrapperMe: {
      alignItems: 'flex-end'
  },
  wrapperOther: {
      alignItems: 'flex-start'
  },
  senderName: { 
      fontSize: 12, 
      color: '#666', 
      marginBottom: 2, 
      marginLeft: 5 
  },
  msgBox: { 
    padding: 10, 
    borderRadius: 6, 
    maxWidth: "80%", 
  },
  myMsg: { 
    backgroundColor: "#d1f0ff",
    marginRight: 10,
  },
  otherMsg: { 
    backgroundColor: "#ffffffff",
    marginLeft: 10, 
  },
  msgText: {
      fontSize: 16,
      color: "#000",
  },
  chatImage: { 
      width: 200, 
      height: 200, 
      borderRadius: 6, 
      marginBottom: 5 
  },

  // Input
  inputContainer: { 
      padding: 10, 
      backgroundColor: 'transparent',
  },
  inputWrapper: {
      flexDirection: "row", 
      backgroundColor: '#fff',
      borderRadius: 30,
      padding: 5,
      alignItems: 'center',
      elevation: 5,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
  },
  input: { 
    flex: 1, 
    paddingHorizontal: 15,
    paddingVertical: 10,
    fontSize: 16,
    maxHeight: 100,
    color: '#333'
  },
  iconBtn: { 
      padding: 10, 
      marginLeft: 5
  },
  iconText: { fontSize: 20 },
  sendBtn: { 
      backgroundColor: '#4A90E2', 
      width: 40, 
      height: 40, 
      borderRadius: 20, 
      justifyContent: 'center', 
      alignItems: 'center',
      marginRight: 5
  },
  sendText: { 
      color: '#fff', 
      fontSize: 16, 
      fontWeight: 'bold',
      marginLeft: 2
  },
});