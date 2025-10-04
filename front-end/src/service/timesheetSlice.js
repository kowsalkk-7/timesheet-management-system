import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const API_URL = `${process.env.REACT_APP_API_URL}/api/timesheet`;

export const fetchTimesheets = createAsyncThunk(
  'timesheet/fetchTimesheets',
  async (filters = {}) => {
    const response = await axios.get(`${API_URL}/listing`, { params: filters });
    return response.data;
  }
);

export const addTimesheet = createAsyncThunk(
  'timesheet/addTimesheet',
  async (data) => {
    const response = await axios.post(`${API_URL}/create`, data);
    return response.data;
  }
);

export const updateTimesheet = createAsyncThunk(
  'timesheet/updateTimesheet',
  async ({ id, data }) => {
    const response = await axios.put(`${API_URL}/${id}`, data);
    return { id, data: response.data };
  }
);

export const deleteTimesheet = createAsyncThunk(
  'timesheet/deleteTimesheet',
  async (id) => {
    await axios.delete(`${API_URL}/${id}`);
    return id;
  }
);

const timesheetSlice = createSlice({
  name: 'timesheet',
  initialState: {
    items: [],
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchTimesheets.pending, (state) => { state.loading = true; })
      .addCase(fetchTimesheets.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchTimesheets.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })
      .addCase(addTimesheet.fulfilled, (state, action) => {
        state.items.push(action.meta.arg);
      })
      .addCase(updateTimesheet.fulfilled, (state, action) => {
        const index = state.items.findIndex(item => item.id === action.meta.arg.id);
        if (index >= 0) state.items[index] = { ...state.items[index], ...action.meta.arg.data };
      })
      .addCase(deleteTimesheet.fulfilled, (state, action) => {
        state.items = state.items.filter(item => item.id !== action.payload);
      });
  },
});

export default timesheetSlice.reducer;
