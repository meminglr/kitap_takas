import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Image, TouchableOpacity, Alert, Modal, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Text, Title, useTheme, Card, Avatar, ActivityIndicator, Button, FAB, SegmentedButtons, IconButton } from 'react-native-paper';
import { useDispatch, useSelector } from 'react-redux';
import { CustomInput } from '../../components/atoms/CustomInput';
import { CustomButton } from '../../components/atoms/CustomButton';
import { searchGoogleBooks, addUserBook } from '../../features/books/booksThunks';
import { clearSearchResults } from '../../features/books/booksSlice';
import * as Location from 'expo-location';
import MapView, { Marker } from 'react-native-maps';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { uploadImageToWebDAV } from '../../utils/webdav';

const { width, height } = Dimensions.get('window');

const AddBookScreen = ({ navigation, route }) => {
    const theme = useTheme();
    const dispatch = useDispatch();
    const { searchResults, isAddingBook, isSearchingBook } = useSelector((state) => state.books);

    const [searchQuery, setSearchQuery] = useState('');
    const [selectedBook, setSelectedBook] = useState(null);
    const [activeTab, setActiveTab] = useState('search');
    const [condition, setCondition] = useState('good');
    const [showCondition, setShowCondition] = useState(false);


    const [manualTitle, setManualTitle] = useState('');
    const [manualAuthor, setManualAuthor] = useState('');
    const [manualImage, setManualImage] = useState(null);
    const [isUploading, setIsUploading] = useState(false);


    const [location, setLocation] = useState(null);
    const [locationMode, setLocationMode] = useState(null);
    const [isLocationLoading, setIsLocationLoading] = useState(false);
    const [mapModalVisible, setMapModalVisible] = useState(false);
    const [tempMapLocation, setTempMapLocation] = useState(null);

    useEffect(() => {
        if (route.params?.scannedBook) {
            setActiveTab('search');
            setSelectedBook(route.params.scannedBook);
            if (route.params.isbn) {
                setSearchQuery(route.params.isbn);
            }
        } else if (route.params?.isbn) {
            setActiveTab('search');
            setSearchQuery(route.params.isbn);
            dispatch(searchGoogleBooks(route.params.isbn));
        }
    }, [route.params?.scannedBook, route.params?.isbn]);

    const handleSearch = () => {
        if (searchQuery.trim().length > 2) {
            dispatch(searchGoogleBooks(searchQuery));
            setSelectedBook(null);
        }
    };

    const handleSelectBook = (book) => {
        setSelectedBook(book);
        dispatch(clearSearchResults());
        setSearchQuery('');
    };

    const getLocation = async () => {
        setLocationMode('auto');
        setIsLocationLoading(true);
        try {
            let { status } = await Location.requestForegroundPermissionsAsync();
            if (status !== 'granted') {
                Alert.alert('İzin Reddedildi', 'Konum izni verilmedi.');
                setIsLocationLoading(false);
                return;
            }

            let location = await Location.getCurrentPositionAsync({});
            setLocation({
                latitude: location.coords.latitude,
                longitude: location.coords.longitude,
            });
        } catch (error) {
            Alert.alert('Hata', 'Konum alınamadı: ' + error.message);
        } finally {
            setIsLocationLoading(false);
        }
    };

    const openMapPicker = async () => {
        setLocationMode('manual');
        let initialRegion = {
            latitude: 41.0082,
            longitude: 28.9784,
            latitudeDelta: 0.0922,
            longitudeDelta: 0.0421,
        };

        try {
            let { status } = await Location.getForegroundPermissionsAsync();
            if (status === 'granted') {
                let loc = await Location.getCurrentPositionAsync({});
                initialRegion = {
                    ...initialRegion,
                    latitude: loc.coords.latitude,
                    longitude: loc.coords.longitude,
                };
            }
        } catch (e) {
        }

        setTempMapLocation(initialRegion);
        setMapModalVisible(true);
    };

    const confirmManualLocation = () => {
        if (tempMapLocation) {
            setLocation({
                latitude: tempMapLocation.latitude,
                longitude: tempMapLocation.longitude,
            });
            setMapModalVisible(false);
        }
    };

    const pickImage = async () => {
        let result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [2, 3],
            quality: 0.5,
        });

        if (!result.canceled) {
            setManualImage(result.assets[0].uri);
        }
    };

    const takePhoto = async () => {
        const { status } = await ImagePicker.requestCameraPermissionsAsync();
        if (status !== 'granted') {
            Alert.alert('İzin Gerekli', 'Fotoğraf çekmek için kamera izni gerekiyor.');
            return;
        }

        let result = await ImagePicker.launchCameraAsync({
            allowsEditing: true,
            aspect: [2, 3],
            quality: 0.5,
        });

        if (!result.canceled) {
            setManualImage(result.assets[0].uri);
        }
    };

    const handleSaveBook = async () => {

        let bookData = {};

        if (activeTab === 'search') {
            if (!selectedBook) return Alert.alert('Uyarı', 'Lütfen bir kitap seçin.');
            bookData = {
                title: selectedBook.title || '',
                authors: selectedBook.authors || [],
                description: selectedBook.description || '',
                thumbnail: selectedBook.thumbnail || null,
                isbn: selectedBook.isbn || null,
                condition: condition || 'good',
                location: location,
            };
            dispatchBook(bookData);
        } else {

            if (!manualTitle) return Alert.alert('Hata', 'Kitap başlığı zorunludur');

            setIsUploading(true);
            try {
                let imageUrl = null;
                if (manualImage) {
                    const filename = `manual_book_${Date.now()}.jpg`;
                    imageUrl = await uploadImageToWebDAV(manualImage, {
                        customFilename: filename,
                        folder: 'books'
                    });
                }

                bookData = {
                    title: manualTitle || '',
                    authors: manualAuthor ? [manualAuthor] : [],
                    condition: condition || 'good',
                    thumbnail: imageUrl,
                    description: '',
                    isbn: null,
                    location: location,
                };
                dispatchBook(bookData);
            } catch (error) {
                Alert.alert('Hata', 'Fotoğraf yüklenirken hata oluştu: ' + error.message);
            } finally {
                setIsUploading(false);
            }
        }
    };

    const dispatchBook = (bookData) => {

        if (!bookData.title) return Alert.alert('Hata', 'Kitap başlığı zorunludur');

        dispatch(addUserBook(bookData))
            .unwrap()
            .then(() => {
                Alert.alert('Başarılı', 'Kitap başarıyla eklendi!', [
                    { text: 'Tamam', onPress: () => navigation.goBack() }
                ]);
            })
            .catch((error) => {
                Alert.alert('Hata', 'Hata oluştu: ' + (error || 'Bilinmeyen hata'));
            });
    };



    return (
        <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]} edges={['top']}>
            <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 10, paddingBottom: 80 }}>

                <View style={styles.tabContainer}>
                    <TouchableOpacity
                        style={[styles.tab, activeTab === 'search' && { borderBottomColor: theme.colors.primary }]}
                        onPress={() => setActiveTab('search')}
                    >
                        <Text style={[styles.tabText, activeTab === 'search' && { color: theme.colors.primary }]}>Kitap Arama</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.tab, activeTab === 'manual' && { borderBottomColor: theme.colors.primary }]}
                        onPress={() => setActiveTab('manual')}
                    >
                        <Text style={[styles.tabText, activeTab === 'manual' && { color: theme.colors.primary }]}>Manuel Ekleme</Text>
                    </TouchableOpacity>
                </View>

                {activeTab === 'search' ? (
                    <>
                        {!selectedBook ? (
                            <>
                                <View style={styles.searchRow}>
                                    <View style={{ flex: 1 }}>
                                        <CustomInput
                                            label="Kitap Ara (Ad veya ISBN)"
                                            value={searchQuery}
                                            onChangeText={setSearchQuery}
                                            right={<CustomInput.Icon icon="magnify" onPress={handleSearch} />}
                                            onSubmitEditing={handleSearch}
                                        />
                                    </View>
                                    <TouchableOpacity
                                        onPress={() => navigation.navigate('BarcodeScanner')}
                                        style={styles.barcodeBtn}
                                    >
                                        <Avatar.Icon
                                            icon="barcode-scan"
                                            size={24}
                                            color={theme.colors.onSurfaceVariant}
                                            style={{ backgroundColor: 'transparent' }}
                                        />
                                    </TouchableOpacity>
                                </View>

                                {searchResults.length > 0 && (
                                    <View>
                                        <Text style={[styles.subHeader, { marginTop: 10 }]}>Arama Sonuçları</Text>
                                        {searchResults.map((book) => (
                                            <Card key={book.id} style={styles.card} onPress={() => handleSelectBook(book)}>
                                                <Card.Title
                                                    title={book.title}
                                                    subtitle={book.authors?.join(', ')}
                                                    left={(props) =>
                                                        book.thumbnail ? (
                                                            <Avatar.Image {...props} source={{ uri: book.thumbnail }} size={40} />
                                                        ) : (
                                                            <Avatar.Icon {...props} icon="book" size={40} />
                                                        )
                                                    }
                                                />
                                            </Card>
                                        ))}
                                    </View>
                                )}
                            </>
                        ) : (
                            <View style={styles.selectedBookContainer}>
                                {selectedBook.thumbnail && (
                                    <Image
                                        source={{ uri: selectedBook.thumbnail }}
                                        style={styles.coverImage}
                                        resizeMode="contain"
                                    />
                                )}
                                <Title style={{ textAlign: 'center', marginTop: 10 }}>{selectedBook.title}</Title>
                                <Text style={{ textAlign: 'center', color: 'gray' }}>
                                    {selectedBook.authors?.join(', ')}
                                </Text>
                                <CustomButton mode="text" onPress={() => setSelectedBook(null)} color="red">
                                    Seçimi İptal Et
                                </CustomButton>
                            </View>
                        )}
                    </>
                ) : (
                    <View style={styles.manualEntry}>

                        <View style={styles.imagePickerContainer}>
                            <TouchableOpacity onPress={pickImage} style={styles.imagePlaceholder}>
                                {manualImage ? (
                                    <Image source={{ uri: manualImage }} style={styles.previewImage} />
                                ) : (
                                    <View style={{ alignItems: 'center' }}>
                                        <Avatar.Icon icon="camera-plus" size={50} style={{ backgroundColor: theme.colors.surfaceVariant }} />
                                        <Text style={{ marginTop: 10, color: 'gray' }}>Fotoğraf Ekle</Text>
                                    </View>
                                )}
                            </TouchableOpacity>
                            {manualImage && (
                                <TouchableOpacity
                                    style={styles.removeImageBtn}
                                    onPress={() => setManualImage(null)}
                                >
                                    <Avatar.Icon icon="close" size={20} color="white" style={{ backgroundColor: 'red' }} />
                                </TouchableOpacity>
                            )}
                        </View>

                        <View style={styles.photoActions}>
                            <Button mode="outlined" icon="camera" onPress={takePhoto} style={styles.actionBtn}>
                                Kamera
                            </Button>
                            <Button mode="outlined" icon="image" onPress={pickImage} style={styles.actionBtn}>
                                Galeri
                            </Button>
                        </View>

                        <CustomInput label="Kitap Adı" value={manualTitle} onChangeText={setManualTitle} />
                        <CustomInput label="Yazar" value={manualAuthor} onChangeText={setManualAuthor} />
                    </View>
                )}

                <View style={styles.compactSection}>
                    <View style={styles.compactRow}>
                        <View style={styles.compactRowIcon}>
                            <Avatar.Icon icon="map-marker" size={36} style={{ backgroundColor: theme.colors.surfaceVariant }} />
                        </View>
                        <View style={styles.compactRowContent}>
                            <Text style={styles.compactRowTitle}>Konum</Text>
                            <Text style={styles.compactRowSubtitle}>
                                {location
                                    ? `${location.latitude.toFixed(4)}, ${location.longitude.toFixed(4)}`
                                    : 'Konum seçilmedi'}
                            </Text>
                        </View>
                        <View style={styles.compactRowActions}>
                            <IconButton
                                icon="crosshairs-gps"
                                mode={locationMode === 'auto' ? 'contained' : 'outlined'}
                                selected={locationMode === 'auto'}
                                onPress={getLocation}
                                loading={isLocationLoading && locationMode === 'auto'}
                                size={20}
                            />
                            <IconButton
                                icon="map-marker-radius"
                                mode={locationMode === 'manual' ? 'contained' : 'outlined'}
                                selected={locationMode === 'manual'}
                                onPress={openMapPicker}
                                size={20}
                            />
                        </View>
                    </View>
                </View>

                <View style={[styles.compactSection, { marginTop: 10 }]}>
                    <TouchableOpacity onPress={() => setShowCondition(!showCondition)}>
                        <View style={styles.compactRow}>
                            <View style={styles.compactRowIcon}>
                                <Avatar.Icon icon="star-circle-outline" size={36} style={{ backgroundColor: theme.colors.surfaceVariant }} />
                            </View>
                            <View style={styles.compactRowContent}>
                                <Text style={styles.compactRowTitle}>Kondisyon</Text>
                                <Text style={styles.compactRowSubtitle}>
                                    {condition === 'new' ? 'Yeni Gibi' : condition === 'good' ? 'İyi' : 'İdare Eder'}
                                </Text>
                            </View>
                            <View style={styles.compactRowActions}>
                                <IconButton
                                    icon={showCondition ? "chevron-up" : "chevron-down"}
                                    size={20}
                                    onPress={() => setShowCondition(!showCondition)}
                                />
                            </View>
                        </View>
                    </TouchableOpacity>

                    {showCondition && (
                        <View style={{ marginTop: 10 }}>
                            <SegmentedButtons
                                value={condition}
                                onValueChange={(val) => {
                                    setCondition(val);
                                    setShowCondition(false);
                                }}
                                buttons={[
                                    { value: 'new', label: 'Yeni Gibi' },
                                    { value: 'good', label: 'İyi' },
                                    { value: 'fair', label: 'İdare Eder' },
                                ]}
                            />
                        </View>
                    )}
                </View>


            </ScrollView>

            <FAB
                style={[styles.fab, { backgroundColor: theme.colors.primary }]}
                icon="plus"
                label="Kütüphaneme Ekle"
                onPress={handleSaveBook}
                loading={isAddingBook || isUploading}
                color="white"
            />

            <Modal
                animationType="slide"
                transparent={false}
                visible={mapModalVisible}
                onRequestClose={() => setMapModalVisible(false)}
            >
                <View style={styles.mapContainer}>
                    <MapView
                        style={styles.map}
                        initialRegion={tempMapLocation || {
                            latitude: 41.0082,
                            longitude: 28.9784,
                            latitudeDelta: 0.0922,
                            longitudeDelta: 0.0421,
                        }}
                        onPress={(e) => setTempMapLocation(e.nativeEvent.coordinate)}
                        onRegionChangeComplete={(region) => {
                        }}
                    >
                        {tempMapLocation && (
                            <Marker coordinate={tempMapLocation} />
                        )}
                    </MapView>
                    <View style={styles.mapFooter}>
                        <Text style={styles.mapInstruction}>Konumu seçmek için haritaya dokunun</Text>
                        <View style={styles.mapButtons}>
                            <Button mode="outlined" onPress={() => setMapModalVisible(false)} style={{ flex: 1, marginRight: 10, backgroundColor: 'white' }}>
                                İptal
                            </Button>
                            <Button mode="contained" onPress={confirmManualLocation} style={{ flex: 1 }} disabled={!tempMapLocation}>
                                Onayla
                            </Button>
                        </View>
                    </View>
                </View>
            </Modal>

        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    subHeader: {
        fontSize: 18,
        fontWeight: '600',
        marginBottom: 10,
    },
    card: {
        marginBottom: 10,
    },
    chipsContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    chip: {
        paddingVertical: 8,
        paddingHorizontal: 16,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: '#ddd',
        backgroundColor: '#fff',
    },
    selectedBookContainer: {
        alignItems: 'center',
        marginVertical: 20,
        padding: 20,
        backgroundColor: '#fff',
        borderRadius: 10,
    },
    coverImage: {
        width: 100,
        height: 150,
    },
    locationContainer: {
        marginBottom: 10,
    },
    locationButtons: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        gap: 10,
    },
    locationBtn: {
        flex: 1,
    },
    locationPreview: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 10,
        backgroundColor: '#e8f5e9',
        padding: 10,
        borderRadius: 8,
    },
    mapContainer: {
        flex: 1,
        position: 'relative',
    },
    map: {
        width: width,
        height: height,
    },
    mapFooter: {
        position: 'absolute',
        bottom: 40,
        left: 20,
        right: 20,
        backgroundColor: 'rgba(255,255,255,0.9)',
        padding: 20,
        borderRadius: 16,
        elevation: 5,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
    },
    mapInstruction: {
        textAlign: 'center',
        marginBottom: 10,
        color: '#555',
    },
    mapButtons: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    tabContainer: {
        flexDirection: 'row',
        marginBottom: 20,
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
    },
    tab: {
        flex: 1,
        paddingVertical: 10,
        alignItems: 'center',
        borderBottomWidth: 2,
        borderBottomColor: 'transparent',
    },
    tabText: {
        fontSize: 16,
        fontWeight: 'bold',
        color: 'gray',
    },
    fab: {
        position: 'absolute',
        margin: 16,
        right: 0,
        bottom: 0,
    },
    compactSection: {
        marginBottom: 10,
    },
    compactRow: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 8,
        backgroundColor: '#f5f5f5',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#eee',
    },
    compactRowContent: {
        flex: 1,
        marginLeft: 10,
    },
    compactRowTitle: {
        fontWeight: 'bold',
        fontSize: 14,
    },
    compactRowSubtitle: {
        fontSize: 12,
        color: 'gray',
    },
    compactRowActions: {
        flexDirection: 'row',
    },
    searchRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 10,
        marginBottom: 0,
    },
    barcodeBtn: {
        height: 50,
        width: 50,
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#E0E0E0',
        backgroundColor: '#fff',
        marginBottom: 16,
        marginTop: 6,
    },
    imagePickerContainer: {
        alignItems: 'center',
        marginVertical: 15,
        position: 'relative',
    },
    imagePlaceholder: {
        width: 120,
        height: 160,
        backgroundColor: '#f0f0f0',
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#ddd',
        borderStyle: 'dashed',
        overflow: 'hidden',
    },
    previewImage: {
        width: '100%',
        height: '100%',
    },
    removeImageBtn: {
        position: 'absolute',
        top: -10,
        right: -10,
        zIndex: 1,
    },
    photoActions: {
        flexDirection: 'row',
        justifyContent: 'center',
        gap: 10,
        marginBottom: 20,
    },
    actionBtn: {
        flex: 1,
    }
});

export default AddBookScreen;
