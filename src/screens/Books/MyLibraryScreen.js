import React, { useEffect } from 'react';
import { View, FlatList, StyleSheet, Image, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Text, Title, useTheme, Surface, Button, FAB, ActivityIndicator, IconButton } from 'react-native-paper';
import { useDispatch, useSelector } from 'react-redux';
import { fetchUserBooks, deleteUserBook } from '../../features/books/booksThunks';
import { getWebDAVAuthHeader } from '../../utils/webdav';
import { Image as ExpoImage } from 'expo-image';

const MyLibraryScreen = ({ navigation }) => {
    const theme = useTheme();
    const dispatch = useDispatch();
    const { userBooks, isLoading, error } = useSelector((state) => state.books);

    useEffect(() => {
        dispatch(fetchUserBooks());
    }, [dispatch]);

    const handleDelete = (id) => {
        dispatch(deleteUserBook(id));
    };

    const renderItem = ({ item }) => (
        <Surface style={styles.cardContainer} elevation={4}>
            <TouchableOpacity
                onPress={() => navigation.navigate('BookDetail', { book: item })}
                activeOpacity={0.9}
            >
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
                        <View style={[styles.bookImage, styles.placeholderImage]}>
                            <IconButton icon="book-open-variant" size={60} color="#ccc" />
                            <Text style={{ color: '#aaa' }}>Görsel Yok</Text>
                        </View>
                    )}

                    <View style={styles.priceTag}>
                        <Text style={styles.conditionText}>
                            {item.condition === 'new' ? 'Yeni Gibi' : item.condition === 'good' ? 'İyi' : 'İdare Eder'}
                        </Text>
                    </View>
                </View>

                <View style={styles.cardBody}>
                    <Title style={styles.bookTitle} numberOfLines={2}>{item.title}</Title>
                    <Text style={styles.bookAuthor}>{item.authors?.join(', ')}</Text>
                    <Text style={styles.description} numberOfLines={2}>
                        {item.description || 'Açıklama yok.'}
                    </Text>
                </View>
            </TouchableOpacity>

            <View style={styles.actionButtons}>
                <Button
                    mode="contained"
                    onPress={() => handleDelete(item.id)}
                    style={styles.deleteButton}
                    icon="delete"
                    buttonColor={theme.colors.error}
                >
                    Sil
                </Button>
            </View>
        </Surface>
    );

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: '#F7F7F7' }]} edges={['top']}>
            <Title style={styles.header}>Kütüphanem</Title>

            {isLoading && userBooks.length === 0 && !error ? (
                <View style={styles.center}>
                    <ActivityIndicator size="large" color={theme.colors.primary} />
                </View>
            ) : null}

            {error && (
                <Text style={{ textAlign: 'center', color: 'red', margin: 20 }}>Hata: {error}</Text>
            )}

            {!isLoading && !error && (
                <FlatList
                    data={userBooks}
                    renderItem={renderItem}
                    keyExtractor={(item) => item.id}
                    contentContainerStyle={styles.list}
                    ListEmptyComponent={
                        <View style={styles.emptyContainer}>
                            <IconButton icon="book-plus-outline" size={60} color="#ccc" />
                            <Text style={styles.emptyText}>Henüz kitap eklemediniz.</Text>
                            <Text style={{ color: 'gray', fontSize: 12 }}>+ butonuna basarak ekleyin.</Text>
                        </View>
                    }
                />
            )}

            <FAB
                style={[styles.fab, { backgroundColor: theme.colors.primary }]}
                icon="plus"
                color="white"
                onPress={() => navigation.navigate('AddBook')}
            />
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        fontSize: 28,
        fontWeight: 'bold',
        margin: 20,
        color: '#1a1a1a',
    },
    list: {
        padding: 15,
        paddingBottom: 80,
    },
    center: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center'
    },

    cardContainer: {
        borderRadius: 15,
        backgroundColor: '#fff',
        marginBottom: 20,
        overflow: 'hidden',
    },
    imageContainer: {
        height: 250,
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
        marginBottom: 10,
    },
    actionButtons: {
        padding: 16,
        paddingTop: 0,
    },
    deleteButton: {
        borderRadius: 8,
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
        marginBottom: 5,
    },
    fab: {
        position: 'absolute',
        margin: 16,
        right: 0,
        bottom: 0,
    },
});

export default MyLibraryScreen;
