import { createAsyncThunk } from '@reduxjs/toolkit';
import { collection, addDoc, getDocs, query, where, orderBy, deleteDoc, doc } from 'firebase/firestore';
import { db } from '../../firebaseConfig';
import { searchBooksByTitle } from '../../services/googleBooks';

export const addUserBook = createAsyncThunk(
    'books/add',
    async (bookData, { rejectWithValue, getState }) => {
        try {
            const { auth } = getState();
            if (!auth.user) throw new Error('User not authenticated');

            const docRef = await addDoc(collection(db, 'books'), {
                ...bookData,
                ownerId: auth.user.uid,
                ownerName: auth.user.displayName,
                status: 'available',
                createdAt: new Date().toISOString(),
            });

            return { id: docRef.id, ...bookData };
        } catch (error) {
            return rejectWithValue(error.message);
        }
    }
);

export const fetchUserBooks = createAsyncThunk(
    'books/fetchUserBooks',
    async (_, { rejectWithValue, getState }) => {
        try {
            const { auth } = getState();
            if (!auth.user) throw new Error('User not authenticated');

            const q = query(
                collection(db, 'books'),
                where('ownerId', '==', auth.user.uid)
            );

            const querySnapshot = await getDocs(q);
            const books = [];
            querySnapshot.forEach((doc) => {
                const data = doc.data();
                if (data.status === 'available') {
                    books.push({ id: doc.id, ...data });
                }
            });
            return books;
        } catch (error) {
            return rejectWithValue(error.message);
        }
    }
);

export const searchGoogleBooks = createAsyncThunk(
    'books/searchGoogle',
    async (query, { rejectWithValue }) => {
        try {
            const books = await searchBooksByTitle(query);
            return books.map((book) => ({
                id: book.id,
                title: book.volumeInfo.title,
                authors: book.volumeInfo.authors || [],
                description: book.volumeInfo.description,
                thumbnail: book.volumeInfo.imageLinks?.thumbnail,
                isbn: book.volumeInfo.industryIdentifiers?.[0]?.identifier,
            }));
        } catch (error) {
            return rejectWithValue(error.message);
        }
    }
);

export const deleteUserBook = createAsyncThunk(
    'books/delete',
    async (bookId, { rejectWithValue }) => {
        try {
            await deleteDoc(doc(db, 'books', bookId));
            return bookId;
        } catch (error) {
            return rejectWithValue(error.message);
        }
    }
);
