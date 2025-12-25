import { createSlice } from '@reduxjs/toolkit';
import { fetchMatches, sendMessage, completeTrade, cancelMatch } from './chatThunks';

const initialState = {
    matches: [],
    messages: [],
    isLoading: false,
    error: null,
};

const chatSlice = createSlice({
    name: 'chat',
    initialState,
    reducers: {
        setMessages: (state, action) => {
            state.messages = action.payload;
        },
        clearMessages: (state) => {
            state.messages = [];
        }
    },
    extraReducers: (builder) => {
        builder.addCase(fetchMatches.pending, (state) => {
            state.isLoading = true;
            state.error = null;
        });
        builder.addCase(fetchMatches.fulfilled, (state, action) => {
            state.isLoading = false;
            state.matches = action.payload;
        });
        builder.addCase(fetchMatches.rejected, (state, action) => {
            state.isLoading = false;
            state.error = action.payload;
        });

        builder.addCase(sendMessage.rejected, (state, action) => {
            state.error = action.payload;
        });

        builder.addCase(cancelMatch.fulfilled, (state, action) => {
            const index = state.matches.findIndex(m => m.id === action.payload.matchId);
            if (index !== -1) {
                state.matches[index].status = 'cancelled';
            }
        });

        builder.addCase(completeTrade.fulfilled, (state, action) => {
            const index = state.matches.findIndex(m => m.id === action.payload.matchId);
            if (index !== -1) {
                state.matches[index].status = 'completed';
            }
        });
    },
});

export const { setMessages, clearMessages } = chatSlice.actions;
export default chatSlice.reducer;
