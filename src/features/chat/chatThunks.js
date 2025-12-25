import { createAsyncThunk } from '@reduxjs/toolkit';
import { collection, query, where, getDocs, orderBy, onSnapshot, addDoc, updateDoc, doc, serverTimestamp, increment, getDoc, arrayUnion } from 'firebase/firestore';
import { db, auth } from '../../firebaseConfig';
import { fetchUserBooks } from '../books/booksThunks';


export const fetchMatches = createAsyncThunk(
    'chat/fetchMatches',
    async (_, { rejectWithValue, getState }) => {
        try {
            const { auth } = getState();
            if (!auth.user) throw new Error('User not authenticated');

            const q = query(
                collection(db, 'matches'),
                where('users', 'array-contains', auth.user.uid)
            );

            const querySnapshot = await getDocs(q);
            const matches = [];

            for (const docSnapshot of querySnapshot.docs) {
                const data = docSnapshot.data();
                const otherUserId = data.users.find(id => id !== auth.user.uid);

                let otherUserName = 'Kullanıcı';
                let otherUserPhoto = null;

                const userDoc = await getDocs(query(collection(db, 'users'), where('uid', '==', otherUserId)));
                if (!userDoc.empty) {
                    const userData = userDoc.docs[0].data();
                    otherUserName = userData.displayName;
                    otherUserPhoto = userData.photoURL;
                }

                matches.push({
                    id: docSnapshot.id,
                    ...data,
                    otherUser: {
                        id: otherUserId,
                        name: otherUserName,
                        photoURL: otherUserPhoto
                    }
                });
            }
            return matches.sort((a, b) => (b.lastMessageTimestamp?.seconds || 0) - (a.lastMessageTimestamp?.seconds || 0));

        } catch (error) {
            return rejectWithValue(error.message);
        }
    }
);


export const sendMessage = createAsyncThunk(
    'chat/sendMessage',
    async ({ matchId, text }, { rejectWithValue, getState }) => {
        try {
            const { auth } = getState();
            if (!auth.user) throw new Error('User not authenticated');

            await addDoc(collection(db, 'matches', matchId, 'messages'), {
                text,
                senderId: auth.user.uid,
                createdAt: serverTimestamp(),
            });

            await updateDoc(doc(db, 'matches', matchId), {
                lastMessage: text,
                lastMessageTimestamp: serverTimestamp(),
            });

            return { matchId, text, createdAt: new Date().toISOString() };
        } catch (error) {
            return rejectWithValue(error.message);
        }
    }
);

export const completeTrade = createAsyncThunk(
    'chat/completeTrade',
    async ({ matchId }, { rejectWithValue, getState, dispatch }) => {
        try {
            const { auth } = getState();
            if (!auth.user) throw new Error('User not authenticated');

            const matchRef = doc(db, 'matches', matchId);
            const matchSnap = await getDoc(matchRef);

            if (!matchSnap.exists()) throw new Error("Match not found");

            const matchData = matchSnap.data();
            const currentVotes = matchData.completionVotes || [];

            if (currentVotes.includes(auth.user.uid)) {
                return {
                    matchId,
                    status: matchData.status,
                    completionVotes: currentVotes
                };
            }

            const newVotes = [...currentVotes, auth.user.uid];

            if (newVotes.length >= 2) {

                await updateDoc(matchRef, {
                    completionVotes: arrayUnion(auth.user.uid),
                    status: 'completed',
                    completedAt: serverTimestamp()
                });

                if (matchData.bookIds && Array.isArray(matchData.bookIds)) {
                    const updates = matchData.bookIds.map(bookId =>
                        updateDoc(doc(db, 'books', bookId), { status: 'swapped' })
                    );
                    await Promise.all(updates);
                }

                if (matchData.users && matchData.users.length === 2) {
                    const user1Ref = doc(db, 'users', matchData.users[0]);
                    const user2Ref = doc(db, 'users', matchData.users[1]);

                    await updateDoc(user1Ref, { successfulSwaps: increment(1) });
                    await updateDoc(user2Ref, { successfulSwaps: increment(1) });
                }

                dispatch(fetchUserBooks());

                return { matchId, status: 'completed', completionVotes: newVotes };

            } else {

                await updateDoc(matchRef, {
                    completionVotes: arrayUnion(auth.user.uid)
                });

                return { matchId, status: 'active', completionVotes: newVotes };
            }

        } catch (error) {
            return rejectWithValue(error.message);
        }
    }
);

export const cancelMatch = createAsyncThunk(
    'chat/cancelMatch',
    async ({ matchId }, { rejectWithValue, getState }) => {
        try {
            const { auth } = getState();
            if (!auth.user) throw new Error('User not authenticated');

            const matchRef = doc(db, 'matches', matchId);

            await updateDoc(matchRef, {
                status: 'cancelled',
                cancelledBy: auth.user.uid,
                cancelledAt: serverTimestamp()
            });

            await addDoc(collection(db, 'matches', matchId, 'messages'), {
                text: 'Eşleşme iptal edildi. Sohbet kapatıldı. ❌',
                senderId: 'system',
                createdAt: serverTimestamp(),
            });

            return { matchId };
        } catch (error) {
            return rejectWithValue(error.message);
        }
    }
);

export const rateUser = createAsyncThunk(
    'chat/rateUser',
    async ({ otherUserId, rating, matchId }, { rejectWithValue, getState }) => {
        try {
            const { auth } = getState();
            if (!auth.user) throw new Error('User not authenticated');

            const userRef = doc(db, 'users', otherUserId);
            const matchRef = doc(db, 'matches', matchId);

            await updateDoc(userRef, {
                ratingSum: increment(rating),
                ratingCount: increment(1),
            });

            await updateDoc(matchRef, {
                ratedBy: arrayUnion(auth.user.uid)
            });

            return { success: true, matchId };
        } catch (error) {
            return rejectWithValue(error.message);
        }
    }
);
