import { useState, useCallback, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchTimesheets, addTimesheet, updateTimesheet, deleteTimesheet } from '../service/timesheetSlice';
import { parseFile, normalizeAndValidateRow } from '../utils/timesheetHelpers';

export const useTimesheet = () => {
    const dispatch = useDispatch();
    const { items: timesheets, loading, error } = useSelector(state => state.timesheet);

    const [fileData, setFileData] = useState([]);
    const [fileErrors, setFileErrors] = useState([]);
    const [isUploading, setIsUploading] = useState(false);
    
    const initialFetchRef = useRef(false);

    const refetch = useCallback(() => {
        dispatch(fetchTimesheets());
    }, [dispatch]);

    const handleFileUpload = useCallback(async (file) => {
        if (!file) return;

        try {
            const data = await parseFile(file);
            const validationResults = data.map((row, index) => normalizeAndValidateRow(row, index));
            const errors = validationResults.filter(r => r.error);
            const validRows = validationResults.filter(r => !r.error);

            setFileData(validRows);
            setFileErrors(errors.map(e => e.error));

            return { validRows: validRows.length, errors: errors.length };
        } catch (error) {
            setFileErrors(['An error occurred during file parsing. Please ensure it is a valid CSV/Excel file.']);
            setFileData([]);
            throw error;
        }
    }, []);

    const handleBatchUpload = useCallback(async () => {
        if (fileData.length === 0) {
            throw new Error('No valid records to upload.');
        }

        setIsUploading(true);
        try {
            const results = await Promise.all(
                fileData.map(row => {
                    const { id, ...apiRow } = row;
                    return dispatch(addTimesheet(apiRow)).unwrap();
                })
            );
            
            setFileData([]);
            setFileErrors([]);
            return results;
        } finally {
            setIsUploading(false);
        }
    }, [fileData, dispatch]);

    const addTimesheetEntry = useCallback(async (formData) => {
        return await dispatch(addTimesheet(formData)).unwrap();
    }, [dispatch]);

    const updateTimesheetEntry = useCallback(async (id, data) => {
        return await dispatch(updateTimesheet({ id, data })).unwrap();
    }, [dispatch]);

    const deleteTimesheetEntry = useCallback(async (id) => {
        return await dispatch(deleteTimesheet(id)).unwrap();
    }, [dispatch]);

    const clearFileData = useCallback(() => {
        setFileData([]);
        setFileErrors([]);
    }, []);

    return {
        timesheets,
        loading,
        error,
        fileData,
        fileErrors,
        isUploading,
        handleFileUpload,
        handleBatchUpload,
        addTimesheetEntry,
        updateTimesheetEntry,
        deleteTimesheetEntry,
        clearFileData,
        refetch,
        initialFetchRef
    };
};