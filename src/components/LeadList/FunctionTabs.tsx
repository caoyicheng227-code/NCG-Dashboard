import type { KeyFunction } from '../../types';
import { useLeads } from '../../context/LeadsContext';

const FUNCTIONS: { value: KeyFunction | 'all'; label: string; color: string; desc: string }[] = [
    { value: 'all', label: '全部', color: '#8B9BB4', desc: 'All Functions' },
    { value: 'pm', label: 'PM', color: '#A78BFA', desc: '产品经理 · 定义需求' },
    { value: 'qa', label: 'QA', color: '#60A5FA', desc: '质量认证 · 合规标准' },
    { value: 'purchasing', label: '采购', color: '#FBBF24', desc: '商务采购 · 成本控制' },
    { value: 'pmo', label: 'PMO', color: '#34D399', desc: '项目管理 · 周期把控' },
    { value: 'engineering', label: '工程', color: '#F472B6', desc: '技术工程 · 规格验证' },
];

export default function FunctionTabs() {
    const { filters, setFilters, leads } = useLeads();

    const countFn = (fn: KeyFunction | 'all') =>
        fn === 'all' ? leads.length : leads.filter(l => l.keyFunction === fn).length;

    return (
        <div style={{
            display: 'flex', alignItems: 'center', gap: 6,
            padding: '10px 20px 0',
            borderBottom: '1px solid var(--border-subtle)',
            background: 'var(--bg-secondary)',
            overflowX: 'auto',
        }}>
            {FUNCTIONS.map(({ value, label, color, desc }) => {
                const isActive = filters.keyFunction === value;
                const count = countFn(value as KeyFunction | 'all');
                return (
                    <button
                        key={value}
                        onClick={() => setFilters({ keyFunction: value as any })}
                        title={desc}
                        style={{
                            display: 'flex', alignItems: 'center', gap: 6,
                            padding: '8px 14px 10px',
                            background: 'transparent', border: 'none', cursor: 'pointer',
                            borderBottom: isActive ? `2px solid ${color}` : '2px solid transparent',
                            color: isActive ? color : 'var(--text-muted)',
                            fontSize: 12, fontWeight: isActive ? 700 : 400,
                            transition: 'all 0.15s', whiteSpace: 'nowrap',
                            marginBottom: -1,
                        }}
                    >
                        <span>{label}</span>
                        <span style={{
                            fontSize: 10, padding: '1px 5px', borderRadius: 99,
                            background: isActive ? `${color}20` : 'rgba(255,255,255,0.05)',
                            color: isActive ? color : 'var(--text-muted)',
                            fontWeight: 600,
                        }}>{count}</span>
                    </button>
                );
            })}
        </div>
    );
}

// Re-export the color map so other components can use it
export const FUNCTION_COLORS: Record<string, string> = {
    pm: '#A78BFA', qa: '#60A5FA', purchasing: '#FBBF24', pmo: '#34D399', engineering: '#F472B6',
};
export const FUNCTION_LABELS: Record<string, string> = {
    pm: 'PM', qa: 'QA', purchasing: '采购', pmo: 'PMO', engineering: '工程',
};
