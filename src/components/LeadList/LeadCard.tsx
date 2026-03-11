import { useLeads } from '../../context/LeadsContext';
import { Zap, Loader2, CheckCircle2, Mail, Phone, MapPin, ExternalLink } from 'lucide-react';
import type { Lead, Contact } from '../../types';
import { FUNCTION_COLORS, FUNCTION_LABELS } from './FunctionTabs';

const SEGMENT_LABELS: Record<string, string> = {
    'installation-equipment': '安装&设备',
    'automation-security': '自动化&安防',
    'consumer-iot': '消费IoT',
    'new-energy-power': '新能源',
};

const TIER_STYLE: Record<string, { bg: string; border: string; color: string; label: string }> = {
    direct: { bg: '#052', border: '#22C55E40', color: '#22C55E', label: '直接' },
    tianyancha: { bg: '#003163', border: '#60A5FA40', color: '#60A5FA', label: '天眼查' },
    website: { bg: '#1a1a22', border: '#9CA3AF40', color: '#9CA3AF', label: '官网' },
};

function ContactChip({ contact }: { contact: Contact }) {
    const tier = TIER_STYLE[contact.tier] || TIER_STYLE.website;
    const Icon = contact.type === 'email' ? Mail : contact.type === 'phone' ? Phone : MapPin;
    const href = contact.type === 'email' ? `mailto:${contact.value}` : contact.type === 'phone' ? `tel:${contact.value}` : undefined;

    const chip = (
        <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 5,
            background: tier.bg, border: `1px solid ${tier.border}`,
            borderRadius: 6, padding: '4px 8px', fontSize: 11,
            color: tier.color, fontWeight: 500,
            cursor: href ? 'pointer' : 'default',
            maxWidth: 220, overflow: 'hidden',
        }}>
            <Icon size={11} />
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{contact.value}</span>
            <span style={{ opacity: 0.6, fontSize: 9, flexShrink: 0 }}>[{tier.label}]</span>
        </div>
    );

    return href ? <a href={href} style={{ textDecoration: 'none' }}>{chip}</a> : chip;
}

function ScoreGauge({ score }: { score: number }) {
    const color = score >= 8 ? '#22C55E' : score >= 6 ? '#F59E0B' : '#FF4444';
    const size = 40;
    const r = 16; const circ = 2 * Math.PI * r;
    const pct = score / 10;
    return (
        <div style={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
            <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
                <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth={3} />
                <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={3}
                    strokeDasharray={circ} strokeDashoffset={circ * (1 - pct)}
                    strokeLinecap="round" style={{ transition: 'stroke-dashoffset 0.6s ease' }} />
            </svg>
            <span style={{
                position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 13, fontWeight: 700, color,
            }}>{score}</span>
        </div>
    );
}

export default function LeadCard({ lead }: { lead: Lead }) {
    const { setSelectedLead, enrichLead } = useLeads();
    const isEnriching = lead.enrichmentStatus === 'loading';
    const isEnriched = lead.enrichmentStatus === 'done';

    const initials = lead.name.split(' ').map(p => p[0]).join('').slice(0, 2);
    const fnColor = FUNCTION_COLORS[lead.keyFunction] || '#8B9BB4';
    const fnLabel = FUNCTION_LABELS[lead.keyFunction] || lead.keyFunction;

    const avatarBg = `linear-gradient(135deg, ${fnColor}99 0%, ${fnColor}44 100%)`;

    const handleEnrich = (e: React.MouseEvent) => {
        e.stopPropagation();
        enrichLead(lead);
    };

    return (
        <div
            onClick={() => setSelectedLead(lead)}
            style={{
                background: 'var(--bg-card)',
                border: '1px solid var(--border-subtle)',
                borderRadius: 12,
                padding: '14px 16px',
                cursor: 'pointer',
                transition: 'border-color 0.15s, transform 0.1s',
                display: 'flex', flexDirection: 'column', gap: 10,
            }}
            onMouseEnter={e => {
                (e.currentTarget as HTMLDivElement).style.borderColor = fnColor + '60';
                (e.currentTarget as HTMLDivElement).style.transform = 'translateY(-1px)';
            }}
            onMouseLeave={e => {
                (e.currentTarget as HTMLDivElement).style.borderColor = 'var(--border-subtle)';
                (e.currentTarget as HTMLDivElement).style.transform = 'translateY(0)';
            }}
        >
            {/* Row 1: Avatar + Info + Score */}
            <div className="lead-card-content" style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                {/* Avatar */}
                <div style={{
                    width: 44, height: 44, borderRadius: 12, flexShrink: 0,
                    background: avatarBg, display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 14, fontWeight: 700, color: '#fff',
                    boxShadow: `0 0 0 2px ${fnColor}30`, position: 'relative',
                }}>
                    {initials.toUpperCase()}
                    {isEnriching && (
                        <Loader2 size={14} style={{
                            position: 'absolute', bottom: -5, right: -5,
                            color: '#FF6900', animation: 'spin 1s linear infinite',
                            background: 'var(--bg-primary)', borderRadius: '50%', padding: 1,
                        }} />
                    )}
                    {isEnriched && (
                        <CheckCircle2 size={14} style={{
                            position: 'absolute', bottom: -5, right: -5,
                            color: '#22C55E', background: 'var(--bg-primary)', borderRadius: '50%',
                        }} />
                    )}
                </div>

                {/* Name + Title + Company */}
                <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                        <span style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-primary)', lineHeight: 1.2 }}>
                            {lead.name}
                        </span>
                        {/* Status badge */}
                        {lead.status === 'hot' && (
                            <span style={{ fontSize: 10, background: '#FF444420', border: '1px solid #FF444440', color: '#FF4444', borderRadius: 6, padding: '1px 6px', fontWeight: 600 }}>
                                Hot 🔥
                            </span>
                        )}
                        {lead.status === 'warm' && (
                            <span style={{ fontSize: 10, background: '#FF880020', border: '1px solid #FF880040', color: '#FF8800', borderRadius: 6, padding: '1px 6px', fontWeight: 600 }}>
                                Warm
                            </span>
                        )}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {lead.title}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 4, flexWrap: 'wrap' }}>
                        {lead.companyDomain && (
                            <img src={`https://www.google.com/s2/favicons?domain=${lead.companyDomain}&sz=16`}
                                style={{ width: 14, height: 14, borderRadius: 2 }} alt="" />
                        )}
                        <span style={{ fontSize: 12, color: 'var(--text-secondary)', fontWeight: 500 }}>{lead.company}</span>
                        <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>·</span>
                        <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{lead.region}</span>
                    </div>
                </div>

                {/* Score gauge */}
                <ScoreGauge score={lead.score} />
            </div>

            {/* Row 2: Function badge + Segment badge + Enrich button */}
            <div className="lead-card-actions" style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                {/* Function badge */}
                <span style={{
                    fontSize: 10, padding: '2px 8px', borderRadius: 99, fontWeight: 700,
                    background: `${fnColor}20`, border: `1px solid ${fnColor}50`, color: fnColor,
                }}>
                    {fnLabel}
                </span>
                {/* Segment badge */}
                <span style={{
                    fontSize: 10, padding: '2px 8px', borderRadius: 99, fontWeight: 500,
                    background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: 'var(--text-muted)',
                }}>
                    {SEGMENT_LABELS[lead.segment] || lead.segment}
                </span>

                <div style={{ flex: 1 }} />

                {/* Source badge */}
                {lead.source && (
                    <span style={{
                        fontSize: 10, padding: '2px 8px', borderRadius: 99, fontWeight: 500,
                        background: lead.source === 'UL Connect' ? '#007FFF15' : '#0a66c215',
                        border: lead.source === 'UL Connect' ? '1px solid #007FFF30' : '1px solid #0a66c230',
                        color: lead.source === 'UL Connect' ? '#007FFF' : '#0a66c2',
                    }}>
                        {lead.source}
                    </span>
                )}

                {/* Product match */}
                {lead.productMatches[0] && (
                    <span style={{
                        fontSize: 10, padding: '2px 8px', borderRadius: 99, fontWeight: 500,
                        background: '#FF690015', border: '1px solid #FF690030', color: '#FF6900',
                    }}>
                        {lead.productMatches[0].name}{lead.productMatches[0].grade ? ` ${lead.productMatches[0].grade}` : ''}
                    </span>
                )}

                {/* Enrich button */}
                {!isEnriched && !isEnriching && (
                    <button
                        onClick={handleEnrich}
                        title="3层富化：Apollo → 天眼查 → 官网"
                        style={{
                            display: 'flex', alignItems: 'center', gap: 4,
                            fontSize: 10, padding: '3px 8px', borderRadius: 99,
                            background: '#FF690015', border: '1px solid #FF690040',
                            color: '#FF6900', cursor: 'pointer', fontWeight: 600,
                            transition: 'all 0.15s',
                        }}
                    >
                        <Zap size={10} />
                        富化
                    </button>
                )}
                {isEnriching && (
                    <span style={{ fontSize: 10, color: '#FF6900', display: 'flex', alignItems: 'center', gap: 4 }}>
                        <Loader2 size={10} style={{ animation: 'spin 1s linear infinite' }} />
                        富化中…
                    </span>
                )}

                {/* LinkedIn */}
                {lead.linkedinUrl && (
                    <a href={lead.linkedinUrl} target="_blank" rel="noreferrer"
                        onClick={e => e.stopPropagation()}
                        style={{ color: 'var(--text-muted)', lineHeight: 0 }}>
                        <ExternalLink size={12} />
                    </a>
                )}
            </div>

            {/* Row 3: Contacts (if any) */}
            {lead.contacts.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {lead.contacts.slice(0, 3).map((c, i) => <ContactChip key={i} contact={c} />)}
                    {lead.contacts.length > 3 && (
                        <span style={{ fontSize: 10, color: 'var(--text-muted)', alignSelf: 'center' }}>
                            +{lead.contacts.length - 3} 更多
                        </span>
                    )}
                </div>
            )}
        </div>
    );
}
