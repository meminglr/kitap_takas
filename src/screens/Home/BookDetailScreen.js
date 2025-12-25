import React, { useState } from 'react';
import { View, StyleSheet, Image, ScrollView, Dimensions, TouchableOpacity } from 'react-native';
import { Text, Title, Button, Avatar, Surface, useTheme } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { useDispatch, useSelector } from 'react-redux';
import { sendTradeRequest, cancelTradeRequest } from '../../features/discovery/discoveryThunks';
import { getWebDAVAuthHeader } from '../../utils/webdav';
import { Image as ExpoImage } from 'expo-image';

const { width } = Dimensions.get('window');

const BookDetailScreen = ({ route, navigation }) => {
    const { book } = route.params;
    const theme = useTheme();
    const dispatch = useDispatch();
    const { requestedBookIds } = useSelector((state) => state.discovery);
    const { auth } = useSelector((state) => state);
    const isRequested = requestedBookIds.includes(book.id);
    const isOwner = auth.user?.uid === book.ownerId;

    const handleRequestTrade = () => {
        if (isRequested) {
            dispatch(cancelTradeRequest(book.id));
        } else {
            dispatch(sendTradeRequest(book));
        }
    };

    return (
        <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 40 }}>
            <View style={styles.imageContainer}>
                {book.thumbnail ? (
                    <ExpoImage
                        source={{
                            uri: book.thumbnail,
                            headers: getWebDAVAuthHeader()
                        }}
                        style={styles.bookImage}
                        contentFit="contain"
                        cachePolicy="none"
                    />
                ) : (
                    <View style={styles.placeholderContainer}>
                        <Ionicons name="book-outline" size={100} color="#ccc" />
                    </View>
                )}
                <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
                    <Ionicons name="arrow-back" size={24} color={theme.colors.text} />
                </TouchableOpacity>
            </View>

            <Surface style={styles.contentContainer} elevation={4}>
                <View style={styles.header}>
                    <Title style={styles.title}>{book.title}</Title>
                    <Text style={styles.author}>{book.authors?.join(', ')}</Text>

                    <View style={styles.conditionContainer}>
                        <Ionicons name="star" size={16} color="#FFD700" />
                        <Text style={styles.conditionText}>
                            {book.condition === 'new' ? 'Yeni Gibi' : book.condition === 'good' ? 'İyi Durumda' : 'İdare Eder'}
                        </Text>
                    </View>
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Kitap Sahibi</Text>
                    <View style={styles.ownerCard}>
                        <View style={{ borderRadius: 25, overflow: 'hidden', marginRight: 15 }}>
                            <ExpoImage
                                style={{ width: 50, height: 50 }}
                                source={{
                                    uri: book.ownerAvatar || 'https://ui-avatars.com/api/?name=' + (book.ownerName || 'User'),
                                    headers: book.ownerAvatar ? getWebDAVAuthHeader() : undefined
                                }}
                                contentFit="cover"
                                cachePolicy="none"
                            />
                        </View>
                        <View style={styles.ownerInfo}>
                            <Text style={styles.ownerName}>{book.ownerName || 'Bilinmeyen Kullanıcı'}</Text>
                        </View>
                        <Button mode="text" onPress={() => { }}>Profil</Button>
                    </View>
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Açıklama</Text>
                    <Text style={styles.description}>
                        {book.description || 'Bu kitap için henüz bir açıklama girilmemiş.'}
                    </Text>
                </View>

                < View style={styles.actionContainer} >
                    {
                        isOwner ? (
                            <Button
                                mode="outlined"
                                disabled
                                style={[styles.actionButton, { borderColor: theme.colors.primary }]}
                                icon="account-check"
                                textColor={theme.colors.primary}
                            >
                                Bu Sizin Kitabınız
                            </Button >
                        ) : (
                            <>
                                {isRequested ? (
                                    <View style={styles.requestedContainer}>
                                        <Button
                                            mode="contained"
                                            disabled={true}
                                            style={[styles.actionButton, { backgroundColor: '#43D7B5', flex: 1, marginRight: 8 }]}
                                            icon="check"
                                            contentStyle={{ height: 50, flexDirection: 'row-reverse' }}
                                            labelStyle={{ fontSize: 16 }}
                                        >
                                            İstek Gönderildi
                                        </Button>
                                        <Button
                                            mode="outlined"
                                            onPress={handleRequestTrade}
                                            style={[styles.actionButton, { borderColor: '#FF5252' }]}
                                            textColor="#FF5252"
                                            contentStyle={{ height: 50 }}
                                            labelStyle={{ fontSize: 16 }}
                                        >
                                            İptal
                                        </Button>
                                    </View>
                                ) : (
                                    <Button
                                        mode="contained"
                                        onPress={handleRequestTrade}
                                        style={[styles.actionButton, { backgroundColor: '#6C63FF' }]}
                                        icon="swap-horizontal"
                                        contentStyle={{ height: 50, flexDirection: 'row-reverse' }}
                                        labelStyle={{ fontSize: 16 }}
                                    >
                                        Takas İste
                                    </Button>
                                )}

                            </>
                        )}
                </View >

            </Surface >
        </ScrollView >
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F5F5F5',
    },
    imageContainer: {
        width: '100%',
        height: 350,
        backgroundColor: '#EFEFEF',
        justifyContent: 'center',
        alignItems: 'center',
        paddingTop: 40,
    },
    bookImage: {
        width: 200,
        height: 300,
        borderRadius: 8,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.3,
        shadowRadius: 20,
    },
    placeholderContainer: {
        width: 200,
        height: 300,
        backgroundColor: 'white',
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 8,
    },
    backButton: {
        position: 'absolute',
        top: 50,
        left: 20,
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'white',
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 5,
    },
    contentContainer: {
        flex: 1,
        marginTop: -30,
        borderTopLeftRadius: 30,
        borderTopRightRadius: 30,
        backgroundColor: 'white',
        paddingHorizontal: 25,
        paddingTop: 30,
        paddingBottom: 40,
    },
    header: {
        marginBottom: 25,
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#2D3436',
    },
    author: {
        fontSize: 18,
        color: '#636e72',
        marginTop: 5,
    },
    conditionContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 10,
        backgroundColor: '#FFF9C4',
        paddingHorizontal: 10,
        paddingVertical: 4,
        alignSelf: 'flex-start',
        borderRadius: 12,
    },
    conditionText: {
        marginLeft: 5,
        color: '#FBC02D',
        fontWeight: 'bold',
    },
    section: {
        marginBottom: 25,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#2D3436',
        marginBottom: 10,
    },
    ownerCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F9F9FB',
        padding: 15,
        borderRadius: 12,
    },
    ownerInfo: {
        flex: 1,
    },
    ownerName: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#2D3436',
    },
    ownerLocation: {
        fontSize: 13,
        color: '#B2B2B2',
    },
    description: {
        fontSize: 15,
        color: '#636e72',
        lineHeight: 24,
    },
    actionContainer: {
        gap: 15,
        marginTop: 10,
    },
    actionButton: {
        borderRadius: 12,
        borderColor: '#E0E0E0',
    },
    disabledButton: {
        backgroundColor: '#43D7B5',
    },
    requestedContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
});

export default BookDetailScreen;
