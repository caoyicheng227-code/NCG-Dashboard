const XLSX = require('xlsx');
const path = require('path');
const fs = require('fs');

// Read existing emails from leads.ts to avoid duplicates
const leadsTsPath = path.join(__dirname, '../src/data/leads.ts');
const leadsTsContent = fs.readFileSync(leadsTsPath, 'utf8');
const emailRegex = /value:\s*'([^']+@[^']+)'/g;
const existingEmails = new Set();
let match;
while ((match = emailRegex.exec(leadsTsContent)) !== null) {
    existingEmails.add(match[1].toLowerCase());
}

console.log(`Found ${existingEmails.size} existing emails in leads.ts`);

const dir = '/Users/caoyicheng/Desktop/ul';
const targetFiles = ['Covestro 2024 PE AP.xls', 'Covestro 2025 PE AP.xls'];

let allLeads = [];
let seenKeys = new Set();

for (const targetFile of targetFiles) {
    try {
        console.log('\nReading file:', targetFile);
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

            let validCount = 0;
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

                const key = email.toLowerCase();
                if (existingEmails.has(key)) continue;
                if (seenKeys.has(key)) continue;

                seenKeys.add(key);
                validCount++;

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
                if (compLow.includes('auto') || compLow.includes('motor') || compLow.includes('vehicle')) segment = 'automation-security';
                else if (compLow.includes('medi') || compLow.includes('health') || compLow.includes('pharma')) segment = 'consumer-iot';
                else if (compLow.includes('tech') || compLow.includes('electro') || compLow.includes('optic') || compLow.includes('appliance')) segment = 'consumer-iot';
                else if (compLow.includes('energy') || compLow.includes('power') || compLow.includes('battery')) segment = 'new-energy-power';

                if (titleLow.includes('engineer') || titleLow.includes('tech')) tags.push('Technical');
                if (titleLow.includes('purchas') || titleLow.includes('buyer') || titleLow.includes('sourc')) tags.push('Purchasing');
                if (titleLow.includes('director') || titleLow.includes('manager') || titleLow.includes('head') || titleLow.includes('vp') || titleLow.includes('ceo')) {
                    tags.push('Management');
                }
                if (tags.length === 0) tags.push('General');

                allLeads.push({
                    name, title, comp, email, phone, domain, region, segment, tags, sourceFile: targetFile
                });
            }
            console.log(`Extracted ${validCount} valid new leads from ${targetFile}`);
        }
    } catch (e) {
        console.error(`Error reading ${targetFile}:`, e.message);
    }
}

// Sort to prioritize leads with phone numbers and standard titles
allLeads.sort((a, b) => {
    let scoreA = (a.phone ? 5 : 0) + (a.title.length > 5 && a.title.length < 30 ? 2 : 0) + (a.tags.includes('Management') ? 3 : 0);
    let scoreB = (b.phone ? 5 : 0) + (b.title.length > 5 && b.title.length < 30 ? 2 : 0) + (b.tags.includes('Management') ? 3 : 0);
    return scoreB - scoreA;
});

// Take up to 200 leads to avoid making the file extremely massive all at once
const selectedLeads = allLeads.slice(0, 200);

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
    const fileLabel = lead.sourceFile.includes('2024') ? 'UL Connect Export 2024 AP' : 'UL Connect Export 2025 AP';

    tsContent += `
    { ...V, source: 'UL Connect', id: 'ulc-apbatch-${String(index + 1).padStart(3, '0')}', name: '${safeName}', title: '${safeTitle}', company: '${safeComp}', companyDomain: '${lead.domain}', region: '${safeRegion}', segment: '${lead.segment}', keyFunction: 'engineering', score: 8, status: 'hot', scoringReason: 'Imported from ${fileLabel}', tags: ${tagsStr}, productMatches: [{ name: 'Makrolon®', grade: '2405', reason: 'High performance PC', confidence: 75 }], iceBreaker: { email: 'Hi ${safeName}, saw your interest in Covestro materials on UL prospector.', wechat: '' }, createdAt: '2026-03-03', contacts: ${contactsStr} },`;
});

fs.writeFileSync(path.join(__dirname, 'new_leads_block.ts'), tsContent.trim());
console.log(`Success: Generated ${selectedLeads.length} leads out of ${allLeads.length} remaining total. Saved to new_leads_block.ts`);
