import React, { useEffect, useState, useRef, useMemo } from 'react';
import { View, StyleSheet, Dimensions, Alert, Image, Animated, PanResponder, TouchableOpacity } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import * as Location from 'expo-location';
import { useSelector, useDispatch } from 'react-redux';
import { Text, FAB, Surface, Button, IconButton, useTheme } from 'react-native-paper';
import { fetchDiscoveryBooks } from '../../features/discovery/discoveryThunks';
import BookMarker from '../../components/BookMarker';
import { Ionicons } from '@expo/vector-icons';
import { getWebDAVAuthHeader } from '../../utils/webdav';
import { Image as ExpoImage } from 'expo-image';

const { width, height } = Dimensions.get('window');
const BOTTOM_SHEET_MAX_HEIGHT = height * 0.4;
const BOTTOM_SHEET_MIN_HEIGHT = 0;

const MapScreen = ({ navigation }) => {
    const theme = useTheme();
    const dispatch = useDispatch();
    const { books } = useSelector((state) => state.discovery);
    const [region, setRegion] = useState({
        latitude: 39.9334,
        longitude: 32.8597,
        latitudeDelta: 5.0,
        longitudeDelta: 5.0,
    });
    const [selectedBook, setSelectedBook] = useState(null);
    const mapRef = useRef(null);

    const animation = useRef(new Animated.Value(0)).current;

    const panResponder = useRef(
        PanResponder.create({
            onStartShouldSetPanResponder: () => true,
            onMoveShouldSetPanResponder: (_, gestureState) => {
                return Math.abs(gestureState.dy) > 10;
            },
            onPanResponderMove: (_, gestureState) => {
                const newHeight = BOTTOM_SHEET_MAX_HEIGHT - gestureState.dy;
                if (newHeight > 0 && newHeight < BOTTOM_SHEET_MAX_HEIGHT) {

                }
            },
            onPanResponderRelease: (_, gestureState) => {
                if (gestureState.dy > 50) {
                    closeBottomSheet();
                } else if (gestureState.dy < -50) {

                }
            },
        })
    ).current;

    useEffect(() => {
        (async () => {
            let { status } = await Location.requestForegroundPermissionsAsync();
            if (status !== 'granted') {
                Alert.alert('İzin Reddedildi', 'Konum izni olmadan harita özelliği tam çalışmayabilir.');
                return;
            }

            let location = await Location.getCurrentPositionAsync({});
            const newRegion = {
                latitude: location.coords.latitude,
                longitude: location.coords.longitude,
                latitudeDelta: 0.05,
                longitudeDelta: 0.05,
            };
            setRegion(newRegion);
            if (mapRef.current) {
                mapRef.current.animateToRegion(newRegion, 1000);
            }
        })();
        dispatch(fetchDiscoveryBooks());
    }, [dispatch]);

    const openBottomSheet = () => {
        Animated.spring(animation, {
            toValue: 1,
            useNativeDriver: true,
            friction: 6,
            tension: 50
        }).start();
    };

    const closeBottomSheet = () => {
        Animated.timing(animation, {
            toValue: 0,
            duration: 300,
            useNativeDriver: true,
        }).start(() => setSelectedBook(null));
    };

    const handleMarkerPress = (book) => {
        setSelectedBook(book);
        openBottomSheet();
    };

    const handleRegionChangeComplete = (newRegion) => {
        setRegion(newRegion);
    };

    const translateY = animation.interpolate({
        inputRange: [0, 1],
        outputRange: [BOTTOM_SHEET_MAX_HEIGHT, 0],
    });

    const backgroundOpacity = animation.interpolate({
        inputRange: [0, 1],
        outputRange: [0, 0.5],
    });

    const booksWithLocation = useMemo(() => {
        return books.filter(b => b.location && b.location.latitude && b.location.longitude);
    }, [books]);

    return (
        <View style={styles.container}>
            <MapView
                ref={mapRef}
                style={styles.map}
                initialRegion={region}
                onRegionChangeComplete={handleRegionChangeComplete}
                onPress={() => {
                    if (selectedBook) closeBottomSheet();
                }}
            >
                {booksWithLocation.map((book) => (
                    <BookMarker
                        key={book.id}
                        book={book}
                        onPress={() => handleMarkerPress(book)}
                        isSelected={selectedBook?.id === book.id}
                    />
                ))}
            </MapView>

            <View style={styles.header}>
                <IconButton
                    icon="arrow-left"
                    style={{ backgroundColor: 'white' }}
                    onPress={() => navigation.goBack()}
                />
            </View>

            <View style={styles.controls}>
                <FAB
                    style={styles.fab}
                    small
                    icon="crosshairs-gps"
                    onPress={async () => {
                        let location = await Location.getCurrentPositionAsync({});
                        const userRegion = {
                            latitude: location.coords.latitude,
                            longitude: location.coords.longitude,
                            latitudeDelta: 0.01,
                            longitudeDelta: 0.01,
                        };
                        mapRef.current?.animateToRegion(userRegion, 1000);
                    }}
                />
            </View>

            {selectedBook && (
                <Animated.View style={[
                    styles.bottomSheet,
                    { transform: [{ translateY }] }
                ]}>
                    <View {...panResponder.panHandlers} style={styles.dragHandleContainer}>
                        <View style={styles.dragHandle} />
                    </View>

                    <View style={styles.sheetContent}>
                        <View style={styles.bookInfoContainer}>
                            <View style={styles.imageWrapper}>
                                {selectedBook.thumbnail ? (
                                    <ExpoImage
                                        source={{
                                            uri: selectedBook.thumbnail,
                                            headers: getWebDAVAuthHeader()
                                        }}
                                        style={styles.bookImage}
                                        contentFit="cover"
                                        cachePolicy="none"
                                    />
                                ) : (
                                    <View style={styles.placeholderImage}>
                                        <Ionicons name="book" size={40} color="#ccc" />
                                    </View>
                                )}
                            </View>

                            <View style={styles.textContainer}>
                                <Text style={styles.title} numberOfLines={2}>{selectedBook.title}</Text>
                                <Text style={styles.author}>{selectedBook.authors?.join(', ')}</Text>
                                <View style={styles.ownerContainer}>
                                    <View style={{ width: 24, height: 24, borderRadius: 12, overflow: 'hidden' }}>
                                        <ExpoImage
                                            source={{
                                                uri: selectedBook.ownerAvatar || 'https://ui-avatars.com/api/?name=' + (selectedBook.ownerName || 'User'),
                                                headers: selectedBook.ownerAvatar ? getWebDAVAuthHeader() : undefined
                                            }}
                                            style={{ width: 24, height: 24 }}
                                            contentFit="cover"
                                            cachePolicy="none"
                                        />
                                    </View>
                                    <Text style={styles.ownerName}>{selectedBook.ownerName}</Text>
                                </View>
                            </View>
                        </View>

                        <Text style={styles.description} numberOfLines={3}>
                            {selectedBook.description || 'Açıklama yok.'}
                        </Text>

                        <Button
                            mode="contained"
                            onPress={() => {
                                navigation.navigate('BookDetail', { book: selectedBook });
                                closeBottomSheet();
                            }}
                            style={styles.detailButton}
                        >
                            Detayları Gör & Takas İste
                        </Button>
                    </View>
                </Animated.View>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    map: {
        width: '100%',
        height: '100%',
    },
    header: {
        position: 'absolute',
        top: 50,
        left: 20,
    },
    controls: {
        position: 'absolute',
        right: 20,
        bottom: BOTTOM_SHEET_MAX_HEIGHT + 20,
    },
    fab: {
        backgroundColor: 'white',
    },
    bottomSheet: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: BOTTOM_SHEET_MAX_HEIGHT,
        backgroundColor: 'white',
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        shadowColor: "#000",
        shadowOffset: {
            width: 0,
            height: -3,
        },
        shadowOpacity: 0.1,
        shadowRadius: 5,
        elevation: 10,
    },
    dragHandleContainer: {
        alignItems: 'center',
        paddingVertical: 10,
    },
    dragHandle: {
        width: 40,
        height: 5,
        borderRadius: 3,
        backgroundColor: '#E0E0E0',
    },
    sheetContent: {
        flex: 1,
        paddingHorizontal: 20,
        paddingBottom: 20,
    },
    bookInfoContainer: {
        flexDirection: 'row',
        marginBottom: 15,
    },
    imageWrapper: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 3,
        elevation: 3,
        borderRadius: 8,
        marginRight: 15,
    },
    bookImage: {
        width: 80,
        height: 120,
        borderRadius: 8,
    },
    placeholderImage: {
        width: 80,
        height: 120,
        backgroundColor: '#f0f0f0',
        borderRadius: 8,
        justifyContent: 'center',
        alignItems: 'center',
    },
    textContainer: {
        flex: 1,
        justifyContent: 'center',
    },
    title: {
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 5,
        color: '#333',
    },
    author: {
        fontSize: 14,
        color: '#666',
        marginBottom: 10,
    },
    ownerContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    ownerName: {
        marginLeft: 8,
        fontSize: 12,
        fontWeight: 'bold',
        color: '#555',
    },
    description: {
        fontSize: 13,
        color: '#777',
        lineHeight: 18,
        marginBottom: 20,
    },
    detailButton: {
        backgroundColor: '#6C63FF',
        borderRadius: 10,
    },
});

export default MapScreen;
