import { getContext, randDelay } from './playwright-session.js';

export async function scrapeTianyancha(companyName: string) {
    const result = {
        phone: null as string | null,
        email: null as string | null,
        address: null as string | null,
    };

    try {
        const ctx = await getContext();
        await randDelay(1000, 2000);

        // Use a new page for Tianyancha
        const page = await ctx.newPage();

        // Use DuckDuckGo to bypass Tianyancha search CAPTCHA
        const ddgSearchUrl = `https://duckduckgo.com/html/?q=${encodeURIComponent('site:tianyancha.com/company ' + companyName)}`;
        console.log(`[Tianyancha] DDG Searching: ${ddgSearchUrl}`);

        await page.goto(ddgSearchUrl, { waitUntil: 'domcontentloaded', timeout: 15_000 });
        await randDelay(2000, 3000);

        // Find the first tianyancha.com/company/ link
        const firstResult = page.locator('a.result__url[href*="tianyancha.com/company/"], .result__url').first();
        let companyHref: string | null = null;

        if (await firstResult.isVisible()) {
            const text = await firstResult.textContent();
            if (text) {
                const match = text.match(/(tianyancha\.com\/company\/\d+)/);
                if (match) {
                    companyHref = 'https://www.' + match[1];
                }
            }
        }

        if (!companyHref) {
            console.error('[Tianyancha] Could not find company URL via DDG.');
            await page.close();
            return result;
        }

        console.log(`[Tianyancha] Navigating to: ${companyHref}`);
        await page.goto(companyHref, { waitUntil: 'domcontentloaded', timeout: 15_000 });
        await randDelay(2000, 4000);

        // Check for CAPTCHA on company page just in case
        const isCaptcha = await page.locator('.captcha-wrapper, #waf_nc_block').isVisible().catch(() => false);
        if (isCaptcha) {
            console.error('[Tianyancha] CAPTCHA detected on company page.');
            await page.close();
            return result;
        }

        // On company detail page, extract Phone, Email, Address
        try {
            // Find phone
            const phoneLocator = page.locator('span:has-text("电话："), span:has-text("联系方式：")').locator('..').locator('span.index_detail-tel__WqVHO, span[class*="tel"]').first();
            if (await phoneLocator.isVisible()) {
                const phoneText = await phoneLocator.textContent();
                if (phoneText && phoneText.trim() !== '-' && phoneText.trim() !== '暂无') {
                    result.phone = phoneText.trim();
                }
            }

            // Find email
            const emailLocator = page.locator('span:has-text("邮箱：")').locator('..').locator('span.index_detail-email__B_1Tq, span[class*="email"]').first();
            if (await emailLocator.isVisible()) {
                const emailText = await emailLocator.textContent();
                if (emailText && emailText.trim() !== '-' && emailText.trim() !== '暂无') {
                    result.email = emailText.trim();
                }
            }

            // Find address
            const addressLocator = page.locator('span:has-text("地址："), span:has-text("注册地址：")').locator('..').locator('.index_detail-bg__S82fE, span[class*="address"]').first();
            if (await addressLocator.isVisible()) {
                const addressText = await addressLocator.textContent();
                const cleanAddress = addressText?.replace('附近企业', '').replace('地图', '').trim();
                if (cleanAddress && cleanAddress !== '-' && cleanAddress !== '暂无') {
                    result.address = cleanAddress;
                }
            }

        } catch (e) {
            console.error('[Tianyancha] Error extracting fields:', e);
        }

        await page.close();
    } catch (err) {
        console.error('[Tianyancha] Scrape error:', err);
    }

    return result;
}
