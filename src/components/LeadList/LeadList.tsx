
import { useState, useMemo } from 'react';
import { useLeads } from '../../context/LeadsContext';
import LeadCard from './LeadCard';
import { SlidersHorizontal, ChevronDown, ChevronUp } from 'lucide-react';

export default function LeadList() {
    const { filteredLeads, filters } = useLeads();
    const [sortDesc, setSortDesc] = useState(true);

    const sortedLeads = useMemo(() => {
        return [...filteredLeads].sort((a, b) => {
            return sortDesc ? b.score - a.score : a.score - b.score;
        });
    }, [filteredLeads, sortDesc]);

    return (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
            {/* Sub-header */}
            <div style={{
                padding: '12px 20px',
                display: 'flex', alignItems: 'center', gap: 10,
                borderBottom: '1px solid var(--border-subtle)',
                background: 'rgba(255,255,255,0.01)',
            }}>
                <SlidersHorizontal size={13} color="var(--text-muted)" />
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                    共找到 <strong style={{ color: 'var(--text-primary)' }}>{filteredLeads.length}</strong> 条线索
                    {filters.segment !== 'all' && <span> · {filters.segment}</span>}
                    {filters.status !== 'all' && <span> · {filters.status === 'hot' ? '🔥 Hot' : filters.status === 'warm' ? 'Warm' : 'Cold'}</span>}
                    {filters.search && <span> · 搜索 "{filters.search}"</span>}
                </span>
                <div style={{ flex: 1 }} />
                <span
                    style={{ fontSize: 11, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: 3, cursor: 'pointer', padding: '4px 8px', borderRadius: 4, background: 'rgba(255,255,255,0.05)' }}
                    onClick={() => setSortDesc(!sortDesc)}
                >
                    按 AI 评分 {sortDesc ? '降序' : '升序'} {sortDesc ? <ChevronDown size={11} /> : <ChevronUp size={11} />}
                </span>
            </div>

            {/* Lead cards */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '16px 20px' }}>
                {sortedLeads.length === 0 ? (
                    <div style={{
                        textAlign: 'center', padding: '80px 24px',
                        color: 'var(--text-muted)', fontSize: 14,
                    }}>
                        <div style={{ fontSize: 48, marginBottom: 16 }}>🔍</div>
                        <div style={{ fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 6 }}>没有找到匹配的 Lead</div>
                        <div style={{ fontSize: 12 }}>尝试调整筛选条件或搜索关键词</div>
                    </div>
                ) : (
                    sortedLeads.map(lead => (
                        <LeadCard key={lead.id} lead={lead} />
                    ))
                )}
            </div>
        </div>
    );
}
