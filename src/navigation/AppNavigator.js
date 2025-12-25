import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useTheme } from 'react-native-paper';
import { useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import BooksNavigator from './BooksNavigator';
import { View, Text } from 'react-native';

import HomeNavigator from './HomeNavigator';

import ProfileScreen from '../screens/Profile/ProfileScreen';
import MapNavigator from './MapNavigator';

import ChatNavigator from './ChatNavigator';



const Tab = createBottomTabNavigator();

const AppNavigator = () => {
  const theme = useTheme();

  const unreadMatchesCount = useSelector((state) => state.discovery?.unreadMatchesCount || 0);

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;

          if (route.name === 'Home') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'Map') {
            iconName = focused ? 'map' : 'map-outline';
          } else if (route.name === 'Books') {
            iconName = focused ? 'book' : 'book-outline';
          } else if (route.name === 'Chat') {
            iconName = focused ? 'chatbubbles' : 'chatbubbles-outline';
          } else if (route.name === 'Profile') {
            iconName = focused ? 'person' : 'person-outline';
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: 'gray',
        headerShown: false,
      })}
    >
      <Tab.Screen name="Home" component={HomeNavigator} options={{ title: 'Keşfet' }} />
      <Tab.Screen name="Map" component={MapNavigator} options={{ title: 'Harita' }} />
      <Tab.Screen name="Books" component={BooksNavigator} options={{ title: 'Kitaplarım' }} />
      <Tab.Screen
        name="Chat"
        component={ChatNavigator}
        options={{
          title: 'Sohbet',
          tabBarBadge: unreadMatchesCount > 0 ? unreadMatchesCount : null
        }}
      />
      <Tab.Screen name="Profile" component={ProfileScreen} options={{ title: 'Profil' }} />
    </Tab.Navigator>
  );
};

export default AppNavigator;
