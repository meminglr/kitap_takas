import React, { useState } from 'react';
import { View, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { Text, Title, useTheme } from 'react-native-paper';
import { CustomInput } from '../../components/atoms/CustomInput';
import { CustomButton } from '../../components/atoms/CustomButton';
import { registerUser } from '../../features/auth/authThunks';

const RegisterScreen = ({ navigation }) => {
  const theme = useTheme();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const dispatch = useDispatch();
  const { isLoading, error } = useSelector((state) => state.auth);

  const handleRegister = () => {
    if (password !== confirmPassword) {
      alert('Şifreler uyuşmuyor!');
      return;
    }
    dispatch(registerUser({ name, email, password }));
  };

  return (
    <ScrollView
      contentContainerStyle={[styles.container, { backgroundColor: theme.colors.background }]}
    >
      <View style={styles.header}>
        <Title style={styles.title}>Kayıt Ol</Title>
        <Text style={styles.subtitle}>Yeni kitaplar keşfetmek için katılın</Text>
      </View>

      <View style={styles.form}>
        <CustomInput
          label="Ad Soyad"
          value={name}
          onChangeText={setName}
          autoCapitalize="words"
          left={<CustomInput.Icon icon="account" />}
        />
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
        <CustomInput
          label="Şifre Tekrar"
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          secureTextEntry
          left={<CustomInput.Icon icon="lock-check" />}
        />

        <CustomButton
          mode="contained"
          onPress={handleRegister}
          loading={isLoading}
          style={styles.button}
        >
          Kayıt Ol
        </CustomButton>

        {error && (
          <Text style={{ color: theme.colors.error, textAlign: 'center', marginTop: 10 }}>
            {error}
          </Text>
        )}

        <View style={styles.footer}>
          <Text>Zaten hesabınız var mı? </Text>
          <TouchableOpacity onPress={() => navigation.navigate('Login')}>
            <Text style={{ color: theme.colors.primary, fontWeight: 'bold' }}>Giriş Yap</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 20,
    justifyContent: 'center',
  },
  header: {
    marginBottom: 30,
    alignItems: 'center',
    marginTop: 40,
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
  button: {
    marginTop: 10,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 20,
    marginBottom: 20,
  },
});

export default RegisterScreen;
