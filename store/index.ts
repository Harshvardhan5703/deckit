import { configureStore, createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface StreamState {
  content: string;
  status: 'idle' | 'running' | 'complete' | 'error';
  isUserScrolled: boolean;
}

const initialState: StreamState = {
  content: '',
  status: 'idle',
  isUserScrolled: false,
};

const streamSlice = createSlice({
  name: 'stream',
  initialState,
  reducers: {
    appendContent: (state, action: PayloadAction<string>) => {
      state.content += action.payload;
    },
    setStatus: (state, action: PayloadAction<StreamState['status']>) => {
      state.status = action.payload;
    },
    setUserScrolled: (state, action: PayloadAction<boolean>) => {
      state.isUserScrolled = action.payload;
    },
    resetStream: (state) => {
      state.content = '';
      state.status = 'idle';
      state.isUserScrolled = false;
    },
  },
});

export const { appendContent, setStatus, setUserScrolled, resetStream } = streamSlice.actions;

export const store = configureStore({
  reducer: {
    stream: streamSlice.reducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;