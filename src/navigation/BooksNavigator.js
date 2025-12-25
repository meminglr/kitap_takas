import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import MyLibraryScreen from '../screens/Books/MyLibraryScreen';
import AddBookScreen from '../screens/Books/AddBookScreen';
import BarcodeScannerScreen from '../screens/Books/BarcodeScannerScreen';

import BookDetailScreen from '../screens/Home/BookDetailScreen';

const Stack = createNativeStackNavigator();

const BooksNavigator = () => {
    return (
        <Stack.Navigator>
            <Stack.Screen name="MyLibrary" component={MyLibraryScreen} options={{ headerShown: false }} />
            <Stack.Screen name="BookDetail" component={BookDetailScreen} options={{ headerShown: false }} />
            <Stack.Screen name="AddBook" component={AddBookScreen} options={{ title: 'Kitap Ekle' }} />
            <Stack.Screen name="BarcodeScanner" component={BarcodeScannerScreen} options={{ title: 'Barkod Tara' }} />
        </Stack.Navigator>
    );
};

export default BooksNavigator;
