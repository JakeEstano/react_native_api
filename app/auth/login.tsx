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

type LoginResponse = {
  success: boolean;
  user: {
    id: number;
    name: string;
    email: string;
  };
};

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email.trim() || !password) {
      Alert.alert('Missing fields', 'Please enter your email and password.');
      return;
    }

    setLoading(true);

    try {
      const response = await api.post<LoginResponse>('/api/login', {
        email: email.trim(),
        password,
      });

      router.replace({
        pathname: '/(tabs)',
        params: {
          name: response.data.user.name,
          email: response.data.user.email,
        },
      });
    } catch (error: any) {
      Alert.alert('Login Failed', error.response?.data?.error ?? 'Please try again.');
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
        <Text style={styles.title}>MySQL Login</Text>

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
          onPress={handleLogin}
          style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}>
          {loading ? (
            <ActivityIndicator color="#ffffff" />
          ) : (
            <Text style={styles.primaryButtonText}>Login</Text>
          )}
        </Pressable>

        <View style={styles.inlineAction}>
          <Text style={styles.helperText}>{"Don't have an account?"}</Text>
          <Pressable disabled={loading} onPress={() => router.push('/auth/register')}>
            <Text style={styles.linkText}>Register</Text>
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
