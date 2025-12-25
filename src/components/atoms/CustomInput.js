import React from 'react';
import { TextInput } from 'react-native-paper';
import { StyleSheet, View, Text } from 'react-native';
import { theme } from '../../theme/theme';

export const CustomInput = ({ error, ...props }) => (
  <View style={styles.container}>
    <TextInput
      mode="outlined"
      style={styles.input}
      outlineStyle={styles.outline}
      theme={{ roundness: 12 }}
      error={!!error}
      {...props}
    />
    {error ? <Text style={styles.errorText}>{error}</Text> : null}
  </View>
);

CustomInput.Icon = TextInput.Icon;

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  input: {
    backgroundColor: theme.colors.surface,
  },
  outline: {
    borderColor: '#E0E0E0',
  },
  errorText: {
    fontSize: 12,
    color: theme.colors.error,
    marginTop: 4,
    marginLeft: 4,
  },
});
