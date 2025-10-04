import { useState, useMemo } from 'react';

export const useTimesheetFilters = (timesheets) => {
    const [filters, setFilters] = useState({
        name: '',
        company: '',
        date: '',
    });

    const filterOptions = useMemo(() => {
        const names = [...new Set(timesheets.map(item => item.name).filter(Boolean))];
        const companies = [...new Set(timesheets.map(item => item.company).filter(Boolean))];
        
        return { names, companies };
    }, [timesheets]);

    const filteredTimesheets = useMemo(() => {
        return timesheets.filter(item => {
            const nameMatch = !filters.name || item.name === filters.name;
            const companyMatch = !filters.company || item.company === filters.company;
            const dateMatch = !filters.date || item.date === filters.date;
            return nameMatch && companyMatch && dateMatch;
        });
    }, [timesheets, filters]);

    const rows = useMemo(() => 
        filteredTimesheets.map(item => ({ 
            id: item._id || item.id || Math.random(), 
            ...item 
        })), 
        [filteredTimesheets]
    );

    return {
        filters,
        setFilters,
        filterOptions,
        filteredTimesheets,
        rows
    };
};