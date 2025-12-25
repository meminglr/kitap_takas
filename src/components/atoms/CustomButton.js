import React from 'react';
import { Button as PaperButton } from 'react-native-paper';
import { StyleSheet } from 'react-native';

export const CustomButton = ({ mode = 'contained', style, labelStyle, children, ...props }) => (
  <PaperButton
    mode={mode}
    style={[styles.button, style]}
    labelStyle={[styles.label, labelStyle]}
    contentStyle={styles.content}
    {...props}
  >
    {children}
  </PaperButton>
);

const styles = StyleSheet.create({
  button: {
    borderRadius: 12,
    marginVertical: 8,
  },
  content: {
    height: 48,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
});
