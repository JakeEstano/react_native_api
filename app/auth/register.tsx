import api from '@/api/axiosConfig';
import { router } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

export default function RegisterScreen() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    if (!name.trim() || !email.trim() || !password) {
      Alert.alert('Missing fields', 'Please complete all fields.');
      return;
    }

    if (!email.trim().toLowerCase().endsWith('@gmail.com')) {
      Alert.alert('Invalid Email', 'Please use a Gmail address ending in @gmail.com.');
      return;
    }

    setLoading(true);

    try {
      const trimmedName = name.trim();
      const trimmedEmail = email.trim();

      await api.post('/api/register', {
        name: trimmedName,
        email: trimmedEmail,
        password,
      });

      router.replace({
        pathname: '/(tabs)',
        params: {
          name: trimmedName,
          email: trimmedEmail,
        },
      });
    } catch (error: any) {
      Alert.alert(
        'Registration Failed',
        error.response?.data?.error ??
          "Can't connect to the server. Please make sure npm run server is running."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      contentInsetAdjustmentBehavior="automatic"
      keyboardShouldPersistTaps="handled">
      <View style={styles.card}>
        <Text style={styles.title}>Create Account</Text>

        <TextInput
          autoCapitalize="words"
          onChangeText={setName}
          placeholder="Full Name"
          placeholderTextColor="#7f8a9a"
          style={styles.input}
          value={name}
        />
        <TextInput
          autoCapitalize="none"
          keyboardType="email-address"
          onChangeText={setEmail}
          placeholder="Email"
          placeholderTextColor="#7f8a9a"
          style={styles.input}
          value={email}
        />
        <TextInput
          onChangeText={setPassword}
          placeholder="Password"
          placeholderTextColor="#7f8a9a"
          secureTextEntry
          style={styles.input}
          value={password}
        />

        <Pressable
          disabled={loading}
          onPress={handleRegister}
          style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}>
          {loading ? (
            <ActivityIndicator color="#ffffff" />
          ) : (
            <Text style={styles.primaryButtonText}>Register</Text>
          )}
        </Pressable>

        <View style={styles.inlineAction}>
          <Text style={styles.helperText}>Already have an Account?</Text>
          <Pressable disabled={loading} onPress={() => router.replace('/auth/login')}>
            <Text style={styles.linkText}>Login</Text>
          </Pressable>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f3f7fb',
    padding: 24,
  },
  card: {
    width: '100%',
    maxWidth: 420,
    gap: 14,
    borderRadius: 8,
    backgroundColor: '#ffffff',
    padding: 24,
    boxShadow: '0 10px 30px rgba(15, 23, 42, 0.10)',
  },
  title: {
    color: '#111827',
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 8,
    textAlign: 'center',
  },
  input: {
    minHeight: 50,
    borderWidth: 1,
    borderColor: '#d5dde8',
    borderRadius: 8,
    paddingHorizontal: 14,
    color: '#111827',
    backgroundColor: '#fbfdff',
    fontSize: 16,
  },
  primaryButton: {
    minHeight: 50,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    backgroundColor: '#2563eb',
    marginTop: 4,
  },
  primaryButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
  },
  inlineAction: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    gap: 6,
    marginTop: 2,
  },
  helperText: {
    color: '#526173',
    fontSize: 14,
  },
  linkText: {
    color: '#2563eb',
    fontSize: 14,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.78,
  },
});
