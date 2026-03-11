import React from 'react';
import { useLeads } from '../../context/LeadsContext';
import {
    LayoutDashboard, Zap, Shield, Wifi, BatteryCharging,
    Flame, TrendingUp, Snowflake, ChevronRight,
} from 'lucide-react';
import type { EESegment } from '../../types';

const SEGMENT_CONFIG: { value: EESegment | 'all'; label: string; labelCN: string; Icon: React.ElementType; color: string }[] = [
    { value: 'all', label: 'All Segments', labelCN: '全部赛道', Icon: LayoutDashboard, color: 'var(--text-secondary)' },
    { value: 'installation-equipment', label: 'Install & Equipment', labelCN: '安装与设备', Icon: Zap, color: '#60A5FA' },
    { value: 'automation-security', label: 'Automation & Security', labelCN: '工业自动化&安防', Icon: Shield, color: '#A78BFA' },
    { value: 'consumer-iot', label: 'Consumer IoT', labelCN: '消费级物联网', Icon: Wifi, color: '#34D399' },
    { value: 'new-energy-power', label: 'New Energy & Power', labelCN: '新能源与电力', Icon: BatteryCharging, color: '#FBBF24' },
];

export default function Sidebar({ mobileMenuOpen, setMobileMenuOpen }: { mobileMenuOpen?: boolean; setMobileMenuOpen?: (v: boolean) => void }) {
    const { filters, setFilters, stats, leads } = useLeads();
    const [collapsed, setCollapsed] = React.useState(false);

    const segmentCount = (seg: EESegment | 'all') =>
        seg === 'all' ? leads.length : leads.filter(l => l.segment === seg).length;

    return (
        <>
            {/* Mobile Backdrop */}
            {mobileMenuOpen && (
                <div
                    className="mobile-backdrop"
                    onClick={() => setMobileMenuOpen?.(false)}
                    style={{
                        position: 'fixed', inset: 0, zIndex: 40,
                        background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(2px)',
                        animation: 'fadeIn 0.2s',
                    }}
                />
            )}
            <aside className={`sidebar-wrapper ${mobileMenuOpen ? 'mobile-open' : ''}`} style={{
                width: collapsed ? 64 : 240, minWidth: collapsed ? 64 : 240,
                background: 'var(--bg-secondary)', borderRight: '1px solid var(--border-subtle)',
                display: 'flex', flexDirection: 'column',
                transition: 'width 0.25s ease, min-width 0.25s ease', overflow: 'hidden',
            }}>
                {/* Brand */}
                <div className="mobile-nav-item" style={{ padding: '18px 16px 14px', borderBottom: '1px solid var(--border-subtle)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={{
                            width: 32, height: 32, borderRadius: 8, flexShrink: 0,
                            background: 'linear-gradient(135deg, #003781 0%, #FF6900 100%)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontSize: 13, fontWeight: 800, color: '#fff', letterSpacing: '-0.5px',
                        }}>NCG</div>
                        {!collapsed && (
                            <div>
                                <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-primary)', lineHeight: 1.2 }}>Covestro</div>
                                <div style={{ fontSize: 10, color: 'var(--text-secondary)', letterSpacing: '0.08em', textTransform: 'uppercase' }}>E&amp;E Intelligence</div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Stats */}
                {!collapsed && (
                    <div style={{ padding: '14px 16px', borderBottom: '1px solid var(--border-subtle)' }}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                            <StatChip label="总线索" value={stats.total} color="var(--text-secondary)" />
                            <StatChip label="Hot" value={stats.hot} color="#FF4444" />
                            <StatChip label="平均分" value={stats.avgScore} color="#FF6900" />
                            <StatChip label="已富化" value={stats.enriched} color="#22C55E" />
                        </div>
                    </div>
                )}

                {/* E&E Segment filter */}
                <div style={{ flex: 1, overflowY: 'auto', padding: '10px 0' }}>
                    {!collapsed && (
                        <div style={{ padding: '0 12px 6px', fontSize: 10, fontWeight: 600, color: 'var(--text-muted)', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                            E&amp;E 赛道
                        </div>
                    )}
                    {SEGMENT_CONFIG.map(({ value, labelCN, Icon, color }) => {
                        const isActive = filters.segment === value;
                        const count = segmentCount(value as EESegment | 'all');
                        return (
                            <button
                                key={value}
                                onClick={() => setFilters({ segment: value as any })}
                                style={{
                                    width: '100%', display: 'flex', alignItems: 'center',
                                    gap: collapsed ? 0 : 10, padding: collapsed ? '10px 0' : '9px 14px',
                                    justifyContent: collapsed ? 'center' : 'flex-start',
                                    background: isActive ? `${color}18` : 'transparent',
                                    border: 'none', cursor: 'pointer',
                                    borderLeft: isActive ? `3px solid ${color}` : '3px solid transparent',
                                    transition: 'all 0.15s',
                                }}
                                title={collapsed ? labelCN : undefined}
                            >
                                <Icon size={15} color={isActive ? color : 'var(--text-muted)'} />
                                {!collapsed && (
                                    <>
                                        <span style={{ flex: 1, fontSize: 12, fontWeight: isActive ? 600 : 400, color: isActive ? color : 'var(--text-secondary)', textAlign: 'left' }}>
                                            {labelCN}
                                        </span>
                                        <span style={{
                                            fontSize: 10, padding: '1px 6px', borderRadius: 99,
                                            background: isActive ? `${color}25` : 'rgba(255,255,255,0.06)',
                                            color: isActive ? color : 'var(--text-muted)', fontWeight: 600,
                                        }}>{count}</span>
                                    </>
                                )}
                            </button>
                        );
                    })}

                    {/* Status filter */}
                    <div style={{ margin: '10px 0 0' }}>
                        {!collapsed && (
                            <div style={{ padding: '6px 12px 4px', fontSize: 10, fontWeight: 600, color: 'var(--text-muted)', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                                线索状态
                            </div>
                        )}
                        {[
                            { value: 'all', label: '全部状态', Icon: LayoutDashboard, color: 'var(--text-secondary)' },
                            { value: 'hot', label: 'Hot 🔥', Icon: Flame, color: '#FF4444' },
                            { value: 'warm', label: 'Warm', Icon: TrendingUp, color: '#FF8800' },
                            { value: 'cold', label: 'Cold', Icon: Snowflake, color: '#60A5FA' },
                        ].map(({ value, label, Icon, color }) => {
                            const isActive = filters.status === value;
                            return (
                                <button
                                    key={value}
                                    onClick={() => setFilters({ status: value as any })}
                                    style={{
                                        width: '100%', display: 'flex', alignItems: 'center',
                                        gap: collapsed ? 0 : 10, padding: collapsed ? '8px 0' : '7px 14px',
                                        justifyContent: collapsed ? 'center' : 'flex-start',
                                        background: isActive ? `${color}15` : 'transparent',
                                        border: 'none', cursor: 'pointer',
                                        borderLeft: isActive ? `3px solid ${color}` : '3px solid transparent',
                                        transition: 'all 0.15s',
                                    }}
                                >
                                    <Icon size={14} color={isActive ? color : 'var(--text-muted)'} />
                                    {!collapsed && (
                                        <span style={{ fontSize: 12, fontWeight: isActive ? 600 : 400, color: isActive ? color : 'var(--text-secondary)' }}>
                                            {label}
                                        </span>
                                    )}
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Collapse toggle */}
                <button
                    onClick={() => setCollapsed(c => !c)}
                    style={{
                        display: 'flex', alignItems: 'center', justifyContent: collapsed ? 'center' : 'flex-end',
                        gap: 6, padding: '12px 16px',
                        borderTop: '1px solid var(--border-subtle)',
                        background: 'transparent', border: 'none', cursor: 'pointer',
                        color: 'var(--text-muted)', fontSize: 11, width: '100%',
                        transition: 'all 0.2s',
                    }}
                >
                    <ChevronRight size={14} style={{ transform: collapsed ? 'rotate(0deg)' : 'rotate(180deg)', transition: 'transform 0.25s' }} />
                    {!collapsed && <span>收起侧栏</span>}
                </button>
            </aside>
        </>
    );
}

function StatChip({ label, value, color }: { label: string; value: number; color: string }) {
    return (
        <div style={{
            background: 'rgba(255,255,255,0.04)', borderRadius: 8, padding: '8px 10px',
            border: '1px solid var(--border-subtle)',
        }}>
            <div style={{ fontSize: 16, fontWeight: 700, color, lineHeight: 1 }}>{value}</div>
            <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 2 }}>{label}</div>
        </div>
    );
}
