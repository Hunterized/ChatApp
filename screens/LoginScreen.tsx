import React, { useState, useRef } from "react";
import { 
  View, 
  Text, 
  TextInput, 
  StyleSheet, 
  Alert, 
  TouchableOpacity, 
  Animated,
  KeyboardAvoidingView,
  Platform
} from "react-native";
import { auth } from "../firebase";

const ScaleButton = ({ onPress, title, style, textStyle }: any) => {
  const scaleValue = useRef(new Animated.Value(1)).current;

  const onPressIn = () => {
    Animated.spring(scaleValue, {
      toValue: 0.95,
      useNativeDriver: true,
    }).start();
  };

  const onPressOut = () => {
    Animated.spring(scaleValue, {
      toValue: 1,
      friction: 3,
      tension: 40,
      useNativeDriver: true,
    }).start();
  };

  return (
    <TouchableOpacity
      activeOpacity={1}
      onPressIn={onPressIn}
      onPressOut={onPressOut}
      onPress={onPress}
    >
      <Animated.View style={[style, { transform: [{ scale: scaleValue }] }]}>
        <Text style={textStyle}>{title}</Text>
      </Animated.View>
    </TouchableOpacity>
  );
};

export default function LoginScreen() {
 const [email, setEmail] = useState("");
 const [password, setPassword] = useState("");
 const [username, setUsername] = useState(""); 
 const [isRegistering, setIsRegistering] = useState(false);

 const handleAuth = async () => {
    if (!email || !password) {
        Alert.alert("Error", "Masukan Email dan Password yang valid!");
        return;
    }

    try {
        if (isRegistering) {
            if (!username) {
                Alert.alert("Error", "Masukan Username untuk registrasi!");
                return;
            }
            const userCredential = await auth().createUserWithEmailAndPassword(email, password);
            await userCredential.user.updateProfile({ displayName: username });
            Alert.alert("Berhasil!", `Selamat Datang, ${username}!`);
        } else {
            await auth().signInWithEmailAndPassword(email, password);
        }
    } catch (error: any) {
        Alert.alert("Autentikasi Error", error.message);
    }
 };

 return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={styles.container}
    >
      <View style={styles.headerContainer}>
        <Text style={styles.logoText}>ChatApp</Text>
        <Text style={styles.subtitle}>
            {isRegistering ? "Buat Akun" : "Selamat Datang!"}
        </Text>
      </View>

      <View style={styles.card}>
        {isRegistering && (
            <TextInput
                style={styles.input}
                placeholder="Username"
                placeholderTextColor="#aaa"
                value={username}
                onChangeText={setUsername}
            />
        )}

        <TextInput
            style={styles.input}
            placeholder="Email Address"
            placeholderTextColor="#aaa"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
        />
        
        <TextInput
            style={styles.input}
            placeholder="Password"
            placeholderTextColor="#aaa"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
        />
        
        <ScaleButton 
            title={isRegistering ? "SIGN UP" : "LOGIN"}
            onPress={handleAuth}
            style={styles.primaryButton}
            textStyle={styles.primaryButtonText}
        />

        <TouchableOpacity onPress={() => setIsRegistering(!isRegistering)}>
            <Text style={styles.switchText}>
                {isRegistering 
                    ? "Sudah punya akun, ya? Login yuk" 
                    : "Belum punya akun, nih? Register Dulu!"}
            </Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
 );
}

const styles = StyleSheet.create({
    container: { 
        flex: 1, 
        justifyContent: "center", 
        backgroundColor: "#f0f2f5", 
        padding: 20 
    },
    headerContainer: {
        marginBottom: 30,
        alignItems: 'center',
    },
    logoText: {
        fontSize: 32,
        fontWeight: "800",
        color: "#4A90E2",
        marginBottom: 5,
    },
    subtitle: {
        fontSize: 16,
        color: "#666",
    },
    card: {
        backgroundColor: "white",
        borderRadius: 20,
        padding: 25,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 10,
        elevation: 5,
    },
    input: {
        backgroundColor: "#F5F7FA",
        padding: 15,
        borderRadius: 12,
        marginBottom: 15,
        fontSize: 16,
        borderWidth: 1,
        borderColor: "#E1E8ED"
    },
    primaryButton: {
        backgroundColor: "#4A90E2",
        padding: 15,
        borderRadius: 12,
        alignItems: "center",
        marginTop: 10,
        shadowColor: "#4A90E2",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 5,
        elevation: 6,
    },
    primaryButtonText: {
        color: "white",
        fontWeight: "bold",
        fontSize: 16,
        letterSpacing: 1,
    },
    switchText: {
        marginTop: 20,
        color: '#4A90E2',
        textAlign: 'center',
        fontWeight: "600"
    }
});