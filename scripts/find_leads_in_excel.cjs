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

const targetLeads = [
    { term: 'Henry', company: 'Freudenburg' },
    { term: 'Tian', company: 'Freudenburg' },
    { term: 'David', company: 'Nanhua' },
    { term: 'Korben', company: 'Nanhua' },
    { term: 'Ziming', company: 'All First' },
    { term: '仔明', company: 'All First' },
    { term: 'Jack', company: 'Acewell' },
    { term: 'Liu', company: 'Acewell' },
    { term: 'Chuchu', company: 'Otter' },
    { term: 'Deng', company: 'Otter' },
    { term: 'Wei', company: 'Xinwei' },
    { term: 'Jiang', company: 'Xinwei' },
    { term: 'Morley', company: 'Vision Polymer' },
    { term: 'Shih', company: 'Vision Polymer' },
    { term: 'Niàn', company: 'Mold Masters' },
    { term: 'Fang', company: 'Mold Masters' },
    { term: 'Allen', company: 'NTT' },
    { term: 'Li', company: 'NTT' },
    { term: '叶', company: 'Mould Master' },
    { term: '家彪', company: 'Mould Master' },
    { term: 'Hua', company: 'Haiyan' },
    { term: 'Alan', company: 'Jian' },
    { term: 'Zheng', company: 'Jian' },
    { term: 'Qin', company: 'Crystal' },
    { term: 'Ma', company: 'Crystal' },
    { term: '琴', company: 'Crystal' },
    { term: '马', company: 'Crystal' }
];

let results = [];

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
            const headers = data[headerRowIdx];
            const fnIdx = headers.indexOf('First Name');
            const lnIdx = headers.indexOf('Last Name');
            const compIdx = headers.indexOf('Company Name');
            const emailIdx = headers.indexOf('Email');
            const phoneIdx = headers.indexOf('Phone Number');

            for (let i = headerRowIdx + 1; i < data.length; i++) {
                const row = data[i];
                if (!row || row.length === 0) continue;

                const fn = (row[fnIdx] || '').toString().toLowerCase();
                const ln = (row[lnIdx] || '').toString().toLowerCase();
                const comp = (row[compIdx] || '').toString().toLowerCase();
                const email = row[emailIdx] || '';
                const phone = row[phoneIdx] || '';

                if (!email && !phone) continue; // Skip if no contact info

                for (const target of targetLeads) {
                    const term = target.term.toLowerCase();
                    const targetComp = target.company.toLowerCase();
                    if ((fn.includes(term) || ln.includes(term)) && comp.includes(targetComp)) {
                        results.push({
                            name: `${row[fnIdx]} ${row[lnIdx]}`,
                            company: row[compIdx],
                            email,
                            phone,
                            file
                        });
                        break;
                    }
                }
            }
        }
    } catch (e) {
        console.error(`Error reading file ${file}:`, e.message);
    }
});

// Deduplicate
const uniqueResults = [];
const seenEmails = new Set();
for (const r of results) {
    let key = r.email + r.phone;
    if (!seenEmails.has(key)) {
        seenEmails.add(key);
        uniqueResults.push(r);
    }
}

console.log(JSON.stringify(uniqueResults, null, 2));
