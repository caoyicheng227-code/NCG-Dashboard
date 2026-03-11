/**
 * Perplexity AI — WeChat ID hunter for China-region leads
 * Uses Perplexity's search-grounded LLM to find publicly available WeChat IDs
 * 
 * Falls back gracefully when PERPLEXITY_API_KEY is not set.
 */

interface WeChatResult {
    wechat: string | null;
    confidence: number; // 0-100
    source: 'perplexity' | 'not-found';
    rawSnippet?: string;
}

const WECHAT_REGEX = /(?:微信[：:号]?\s*|wechat[：:\s]+|wechat?id[：:\s]+)([a-zA-Z0-9_\-]{4,30})/gi;

export async function searchWeChat(name: string, company: string): Promise<WeChatResult> {
    const apiKey = process.env.PERPLEXITY_API_KEY;

    if (!apiKey) {
        console.log('⚠️  PERPLEXITY_API_KEY not set — WeChat search skipped');
        return { wechat: null, confidence: 0, source: 'not-found' };
    }

    const query = `"${name}" "${company}" 微信 OR WeChat site:linkedin.com OR site:weixin.qq.com OR site:baidu.com`;

    try {
        const res = await fetch('https://api.perplexity.ai/chat/completions', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${apiKey}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                model: 'llama-3.1-sonar-large-128k-online',
                messages: [
                    {
                        role: 'system',
                        content:
                            'You are a research assistant. Extract WeChat IDs from search results. ' +
                            'Return ONLY the WeChat ID string if found, or "NOT_FOUND" if not found. ' +
                            'Never make up an ID. A WeChat ID is typically 6-20 alphanumeric characters.',
                    },
                    {
                        role: 'user',
                        content: `Search for the WeChat ID of ${name} who works at ${company}. ` +
                            `Query: ${query}`,
                    },
                ],
                search_domain_filter: ['linkedin.com', 'weixin.qq.com', 'zhihu.com'],
                return_citations: true,
                temperature: 0.1,
            }),
        });

        if (!res.ok) {
            console.error(`Perplexity API error ${res.status}`);
            return { wechat: null, confidence: 0, source: 'not-found' };
        }

        const data = await res.json() as any;
        const content: string = data?.choices?.[0]?.message?.content || 'NOT_FOUND';

        if (content.trim() === 'NOT_FOUND' || content.toLowerCase().includes('not found')) {
            return { wechat: null, confidence: 0, source: 'not-found' };
        }

        // Try regex extraction from response
        const match = WECHAT_REGEX.exec(content);
        if (match) {
            return {
                wechat: match[1],
                confidence: 70,
                source: 'perplexity',
                rawSnippet: content.slice(0, 200),
            };
        }

        // If Perplexity returned something that looks like an ID (short alphanumeric)
        const cleaned = content.trim().replace(/['""`]/g, '');
        if (/^[a-zA-Z0-9_\-]{4,30}$/.test(cleaned)) {
            return {
                wechat: cleaned,
                confidence: 55,
                source: 'perplexity',
                rawSnippet: content.slice(0, 200),
            };
        }

        return { wechat: null, confidence: 0, source: 'not-found' };
    } catch (err) {
        console.error('Perplexity fetch failed:', err);
        return { wechat: null, confidence: 0, source: 'not-found' };
    }
}
