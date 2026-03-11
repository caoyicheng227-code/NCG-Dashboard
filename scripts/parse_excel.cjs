const XLSX = require('xlsx');
const path = require('path');

const dir = '/Users/caoyicheng/Desktop/ul';
const files = [
    'Covestro 2024 PE AP.xls',
    'Covestro 2024 PE NA.xls',
    'Covestro 2025 PE AP.xls',
    'Covestro 2025 PE NA.xls'
];

files.forEach(file => {
    try {
        const workbook = XLSX.readFile(path.join(dir, file));
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const data = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

        console.log(`\n=== File: ${file} ===`);
        // Find where the actual headers start by looking for a row with 'Event name' or 'First Name'
        let headerRowIdx = -1;
        for (let i = 0; i < Math.min(20, data.length); i++) {
            if (data[i] && (data[i].includes('First Name') || data[i].includes('Email') || data[i].includes('Event name'))) {
                headerRowIdx = i;
                break;
            }
        }

        if (headerRowIdx !== -1) {
            console.log(`Headers found at row ${headerRowIdx}:`, data[headerRowIdx]);
            console.log(`First data row:`, data[headerRowIdx + 1]);
            console.log(`Second data row:`, data[headerRowIdx + 2]);
        } else {
            console.log("Could not find headers in the first 20 rows. Printing first 5 rows:");
            for (let i = 0; i < 5; i++) {
                console.log(`Row ${i}:`, data[i]);
            }
        }
    } catch (e) {
        console.error(`Error reading file ${file}:`, e.message);
    }
});
