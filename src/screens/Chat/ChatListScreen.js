import React, { useEffect } from 'react';
import { View, FlatList, StyleSheet, TouchableOpacity } from 'react-native';
import { useTheme, Text, Avatar, List, Divider, ActivityIndicator } from 'react-native-paper';
import { useDispatch, useSelector } from 'react-redux';
import { fetchMatches } from '../../features/chat/chatThunks';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getWebDAVAuthHeader } from '../../utils/webdav';
import { Image as ExpoImage } from 'expo-image';

const ChatListScreen = ({ navigation }) => {
    const theme = useTheme();
    const dispatch = useDispatch();
    const { matches, isLoading } = useSelector((state) => state.chat);

    const sortedMatches = React.useMemo(() => {
        return [...matches].sort((a, b) => {
            const timeA = a.lastMessageTimestamp?.seconds || 0;
            const timeB = b.lastMessageTimestamp?.seconds || 0;
            return timeB - timeA;
        });
    }, [matches]);

    useEffect(() => {
        const unsubscribe = navigation.addListener('focus', () => {
            dispatch(fetchMatches());
        });
        return unsubscribe;
    }, [dispatch, navigation]);

    const renderItem = ({ item }) => {
        const booksText = item.booksInvolvedDetails
            ? item.booksInvolvedDetails.map(b => b.title).join(' ↔️ ')
            : 'Takas Detayı';

        return (
            <TouchableOpacity
                onPress={() => navigation.navigate('ChatDetails', {
                    matchId: item.id,
                    otherUserName: item.otherUser?.name || 'Kullanıcı',
                    otherUserId: item.otherUser?.id,
                    booksInvolvedDetails: item.booksInvolvedDetails
                })}
            >
                <List.Item
                    title={item.otherUser?.name || 'Kullanıcı'}
                    description={() => (
                        <View>
                            <Text style={{ fontWeight: 'bold', color: theme.colors.primary, marginBottom: 2 }}>
                                📚 {booksText}
                            </Text>
                            <Text numberOfLines={1} style={{ color: 'gray' }}>
                                {item.lastMessage || 'Sohbet Başlatın'}
                            </Text>
                        </View>
                    )}
                    left={props =>
                        item.otherUser?.photoURL ? (
                            <View style={{ width: 50, height: 50, borderRadius: 25, overflow: 'hidden', marginLeft: 15 }}>
                                <ExpoImage
                                    source={{
                                        uri: item.otherUser.photoURL,
                                        headers: getWebDAVAuthHeader()
                                    }}
                                    style={{ width: 50, height: 50 }}
                                    contentFit="cover"
                                    cachePolicy="none"
                                />
                            </View>
                        ) : (
                            <Avatar.Text {...props} size={50} label={item.otherUser?.name?.charAt(0).toUpperCase() || '?'} />
                        )
                    }
                    right={props => <Text {...props} style={{ fontSize: 10, color: 'gray', alignSelf: 'center' }}>


                    </Text>}
                    titleStyle={{ fontWeight: 'bold' }}
                    style={styles.item}
                />
                <Divider />
            </TouchableOpacity>
        );
    };

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]} edges={['top']}>
            <Text style={styles.header}>Sohbetler</Text>
            {isLoading && matches.length === 0 ? (
                <View style={styles.center}>
                    <ActivityIndicator size="large" />
                </View>
            ) : (
                <FlatList
                    data={sortedMatches}
                    renderItem={renderItem}
                    keyExtractor={(item) => item.id}
                    ListEmptyComponent={
                        <View style={styles.center}>
                            <Text style={{ color: 'gray', marginTop: 50 }}>Henüz hiç eşleşmeniz yok.</Text>
                            <Text style={{ color: 'gray' }}>Keşfet sayfasından kitapları beğenmeye başlayın!</Text>
                        </View>
                    }
                />
            )}
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        fontSize: 24,
        fontWeight: 'bold',
        padding: 20,
        paddingBottom: 10,
    },
    center: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 20,
    },
    item: {
        backgroundColor: 'white',
        paddingVertical: 10,
    }
});

export default ChatListScreen;
