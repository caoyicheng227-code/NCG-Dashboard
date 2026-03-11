const XLSX = require('xlsx');
const path = require('path');
const fs = require('fs');

const dir = '/Users/caoyicheng/Desktop/ul';
const targetFile = 'Covestro 2024 PE AP.xls';

let allLeads = [];
let seenKeys = new Set();
const existingEmails = new Set([
    'henry.tian@freudenbergmedical.com', 'zhaojianwei@nanhua.com', 'jack@acewelltooling.com',
    'arvin.deng@ottercontrols.com.cn', '13428435117@163.com', 'morley@vpc.com.tw',
    'nfang@moldmasters.com', 'allen@ntt-mould.com', 'jye@moldmasters.com',
    'alan.zheng@jianyiplastics.com', 'maqin@crystalgroup.com'
]);

try {
    console.log('Reading file:', targetFile);
    const workbook = XLSX.readFile(path.join(dir, targetFile));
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
        const titleIdx = headers.indexOf('Professional Title');
        const regionIdx = headers.indexOf('City');
        const countryIdx = headers.indexOf('Country/Region');
        const urlIdx = headers.indexOf('Employer Website');

        for (let i = headerRowIdx + 1; i < data.length; i++) {
            const row = data[i];
            if (!row || row.length === 0) continue;

            const fn = (row[fnIdx] || '').toString().trim();
            const ln = (row[lnIdx] || '').toString().trim();
            const comp = (row[compIdx] || '').toString().trim();
            const email = (row[emailIdx] || '').toString().trim();
            const phone = (row[phoneIdx] || '').toString().trim();
            let title = (row[titleIdx] || '').toString().trim();
            const city = (row[regionIdx] || '').toString().trim();
            const country = (row[countryIdx] || '').toString().trim();
            const url = (row[urlIdx] || '').toString().trim();

            if (!email || !comp || !fn) continue;
            if (!email.includes('@')) continue;
            if (comp.toLowerCase().includes('covestro')) continue; // Skip internal

            if (existingEmails.has(email.toLowerCase())) continue;

            const key = email.toLowerCase();
            if (seenKeys.has(key)) continue;
            seenKeys.add(key);

            if (!title) title = 'Engineer';
            const name = `${fn} ${ln}`;
            let domain = '';
            if (url) {
                try {
                    const u = new URL(url.startsWith('http') ? url : `http://${url}`);
                    domain = u.hostname.replace('www.', '');
                } catch (e) { }
            }
            if (!domain) {
                domain = email.split('@')[1];
            }

            let region = 'Unknown';
            if (city && country) region = `${city}, ${country}`;
            else if (country) region = country;
            else if (city) region = city;

            let segment = 'installation-equipment';
            let tags = [];
            const compLow = comp.toLowerCase();
            const titleLow = title.toLowerCase();
            if (compLow.includes('auto') || compLow.includes('motor')) segment = 'automotive-transportation';
            else if (compLow.includes('medi') || compLow.includes('health')) segment = 'healthcare-medical';
            else if (compLow.includes('tech') || compLow.includes('electro') || compLow.includes('optic')) segment = 'consumer-iot';

            if (titleLow.includes('engineer') || titleLow.includes('tech')) tags.push('Technical');
            if (titleLow.includes('purchas') || titleLow.includes('buyer')) tags.push('Purchasing');
            if (titleLow.includes('director') || titleLow.includes('manager')) tags.push('Management');
            if (tags.length === 0) tags.push('General');

            allLeads.push({
                name, title, comp, email, phone, domain, region, segment, tags, sourceFile: targetFile
            });
        }
    }
} catch (e) {
    console.error(e.message);
}

allLeads.sort((a, b) => {
    let scoreA = (a.phone ? 2 : 0) + (a.title.length > 5 ? 1 : 0);
    let scoreB = (b.phone ? 2 : 0) + (b.title.length > 5 ? 1 : 0);
    return scoreB - scoreA;
});

const selectedLeads = allLeads.slice(0, 100);

let tsContent = '';
selectedLeads.forEach((lead, index) => {
    let contactsStr = `[{ type: 'email', value: '${lead.email}', tier: 'direct', verified: true, source: 'UL Connect Data' }`;
    if (lead.phone) {
        contactsStr += `, { type: 'phone', value: '${lead.phone}', tier: 'direct', verified: true, source: 'UL Connect Data' }`;
    }
    contactsStr += ']';

    const safeName = lead.name.replace(/'/g, "\\'");
    const safeTitle = lead.title.replace(/'/g, "\\'");
    const safeComp = lead.comp.replace(/'/g, "\\'");
    const safeRegion = lead.region.replace(/'/g, "\\'");
    const tagsStr = `[${lead.tags.map(t => `'${t}'`).join(', ')}]`;

    tsContent += `
    { ...V, source: 'UL Connect', id: 'ulc-batch-${String(index + 1).padStart(3, '0')}', name: '${safeName}', title: '${safeTitle}', company: '${safeComp}', companyDomain: '${lead.domain}', region: '${safeRegion}', segment: '${lead.segment}', keyFunction: 'engineering', score: 7, status: 'warm', scoringReason: 'Imported from UL Connect Export', tags: ${tagsStr}, productMatches: [{ name: 'Makrolon®', grade: '2405', reason: 'General purpose PC', confidence: 70 }], iceBreaker: { email: 'Hi ${safeName}, saw your interest in Covestro materials on UL prospector.', wechat: '' }, createdAt: '2026-03-03', contacts: ${contactsStr} },`;
});

fs.writeFileSync(path.join(__dirname, 'new_leads_block.ts'), tsContent.trim());
console.log(`Success: Generated ${selectedLeads.length} leads. Saved to new_leads_block.ts`);
