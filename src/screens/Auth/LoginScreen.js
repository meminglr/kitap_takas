import React, { useState } from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { Text, Title, useTheme } from 'react-native-paper';
import { useDispatch, useSelector } from 'react-redux';
import { CustomInput } from '../../components/atoms/CustomInput';
import { CustomButton } from '../../components/atoms/CustomButton';
import { loginUser } from '../../features/auth/authThunks';

const LoginScreen = ({ navigation }) => {
  const theme = useTheme();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const dispatch = useDispatch();
  const { isLoading, error } = useSelector((state) => state.auth);

  const handleLogin = () => {
    dispatch(loginUser({ email, password }));
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View style={styles.header}>
        <Title style={styles.title}>Hoş Geldiniz</Title>
        <Text style={styles.subtitle}>Kitap Takas dünyasına giriş yapın</Text>
      </View>

      <View style={styles.form}>
        <CustomInput
          label="Email"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          left={<CustomInput.Icon icon="email" />}
        />
        <CustomInput
          label="Şifre"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          left={<CustomInput.Icon icon="lock" />}
        />

        <TouchableOpacity onPress={() => console.log('Forgot Password')} style={styles.forgotPass}>
          <Text style={{ color: theme.colors.primary }}>Şifremi Unuttum?</Text>
        </TouchableOpacity>

        <CustomButton mode="contained" onPress={handleLogin} loading={isLoading}>
          Giriş Yap
        </CustomButton>

        {error && (
          <Text style={{ color: theme.colors.error, textAlign: 'center', marginTop: 10 }}>
            {error}
          </Text>
        )}

        <View style={styles.footer}>
          <Text>Hesabınız yok mu? </Text>
          <TouchableOpacity onPress={() => navigation.navigate('Register')}>
            <Text style={{ color: theme.colors.primary, fontWeight: 'bold' }}>Kayıt Ol</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
  },
  header: {
    marginBottom: 40,
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: 'gray',
  },
  form: {
    width: '100%',
  },
  forgotPass: {
    alignItems: 'flex-end',
    marginBottom: 20,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 20,
  },
});

export default LoginScreen;
