import { useState } from 'react';
import { Alert, Button, StyleSheet, Text, TextInput, View } from 'react-native';
import { apiClient } from '@/src/lib/api';
import { useDispatch } from 'react-redux';
import { storeUserSession } from '@/src/utils/storageUserData';
import { loginData } from '@/src/stores/Slices/usersSlice';
import { router } from 'expo-router';

export default function AuthScreen() {
  const dispatch = useDispatch();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [isRegister, setIsRegister] = useState(false);

  const register = async () => {
    try {
      const res = await apiClient.post('/auth/register', { email, password, firstName, lastName });
      const userData = await storeUserSession({
        user: res?.data?.user,
        access_token: res?.data?.accessToken,
        refresh_token: res?.data?.refreshToken,
      });
      dispatch(loginData(userData));
      router.replace("/(tabs)")
    } catch (e: any) {
      Alert.alert('Error', e?.response?.data?.message || 'Failed');
    }
  };

  const login = async () => {
    try {
      const res = await apiClient.post('/auth/login', { email, password }, { headers: { 'Content-Type': 'application/json' } });
      const userData = await storeUserSession({
        user: res?.data?.user,
        access_token: res?.data?.accessToken,
        refresh_token: res?.data?.refreshToken,
      });
      dispatch(loginData(userData));
      router.replace("/(tabs)")
    } catch (e: any) {
      const msg = e?.response?.data?.message || e?.message || 'Failed';
      Alert.alert('Error', String(msg));
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{isRegister ? 'Register' : 'Login'}</Text>
      <TextInput placeholder="Email" value={email.toLowerCase()} onChangeText={setEmail} style={styles.input} />
      <TextInput placeholder="Password" value={password} onChangeText={setPassword} secureTextEntry style={styles.input} />
      {isRegister && (
        <>
          <TextInput placeholder="First name" value={firstName} onChangeText={setFirstName} style={styles.input} />
          <TextInput placeholder="Last name" value={lastName} onChangeText={setLastName} style={styles.input} />
        </>
      )}
      {isRegister ? (
        <Button title="Create account" onPress={register} />
      ) : (
        <Button title="Login" onPress={login} />
      )}
      <View style={{ height: 8 }} />
      <Button
        title={isRegister ? 'Have an account? Login' : "Don't have an account? Register"}
        onPress={() => setIsRegister((v) => !v)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, gap: 12, justifyContent: 'center' },
  title: { fontSize: 20, fontWeight: '600', marginBottom: 8 },
  input: { borderWidth: 1, borderColor: '#ccc', padding: 10, borderRadius: 8 },
});


