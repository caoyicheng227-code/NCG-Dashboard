const XLSX = require('xlsx');
const path = require('path');

const dir = '/Users/caoyicheng/Desktop/ul';
const file = 'Covestro 2024 PE AP.xls';

try {
  const workbook = XLSX.readFile(path.join(dir, file));
  const sheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[sheetName];
  const data = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
  
  console.log("Headers:", data[0]);
  console.log("First row of data:", data[1]);
  console.log("Second row of data:", data[2]);
} catch (e) {
  console.error("Error reading file:", e.message);
}
