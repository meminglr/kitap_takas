import { useFocusEffect } from '@react-navigation/native';
import React, { useEffect, useState, useCallback } from 'react';
import { View, StyleSheet, FlatList, Image, RefreshControl, Dimensions, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Text, useTheme, ActivityIndicator, Searchbar, Chip, Avatar, Button, Surface, IconButton } from 'react-native-paper';
import { useDispatch, useSelector } from 'react-redux';
import { fetchDiscoveryBooks, sendTradeRequest, cancelTradeRequest } from '../../features/discovery/discoveryThunks';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as Location from 'expo-location';
import { calculateDistance } from '../../utils/location';
import { sendLocalNotification } from '../../utils/notifications';
import { getWebDAVAuthHeader } from '../../utils/webdav';
import { Image as ExpoImage } from 'expo-image';

const { width } = Dimensions.get('window');



const HomeScreen = ({ navigation }) => {
    const theme = useTheme();
    const dispatch = useDispatch();
    const { books, isLoading, error, requestedBookIds, incomingRequestsCount } = useSelector((state) => state.discovery);
    const [searchQuery, setSearchQuery] = useState('');
    const [filteredBooks, setFilteredBooks] = useState([]);
    const [loadingBookId, setLoadingBookId] = useState(null);
    const [refreshing, setRefreshing] = useState(false);
    const [userLocation, setUserLocation] = useState(null);

    const onRefresh = useCallback(async () => {
        setRefreshing(true);
        await dispatch(fetchDiscoveryBooks());
        setRefreshing(false);
    }, [dispatch]);

    useFocusEffect(
        useCallback(() => {
            dispatch(fetchDiscoveryBooks());
            getUserLocation();
            return () => {

            };
        }, [dispatch])
    );

    useEffect(() => {
        let result = books;

        if (searchQuery) {
            const query = searchQuery.toLowerCase();
            result = result.filter(book =>
                (book.title && book.title.toLowerCase().includes(query)) ||
                (book.authors && book.authors.some(author => author.toLowerCase().includes(query)))
            );
        }

        setFilteredBooks(result);
    }, [books, searchQuery]);

    const getUserLocation = async () => {
        try {
            let { status } = await Location.getForegroundPermissionsAsync();
            if (status !== 'granted') {
                const req = await Location.requestForegroundPermissionsAsync();
                if (req.status !== 'granted') return;
            }

            let location = await Location.getCurrentPositionAsync({});
            setUserLocation(location.coords);
        } catch (e) {
            console.log('Location error:', e);
        }
    };

    const handleRequest = async (book) => {
        if (requestedBookIds.includes(book.id)) {
            dispatch(cancelTradeRequest(book.id));
        } else {
            setLoadingBookId(book.id);
            try {
                await dispatch(sendTradeRequest(book)).unwrap();
            } finally {
                setLoadingBookId(null);
            }
        }
    };

    const renderHeader = () => (
        <View style={styles.headerContainer}>
            <View style={styles.headerTop}>
                <View>
                    <Text style={styles.welcomeText}>Hoş Geldin 👋</Text>
                    <Text style={styles.headerTitle}>Kitap Keşfet</Text>
                </View>
                <View style={{ flexDirection: 'row' }}>
                    <TouchableOpacity
                        style={[styles.notificationButton, { marginRight: 10 }]}
                        onPress={() => navigation.navigate('MapScreen')}
                    >
                        <Ionicons name="map-outline" size={24} color={theme.colors.text} />
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={styles.notificationButton}
                        onPress={() => navigation.navigate('IncomingRequests')}
                    >
                        <Ionicons name="notifications-outline" size={24} color={theme.colors.text} />
                        {incomingRequestsCount > 0 && (
                            <View style={styles.badge}>
                                <Text style={styles.badgeText}>{incomingRequestsCount}</Text>
                            </View>
                        )}
                    </TouchableOpacity>

                </View>
            </View>

            <Searchbar
                placeholder="Kitap, yazar ara..."
                onChangeText={setSearchQuery}
                value={searchQuery}
                style={styles.searchBar}
                inputStyle={styles.searchInput}
                iconColor={theme.colors.primary}
            />

        </View>
    );

    const renderBookCard = ({ item }) => {
        const isRequested = requestedBookIds.includes(item.id);

        let distance = null;
        if (userLocation && item.location) {
            distance = calculateDistance(
                userLocation.latitude,
                userLocation.longitude,
                item.location.latitude,
                item.location.longitude
            );
        }

        return (
            <Surface style={styles.card} elevation={2}>
                <TouchableOpacity onPress={() => navigation.navigate('BookDetail', { book: item })} activeOpacity={0.9}>
                    <View style={styles.cardHeader}>
                        <View style={styles.userInfo}>
                            <View style={{ width: 40, height: 40, borderRadius: 20, overflow: 'hidden' }}>
                                <ExpoImage
                                    source={{
                                        uri: item.ownerAvatar || 'https://ui-avatars.com/api/?name=' + (item.ownerName || 'User'),
                                        headers: item.ownerAvatar ? getWebDAVAuthHeader() : undefined
                                    }}
                                    style={{ width: 40, height: 40 }}
                                    contentFit="cover"
                                    cachePolicy="none"
                                />
                            </View>
                            <View style={styles.userTextContainer}>
                                <Text style={styles.username}>{item.ownerName || 'Kitap Sever'}</Text>
                                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                    {distance && (
                                        <Text style={[styles.locationText, { color: theme.colors.primary }]}>
                                            {distance} km
                                        </Text>
                                    )}
                                </View>
                            </View>
                        </View>
                        <TouchableOpacity>
                            <Ionicons name="ellipsis-horizontal" size={20} color="gray" />
                        </TouchableOpacity>
                    </View>

                    <View style={styles.imageContainer}>
                        {item.thumbnail ? (
                            <ExpoImage
                                source={{
                                    uri: item.thumbnail,
                                    headers: getWebDAVAuthHeader()
                                }}
                                style={styles.bookImage}
                                contentFit="contain"
                                cachePolicy="none"
                            />
                        ) : (
                            <View style={styles.placeholderImage}>
                                <Ionicons name="book-outline" size={60} color="#ccc" />
                            </View>
                        )}
                        <LinearGradient
                            colors={['transparent', 'rgba(0,0,0,0.7)']}
                            style={styles.imageOverlay}
                        />
                        <View style={styles.priceTag}>
                            <Text style={styles.conditionText}>
                                {item.condition === 'new' ? '✨ Yeni Gibi' : item.condition === 'good' ? '👍 İyi' : '👌 İdare Eder'}
                            </Text>
                        </View>
                    </View>

                    <View style={styles.cardBody}>
                        <Text style={styles.bookTitle} numberOfLines={2}>{item.title}</Text>
                        <Text style={styles.bookAuthor}>{item.authors?.join(', ')}</Text>
                        <Text style={styles.description} numberOfLines={2}>
                            {item.description || 'Bu kitap için açıklama girilmemiş. Detaylı bilgi için kullanıcı ile iletişime geçebilirsiniz.'}
                        </Text>
                    </View>
                </TouchableOpacity>

                <View style={styles.actionButtons}>
                    {isRequested ? (
                        <View style={styles.requestedContainer}>
                            <Button
                                mode="contained"
                                disabled={true}
                                style={[styles.requestButton, { backgroundColor: '#43D7B5', flex: 1, marginRight: 8 }]}
                                icon="check"
                                contentStyle={{ flexDirection: 'row-reverse' }}
                            >
                                İstek Gönderildi
                            </Button>
                            <Button
                                mode="outlined"
                                onPress={() => dispatch(cancelTradeRequest(item.id))}
                                style={{ borderColor: '#FF5252' }}
                                textColor="#FF5252"
                            >
                                İptal
                            </Button>
                        </View>
                    ) : (
                        <Button
                            mode="contained"
                            onPress={() => handleRequest(item)}
                            loading={loadingBookId === item.id}
                            disabled={loadingBookId === item.id}
                            style={styles.requestButton}
                            icon={loadingBookId === item.id ? "" : "swap-horizontal"}
                            contentStyle={{ flexDirection: 'row-reverse' }}
                        >
                            {loadingBookId === item.id ? "Gönderiliyor..." : "Takas İste"}
                        </Button>
                    )}
                </View>
            </Surface>
        );
    };

    if (isLoading && !refreshing && books.length === 0) {
        return (
            <View style={[styles.container, styles.center]}>
                <ActivityIndicator size="large" color={theme.colors.primary} />
                <Text style={{ marginTop: 20, color: 'gray' }}>Kitaplar yükleniyor...</Text>
            </View>
        );
    }

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <FlatList
                data={filteredBooks}
                renderItem={renderBookCard}
                keyExtractor={(item) => item.id || Math.random().toString()}
                contentContainerStyle={styles.listContainer}
                ListHeaderComponent={renderHeader}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[theme.colors.primary]} />
                }
                ListEmptyComponent={
                    !isLoading && (
                        <View style={styles.emptyContainer}>
                            <Ionicons name="library-outline" size={80} color="#ccc" />
                            <Text style={styles.emptyText}>Henüz keşfedilecek kitap yok.</Text>
                            <Button onPress={onRefresh} style={{ marginTop: 10 }}>Yenile</Button>
                        </View>
                    )
                }
            />
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F7F7F7',
    },
    center: {
        justifyContent: 'center',
        alignItems: 'center',
    },
    listContainer: {
        paddingBottom: 20,
    },
    headerContainer: {
        padding: 20,
        backgroundColor: '#F7F7F7',
    },
    headerTop: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
    },
    welcomeText: {
        fontSize: 14,
        color: '#757575',
        marginBottom: 4,
    },
    headerTitle: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#1a1a1a',
    },
    notificationButton: {
        padding: 8,
        backgroundColor: 'white',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#EEE',
    },
    badge: {
        position: 'absolute',
        top: -5,
        right: -5,
        minWidth: 18,
        height: 18,
        borderRadius: 9,
        backgroundColor: '#FF5252',
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 4,
        borderWidth: 1.5,
        borderColor: 'white',
    },
    badgeText: {
        color: 'white',
        fontSize: 10,
        fontWeight: 'bold',
    },
    searchBar: {
        elevation: 0,
        backgroundColor: 'white',
        borderWidth: 1,
        borderColor: '#E0E0E0',
        borderRadius: 12,
    },
    searchInput: {
        fontSize: 14,
    },
    categoriesContainer: {
        marginHorizontal: -20,
    },
    categoriesList: {
        paddingHorizontal: 20,
    },
    chip: {
        marginRight: 10,
        backgroundColor: 'white',
        borderWidth: 1,
        borderColor: '#E0E0E0',
    },
    chipText: {
        color: '#666',
    },
    card: {
        marginHorizontal: 20,
        marginBottom: 20,
        backgroundColor: 'white',
        borderRadius: 16,
        overflow: 'hidden',
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 12,
    },
    userInfo: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    userTextContainer: {
        marginLeft: 10,
    },
    username: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#2D3436',
    },
    locationText: {
        fontSize: 12,
        color: '#9E9E9E',
    },
    imageContainer: {
        height: 300,
        backgroundColor: '#F5F5F5',
        position: 'relative',
        justifyContent: 'center',
        alignItems: 'center',
    },
    bookImage: {
        width: '100%',
        height: '100%',
    },
    placeholderImage: {
        justifyContent: 'center',
        alignItems: 'center',
    },
    imageOverlay: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: 80,
    },
    priceTag: {
        position: 'absolute',
        top: 15,
        right: 15,
        backgroundColor: 'rgba(255,255,255,0.9)',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 8,
    },
    conditionText: {
        fontWeight: 'bold',
        fontSize: 12,
        color: '#2D3436',
    },
    cardBody: {
        padding: 16,
    },
    bookTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#2D3436',
        marginBottom: 4,
    },
    bookAuthor: {
        fontSize: 14,
        color: '#636e72',
        marginBottom: 8,
    },
    description: {
        fontSize: 13,
        color: '#757575',
        lineHeight: 18,
        marginBottom: 16,
    },
    actionButtons: {
        padding: 16,
        paddingTop: 0,
    },
    requestedContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    detailButton: {
        flex: 1,
        borderColor: '#E0E0E0',
    },
    requestButton: {
        flex: 1.5,
        backgroundColor: '#6C63FF',
    },
    emptyContainer: {
        alignItems: 'center',
        padding: 40,
        marginTop: 40,
    },
    emptyText: {
        marginTop: 10,
        color: '#999',
        fontSize: 16,
    },
});

export default HomeScreen;
