import { createContext, useContext, useState, useMemo, useEffect, useCallback, type ReactNode } from 'react';
import type { Lead, FilterState, EnrichmentStatus, Contact } from '../types';
import { leadsData } from '../data/leads';

const API_BASE = 'http://127.0.0.1:3001';

interface LeadsContextType {
    leads: Lead[];
    filteredLeads: Lead[];
    selectedLead: Lead | null;
    filters: FilterState;
    setSelectedLead: (lead: Lead | null) => void;
    setFilters: (filters: Partial<FilterState>) => void;
    addLeads: (newLeads: Lead[]) => void;
    updateLead: (id: string, patch: Partial<Lead>) => void;
    enrichLead: (lead: Lead) => Promise<void>;
    enrichAllLeads: () => Promise<void>;
    searchLeads: (company: string, keywords: string) => void;
    searchStatus: string;
    isSearching: boolean;
    stats: {
        total: number; hot: number; warm: number; cold: number;
        avgScore: number; enriched: number;
    };
}

const LeadsContext = createContext<LeadsContextType | null>(null);

// Seed every lead with at least the company website as a fallback contact
function seedWebsiteContacts(raw: Lead[]): Lead[] {
    return raw.map(lead => {
        if (!lead.companyDomain) return lead;
        // Don't duplicate if already exists
        const alreadyHasWebsite = lead.contacts.some(
            c => c.tier === 'website' && c.type === 'address'
        );
        if (alreadyHasWebsite) return lead;
        const websiteContact: Contact = {
            type: 'address',
            value: `https://www.${lead.companyDomain}`,
            tier: 'website',
            source: lead.companyDomain,
        };
        return { ...lead, contacts: [...lead.contacts, websiteContact] };
    });
}

export function LeadsProvider({ children }: { children: ReactNode }) {
    const [leads, setLeads] = useState<Lead[]>(() => seedWebsiteContacts(leadsData));
    const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
    const [filters, setFiltersState] = useState<FilterState>({
        segment: 'all', keyFunction: 'all', status: 'all', search: '',
    });
    const [searchStatus, setSearchStatus] = useState('');
    const [isSearching, setIsSearching] = useState(false);

    // ── SSE real-time updates ───────────────────────────────────────────────
    useEffect(() => {
        let es: EventSource;
        try {
            es = new EventSource(`${API_BASE}/api/stream`);

            // Tier events
            const handleTier = (leadId: string, newContacts: Contact[], tierLabel: EnrichmentStatus) => {
                setLeads(prev => prev.map(l => {
                    if (l.id !== leadId) return l;
                    const merged = [...(l.contacts ?? [])];
                    newContacts.forEach(c => {
                        if (!merged.find(m => m.value === c.value)) merged.push(c);
                    });
                    return { ...l, contacts: merged, enrichmentStatus: tierLabel };
                }));
            };

            es.addEventListener('enrich:tier1', (e) => {
                const { leadId, contacts } = JSON.parse(e.data);
                handleTier(leadId, contacts, 'loading');
            });
            es.addEventListener('enrich:tier2', (e) => {
                const { leadId, contacts } = JSON.parse(e.data);
                handleTier(leadId, contacts, 'loading');
            });
            es.addEventListener('enrich:tier3', (e) => {
                const { leadId, contacts } = JSON.parse(e.data);
                handleTier(leadId, contacts, 'loading');
            });

            es.addEventListener('enrich:start', (e) => {
                const { leadId } = JSON.parse(e.data);
                setLeads(prev => prev.map(l =>
                    l.id === leadId ? { ...l, enrichmentStatus: 'loading' as EnrichmentStatus } : l
                ));
            });

            es.addEventListener('enrich:done', (e) => {
                const data = JSON.parse(e.data);
                setLeads(prev => prev.map(l => {
                    if (l.id !== data.leadId) return l;
                    const merged = [...(l.contacts ?? [])];
                    (data.contacts ?? []).forEach((c: Contact) => {
                        if (!merged.find(m => m.value === c.value)) merged.push(c);
                    });
                    // Backward compat: set email/phone from contacts
                    const emailContact = merged.find(c => c.type === 'email');
                    const phoneContact = merged.find(c => c.type === 'phone');
                    return {
                        ...l, contacts: merged,
                        email: emailContact?.value ?? l.email,
                        phone: phoneContact?.value ?? l.phone,
                        emailVerified: !!emailContact && emailContact.tier === 'direct',
                        enrichmentStatus: 'done' as EnrichmentStatus,
                        enrichedAt: new Date().toISOString().split('T')[0],
                    };
                }));
                setSelectedLead(prev => {
                    if (!prev || prev.id !== data.leadId) return prev;
                    const merged = [...(prev.contacts ?? [])];
                    (data.contacts ?? []).forEach((c: Contact) => {
                        if (!merged.find(m => m.value === c.value)) merged.push(c);
                    });
                    return { ...prev, contacts: merged, enrichmentStatus: 'done' as EnrichmentStatus };
                });
            });

            es.addEventListener('enrich:error', (e) => {
                const { leadId } = JSON.parse(e.data);
                setLeads(prev => prev.map(l =>
                    l.id === leadId ? { ...l, enrichmentStatus: 'failed' as EnrichmentStatus } : l
                ));
            });

            es.addEventListener('search:status', (e) => {
                setSearchStatus(JSON.parse(e.data).message);
            });

            es.addEventListener('search:done', (e) => {
                const { leads: newLeads, message } = JSON.parse(e.data);
                setSearchStatus(message);
                setIsSearching(false);
                if (newLeads?.length > 0) {
                    const mapped: Lead[] = newLeads.map((l: any) => ({
                        ...l,
                        segment: 'consumer-iot' as const,
                        keyFunction: 'pm' as const,
                        score: 5, status: 'warm' as const, tags: ['待分类'],
                        productMatches: [], iceBreaker: { email: '', wechat: '' },
                        contacts: [],
                        enrichmentStatus: 'idle' as EnrichmentStatus,
                        emailVerified: false,
                        createdAt: new Date().toISOString().split('T')[0],
                    }));
                    setLeads(prev => {
                        const existing = new Set(prev.map(l => l.linkedinUrl).filter(Boolean));
                        return [...mapped.filter(l => !l.linkedinUrl || !existing.has(l.linkedinUrl)), ...prev];
                    });
                }
            });
        } catch (err) {
            console.warn('SSE not available:', err);
        }
        return () => es?.close();
    }, []);

    const filteredLeads = useMemo(() => {
        return leads.filter(lead => {
            if (filters.segment !== 'all' && lead.segment !== filters.segment) return false;
            if (filters.keyFunction !== 'all' && lead.keyFunction !== filters.keyFunction) return false;
            if (filters.status !== 'all' && lead.status !== filters.status) return false;
            if (filters.search) {
                const q = filters.search.toLowerCase();
                if (![lead.name, lead.company, lead.title, lead.region].some(f => f.toLowerCase().includes(q))) return false;
            }
            return true;
        }).sort((a, b) => b.score - a.score);
    }, [leads, filters]);

    const stats = useMemo(() => ({
        total: leads.length,
        hot: leads.filter(l => l.status === 'hot').length,
        warm: leads.filter(l => l.status === 'warm').length,
        cold: leads.filter(l => l.status === 'cold').length,
        avgScore: Math.round(leads.reduce((s, l) => s + l.score, 0) / leads.length * 10) / 10,
        enriched: leads.filter(l => l.enrichmentStatus === 'done').length,
    }), [leads]);

    const setFilters = (partial: Partial<FilterState>) =>
        setFiltersState(prev => ({ ...prev, ...partial }));

    const addLeads = (newLeads: Lead[]) => setLeads(prev => [...newLeads, ...prev]);

    const updateLead = (id: string, patch: Partial<Lead>) => {
        setLeads(prev => prev.map(l => l.id === id ? { ...l, ...patch } : l));
        setSelectedLead(prev => prev?.id === id ? { ...prev, ...patch } : prev);
    };

    const enrichLead = useCallback(async (lead: Lead) => {
        try {
            await fetch(`${API_BASE}/api/enrich`, {
                method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    leadId: lead.id, linkedinUrl: lead.linkedinUrl,
                    name: lead.name, company: lead.company, region: lead.region,
                    companyDomain: lead.companyDomain,
                }),
            });
        } catch { updateLead(lead.id, { enrichmentStatus: 'failed' }); }
    }, []);

    const enrichAllLeads = useCallback(async () => {
        const idle = leads.filter(l => l.enrichmentStatus === 'idle');
        for (const lead of idle) {
            await enrichLead(lead);
            await new Promise(r => setTimeout(r, 2000));
        }
    }, [leads, enrichLead]);

    const searchLeads = useCallback((company: string, keywords: string) => {
        if (!company && !keywords) return;
        setIsSearching(true);
        setSearchStatus(`🔍 正在搜索 "${company} ${keywords}"...`);
        fetch(`${API_BASE}/api/search`, {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ company, keywords, maxPages: 3 }),
        }).catch(() => { setIsSearching(false); setSearchStatus('❌ 后端未启动，请运行 npm run dev:all'); });
    }, []);

    return (
        <LeadsContext.Provider value={{
            leads, filteredLeads, selectedLead, filters,
            setSelectedLead, setFilters, addLeads, updateLead,
            enrichLead, enrichAllLeads, searchLeads,
            searchStatus, isSearching, stats,
        }}>
            {children}
        </LeadsContext.Provider>
    );
}

export function useLeads() {
    const ctx = useContext(LeadsContext);
    if (!ctx) throw new Error('useLeads must be used within LeadsProvider');
    return ctx;
}
