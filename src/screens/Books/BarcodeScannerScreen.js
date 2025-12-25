import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Text, Button } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useTheme } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { useDispatch } from 'react-redux';
import { getBookByIsbn } from '../../services/googleBooks';
import { clearSearchResults } from '../../features/books/booksSlice';

const BarcodeScannerScreen = () => {
    const [permission, requestPermission] = useCameraPermissions();
    const [scanned, setScanned] = useState(false);
    const navigation = useNavigation();
    const dispatch = useDispatch();
    const theme = useTheme();

    useEffect(() => {
        dispatch(clearSearchResults());
    }, [dispatch]);

    if (!permission) {
        return <View />;
    }

    if (!permission.granted) {
        return (
            <View style={styles.container}>
                <Text style={styles.message}>Kamera izni gerekiyor</Text>
                <Button onPress={requestPermission} title="İzin Ver" />
            </View>
        );
    }

    const handleBarCodeScanned = async ({ type, data }) => {
        setScanned(true);
        try {
            const rawBook = await getBookByIsbn(data);
            if (rawBook) {
                const scannedBook = {
                    id: rawBook.id,
                    title: rawBook.volumeInfo.title,
                    authors: rawBook.volumeInfo.authors || [],
                    description: rawBook.volumeInfo.description,
                    thumbnail: rawBook.volumeInfo.imageLinks?.thumbnail,
                    isbn: rawBook.volumeInfo.industryIdentifiers?.[0]?.identifier || data,
                };
                navigation.navigate('AddBook', { scannedBook, isbn: data, autoSearch: true });
            } else {
                alert(`ISBN ${data} ile kitap bulunamadı.`);
                setScanned(false);
            }
        } catch (error) {
            alert('Kitap aranırken hata oluştu.');
            setScanned(false);
        }
    };

    return (
        <View style={styles.container}>
            <CameraView
                style={styles.camera}
                onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
                barcodeScannerSettings={{
                    barcodeTypes: ["ean13", "ean8", "qr"],
                }}
            >
                <View style={styles.overlay}>
                    <Text style={styles.overlayText}>Barkodu Okutun</Text>
                </View>
            </CameraView>
            {scanned && (
                <Button title={'Tekrar Okut'} onPress={() => setScanned(false)} />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
    },
    message: {
        textAlign: 'center',
        paddingBottom: 10,
    },
    camera: {
        flex: 1,
    },
    overlay: {
        position: 'absolute',
        bottom: 50,
        left: 0,
        right: 0,
        alignItems: 'center',
    },
    overlayText: {
        color: 'white',
        fontSize: 20,
        fontWeight: 'bold',
        backgroundColor: 'rgba(0,0,0,0.5)',
        padding: 10,
        borderRadius: 5
    }
});

export default BarcodeScannerScreen;
