import { useState } from 'react';
import { Search, Upload, Zap, X, Radar, Loader2, Menu } from 'lucide-react';
import { useLeads } from '../../context/LeadsContext';
import ImportZone from '../Import/ImportZone';

export default function Header({ setMobileMenuOpen }: { setMobileMenuOpen?: (v: boolean) => void }) {
    const { filters, setFilters, stats, searchLeads, enrichAllLeads, isSearching, searchStatus } = useLeads();
    const [showImport, setShowImport] = useState(false);
    const [snCompany, setSnCompany] = useState('');
    const [snKeywords, setSnKeywords] = useState('');
    const [showSnSearch, setShowSnSearch] = useState(false);

    const handleSnSearch = () => {
        if (!snCompany && !snKeywords) return;
        searchLeads(snCompany, snKeywords);
    };

    return (
        <>
            <header style={{
                borderBottom: '1px solid var(--border-subtle)',
                background: 'var(--bg-secondary)',
                position: 'relative',
                zIndex: 10,
            }}>
                {/* Main row */}
                <div style={{
                    height: 60,
                    display: 'flex',
                    alignItems: 'center',
                    padding: '0 20px',
                    gap: 12,
                }}>
                    {/* Hamburger Menu for Mobile */}
                    <button
                        className="mobile-menu-btn"
                        onClick={() => setMobileMenuOpen?.(true)}
                        style={{ display: 'none', background: 'transparent', border: 'none', color: 'var(--text-primary)', cursor: 'pointer', padding: 0 }}
                    >
                        <Menu size={20} />
                    </button>

                    {/* Title */}
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginRight: 8 }}>
                        <span style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-primary)' }}>
                            NCG Intelligence Hub
                        </span>
                        <span style={{
                            fontSize: 11, padding: '2px 8px', borderRadius: 99,
                            background: 'linear-gradient(90deg, rgba(0,55,129,0.3) 0%, rgba(255,105,0,0.3) 100%)',
                            color: '#FF6900', fontWeight: 700, letterSpacing: '0.04em',
                            border: '1px solid rgba(255,105,0,0.3)',
                        }}>E&amp;E v6.0</span>
                    </div>

                    {/* Local filter search */}
                    <div style={{ flex: 1, maxWidth: 340, position: 'relative' }}>
                        <Search size={14} style={{
                            position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)',
                            color: 'var(--text-muted)',
                        }} />
                        <input
                            value={filters.search}
                            onChange={e => setFilters({ search: e.target.value })}
                            placeholder="搜索姓名、公司、职位、E&amp;E 赛道..." style={{
                                width: '100%',
                                padding: '8px 12px 8px 36px',
                                background: 'rgba(255,255,255,0.05)',
                                border: '1px solid var(--border-subtle)',
                                borderRadius: 8, color: 'var(--text-primary)',
                                fontSize: 13, outline: 'none', transition: 'border-color 0.2s',
                            }}
                            onFocus={e => (e.target.style.borderColor = 'rgba(255,105,0,0.4)')}
                            onBlur={e => (e.target.style.borderColor = 'var(--border-subtle)')}
                        />
                        {filters.search && (
                            <button
                                onClick={() => setFilters({ search: '' })}
                                style={{
                                    position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)',
                                    background: 'transparent', border: 'none', cursor: 'pointer',
                                    color: 'var(--text-muted)', padding: 0, display: 'flex',
                                }}
                            >
                                <X size={12} />
                            </button>
                        )}
                    </div>

                    <div style={{ flex: 1 }} />

                    <div className="header-actions" style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                        {/* Stats */}
                        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                            <StatusBadge count={stats.hot} label="Hot" color="#FF4444" />
                            <StatusBadge count={stats.warm} label="Warm" color="#FF8800" />
                            {stats.enriched > 0 && (
                                <StatusBadge count={stats.enriched} label="Enriched" color="#22C55E" />
                            )}
                        </div>

                        {/* Active SN Search toggle */}
                        <button
                            onClick={() => setShowSnSearch(s => !s)}
                            title="主动猎头搜索 (Sales Navigator)"
                            style={{
                                display: 'flex', alignItems: 'center', gap: 6,
                                padding: '7px 14px',
                                background: showSnSearch ? 'rgba(139,92,246,0.2)' : 'rgba(139,92,246,0.08)',
                                border: `1px solid ${showSnSearch ? 'rgba(139,92,246,0.5)' : 'rgba(139,92,246,0.2)'}`,
                                borderRadius: 8, color: '#A78BFA', cursor: 'pointer',
                                fontSize: 12, fontWeight: 600, transition: 'all 0.2s',
                            }}
                        >
                            <Radar size={13} />
                            主动搜索
                        </button>

                        {/* Enrich All */}
                        <button
                            onClick={() => enrichAllLeads()}
                            title="AI 批量富化所有线索"
                            style={{
                                display: 'flex', alignItems: 'center', gap: 6,
                                padding: '7px 14px',
                                background: 'rgba(255,105,0,0.1)',
                                border: '1px solid rgba(255,105,0,0.25)',
                                borderRadius: 8, color: '#FF6900', cursor: 'pointer',
                                fontSize: 12, fontWeight: 600, transition: 'all 0.2s',
                            }}
                            onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,105,0,0.2)')}
                            onMouseLeave={e => (e.currentTarget.style.background = 'rgba(255,105,0,0.1)')}
                        >
                            <Zap size={13} />
                            全部富化
                        </button>

                        {/* Import */}
                        <button
                            onClick={() => setShowImport(true)}
                            style={{
                                display: 'flex', alignItems: 'center', gap: 6,
                                padding: '7px 14px',
                                background: 'linear-gradient(135deg, #003781 0%, #0055CC 100%)',
                                border: 'none', borderRadius: 8, color: '#fff', cursor: 'pointer',
                                fontSize: 12, fontWeight: 600, transition: 'all 0.2s',
                                boxShadow: '0 2px 8px rgba(0,55,129,0.4)',
                            }}
                            onMouseEnter={e => (e.currentTarget.style.transform = 'translateY(-1px)')}
                            onMouseLeave={e => (e.currentTarget.style.transform = 'translateY(0)')}
                        >
                            <Upload size={13} />
                            导入 CSV
                        </button>
                    </div>
                </div>

                {/* Active SN Search panel */}
                {showSnSearch && (
                    <div style={{
                        padding: '12px 20px',
                        background: 'rgba(139,92,246,0.05)',
                        borderTop: '1px solid rgba(139,92,246,0.15)',
                        display: 'flex', alignItems: 'center', gap: 10,
                    }}>
                        <Radar size={14} color="#A78BFA" style={{ flexShrink: 0 }} />
                        <span style={{ fontSize: 12, color: '#A78BFA', fontWeight: 600, whiteSpace: 'nowrap' }}>
                            SN 主动猎头
                        </span>
                        <input
                            value={snCompany}
                            onChange={e => setSnCompany(e.target.value)}
                            placeholder="目标公司 (如: Foxconn)"
                            style={{
                                flex: 1, maxWidth: 220,
                                padding: '7px 12px',
                                background: 'rgba(255,255,255,0.05)',
                                border: '1px solid rgba(139,92,246,0.25)',
                                borderRadius: 7, color: 'var(--text-primary)', fontSize: 12, outline: 'none',
                            }}
                            onKeyDown={e => e.key === 'Enter' && handleSnSearch()}
                        />
                        <input
                            value={snKeywords}
                            onChange={e => setSnKeywords(e.target.value)}
                            placeholder="关键词 (如: Procurement Director)"
                            style={{
                                flex: 2,
                                padding: '7px 12px',
                                background: 'rgba(255,255,255,0.05)',
                                border: '1px solid rgba(139,92,246,0.25)',
                                borderRadius: 7, color: 'var(--text-primary)', fontSize: 12, outline: 'none',
                            }}
                            onKeyDown={e => e.key === 'Enter' && handleSnSearch()}
                        />
                        <button
                            onClick={handleSnSearch}
                            disabled={isSearching}
                            style={{
                                display: 'flex', alignItems: 'center', gap: 6,
                                padding: '7px 16px',
                                background: isSearching ? 'rgba(139,92,246,0.1)' : 'rgba(139,92,246,0.7)',
                                border: 'none', borderRadius: 7, color: '#fff',
                                cursor: isSearching ? 'default' : 'pointer',
                                fontSize: 12, fontWeight: 600, whiteSpace: 'nowrap',
                            }}
                        >
                            {isSearching ? <Loader2 size={12} className="spin" /> : <Radar size={12} />}
                            {isSearching ? '搜索中...' : '开始猎头'}
                        </button>
                        {searchStatus && (
                            <span style={{ fontSize: 11, color: 'var(--text-muted)', maxWidth: 240, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                {searchStatus}
                            </span>
                        )}
                    </div>
                )}
            </header>

            {showImport && <ImportZone onClose={() => setShowImport(false)} />}
        </>
    );
}

function StatusBadge({ count, label, color }: { count: number; label: string; color: string }) {
    return (
        <div style={{
            display: 'flex', alignItems: 'center', gap: 5,
            padding: '4px 10px',
            background: `${color}18`, border: `1px solid ${color}30`,
            borderRadius: 99, fontSize: 11, fontWeight: 600, color,
        }}>
            <div style={{ width: 6, height: 6, borderRadius: '50%', background: color }} className="pulse-dot" />
            <span>{count}</span>
            <span style={{ opacity: 0.7 }}>{label}</span>
        </div>
    );
}
