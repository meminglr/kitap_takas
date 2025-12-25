import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import HomeScreen from '../screens/Home/HomeScreen';
import BookDetailScreen from '../screens/Home/BookDetailScreen';
import IncomingRequestsScreen from '../screens/Home/IncomingRequestsScreen';
import MapScreen from '../screens/Home/MapScreen';

const Stack = createNativeStackNavigator();

const HomeNavigator = () => {
    return (
        <Stack.Navigator>
            <Stack.Screen
                name="BookFeed"
                component={HomeScreen}
                options={{ headerShown: false }}
            />
            <Stack.Screen
                name="BookDetail"
                component={BookDetailScreen}
                options={{ headerShown: false, presentation: 'fullScreenModal' }}
            />
            <Stack.Screen
                name="IncomingRequests"
                component={IncomingRequestsScreen}
                options={{ headerShown: false }}
            />
            <Stack.Screen
                name="MapScreen"
                component={MapScreen}
                options={{ headerShown: false }}
            />
        </Stack.Navigator>
    );
};

export default HomeNavigator;
