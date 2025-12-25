import React, { useEffect } from 'react';
import { View, StyleSheet, FlatList, Alert, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Text, useTheme, Button, Surface, IconButton } from 'react-native-paper';
import { useDispatch, useSelector } from 'react-redux';
import { fetchIncomingRequests, rejectTradeRequest } from '../../features/discovery/discoveryThunks';
import { Ionicons } from '@expo/vector-icons';
import { getWebDAVAuthHeader } from '../../utils/webdav';
import { Image as ExpoImage } from 'expo-image';

const IncomingRequestsScreen = ({ navigation }) => {
    const theme = useTheme();
    const dispatch = useDispatch();
    const { incomingRequests } = useSelector((state) => state.discovery);

    useEffect(() => {
        dispatch(fetchIncomingRequests());
    }, [dispatch]);

    const handleSeeLibrary = (request) => {
        Alert.alert("Bilgi", "Bu özellik yakında eklenecektir.");
    };

    const handleRejectPress = (requestId) => {
        Alert.alert(
            "İsteği Reddet",
            "Bu takas isteğini reddetmek istediğine emin misin?",
            [
                { text: "Vazgeç", style: "cancel" },
                {
                    text: "Reddet",
                    style: "destructive",
                    onPress: () => dispatch(rejectTradeRequest(requestId))
                }
            ]
        );
    };

    const renderRequestItem = ({ item }) => (
        <Surface style={styles.card} elevation={2}>
            <View style={styles.cardHeader}>
                <View style={styles.userInfo}>
                    <View style={{ width: 40, height: 40, borderRadius: 20, overflow: 'hidden' }}>
                        <ExpoImage
                            source={{
                                uri: item.senderAvatar || 'https://ui-avatars.com/api/?name=' + (item.senderName || 'User'),
                                headers: item.senderAvatar ? getWebDAVAuthHeader() : undefined
                            }}
                            style={{ width: 40, height: 40 }}
                            contentFit="cover"
                            cachePolicy="none"
                        />
                    </View>
                    <View style={{ marginLeft: 10 }}>
                        <Text style={styles.username}>{item.senderName}</Text>
                        <Text style={styles.timeText}>{new Date(item.timestamp).toLocaleDateString()}</Text>
                    </View>
                </View>
            </View>

            <View style={styles.contentContainer}>
                <Text style={styles.requestText}>Şu kitabını istiyor:</Text>
                <View style={styles.bookPreview}>
                    {item.requestedBookImage ? (
                        <Image source={{ uri: item.requestedBookImage }} style={styles.bookThumb} />
                    ) : (
                        <View style={[styles.bookThumb, { backgroundColor: '#eee', justifyContent: 'center', alignItems: 'center' }]}>
                            <Ionicons name="book-outline" size={24} color="gray" />
                        </View>
                    )}
                    <Text style={styles.bookTitle}>{item.requestedBookTitle}</Text>
                </View>
            </View>

            <View style={styles.actions}>
                <Button
                    mode="outlined"
                    onPress={() => handleRejectPress(item.id)}
                    style={{ flex: 1, marginRight: 8, borderColor: '#FF5252' }}
                    textColor="#FF5252"
                >
                    Reddet
                </Button>
                <Button
                    mode="contained"
                    onPress={() => handleSeeLibrary(item)}
                    style={{ flex: 1, backgroundColor: '#6C63FF' }}
                    icon="library"
                >
                    Kitaplarına Bak
                </Button>
            </View>
        </Surface>
    );

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <View style={styles.header}>
                <IconButton icon="arrow-left" onPress={() => navigation.goBack()} />
                <Text style={styles.headerTitle}>Gelen İstekler</Text>
            </View>

            <FlatList
                data={incomingRequests}
                renderItem={renderRequestItem}
                keyExtractor={item => item.id}
                contentContainerStyle={{ padding: 16 }}
                ListEmptyComponent={
                    <View style={styles.emptyState}>
                        <Ionicons name="mail-unread-outline" size={60} color="#ccc" />
                        <Text style={{ marginTop: 10, color: 'gray' }}>Henüz gelen bir istek yok.</Text>
                    </View>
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
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 10,
        backgroundColor: 'white',
        elevation: 2,
        height: 60,
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        marginLeft: 10,
    },
    card: {
        backgroundColor: 'white',
        borderRadius: 12,
        padding: 16,
        marginBottom: 16,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 12,
    },
    userInfo: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    username: {
        fontWeight: 'bold',
        fontSize: 16,
    },
    timeText: {
        fontSize: 12,
        color: 'gray',
    },
    contentContainer: {
        backgroundColor: '#F9F9F9',
        padding: 10,
        borderRadius: 8,
        marginBottom: 16,
    },
    requestText: {
        fontSize: 14,
        color: '#555',
        marginBottom: 8,
    },
    bookPreview: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    bookThumb: {
        width: 40,
        height: 60,
        borderRadius: 4,
        marginRight: 10,
    },
    bookTitle: {
        fontWeight: 'bold',
        flex: 1,
        color: '#333',
    },
    actions: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    emptyState: {
        alignItems: 'center',
        marginTop: 50,
    },
});

export default IncomingRequestsScreen;
