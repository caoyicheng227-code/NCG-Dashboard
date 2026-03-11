const fs = require('fs');
const path = require('path');

const leadsTsPath = path.join(__dirname, '../src/data/leads.ts');
let leadsData = fs.readFileSync(leadsTsPath, 'utf8');

const newLeadsBlockPath = path.join(__dirname, 'new_leads_block.ts');
const newLeadsData = fs.readFileSync(newLeadsBlockPath, 'utf8');

// Remove closing bracket
leadsData = leadsData.replace(/];[\s\n]*$/, '');

// Append new leads and close the array again
leadsData += '\n' + newLeadsData + '\n];\n';

fs.writeFileSync(leadsTsPath, leadsData);
console.log('Successfully appended new leads to src/data/leads.ts');
