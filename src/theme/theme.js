import { DefaultTheme } from 'react-native-paper';

export const theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: '#6C63FF',
    primaryContainer: '#E8E7FD',
    secondary: '#FF6584',
    accent: '#43D7B5',
    background: '#F9F9FB',
    surface: '#ffffff',
    error: '#FF5252',
    text: '#2D3436',
    placeholder: '#B2B2B2',
    backdrop: 'rgba(0, 0, 0, 0.5)',
    notification: '#FF4081',
  },
  roundness: 16,
  animation: {
    scale: 1.0,
  },
};
