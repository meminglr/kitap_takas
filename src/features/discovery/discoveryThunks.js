import { createAsyncThunk } from '@reduxjs/toolkit';
import { collection, getDocs, query, where, addDoc, doc, getDoc, setDoc, deleteDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../../firebaseConfig';

export const fetchDiscoveryBooks = createAsyncThunk(
    'discovery/fetchBooks',
    async (_, { rejectWithValue, getState }) => {
        try {
            const { auth } = getState();
            if (!auth.user) throw new Error('User not authenticated');

            const booksQ = query(
                collection(db, 'books'),
                where('status', '==', 'available')
            );

            const booksSnapshot = await getDocs(booksQ);
            const rawBooks = [];
            const ownerIds = new Set();

            booksSnapshot.forEach((doc) => {
                const data = doc.data();
                if (data.ownerId !== auth.user.uid) {
                    rawBooks.push({ id: doc.id, ...data });
                    if (data.ownerId) ownerIds.add(data.ownerId);
                }
            });

            const userPromises = Array.from(ownerIds).map(uid => getDoc(doc(db, 'users', uid)));
            const userSnapshots = await Promise.all(userPromises);
            const userMap = {};

            userSnapshots.forEach(snap => {
                if (snap.exists()) {
                    userMap[snap.id] = snap.data();
                }
            });

            const books = rawBooks.map(book => {
                const ownerData = userMap[book.ownerId];
                return {
                    ...book,
                    ownerAvatar: ownerData?.photoURL || book.ownerAvatar,
                    ownerName: ownerData?.displayName || book.ownerName
                };
            });

            const requestsQ = query(
                collection(db, 'trade_requests'),
                where('senderId', '==', auth.user.uid)
            );
            const requestsSnapshot = await getDocs(requestsQ);
            const sentRequestedBookIds = requestsSnapshot.docs.map(doc => doc.data().requestedBookId);

            const matchesQ = query(
                collection(db, 'matches'),
                where('users', 'array-contains', auth.user.uid),
                where('status', '==', 'active')
            );
            const matchesSnapshot = await getDocs(matchesQ);
            const matchedBookIds = [];
            matchesSnapshot.forEach(doc => {
                const data = doc.data();
                if (data.bookIds) {
                    matchedBookIds.push(...data.bookIds);
                }
            });

            const requestedBookIds = [...new Set([...sentRequestedBookIds, ...matchedBookIds])];

            return { books, requestedBookIds };
        } catch (error) {
            return rejectWithValue(error.message);
        }
    }
);

export const sendTradeRequest = createAsyncThunk(
    'discovery/sendRequest',
    async (book, { rejectWithValue, getState }) => {
        try {
            const { auth } = getState();
            if (!auth.user) throw new Error('User not authenticated');


            const reverseQ = query(
                collection(db, 'trade_requests'),
                where('senderId', '==', book.ownerId),
                where('receiverId', '==', auth.user.uid),
                where('status', '==', 'pending')
            );

            const reverseSnapshot = await getDocs(reverseQ);

            if (!reverseSnapshot.empty) {
                const reverseRequest = reverseSnapshot.docs[0].data();
                const reverseRequestId = reverseSnapshot.docs[0].id;


                const userPairId = [auth.user.uid, book.ownerId].sort().join('_');
                const matchId = `${userPairId}_${Date.now()} `;

                const matchData = {
                    users: [auth.user.uid, book.ownerId],
                    timestamp: new Date().toISOString(),
                    lastMessage: 'Harika! Karşılıklı beğeni ile eşleşme sağlandı! 🎉',
                    bookIds: [book.id, reverseRequest.requestedBookId],
                    booksInvolved: {
                        [book.ownerId]: book.id,
                        [auth.user.uid]: reverseRequest.requestedBookId
                    },
                    booksInvolvedDetails: [
                        {
                            id: book.id,
                            title: book.title,
                            thumbnail: book.thumbnail || null,
                            ownerId: book.ownerId
                        },
                        {
                            id: reverseRequest.requestedBookId,
                            title: reverseRequest.requestedBookTitle,
                            thumbnail: reverseRequest.requestedBookImage || null,
                            ownerId: auth.user.uid
                        }
                    ],
                    status: 'active'
                };

                await setDoc(doc(db, 'matches', matchId), matchData);

                await addDoc(collection(db, 'matches', matchId, 'messages'), {
                    text: 'Karşılıklı beğeni! Takas detaylarını konuşmaya başlayın.',
                    senderId: 'system',
                    createdAt: serverTimestamp(),
                });

                await deleteDoc(doc(db, 'trade_requests', reverseRequestId));

                return { bookId: book.id, isMatch: true, matchId };
            }

            const requestData = {
                senderId: auth.user.uid,
                receiverId: book.ownerId,
                requestedBookId: book.id,
                requestedBookTitle: book.title,
                requestedBookImage: book.thumbnail || null,
                senderName: auth.user.displayName || 'Kullanıcı',
                senderAvatar: auth.user.photoURL || null,
                status: 'pending',
                timestamp: new Date().toISOString()
            };

            await addDoc(collection(db, 'trade_requests'), requestData);

            return { bookId: book.id, isMatch: false };
        } catch (error) {
            return rejectWithValue(error.message);
        }
    }
);

export const fetchIncomingRequests = createAsyncThunk(
    'discovery/fetchIncomingRequests',
    async (_, { rejectWithValue, getState }) => {
        try {
            const { auth } = getState();
            if (!auth.user) throw new Error('User not authenticated');

            const q = query(
                collection(db, 'trade_requests'),
                where('receiverId', '==', auth.user.uid),
                where('status', '==', 'pending')
            );

            const querySnapshot = await getDocs(q);
            const requests = [];
            querySnapshot.forEach(doc => {
                requests.push({ id: doc.id, ...doc.data() });
            });

            return requests;
        } catch (error) {
            return rejectWithValue(error.message);
        }
    }
);

export const acceptTradeRequest = createAsyncThunk(
    'discovery/acceptRequest',
    async ({ requestId, offeredBookId }, { rejectWithValue, getState }) => {
        try {
            const { auth } = getState();
            if (!auth.user) throw new Error('User not authenticated');


            const requestRef = doc(db, 'trade_requests', requestId);
            const requestSnap = await getDoc(requestRef);
            if (!requestSnap.exists()) throw new Error('Request not found');
            const requestData = requestSnap.data();

            if (requestData.status !== 'pending') throw new Error('Request already processed');

            const matchId = [requestData.senderId, auth.user.uid].sort().join('_');
            const matchData = {
                users: [requestData.senderId, auth.user.uid],
                timestamp: new Date().toISOString(),
                lastMessage: 'Takas İsteği Kabul Edildi! 🎉',
                bookIds: [requestData.requestedBookId, offeredBookId],
                booksInvolved: {
                    [auth.user.uid]: offeredBookId,
                    [requestData.senderId]: requestData.requestedBookId
                }
            };

            await setDoc(doc(db, 'matches', matchId), {
                ...matchData,
                booksInvolved: {
                    [auth.user.uid]: requestData.requestedBookId,
                    [requestData.senderId]: offeredBookId
                }
            });

            await updateDoc(requestRef, { status: 'accepted' });

            await addDoc(collection(db, 'matches', matchId, 'messages'), {
                text: 'Takas isteği kabul edildi! Detayları konuşmaya başlayın.',
                senderId: 'system',
                createdAt: serverTimestamp(),
            });

            return requestId;
        } catch (error) {
            return rejectWithValue(error.message);
        }
    }
);
export const fetchOtherUserBooks = createAsyncThunk(
    'discovery/fetchOtherUserBooks',
    async (userId, { rejectWithValue }) => {
        try {
            const q = query(
                collection(db, 'books'),
                where('ownerId', '==', userId),
                where('status', '==', 'available')
            );

            const querySnapshot = await getDocs(q);
            const books = [];
            querySnapshot.forEach(doc => {
                books.push({ id: doc.id, ...doc.data() });
            });

            return books;
        } catch (error) {
            return rejectWithValue(error.message);
        }
    }
);
export const rejectTradeRequest = createAsyncThunk(
    'discovery/rejectRequest',
    async (requestId, { rejectWithValue, getState }) => {
        try {
            const { auth } = getState();
            if (!auth.user) throw new Error('User not authenticated');

            const requestRef = doc(db, 'trade_requests', requestId);
            const requestSnap = await getDoc(requestRef);

            if (requestSnap.exists()) {
                const data = requestSnap.data();
                if (data.receiverId !== auth.user.uid) {
                    throw new Error('Not authorized to reject this request');
                }
                await deleteDoc(requestRef);
            }
            return requestId;
        } catch (error) {
            return rejectWithValue(error.message);
        }
    }
);

export const cancelTradeRequest = createAsyncThunk(
    'discovery/cancelRequest',
    async (bookId, { rejectWithValue, getState }) => {
        try {
            const { auth } = getState();
            if (!auth.user) throw new Error('User not authenticated');

            console.log('CancelSwipe: Searching for pending request for book:', bookId);
            const q = query(
                collection(db, 'trade_requests'),
                where('senderId', '==', auth.user.uid),
                where('requestedBookId', '==', bookId),
                where('status', '==', 'pending')
            );

            const querySnapshot = await getDocs(q);

            if (!querySnapshot.empty) {
                console.log('CancelSwipe: Pending request found. Deleting...');
                const deletePromises = querySnapshot.docs.map(doc => deleteDoc(doc.ref));
                await Promise.all(deletePromises);
                console.log('CancelSwipe: Pending request deleted.');
            } else {
                console.log('CancelSwipe: No pending request. Checking for matches...');
                const matchesQ = query(
                    collection(db, 'matches'),
                    where('bookIds', 'array-contains', bookId),
                    where('status', '==', 'active')
                );
                const matchesSnapshot = await getDocs(matchesQ);
                console.log(`CancelSwipe: Found ${matchesSnapshot.size} potential active matches.`);

                const userMatches = matchesSnapshot.docs.filter(doc =>
                    doc.data().users.includes(auth.user.uid)
                );
                console.log(`CancelSwipe: Found ${userMatches.length} matches belonging to user.`);

                if (userMatches.length > 0) {
                    console.log('CancelSwipe: Cancelling matches...');
                    const updates = userMatches.map(async (docSnap) => {
                        const matchRef = doc(db, 'matches', docSnap.id);
                        await updateDoc(matchRef, {
                            status: 'cancelled',
                            cancelledBy: auth.user.uid,
                            cancelledAt: serverTimestamp()
                        });
                        console.log(`CancelSwipe: Match ${docSnap.id} cancelled.`);
                        await addDoc(collection(db, 'matches', docSnap.id, 'messages'), {
                            text: 'Eşleşme ana sayfadan iptal edildi. Sohbet kapatıldı. ❌',
                            senderId: 'system',
                            createdAt: serverTimestamp(),
                        });
                    });
                    await Promise.all(updates);
                    console.log('CancelSwipe: All matches cancelled.');
                } else {
                    console.log('CancelSwipe: No active matches found for this user/book.');
                }
            }

            return bookId;
        } catch (error) {
            return rejectWithValue(error.message);
        }
    }
);
