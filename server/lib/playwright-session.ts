import { chromium, type Browser, type BrowserContext } from 'playwright';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SESSION_FILE = path.join(__dirname, '../.linkedin-session.json');

let browser: Browser | null = null;
let context: BrowserContext | null = null;

export async function getContext(): Promise<BrowserContext> {
    if (context) return context;

    browser = await chromium.launch({
        headless: true,
        args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });

    // Restore saved session if it exists
    if (fs.existsSync(SESSION_FILE)) {
        try {
            const stored = JSON.parse(fs.readFileSync(SESSION_FILE, 'utf-8'));
            context = await browser.newContext({ storageState: stored });
            console.log('🔐 Restored LinkedIn session from disk');
            return context;
        } catch {
            console.log('⚠️  Session file invalid, re-logging in');
        }
    }

    context = await browser.newContext({
        userAgent:
            'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36',
        viewport: { width: 1440, height: 900 },
    });

    await loginLinkedIn(context);
    return context;
}

async function loginLinkedIn(ctx: BrowserContext) {
    const page = await ctx.newPage();
    console.log('🔑 Logging into LinkedIn Sales Navigator...');

    await page.goto('https://www.linkedin.com/sales/login', { waitUntil: 'networkidle' });

    // Fill credentials
    await page.fill('#username', process.env.LINKEDIN_EMAIL || '');
    await page.fill('#password', process.env.LINKEDIN_PASSWORD || '');
    await page.click('[data-litms-control-urn="login-submit"]');
    await page.waitForTimeout(3000);

    // Check for verification challenge
    if (page.url().includes('checkpoint')) {
        console.log('⚠️  LinkedIn security challenge detected — please complete manually');
        await page.waitForURL('**/sales/**', { timeout: 120_000 });
    }

    // Save session
    const state = await ctx.storageState();
    fs.writeFileSync(SESSION_FILE, JSON.stringify(state), 'utf-8');
    console.log('✅ LinkedIn login successful, session saved');
    await page.close();
}

export async function closeSession() {
    await context?.close();
    await browser?.close();
    context = null;
    browser = null;
}

// Human-like random delay
export function randDelay(minMs = 1000, maxMs = 3000): Promise<void> {
    const ms = Math.floor(Math.random() * (maxMs - minMs) + minMs);
    return new Promise(r => setTimeout(r, ms));
}
