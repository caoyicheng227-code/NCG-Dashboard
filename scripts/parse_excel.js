const XLSX = require('xlsx');
const path = require('path');
const fs = require('fs');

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
        // UL Connect exports usually have metadata at the top, let's grab the first few rows to see where headers start
        const data = XLSX.utils.sheet_to_json(worksheet, { header: 1, range: 0 });

        console.log(`\n=== File: ${file} ===`);
        for (let i = 0; i < 5; i++) {
            console.log(`Row ${i}:`, data[i]);
        }

    } catch (e) {
        console.error(`Error reading file ${file}:`, e.message);
    }
});
