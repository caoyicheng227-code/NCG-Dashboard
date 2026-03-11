import { chromium } from 'playwright';
import * as xlsx from 'xlsx';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function main() {
    console.log('🚀 Starting UL Connect Lead Import...');
    const browser = await chromium.launch({ headless: false }); // false for debugging
    const context = await browser.newContext({ acceptDownloads: true });
    const page = await context.newPage();

    try {
        console.log('🔑 Navigating and logging in...');
        await page.goto('https://www.ulconnect.com/?bplogin=success', { waitUntil: 'networkidle' });

        // Wait for login fields
        await page.waitForSelector('input[name="log"]', { timeout: 15000 });
        await page.fill('input[name="log"]', 'elio.cao@covestro.com');
        await page.fill('input[name="pwd"]', 'Cych20040227!');

        await Promise.all([
            page.waitForNavigation({ waitUntil: 'networkidle' }),
            page.click('input[type="submit"], button[type="submit"], #wp-submit')
        ]);

        console.log('✅ Logged in successfully. Navigating to NCG group...');
        await page.goto('https://www.ulconnect.com/team/1497/lead/257973?lead-group-id=29015', { waitUntil: 'networkidle' });

        // Let's try to scrape the list by scrolling
        console.log('📜 Extracting leads from list...');

        // Ensure table is loaded
        await page.waitForSelector('.lead-table, table, .bpsk-lead-row', { timeout: 15000 }).catch(() => console.log('Table selector timeout'));

        // Extract basic data from the DOM
        const leads = await page.evaluate(() => {
            const results: any[] = [];
            // This is a naive selector, we will log what we find to adjust
            document.querySelectorAll('a').forEach(a => {
                const text = a.innerText;
                const href = a.href;
                if (href.includes('/lead/') && text.trim().length > 0) {
                    results.push({ text: text.trim(), href });
                }
            });
            return results;
        });

        console.log(`Found ${leads.length} potential lead links.`);
        fs.writeFileSync(path.join(__dirname, 'ul_leads_debug.json'), JSON.stringify(leads, null, 2));

        // If we want to find the Export button
        const exportBtn = page.locator('text="Export"').first();
        if (await exportBtn.isVisible()) {
            console.log('Found Export button, clicking...');
            await exportBtn.click();
            await page.waitForTimeout(2000);

            const reqExport = page.locator('text="Request export", button:has-text("Export group activity")').first();
            if (await reqExport.isVisible()) {
                await reqExport.click();
                console.log('Requested export. Now waiting for it to be ready in Exports tab...');
            }
        }

    } catch (e) {
        console.error('Error:', e);
    } finally {
        await browser.close();
    }
}

main().catch(console.error);
