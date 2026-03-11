import React, { useState, useEffect } from 'react';
import type { Lead, Contact } from '../../types';
import { useLeads } from '../../context/LeadsContext';
import ScoreGauge from '../UI/ScoreGauge';
import NCGCopilot from './NCGCopilot';
import {
    X, Mail, Phone, MapPin, Linkedin,
    Sparkles, Copy, Check, Bot,
    Shield, ExternalLink,
} from 'lucide-react';

type Tab = 'contact' | 'analysis' | 'toolkit';

export default function DrawerPanel() {
    const { selectedLead, setSelectedLead } = useLeads();
    const [activeTab, setActiveTab] = useState<Tab>('contact');
    const [mounted, setMounted] = useState(false);
    const [copiedKey, setCopiedKey] = useState<string | null>(null);

    useEffect(() => {
        if (selectedLead) {
            setMounted(false);
            setTimeout(() => setMounted(true), 10);
            setActiveTab('contact');
        }
    }, [selectedLead?.id]);

    if (!selectedLead) return null;

    const copy = async (text: string, key: string) => {
        await navigator.clipboard.writeText(text);
        setCopiedKey(key);
        setTimeout(() => setCopiedKey(null), 2000);
    };

    return (
        <>
            {/* Backdrop */}
            <div
                onClick={() => setSelectedLead(null)}
                style={{
                    position: 'fixed', inset: 0, zIndex: 40,
                    background: 'rgba(0,0,0,0.5)',
                    backdropFilter: 'blur(2px)',
                    opacity: mounted ? 1 : 0,
                    transition: 'opacity 0.3s ease',
                }}
            />

            {/* Drawer */}
            <aside className="drawer-panel" style={{
                position: 'fixed', top: 0, right: 0, bottom: 0, zIndex: 50,
                width: 480,
                background: 'var(--bg-secondary)',
                borderLeft: '1px solid var(--border-subtle)',
                display: 'flex', flexDirection: 'column',
                transform: mounted ? 'translateX(0)' : 'translateX(100%)',
                transition: 'transform 0.32s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
                overflowY: 'auto',
                boxShadow: '-8px 0 32px rgba(0,0,0,0.4)',
            }}>
                <DrawerHeader lead={selectedLead} onClose={() => setSelectedLead(null)} />

                {/* Tabs */}
                <div style={{ display: 'flex', borderBottom: '1px solid var(--border-subtle)', padding: '0 20px' }}>
                    {([
                        { key: 'contact', label: '联系方式', icon: Mail },
                        { key: 'analysis', label: 'AI 分析', icon: Sparkles },
                        { key: 'toolkit', label: 'NCG 话术', icon: Bot },
                    ] as { key: Tab; label: string; icon: React.ElementType }[]).map(({ key, label, icon: Icon }) => (
                        <button
                            key={key}
                            onClick={() => setActiveTab(key)}
                            style={{
                                padding: '12px 16px', background: 'transparent', border: 'none',
                                borderBottom: activeTab === key ? '2px solid #FF6900' : '2px solid transparent',
                                color: activeTab === key ? '#FF6900' : 'var(--text-secondary)',
                                cursor: 'pointer', fontSize: 12,
                                fontWeight: activeTab === key ? 600 : 400,
                                display: 'flex', alignItems: 'center', gap: 6, transition: 'all 0.15s',
                            }}
                        >
                            <Icon size={13} />
                            {label}
                        </button>
                    ))}
                </div>

                {/* Tab content */}
                <div style={{ flex: 1, overflowY: 'auto', padding: '20px' }}>
                    {activeTab === 'contact' && (
                        <ContactTab lead={selectedLead} copy={copy} copiedKey={copiedKey} />
                    )}
                    {activeTab === 'analysis' && (
                        <AnalysisTab lead={selectedLead} />
                    )}
                    {activeTab === 'toolkit' && (
                        <NCGCopilot lead={selectedLead} />
                    )}
                </div>
            </aside>
        </>
    );
}

/* ── Header ─────────────────────────────────────────────── */
function DrawerHeader({ lead, onClose }: { lead: Lead; onClose: () => void }) {
    const STATUS_CONFIG = {
        hot: { label: 'Hot 🔥', color: '#FF4444' },
        warm: { label: 'Warm', color: '#FF8800' },
        cold: { label: 'Cold', color: '#60A5FA' },
    };
    const status = STATUS_CONFIG[lead.status];
    const initials = lead.name.split(/[\s·]/).filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase();
    const bgColors = ['#2563EB', '#7C3AED', '#DB2777', '#DC2626', '#D97706', '#059669', '#0891B2'];
    const avatarBg = bgColors[lead.name.length % bgColors.length];

    return (
        <div style={{
            padding: '20px',
            background: 'linear-gradient(180deg, rgba(0,55,129,0.15) 0%, transparent 100%)',
            borderBottom: '1px solid var(--border-subtle)',
        }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14 }}>
                <div style={{
                    width: 56, height: 56, borderRadius: 14, background: avatarBg,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 20, fontWeight: 700, color: '#fff', flexShrink: 0,
                }}>
                    {initials}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                        <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: 'var(--text-primary)' }}>{lead.name}</h2>
                        <span style={{
                            fontSize: 10, padding: '2px 7px', borderRadius: 99,
                            background: `${status.color}20`, color: status.color,
                            border: `1px solid ${status.color}40`, fontWeight: 600,
                        }}>{status.label}</span>
                    </div>
                    <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 6 }}>{lead.title}</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 12, color: 'var(--text-muted)' }}>
                        {lead.companyDomain && (
                            <img
                                src={`https://www.google.com/s2/favicons?domain=${lead.companyDomain}&sz=32`}
                                alt="" style={{ width: 14, height: 14, borderRadius: 3 }}
                                onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                            />
                        )}
                        <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{lead.company}</span>
                        <span>·</span>
                        <MapPin size={10} />
                        <span>{lead.region}</span>
                    </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                    <ScoreGauge score={lead.score} size={52} />
                    <button onClick={onClose} style={{
                        background: 'rgba(255,255,255,0.08)', border: 'none', borderRadius: 8,
                        width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center',
                        cursor: 'pointer', color: 'var(--text-secondary)',
                    }}>
                        <X size={15} />
                    </button>
                </div>
            </div>
            {/* Tags */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 12 }}>
                {(lead.tags ?? []).map(tag => (
                    <span key={tag} style={{
                        fontSize: 10, padding: '2px 8px', borderRadius: 99,
                        background: 'rgba(255,255,255,0.07)', color: 'var(--text-secondary)',
                        border: '1px solid var(--border-subtle)',
                    }}>{tag}</span>
                ))}
            </div>
        </div>
    );
}

/* ── Contact Tab ─────────────────────────────────────────── */
function ContactTab({ lead, copy, copiedKey }: {
    lead: Lead;
    copy: (t: string, k: string) => void;
    copiedKey: string | null;
}) {
    const TIER_CONFIG: Record<string, { color: string; label: string; bg: string; border: string }> = {
        direct: { color: '#22C55E', label: '🟢 Apollo', bg: '#05200d', border: '#22C55E30' },
        tianyancha: { color: '#60A5FA', label: '🔵 天眼查', bg: '#001228', border: '#60A5FA30' },
        website: { color: '#9CA3AF', label: '⚫ 官网', bg: '#1a1a22', border: '#9CA3AF25' },
    };

    const contacts: Contact[] = lead.contacts ?? [];

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {contacts.length > 0 ? (
                contacts.map((contact, idx) => {
                    const tier = TIER_CONFIG[contact.tier] || TIER_CONFIG.website;
                    const Icon = contact.type === 'email' ? Mail : contact.type === 'phone' ? Phone : MapPin;
                    const isUrl = contact.value.startsWith('http');
                    const href = contact.type === 'email'
                        ? `mailto:${contact.value}`
                        : contact.type === 'phone'
                            ? `tel:${contact.value}`
                            : isUrl ? contact.value : undefined;
                    const isExternal = contact.type === 'address' && isUrl;
                    const key = `contact-${idx}`;
                    return (
                        <div key={idx} style={{
                            display: 'flex', alignItems: 'center', gap: 12,
                            padding: '12px 14px', background: tier.bg, borderRadius: 10,
                            border: `1px solid ${tier.border}`,
                        }}>
                            <div style={{ width: 36, height: 36, borderRadius: 8, flexShrink: 0, background: `${tier.color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <Icon size={15} color={tier.color} />
                            </div>
                            <div style={{ flex: 1, minWidth: 0 }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 2 }}>
                                    <span style={{ fontSize: 10, fontWeight: 600, color: tier.color }}>{tier.label}</span>
                                    {contact.source && <span style={{ fontSize: 9, color: 'var(--text-muted)' }}>via {contact.source}</span>}
                                </div>
                                <div style={{ fontSize: 13, color: 'var(--text-primary)', fontFamily: 'monospace', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                    {contact.value}
                                </div>
                            </div>
                            <div style={{ display: 'flex', gap: 6 }}>
                                {href && (
                                    <a
                                        href={href}
                                        target={isExternal ? '_blank' : undefined}
                                        rel={isExternal ? 'noopener noreferrer' : undefined}
                                        onClick={e => e.stopPropagation()}
                                        style={{ display: 'flex', alignItems: 'center', padding: '4px 8px', borderRadius: 6, background: `${tier.color}18`, border: `1px solid ${tier.color}30`, color: tier.color, fontSize: 11, textDecoration: 'none', gap: 4 }}>
                                        <ExternalLink size={11} /> {isExternal ? '访问官网' : '打开'}
                                    </a>
                                )}
                                <button onClick={() => copy(contact.value, key)} style={{
                                    width: 28, height: 28, borderRadius: 6,
                                    background: copiedKey === key ? 'rgba(34,197,94,0.2)' : 'rgba(255,255,255,0.07)',
                                    border: `1px solid ${copiedKey === key ? 'rgba(34,197,94,0.3)' : 'var(--border-subtle)'}`,
                                    display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
                                }}>
                                    {copiedKey === key ? <Check size={12} color="#22C55E" /> : <Copy size={12} color="var(--text-muted)" />}
                                </button>
                            </div>
                        </div>
                    );
                })
            ) : (
                /* Empty state */
                <div style={{ padding: '32px', textAlign: 'center', color: 'var(--text-muted)' }}>
                    <div style={{ fontSize: 32, marginBottom: 12 }}>⚡</div>
                    <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 8 }}>
                        尚无联系方式
                    </div>
                    <div style={{ fontSize: 12, lineHeight: 1.7 }}>
                        点击卡片上的<strong style={{ color: '#FF6900' }}>「富化」</strong>按钮启动<br />
                        <span style={{ color: '#22C55E' }}>Apollo</span> → <span style={{ color: '#60A5FA' }}>天眼查</span> → <span style={{ color: '#9CA3AF' }}>官网</span> 三层检索
                    </div>
                </div>
            )}

            {/* LinkedIn link */}
            {lead.linkedinUrl && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 14px', background: 'rgba(10,102,194,0.06)', borderRadius: 10, border: '1px solid rgba(10,102,194,0.2)' }}>
                    <Linkedin size={16} color="#0A66C2" />
                    <a href={lead.linkedinUrl} target="_blank" rel="noopener noreferrer" style={{ fontSize: 13, color: '#60A5FA', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 4 }}>
                        查看 LinkedIn Profile <ExternalLink size={11} />
                    </a>
                </div>
            )}

            {/* Last activity */}
            {lead.lastActivity && (
                <div style={{ marginTop: 4 }}>
                    <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 8 }}>
                        最近 LinkedIn 动态
                    </div>
                    <div style={{ padding: '14px', background: 'linear-gradient(135deg, rgba(10,102,194,0.1) 0%, rgba(0,55,129,0.05) 100%)', border: '1px solid rgba(10,102,194,0.2)', borderRadius: 10 }}>
                        <p style={{ margin: '0 0 10px', fontSize: 13, color: 'var(--text-primary)', lineHeight: 1.6 }}>
                            "{lead.lastActivity.content}"
                        </p>
                        <div style={{ display: 'flex', gap: 12, fontSize: 11, color: 'var(--text-muted)' }}>
                            <span>📅 {lead.lastActivity.date}</span>
                            <span>👍 {lead.lastActivity.likes.toLocaleString()}</span>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

/* ── Analysis Tab ────────────────────────────────────────── */
function AnalysisTab({ lead }: { lead: Lead }) {
    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {/* Score card */}
            <div style={{ padding: '20px', background: 'linear-gradient(135deg, rgba(0,55,129,0.2) 0%, rgba(255,105,0,0.1) 100%)', border: '1px solid rgba(255,105,0,0.2)', borderRadius: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                    <ScoreGauge score={lead.score} size={80} />
                    <div>
                        <div style={{ fontSize: 12, color: '#FF6900', fontWeight: 600, marginBottom: 6 }}>AI 潜力评分</div>
                        <div style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.7, maxWidth: 300 }}>
                            {lead.scoringReason}
                        </div>
                    </div>
                </div>
            </div>

            {/* Product matches */}
            <div>
                <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 10 }}>
                    产品匹配建议
                </div>
                {lead.productMatches.map((p, i) => (
                    <div key={i} style={{ padding: '14px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-subtle)', borderRadius: 10, marginBottom: 8 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                            <div style={{ padding: '3px 10px', borderRadius: 6, background: 'rgba(0,55,129,0.3)', color: '#60A5FA', border: '1px solid rgba(96,165,250,0.2)', fontSize: 12, fontWeight: 700 }}>
                                {p.name}{p.grade && <span style={{ opacity: 0.7, marginLeft: 4 }}>{p.grade}</span>}
                            </div>
                            <div style={{ flex: 1 }} />
                            <div style={{ fontSize: 11, color: '#60A5FA', fontWeight: 600 }}>{p.confidence}%</div>
                        </div>
                        <p style={{ margin: 0, fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.6 }}>{p.reason}</p>
                    </div>
                ))}
            </div>

            {/* Data source */}
            <div style={{ padding: '10px 14px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-subtle)', borderRadius: 8, display: 'flex', alignItems: 'center', gap: 8 }}>
                <Shield size={12} color="var(--text-muted)" />
                <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                    数据来源：{lead.source} · {lead.enrichedAt ?? lead.createdAt}
                </span>
            </div>
        </div>
    );
}
