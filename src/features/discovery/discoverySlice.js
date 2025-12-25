import { createSlice } from '@reduxjs/toolkit';
import { fetchDiscoveryBooks, sendTradeRequest, cancelTradeRequest, fetchIncomingRequests, acceptTradeRequest, rejectTradeRequest } from './discoveryThunks';

const initialState = {
    books: [],
    incomingRequests: [],
    incomingRequestsCount: 0,
    unreadMatchesCount: 0,
    isLoading: false,
    error: null,
    match: null,
    requestedBookIds: [],
};

const discoverySlice = createSlice({
    name: 'discovery',
    initialState,
    reducers: {
        resetMatch: (state) => {
            state.match = null;
        },
        setIncomingRequestsCount: (state, action) => {
            state.incomingRequestsCount = action.payload;
        },
        setUnreadMatchesCount: (state, action) => {
            state.unreadMatchesCount = action.payload;
        },
    },
    extraReducers: (builder) => {
        builder

            .addCase(fetchDiscoveryBooks.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(fetchDiscoveryBooks.fulfilled, (state, action) => {
                state.isLoading = false;
                state.books = action.payload.books;
                state.requestedBookIds = action.payload.requestedBookIds;
            })
            .addCase(fetchDiscoveryBooks.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload;
            })
            .addCase(sendTradeRequest.fulfilled, (state, action) => {
                if (action.payload.bookId) {
                    state.requestedBookIds.push(action.payload.bookId);
                }
                if (action.payload.isMatch) {
                    state.match = action.payload.matchId;
                }
            })

            .addCase(fetchIncomingRequests.pending, (state) => {

            })
            .addCase(fetchIncomingRequests.fulfilled, (state, action) => {
                state.incomingRequests = action.payload;
            })

            .addCase(acceptTradeRequest.fulfilled, (state, action) => {
                state.incomingRequests = state.incomingRequests.filter(req => req.id !== action.payload);
            })

            .addCase(rejectTradeRequest.fulfilled, (state, action) => {
                state.incomingRequests = state.incomingRequests.filter(req => req.id !== action.payload);
            })

            .addCase(cancelTradeRequest.fulfilled, (state, action) => {
                state.requestedBookIds = state.requestedBookIds.filter(id => id !== action.payload);
            });
    },
});

export const { resetMatch, setIncomingRequestsCount, setUnreadMatchesCount } = discoverySlice.actions;
export default discoverySlice.reducer;
