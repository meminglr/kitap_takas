import React, { useEffect, useState, useRef } from 'react';
import { View, FlatList, StyleSheet, KeyboardAvoidingView, Platform, TextInput, Modal, Alert } from 'react-native';
import { useTheme, Text, IconButton, Avatar, Button, Title } from 'react-native-paper';
import { useDispatch, useSelector } from 'react-redux';
import { sendMessage, completeTrade, rateUser, cancelMatch } from '../../features/chat/chatThunks';
import { collection, query, orderBy, onSnapshot, doc } from 'firebase/firestore';
import { db } from '../../firebaseConfig';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';


const StarRating = ({ rating, onRate, theme }) => {
    return (
        <View style={{ flexDirection: 'row', justifyContent: 'center', marginVertical: 10 }}>
            {[1, 2, 3, 4, 5].map((star) => (
                <IconButton
                    key={star}
                    icon={star <= rating ? "star" : "star-outline"}
                    color={theme.colors.secondary}
                    size={30}
                    onPress={() => onRate(star)}
                    style={{ margin: 0 }}
                />
            ))}
        </View>
    );
};

const ChatScreen = ({ route, navigation }) => {
    const { matchId, otherUserName, otherUserId, booksInvolvedDetails: initialBooksDetails } = route.params;
    const theme = useTheme();
    const dispatch = useDispatch();
    const { user } = useSelector((state) => state.auth);

    const [messages, setLocalMessages] = useState([]);
    const [inputText, setInputText] = useState('');
    const [matchStatus, setMatchStatus] = useState('active');
    const [completionVotes, setCompletionVotes] = useState([]);
    const [ratingModalVisible, setRatingModalVisible] = useState(false);
    const [userRating, setUserRating] = useState(5);
    const [booksInfo, setBooksInfo] = useState(initialBooksDetails || []);

    const flatListRef = useRef();

    useEffect(() => {
        const matchRef = doc(db, 'matches', matchId);
        const unsubMatch = onSnapshot(matchRef, (docSnap) => {
            if (docSnap.exists()) {
                const data = docSnap.data();
                if (data.status) setMatchStatus(data.status);
                if (data.completionVotes) setCompletionVotes(data.completionVotes);
                if (data.booksInvolvedDetails) setBooksInfo(data.booksInvolvedDetails);

                const alreadyRated = data.ratedBy && data.ratedBy.includes(user.uid);

                if (data.status === 'completed' && !alreadyRated) {
                    setRatingModalVisible(true);
                }
            }
        });
        return () => unsubMatch();
    }, [matchId, user.uid]);

    useEffect(() => {
        const messagesRef = collection(db, 'matches', matchId, 'messages');
        const q = query(messagesRef, orderBy('createdAt', 'desc'));

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const fetchedMessages = snapshot.docs.map(doc => ({
                _id: doc.id,
                ...doc.data(),
                createdAt: doc.data().createdAt?.toDate()
            }));
            setLocalMessages(fetchedMessages);
        });

        return () => unsubscribe();
    }, [matchId]);

    const handleSend = () => {
        if (inputText.trim().length === 0) return;
        dispatch(sendMessage({ matchId, text: inputText }));
        setInputText('');
    };

    const handleCompleteTrade = () => {
        dispatch(completeTrade({ matchId }));

    };

    const handleCancelMatch = () => {
        Alert.alert(
            "Takası İptal Et",
            "Bu eşleşmeyi iptal etmek istediğine emin misin? Sohbet kapatılacak.",
            [
                { text: "Vazgeç", style: "cancel" },
                {
                    text: "Evet, İptal Et",
                    style: "destructive",
                    onPress: () => dispatch(cancelMatch({ matchId }))
                }
            ]
        );
    };

    const handleSubmitRating = () => {
        dispatch(rateUser({ otherUserId, rating: userRating, matchId }));
        setRatingModalVisible(false);
        navigation.goBack();
    };

    const renderMessage = ({ item }) => {
        const isMyMessage = item.senderId === user.uid;
        return (
            <View style={[
                styles.bubbleContainer,
                isMyMessage ? styles.myMessageContainer : styles.theirMessageContainer
            ]}>
                <View style={[
                    styles.bubble,
                    isMyMessage ? { backgroundColor: theme.colors.primary } : { backgroundColor: '#E0E0E0' }
                ]}>
                    <Text style={{ color: isMyMessage ? 'white' : 'black' }}>{item.text}</Text>
                </View>
            </View>
        );
    };

    const renderTradeInfo = () => {
        if (!booksInfo || booksInfo.length === 0) return null;
        return (
            <View style={styles.tradeInfoContainer}>
                <Text style={styles.tradeInfoText}>
                    📚 {booksInfo.map(b => b.title).join(' ↔️ ')}
                </Text>
            </View>
        );
    };

    const hasIVoted = completionVotes.includes(user?.uid);

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]} edges={['top', 'bottom']}>
            <View style={styles.header}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <IconButton icon="arrow-left" onPress={() => navigation.goBack()} />
                    <View>
                        <Text style={{ fontSize: 18, fontWeight: 'bold' }}>{otherUserName}</Text>
                        {matchStatus === 'completed' && <Text style={{ fontSize: 10, color: theme.colors.accent }}>Takas Tamamlandı ✅</Text>}
                        {matchStatus === 'cancelled' && <Text style={{ fontSize: 10, color: '#FF5252' }}>Takas İptal Edildi ❌</Text>}
                    </View>
                </View>

                {matchStatus === 'active' && (
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <IconButton
                            icon="close-circle"
                            color={theme.colors.error}
                            size={30}
                            onPress={handleCancelMatch}
                            style={{ margin: 0 }}
                        />
                        <IconButton
                            icon="check-circle"
                            color={hasIVoted ? 'gray' : theme.colors.accent}
                            size={30}
                            onPress={handleCompleteTrade}
                            disabled={hasIVoted}
                            style={{ margin: 0, marginLeft: 8 }}
                        />
                    </View>
                )}
            </View>

            {renderTradeInfo()}

            <FlatList
                ref={flatListRef}
                data={messages}
                renderItem={renderMessage}
                keyExtractor={item => item._id}
                inverted
                contentContainerStyle={styles.listContent}
            />

            {matchStatus === 'active' ? (
                <KeyboardAvoidingView
                    behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                    keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
                >
                    <View style={styles.inputContainer}>
                        <TextInput
                            style={styles.input}
                            placeholder="Mesaj yazın..."
                            value={inputText}
                            onChangeText={setInputText}
                            multiline
                        />
                        <IconButton
                            icon="send"
                            color={theme.colors.primary}
                            size={28}
                            onPress={handleSend}
                            disabled={!inputText.trim()}
                        />
                    </View>
                </KeyboardAvoidingView>
            ) : (
                <View style={[styles.completedBanner, matchStatus === 'cancelled' && { backgroundColor: '#FF8A80' }]}>
                    <Text style={{ color: 'white', fontWeight: 'bold' }}>
                        {matchStatus === 'cancelled' ? 'Bu eşleşme iptal edildi.' : 'Bu sohbet takas tamamlandığı için kapanmıştır.'}
                    </Text>
                </View>
            )}

            <Modal visible={ratingModalVisible} transparent={true} animationType="slide">
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <Ionicons name="checkmark-circle" size={60} color={theme.colors.accent} />
                        <Title style={{ marginTop: 10, marginBottom: 5 }}>Takas Başarılı!</Title>
                        <Text style={{ textAlign: 'center', color: 'gray', marginBottom: 20 }}>
                            {otherUserName} ile takası tamamladın. Deneyimini puanla:
                        </Text>

                        <StarRating rating={userRating} onRate={setUserRating} theme={theme} />

                        <Button
                            mode="contained"
                            onPress={handleSubmitRating}
                            style={{ marginTop: 20, width: '100%', backgroundColor: theme.colors.primary }}
                        >
                            Puanla ve Bitir
                        </Button>
                    </View>
                </View>
            </Modal>

        </SafeAreaView >
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 10,
        height: 60,
        backgroundColor: '#fff',
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
    },
    listContent: {
        paddingHorizontal: 10,
        paddingBottom: 20,
    },
    bubbleContainer: {
        marginVertical: 5,
        alignItems: 'flex-start',
    },
    myMessageContainer: {
        alignItems: 'flex-end',
    },
    theirMessageContainer: {
        alignItems: 'flex-start',
    },
    bubble: {
        padding: 10,
        borderRadius: 15,
        maxWidth: '80%',
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 10,
        backgroundColor: 'white',
        borderTopWidth: 1,
        borderTopColor: '#ddd',
    },
    input: {
        flex: 1,
        minHeight: 40,
        maxHeight: 100,
        backgroundColor: '#f0f0f0',
        borderRadius: 20,
        paddingHorizontal: 15,
        paddingVertical: 10,
        fontSize: 16,
    },
    completedBanner: {
        backgroundColor: 'gray',
        padding: 15,
        alignItems: 'center',
        justifyContent: 'center'
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    modalContent: {
        width: '80%',
        backgroundColor: 'white',
        borderRadius: 20,
        padding: 30,
        alignItems: 'center',
        elevation: 5
    },
    tradeInfoContainer: {
        backgroundColor: '#E8F5E9',
        padding: 8,
        alignItems: 'center',
        borderBottomWidth: 1,
        borderBottomColor: '#C8E6C9'
    },
    tradeInfoText: {
        fontSize: 12,
        color: '#2E7D32',
        fontWeight: 'bold'
    },
});

export default ChatScreen;
