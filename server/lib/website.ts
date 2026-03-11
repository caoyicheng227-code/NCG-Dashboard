import { getContext, randDelay } from './playwright-session.js';
import * as cheerio from 'cheerio';

export async function scrapeCompanyWebsite(companyName: string, knownDomain?: string) {
    const result = {
        phone: null as string | null,
        email: null as string | null,
    };

    try {
        const ctx = await getContext();
        const page = await ctx.newPage();

        let domain = knownDomain;

        // 1. If we don't have a known domain, try to find one via DDG
        if (!domain) {
            await page.goto(`https://duckduckgo.com/html/?q=${encodeURIComponent(companyName + ' official website')}`, { waitUntil: 'domcontentloaded' });
            await randDelay(1000, 2000);
            const firstResult = await page.locator('.result__url').first().textContent();
            if (firstResult) {
                const match = firstResult.trim().match(/([a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/);
                if (match) domain = match[1];
            }
        }

        if (!domain) {
            await page.close();
            return result;
        }

        const targetUrls = [
            `https://${domain}`,
            `https://${domain}/contact`,
            `https://${domain}/contact-us`,
            `https://${domain}/about`
        ];

        // 2. Visit homepage and contact pages to extract phones and emails
        for (const url of targetUrls) {
            try {
                await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 10000 });
                await randDelay(1000, 2000);

                const html = await page.content();
                const $ = cheerio.load(html);
                const text = $('body').text();

                // Advanced Regex for Chinese 400 numbers and generic phones
                const phoneMatch = /(?:400[- ]?\d{3}[- ]?\d{4})|(?:800[- ]?\d{3}[- ]?\d{4})|(?:\+86[- ]?)?1[3-9]\d{9}|(?:\d{3,4}-)?\d{7,8}/.exec(text);
                if (phoneMatch && !result.phone) {
                    // Filter out years or short numbers
                    const val = phoneMatch[0].replace(/\s+/g, '');
                    if (val.length >= 8) {
                        result.phone = val;
                    }
                }

                // Regex for sales/info emails
                const emailMatch = /([a-zA-Z0-9._-]+@[a-zA-Z0-9._-]+\.[a-zA-Z0-9_-]+)/i.exec(text);
                if (emailMatch && !result.email) {
                    const extEmail = emailMatch[1].toLowerCase();
                    // Avoid image assets or dummy
                    if (!extEmail.endsWith('.png') && !extEmail.endsWith('.jpg')) {
                        result.email = extEmail;
                    }
                }

                if (result.phone && result.email) {
                    break; // Found both, stop crawling this site
                }
            } catch (err) {
                // Ignore timeout on specific pages
            }
        }

        await page.close();
    } catch (err) {
        console.error('Website scrape error:', err);
    }

    return result;
}
