import { Select, MenuItem } from '@mui/material';
import { useGridApiContext } from '@mui/x-data-grid';

const SelectEditInputCell = (props) => {
    const { id, value, field, options } = props;
    const apiRef = useGridApiContext();

    const handleChange = (event) => {
        apiRef.current.setEditCellValue({ id, field, value: event.target.value });
    };

    return (
        <Select
            value={value || ''}
            onChange={handleChange}
            size="small"
            fullWidth
            variant="standard"
            sx={{ 
                height: '100%', 
                '& .MuiSelect-select': { 
                    py: 1.5,
                    pl: 1
                }
            }}
        >
            {options.map((option) => (
                <MenuItem key={option} value={option}>
                    {option}
                </MenuItem>
            ))}
        </Select>
    );
};

export default SelectEditInputCell;