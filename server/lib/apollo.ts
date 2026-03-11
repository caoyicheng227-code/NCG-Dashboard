/**
 * Apollo.io API integration for email + phone enrichment
 * Docs: https://apolloio.github.io/apollo-api-docs/
 * 
 * Falls back to mock data if APOLLO_API_KEY is not set.
 */

interface ApolloResult {
    email: string | null;
    phone: string | null;
    emailVerified: boolean;
    source: 'apollo' | 'mock' | 'not-found';
}

export async function enrichWithApollo(
    linkedinUrl: string,
    name: string,
    company: string,
): Promise<ApolloResult> {
    const apiKey = process.env.APOLLO_API_KEY;

    if (!apiKey) {
        console.log('⚠️  APOLLO_API_KEY not set — returning mock result');
        return mockResult(linkedinUrl);
    }

    try {
        // Apollo People Match API
        const res = await fetch('https://api.apollo.io/v1/people/match', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Cache-Control': 'no-cache',
                'X-Api-Key': apiKey,
            },
            body: JSON.stringify({
                linkedin_url: linkedinUrl,
                name,
                organization_name: company,
                reveal_personal_emails: true,
                reveal_phone_number: true,
            }),
        });

        if (!res.ok) {
            const err = await res.text();
            console.error(`Apollo API error ${res.status}: ${err}`);
            return { email: null, phone: null, emailVerified: false, source: 'not-found' };
        }

        const data = await res.json() as any;
        const person = data?.person;

        if (!person) return { email: null, phone: null, emailVerified: false, source: 'not-found' };

        const email = person.email || null;
        const phone = person.phone_numbers?.[0]?.sanitized_number || null;

        console.log(`✅ Apollo found: email=${email ? '****' : 'null'}, phone=${phone ? '****' : 'null'}`);

        return {
            email,
            phone,
            emailVerified: !!email,
            source: 'apollo',
        };
    } catch (err) {
        console.error('Apollo fetch failed:', err);
        return { email: null, phone: null, emailVerified: false, source: 'not-found' };
    }
}

function mockResult(_linkedinUrl: string): ApolloResult {
    // Return empty — we never fabricate contact data
    return { email: null, phone: null, emailVerified: false, source: 'mock' };
}
