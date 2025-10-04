import { useState } from 'react';
import { toast } from 'react-toastify';
import { formatDateForApi } from '../utils/timesheetHelpers';

const DUMMY_NAMES = ['Kowsal', 'John', 'Alice', 'Ben', 'Clara'];
const DUMMY_COMPANIES = ['Tech Solutions', 'Innovate Corp', 'ABC Ltd', 'Global Enterprises'];

export const useTimesheetGrid = (updateTimesheetEntry) => {
    const [rowModesModel, setRowModesModel] = useState({});

    const handleEditClick = (id) => () => {
        setRowModesModel({ ...rowModesModel, [id]: { mode: 'edit' } });
    };

    const handleSaveClick = (id) => () => {
        setRowModesModel({ ...rowModesModel, [id]: { mode: 'view' } });
    };

    const handleCancelClick = (id) => () => {
        setRowModesModel({ ...rowModesModel, [id]: { mode: 'view' } });
    };

    const processRowUpdate = async (newRow, oldRow) => {
        const changed = JSON.stringify(newRow) !== JSON.stringify(oldRow);
        
        if (changed) {
            try {
                const { id, _id, date: rawDate, ...apiData } = newRow;
                const formattedDate = formatDateForApi(rawDate, oldRow.date);
                const apiId = _id || id;
                
                const updatedItem = await updateTimesheetEntry(apiId, { 
                    ...apiData, 
                    date: formattedDate 
                });

                toast.success('Timesheet updated successfully! 🚀', { position: "top-right" });
                return { ...updatedItem, id: updatedItem._id || updatedItem.id };
            } catch (error) {
                toast.error(`Update failed: ${error.message || 'API Error'}`, { position: "top-right" });
                throw error;
            }
        }
        return oldRow;
    };

    const handleProcessRowUpdateError = (error) => {
        console.error("DataGrid Error updating row:", error);
        toast.error('DataGrid update failed. Check console for details.', { position: "top-right" });
    };

    return {
        rowModesModel,
        setRowModesModel,
        handleEditClick,
        handleSaveClick,
        handleCancelClick,
        processRowUpdate,
        handleProcessRowUpdateError,
        DUMMY_NAMES,
        DUMMY_COMPANIES
    };
};