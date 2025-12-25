import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import MapScreen from '../screens/Home/MapScreen';
import BookDetailScreen from '../screens/Home/BookDetailScreen';

const Stack = createNativeStackNavigator();

const MapNavigator = () => {
    return (
        <Stack.Navigator>
            <Stack.Screen
                name="MapMain"
                component={MapScreen}
                options={{ headerShown: false }}
            />
            <Stack.Screen
                name="BookDetail"
                component={BookDetailScreen}
                options={{ headerShown: false, presentation: 'fullScreenModal' }}
            />
        </Stack.Navigator>
    );
};

export default MapNavigator;
