import { createAsyncThunk } from '@reduxjs/toolkit';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { auth, db } from '../../firebaseConfig';
import { setDoc, doc, updateDoc, getDoc } from 'firebase/firestore';

export const loginUser = createAsyncThunk(
  'auth/login',
  async ({ email, password }, { rejectWithValue }) => {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      const userRef = doc(db, 'users', user.uid);
      const userSnap = await getDoc(userRef);
      let userData = {};
      if (userSnap.exists()) {
        userData = userSnap.data();
      }

      return {
        uid: user.uid,
        email: user.email,
        displayName: user.displayName,
        photoURL: user.photoURL,

        bio: userData.bio || '',
        ratingSum: userData.ratingSum || 0,
        ratingCount: userData.ratingCount || 0,
        successfulSwaps: userData.successfulSwaps || 0,
      };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const registerUser = createAsyncThunk(
  'auth/register',
  async ({ name, email, password }, { rejectWithValue }) => {
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      await updateProfile(user, { displayName: name });

      await setDoc(doc(db, 'users', user.uid), {
        uid: user.uid,
        displayName: name,
        email: email,
        photoURL: null,
        reputation: 0,
        createdAt: new Date().toISOString(),
      });

      return {
        uid: user.uid,
        email: user.email,
        displayName: name,
        photoURL: null,
      };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const fetchUserProfile = createAsyncThunk(
  'auth/fetchProfile',
  async (_, { rejectWithValue, getState }) => {
    try {
      const { auth: { user } } = getState();
      if (!user) throw new Error('User not authenticated');

      const userRef = doc(db, 'users', user.uid);
      const userSnap = await getDoc(userRef);

      if (!userSnap.exists()) throw new Error('User data not found');

      const userData = userSnap.data();

      return {
        ...user,
        bio: userData.bio || '',
        ratingSum: userData.ratingSum || 0,
        ratingCount: userData.ratingCount || 0,
        successfulSwaps: userData.successfulSwaps || 0,
      };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const updateUserProfile = createAsyncThunk(
  'auth/updateProfile',
  async ({ displayName, bio, photoURL }, { rejectWithValue, getState }) => {
    try {
      const { auth: { user } } = getState();
      if (!user) throw new Error('User not authenticated');

      const updates = {};
      if (displayName) updates.displayName = displayName;
      if (bio) updates.bio = bio;
      if (photoURL) updates.photoURL = photoURL;

      const userRef = doc(db, 'users', user.uid);
      await updateDoc(userRef, updates);

      if (displayName || photoURL) {
        await updateProfile(auth.currentUser, {
          displayName: displayName || auth.currentUser.displayName,
          photoURL: photoURL || auth.currentUser.photoURL
        });
      }

      return { ...user, ...updates };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const logoutUser = createAsyncThunk('auth/logout', async (_, { rejectWithValue }) => {
  try {
    await signOut(auth);
    return null;
  } catch (error) {
    return rejectWithValue(error.message);
  }
});
