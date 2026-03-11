import { Router } from 'express';
import { getContext, randDelay } from '../lib/playwright-session.js';
import { broadcastEvent } from './stream.js';
import { scrapeTianyancha } from '../lib/tianyancha.js';
import { scrapeCompanyWebsite } from '../lib/website.js';

const router = Router();

/**
 * POST /api/enrich
 * Body: { leadId, linkedinUrl, name, company, companyDomain, region }
 * 
 * Runs 3-tier browser automation cascade:
 * Tier 1: SN profile scrape -> (wechat/email/phone from About info) -> 'direct'
 * Tier 2: Tianyancha scrape -> (annual report phone/email, address) -> 'tianyancha'
 * Tier 3: Website scrape    -> (400 numbers, public emails)          -> 'website'
 */
router.post('/', async (req, res) => {
    const { leadId, linkedinUrl, name, company, companyDomain } = req.body as {
        leadId: string;
        linkedinUrl?: string;
        name: string;
        company: string;
        companyDomain?: string;
        region?: string;
    };

    if (!name || !company) {
        return res.status(400).json({ error: 'name and company are required' });
    }

    broadcastEvent('enrich:start', { leadId, name });

    const result = {
        leadId,
        contacts: [] as { type: string; value: string; tier: string; source?: string }[],
        enrichmentStatus: 'loading' as 'loading' | 'done' | 'failed',
    };

    try {
        // ── Tier 1: SN About/Contact Info scrape ─────────────────────────
        if (linkedinUrl) {
            broadcastEvent('enrich:tier', { leadId, tier: 1, message: 'Sales Navigator 自动提取联系方式...' });
            const snResult = await scrapeSNContactInfo(linkedinUrl);

            let foundT1 = false;
            if (snResult.wechat) {
                result.contacts.push({ type: 'wechat', value: snResult.wechat, tier: 'direct', source: 'LinkedIn About' });
                foundT1 = true;
            }
            if (snResult.phone) {
                result.contacts.push({ type: 'phone', value: snResult.phone, tier: 'direct', source: 'LinkedIn Contact Info' });
                foundT1 = true;
            }
            if (snResult.email) {
                result.contacts.push({ type: 'email', value: snResult.email, tier: 'direct', source: 'LinkedIn Contact Info' });
                foundT1 = true;
            }

            if (foundT1) {
                broadcastEvent('enrich:tier', { leadId, tier: 1, found: true });
            } else {
                broadcastEvent('enrich:tier', { leadId, tier: 1, found: false });
            }
        }

        // ── Tier 2: Tianyancha ─────────────────────────────────────────────
        const hasPhone = result.contacts.some(c => c.type === 'phone' || c.type === 'mobile');

        // If we didn't find direct contact in T1, try T2
        if (!hasPhone) {
            broadcastEvent('enrich:tier', { leadId, tier: 2, message: '联动天眼查，抓取年报工商联系方式...' });
            const tResult = await scrapeTianyancha(company);

            let foundT2 = false;
            if (tResult.phone) {
                result.contacts.push({ type: 'phone', value: tResult.phone, tier: 'tianyancha', source: '天眼查年报' });
                foundT2 = true;
            }
            if (tResult.email) {
                result.contacts.push({ type: 'email', value: tResult.email, tier: 'tianyancha', source: '天眼查年报' });
                foundT2 = true;
            }
            if (tResult.address) {
                result.contacts.push({ type: 'address', value: tResult.address, tier: 'tianyancha', source: '工商注册地址' });
                foundT2 = true;
            }

            if (foundT2) {
                broadcastEvent('enrich:tier', { leadId, tier: 2, found: true });
            } else {
                broadcastEvent('enrich:tier', { leadId, tier: 2, found: false });
            }
        } else {
            broadcastEvent('enrich:tier', { leadId, tier: 2, message: '已获取关键联系方式，跳过天眼查穿透' });
        }

        // ── Tier 3: Website Scraping ────────────────────────────────────────
        const currentPhones = result.contacts.filter(c => c.type === 'phone').length;

        // Always try to fetch website generic contacts as fallback/supplement
        if (currentPhones < 2) {
            broadcastEvent('enrich:tier', { leadId, tier: 3, message: '启动官网爬虫，搜索联系页面...' });
            const wResult = await scrapeCompanyWebsite(company, companyDomain);

            let foundT3 = false;
            if (wResult.phone) {
                // Ensure we don't duplicate
                if (!result.contacts.find(c => c.value === wResult.phone)) {
                    result.contacts.push({ type: 'phone', value: wResult.phone, tier: 'website', source: '官网公开电话' });
                    foundT3 = true;
                }
            }
            if (wResult.email) {
                if (!result.contacts.find(c => c.value === wResult.email)) {
                    result.contacts.push({ type: 'email', value: wResult.email, tier: 'website', source: '官网公开邮箱' });
                    foundT3 = true;
                }
            }

            if (foundT3) {
                broadcastEvent('enrich:tier', { leadId, tier: 3, found: true });
            } else {
                broadcastEvent('enrich:tier', { leadId, tier: 3, found: false });
            }
        } else {
            broadcastEvent('enrich:tier', { leadId, tier: 3, message: '已满足联系方式阈值，跳过官网爬虫' });
        }

        // Cleanup empty array items and format done
        result.enrichmentStatus = 'done';
        broadcastEvent('enrich:done', result);

        return res.json(result);
    } catch (err) {
        console.error('Enrichment pipeline error:', err);
        result.enrichmentStatus = 'failed';
        broadcastEvent('enrich:error', { leadId, error: String(err) });
        return res.status(500).json({ ...result, error: String(err) });
    }
});

/**
 * Tier 1: Scrape Sales Navigator lead profile for Contact Info section
 */
async function scrapeSNContactInfo(linkedinUrl: string) {
    const result = {
        wechat: null as string | null,
        phone: null as string | null,
        email: null as string | null,
    };

    try {
        const ctx = await getContext();
        await randDelay(1000, 2000);
        const page = await ctx.newPage();

        let snUrl = linkedinUrl;
        if (linkedinUrl.includes('linkedin.com/in/')) {
            const handle = linkedinUrl.split('/in/')[1].replace(/\/$/, '');
            snUrl = `https://www.linkedin.com/sales/lead/${handle}`;
        }

        await page.goto(snUrl, { waitUntil: 'domcontentloaded', timeout: 20_000 });
        await randDelay(1500, 3000);

        // Try to expand "Contact Info" section
        const contactBtn = page.locator('button:has-text("Contact info"), button:has-text("联系方式")').first();
        if (await contactBtn.isVisible()) {
            await contactBtn.click();
            await randDelay(1000, 2000);
        }

        // Extract text from About + Contact sections
        const text = await page.evaluate(() => {
            const sections = document.querySelectorAll(
                '[data-test-lead-actions-container], .lead-section__body, .contact-info, [class*="contact"], [class*="about"]'
            );
            return Array.from(sections).map(el => el.textContent || '').join(' ');
        });

        // 1. Extract WeChat from text
        const wechatMatch = /(?:微信[：:号]?\s*|wechat[：:\s]+|wxid[：:\s]+)([a-zA-Z0-9_\-]{4,30})/gi.exec(text);
        if (wechatMatch) {
            result.wechat = wechatMatch[1].trim();
        }

        // 2. Extract Phone (basic matching)
        const phoneMatch = /(?:手机|电话|Mobile|Phone)[：:\s]+(\+?[0-9\-\s]{8,15})/i.exec(text);
        if (phoneMatch) {
            result.phone = phoneMatch[1].trim();
        }

        // 3. Extract Email (basic matching)
        const emailMatch = /(?:邮箱|Email)[：:\s]+([a-zA-Z0-9._-]+@[a-zA-Z0-9._-]+\.[a-zA-Z0-9_-]+)/i.exec(text);
        if (emailMatch) {
            result.email = emailMatch[1].trim();
        }

        await page.close();
    } catch (err) {
        console.error('SN contact scrape error:', err);
    }

    return result;
}

export default router;
