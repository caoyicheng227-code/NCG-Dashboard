import { Router } from 'express';
import { getContext, randDelay } from '../lib/playwright-session.js';
import type { Page } from 'playwright';
import { sseClients, broadcastEvent } from './stream.js';

const router = Router();

interface ScrapedLead {
    id: string;
    name: string;
    title: string;
    company: string;
    region: string;
    linkedinUrl: string | undefined;
    source: string;
}

/**
 * POST /api/search
 * Body: { company: string, keywords: string, maxPages?: number }
 */
router.post('/', async (req, res) => {
    const { company, keywords, maxPages = 3 } = req.body as {
        company: string;
        keywords: string;
        maxPages?: number;
    };

    if (!company && !keywords) {
        return res.status(400).json({ error: 'company or keywords required' });
    }

    res.json({ status: 'started', message: 'Search initiated. Results will stream via /api/stream.' });

    // Run in background, push to SSE
    (async () => {
        try {
            const ctx = await getContext();
            const page = await ctx.newPage();

            broadcastEvent('search:status', { message: `🔍 开始搜索 "${company} ${keywords}"...` });

            const allLeads: ScrapedLead[] = [];

            for (let pageNum = 1; pageNum <= maxPages; pageNum++) {
                broadcastEvent('search:status', { message: `📄 正在抓取第 ${pageNum}/${maxPages} 页...` });

                try {
                    const leads = await scrapeSNSearchPage(page, company, keywords, pageNum);
                    allLeads.push(...leads);
                    broadcastEvent('search:progress', { page: pageNum, found: leads.length, total: allLeads.length, leads });

                    if (pageNum < maxPages) {
                        // Human-like delay: 30–60 seconds between pages
                        const delay = Math.floor(Math.random() * 30_000 + 30_000);
                        broadcastEvent('search:status', { message: `⏳ 等待 ${Math.round(delay / 1000)}s 防限速...` });
                        await new Promise(r => setTimeout(r, delay));
                    }
                } catch (pageErr) {
                    console.error(`Page ${pageNum} scrape error:`, pageErr);
                    broadcastEvent('search:error', { page: pageNum, error: String(pageErr) });
                }
            }

            broadcastEvent('search:done', {
                total: allLeads.length,
                leads: allLeads,
                message: `✅ 搜索完成，共找到 ${allLeads.length} 条 Lead`,
            });

            await page.close();
        } catch (err) {
            console.error('Search error:', err);
            broadcastEvent('search:error', { error: String(err) });
        }
    })();
});

async function scrapeSNSearchPage(
    page: Page,
    company: string,
    keywords: string,
    pageNum: number,
): Promise<ScrapedLead[]> {
    // Build SN search URL
    const query = encodeURIComponent(`${company} ${keywords}`.trim());
    const url = `https://www.linkedin.com/sales/search/people?query=(keywords:${query})&page=${pageNum}`;

    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30_000 });
    await randDelay(2000, 4000);

    // Wait for results
    await page.waitForSelector('[data-anonymize="person-name"], .artdeco-entity-lockup__title', {
        timeout: 15_000,
    }).catch(() => null);

    const leads = await page.evaluate((): ScrapedLead[] => {
        const results: ScrapedLead[] = [];
        // Find lead cards in SN search results
        const cards = document.querySelectorAll(
            '[data-view-name="search-results-lead-name"], .artdeco-entity-lockup__title a, [data-anonymize="person-name"]'
        );

        cards.forEach((el, i) => {
            const anchor = el.tagName === 'A' ? el as HTMLAnchorElement : el.closest('a');
            const card = el.closest('[data-view-name]') || el.closest('.artdeco-entity-lockup');

            const name = el.textContent?.trim() || '';
            const linkedinUrl = anchor?.href || '';

            // Title — try nearby elements
            const titleEl = card?.querySelector(
                '[data-anonymize="person-title"], .artdeco-entity-lockup__subtitle'
            );
            const title = titleEl?.textContent?.trim() || '';

            // Company
            const companyEl = card?.querySelector(
                '[data-anonymize="company-name"], .artdeco-entity-lockup__caption'
            );
            const company = companyEl?.textContent?.trim() || '';

            // Region
            const regionEl = card?.querySelector('[data-anonymize="location"]');
            const region = regionEl?.textContent?.trim() || '';

            if (name) {
                results.push({
                    id: `sn-search-${Date.now()}-${i}`,
                    name,
                    title,
                    company,
                    region,
                    linkedinUrl: linkedinUrl.includes('linkedin.com') ? linkedinUrl : undefined,
                    source: 'Sales Navigator Search',
                });
            }
        });

        return results;
    });

    console.log(`  Page ${pageNum}: scraped ${leads.length} leads`);
    return leads;
}

export default router;
