import { createSlice } from '@reduxjs/toolkit';

import { addUserBook, fetchUserBooks, searchGoogleBooks, deleteUserBook } from './booksThunks';

const initialState = {
    userBooks: [],
    searchResults: [],
    isLoading: false,
    isAddingBook: false,
    isSearchingBook: false,
    error: null,
};

const booksSlice = createSlice({
    name: 'books',
    initialState,
    reducers: {
        clearSearchResults: (state) => {
            state.searchResults = [];
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(addUserBook.pending, (state) => {
                state.isAddingBook = true;
            })
            .addCase(addUserBook.fulfilled, (state, action) => {
                state.isAddingBook = false;
                state.userBooks.push(action.payload);
            })
            .addCase(addUserBook.rejected, (state, action) => {
                state.isAddingBook = false;
                state.error = action.payload;
            })
            .addCase(fetchUserBooks.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(fetchUserBooks.fulfilled, (state, action) => {
                state.isLoading = false;
                state.userBooks = action.payload;
            })
            .addCase(fetchUserBooks.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload;
            })
            .addCase(searchGoogleBooks.pending, (state) => {
                state.isSearchingBook = true;
            })
            .addCase(searchGoogleBooks.fulfilled, (state, action) => {
                state.isSearchingBook = false;
                state.searchResults = action.payload;
            })
            .addCase(searchGoogleBooks.rejected, (state, action) => {
                state.isSearchingBook = false;
                state.error = action.payload;
            })
            .addCase(deleteUserBook.fulfilled, (state, action) => {
                state.userBooks = state.userBooks.filter(book => book.id !== action.payload);
            });
    },
});

export const { clearSearchResults } = booksSlice.actions;
export default booksSlice.reducer;
