import { configureStore } from '@reduxjs/toolkit';
import timesheetReducer from './service/timesheetSlice';

export const store = configureStore({
  reducer: {
    timesheet: timesheetReducer,
  },
});

export default store;
