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

let totalRows = 0;
let validLeads = 0;

files.forEach(file => {
  try {
    const workbook = XLSX.readFile(path.join(dir, file));
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    const data = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
    
    let headerRowIdx = -1;
    for (let i = 0; i < Math.min(20, data.length); i++) {
        if (data[i] && (data[i].includes('First Name') || data[i].includes('Email'))) {
            headerRowIdx = i;
            break;
        }
    }
    
    if (headerRowIdx !== -1) {
        const rows = data.length - headerRowIdx - 1;
        totalRows += rows;
        
        const fnIdx = data[headerRowIdx].indexOf('First Name');
        const lnIdx = data[headerRowIdx].indexOf('Last Name');
        const emailIdx = data[headerRowIdx].indexOf('Email');
        const compIdx = data[headerRowIdx].indexOf('Company Name');
        
        for (let i = headerRowIdx + 1; i < data.length; i++) {
           const row = data[i];
           if (row && row[emailIdx] && row[compIdx] && String(row[emailIdx]).includes('@')) {
               validLeads++;
           }
        }
        
        console.log(`${file}: ${rows} rows, ${validLeads} valid leads so far`);
    }
  } catch(e) { console.error(e.message); }
});

console.log(`Total rows across 4 files: ${totalRows}`);
console.log(`Total valid leads with email & company: ${validLeads}`);
