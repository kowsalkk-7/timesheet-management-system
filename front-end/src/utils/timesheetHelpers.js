import * as XLSX from 'xlsx';

export const parseFile = (file) => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (evt) => {
            try {
                const bstr = evt.target.result;
                const workbook = XLSX.read(bstr, { type: 'binary' });
                const sheetName = workbook.SheetNames[0];
                const sheetData = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName]);
                resolve(sheetData);
            } catch (error) {
                reject(new Error('Failed to parse file.'));
            }
        };
        reader.onerror = (error) => reject(error);
        reader.readAsBinaryString(file);
    });
};

export const normalizeAndValidateRow = (row, index) => {
    const requiredFields = [
        { keys: ['name', 'Name', 'Employee'], name: 'name' },
        { keys: ['company', 'Company', 'Company Name'], name: 'company' },
        { keys: ['punch_in', 'Punch In', 'PunchIn'], name: 'punch_in' },
        { keys: ['punch_out', 'Punch Out', 'PunchOut'], name: 'punch_out' },
        { keys: ['total_hours', 'Total Hours', 'TotalHours'], name: 'total_hours' },
    ];

    const normalizedRow = { id: index + 1 };
    let isValid = true;
    const missingFields = [];

    requiredFields.forEach(field => {
        let value = null;
        for (const key of field.keys) {
            if (row.hasOwnProperty(key)) {
                value = String(row[key]).trim();
                break;
            }
        }

        if (!value) {
            isValid = false;
            missingFields.push(field.name.replace('_', ' '));
        }

        normalizedRow[field.name] = value;
    });

    normalizedRow.date = row.date || new Date().toISOString().slice(0, 10);

    if (!isValid) {
        return { error: `Row ${index + 1}: Missing fields (${missingFields.join(', ')})` };
    }

    return normalizedRow;
};

export const exportToExcel = (data) => {
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "TimesheetData");
    XLSX.writeFile(wb, "Timesheets_Export.xlsx");
};


export const validateManualEntry = (form) => {
    const errors = [];
    
    if (!form.name) errors.push('Name is required');
    if (!form.company) errors.push('Company is required');
    if (!form.date) errors.push('Date is required');
    if (!form.punch_in) errors.push('Punch In time is required');
    if (!form.punch_out) errors.push('Punch Out time is required');
    if (!form.total_hours) errors.push('Total hours is required');
    
    return errors;
};


export const getInitialFormState = () => ({
    name: '',
    company: '',
    date: new Date().toISOString().slice(0, 10),
    punch_in: '09:00',
    punch_out: '17:00',
    total_hours: '8.0',
});

export const formatDateForApi = (rawDate, fallbackDate) => {
    if (rawDate instanceof Date && !isNaN(rawDate)) {
        return rawDate.toISOString().slice(0, 10);
    } else if (typeof rawDate === 'string' && rawDate.length > 10) {
        return new Date(rawDate).toISOString().slice(0, 10);
    } else if (typeof rawDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(rawDate)) {
        return rawDate;
    }
    return fallbackDate;
};