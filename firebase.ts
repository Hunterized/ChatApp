import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import storage from '@react-native-firebase/storage';

firestore().settings({ persistence: true });

// Firestore collection reference
export const messagesCollection = firestore().collection('messages');

export {
  auth,
  firestore,
  storage,
};