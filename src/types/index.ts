// ── E&E Segment taxonomy ─────────────────────────────────────────────────────
export type EESegment =
    | 'installation-equipment'   // 安装与设备
    | 'automation-security'      // 工业自动化与安防
    | 'consumer-iot'             // 消费级物联网
    | 'new-energy-power';        // 新能源与电力

// ── Key Function taxonomy ────────────────────────────────────────────────────
export type KeyFunction = 'pm' | 'qa' | 'purchasing' | 'pmo' | 'engineering';

// ── Contact tiers ────────────────────────────────────────────────────────────
export type ContactTier = 'direct' | 'tianyancha' | 'website';
// direct = Apollo/Wiza personal → green
// tianyancha = 天眼查 annual report → blue
// website = scraped Contact page → gray

export interface Contact {
    type: 'email' | 'phone' | 'address';
    value: string;
    tier: ContactTier;
    verified?: boolean;
    source?: string;  // e.g. "Apollo", "天眼查年报2023", "官网/contact"
}

// ── Legacy types (kept for UI compatibility) ─────────────────────────────────
export type LeadStatus = 'hot' | 'warm' | 'cold';
export type EnrichmentStatus = 'idle' | 'loading' | 'done' | 'failed';

export interface ProductMatch {
    name: string;
    grade?: string;
    reason: string;
    confidence: number; // 0-100
}

export interface LinkedInActivity {
    date: string;
    content: string;
    likes: number;
    type: 'post' | 'share' | 'comment';
}

// ── Core Lead interface (v5.0) ────────────────────────────────────────────────
export interface Lead {
    id: string;
    name: string;
    title: string;
    company: string;
    companyDomain?: string;
    linkedinUrl?: string;
    region: string;

    // v5.0 Classification
    segment: EESegment;
    keyFunction: KeyFunction;

    // Legacy (kept for backward compat)
    tags: string[];

    // Contact information — multi-tier
    contacts: Contact[];   // multi-source contacts (replaces email/phone/wechat fields)
    email?: string;        // deprecated — use contacts
    phone?: string;        // deprecated — use contacts

    // AI scoring
    score: number; // 1-10
    scoringReason: string;
    status: LeadStatus;

    // AI intelligence
    productMatches: ProductMatch[];
    iceBreaker: {
        email: string;
        wechat: string;
    };
    // v5.0 NCG Copilot script (segment + function specific)
    ncgScript?: string;

    lastActivity?: LinkedInActivity;

    // Enrichment tracking (V2)
    enrichmentStatus: EnrichmentStatus;
    emailVerified: boolean;

    // Meta
    createdAt: string;
    enrichedAt?: string;
    source: string;
}

// ── Filter State (v5.0) ───────────────────────────────────────────────────────
export interface FilterState {
    segment: EESegment | 'all';
    keyFunction: KeyFunction | 'all';
    status: LeadStatus | 'all';
    search: string;
}
