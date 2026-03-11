import React, { useState, useCallback } from 'react';
import Papa from 'papaparse';
import { X, Upload, FileText, CheckCircle, AlertCircle } from 'lucide-react';
import { useLeads } from '../../context/LeadsContext';
import type { Lead, EESegment } from '../../types';

interface ImportZoneProps {
    onClose: () => void;
}

export default function ImportZone({ onClose }: ImportZoneProps) {
    const { addLeads } = useLeads();
    const [dragging, setDragging] = useState(false);
    const [parsed, setParsed] = useState<any[] | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [imported, setImported] = useState(false);

    const handleFile = (file: File) => {
        if (!file.name.endsWith('.csv')) {
            setError('请上传 CSV 格式文件');
            return;
        }
        Papa.parse(file, {
            header: true,
            skipEmptyLines: true,
            complete: (result) => {
                if (result.data.length === 0) {
                    setError('CSV 文件为空或格式不正确');
                    return;
                }
                setParsed(result.data);
                setError(null);
            },
            error: (err) => setError(err.message),
        });
    };

    const handleDrop = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setDragging(false);
        const file = e.dataTransfer.files[0];
        if (file) handleFile(file);
    }, []);

    const handleImport = () => {
        if (!parsed) return;
        const newLeads: Lead[] = parsed.map((row: any, i: number) => ({
            id: `import-${Date.now()}-${i}`,
            name: row['姓名'] || row['name'] || `Lead ${i + 1}`,
            title: row['职位'] || row['title'] || '',
            company: row['公司'] || row['company'] || '',
            companyDomain: '',
            linkedinUrl: row['LinkedIn URL'] || row['linkedin'] || '',
            region: row['地区'] || row['region'] || '',
            segment: (row['赛道'] || row['segment'] || 'consumer-iot') as EESegment,
            keyFunction: 'engineering',
            email: row['邮箱'] || row['email'],
            phone: row['电话'] || row['phone'],
            wechat: undefined,
            wechatConfidence: 0,
            score: Number(row['评分'] || row['score']) || 5,
            scoringReason: '通过 CSV 导入，AI 富化中...',
            status: 'warm',
            tags: ['CSV 导入'],
            productMatches: [],
            iceBreaker: { email: '正在生成中...', wechat: '正在生成中...' },
            createdAt: new Date().toISOString().split('T')[0],
            source: 'CSV Import',
            contacts: [],
            enrichmentStatus: 'idle',
            emailVerified: false,
        }));
        addLeads(newLeads);
        setImported(true);
        setTimeout(onClose, 1500);
    };

    return (
        <div style={{
            position: 'fixed', inset: 0, zIndex: 60,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)',
        }}>
            <div style={{
                width: 520,
                background: 'var(--bg-secondary)',
                border: '1px solid var(--border-accent)',
                borderRadius: 16,
                overflow: 'hidden',
                boxShadow: '0 24px 64px rgba(0,0,0,0.5)',
            }}>
                {/* Header */}
                <div style={{
                    padding: '20px 24px',
                    borderBottom: '1px solid var(--border-subtle)',
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                }}>
                    <div>
                        <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: 'var(--text-primary)' }}>导入 Lead 数据</h3>
                        <p style={{ margin: '4px 0 0', fontSize: 12, color: 'var(--text-muted)' }}>
                            支持 Sales Navigator 导出的 CSV 文件
                        </p>
                    </div>
                    <button onClick={onClose} style={{
                        background: 'rgba(255,255,255,0.08)', border: 'none', borderRadius: 8,
                        width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center',
                        cursor: 'pointer', color: 'var(--text-secondary)',
                    }}>
                        <X size={15} />
                    </button>
                </div>

                <div style={{ padding: '24px' }}>
                    {imported ? (
                        <div style={{ textAlign: 'center', padding: '32px 0' }}>
                            <CheckCircle size={48} color="#22C55E" style={{ marginBottom: 12 }} />
                            <div style={{ fontSize: 16, fontWeight: 600, color: '#22C55E' }}>导入成功！</div>
                            <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>
                                已添加 {parsed?.length} 条 Lead，AI 富化将在后台进行
                            </div>
                        </div>
                    ) : parsed ? (
                        <div>
                            {/* Preview */}
                            <div style={{
                                padding: '12px 16px',
                                background: 'rgba(34,197,94,0.08)',
                                border: '1px solid rgba(34,197,94,0.2)',
                                borderRadius: 10, marginBottom: 16,
                                display: 'flex', gap: 10, alignItems: 'center',
                            }}>
                                <FileText size={16} color="#22C55E" />
                                <span style={{ fontSize: 13, color: '#22C55E', fontWeight: 500 }}>
                                    解析成功：共 {parsed.length} 条记录，{Object.keys(parsed[0] || {}).length} 个字段
                                </span>
                            </div>
                            <div style={{
                                maxHeight: 200, overflowY: 'auto',
                                border: '1px solid var(--border-subtle)', borderRadius: 8, marginBottom: 16,
                            }}>
                                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 11 }}>
                                    <thead>
                                        <tr style={{ background: 'rgba(255,255,255,0.04)' }}>
                                            {Object.keys(parsed[0] || {}).slice(0, 5).map(key => (
                                                <th key={key} style={{ padding: '8px 10px', textAlign: 'left', color: 'var(--text-muted)', fontWeight: 600 }}>
                                                    {key}
                                                </th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {parsed.slice(0, 5).map((row: any, i: number) => (
                                            <tr key={i} style={{ borderTop: '1px solid var(--border-subtle)' }}>
                                                {Object.values(row).slice(0, 5).map((val: any, j: number) => (
                                                    <td key={j} style={{ padding: '7px 10px', color: 'var(--text-secondary)', maxWidth: 100, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                                        {String(val).slice(0, 30)}
                                                    </td>
                                                ))}
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                            <div style={{ display: 'flex', gap: 8 }}>
                                <button onClick={() => setParsed(null)} style={{
                                    flex: 1, padding: '10px', borderRadius: 8, cursor: 'pointer',
                                    background: 'transparent', border: '1px solid var(--border-subtle)',
                                    color: 'var(--text-secondary)', fontSize: 13,
                                }}>
                                    重新选择
                                </button>
                                <button onClick={handleImport} style={{
                                    flex: 2, padding: '10px', borderRadius: 8, cursor: 'pointer',
                                    background: 'linear-gradient(135deg, #003781 0%, #0055CC 100%)',
                                    border: 'none', color: '#fff', fontSize: 13, fontWeight: 600,
                                }}>
                                    确认导入 {parsed.length} 条 Lead
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div>
                            {/* Drop zone */}
                            <div
                                onDragOver={e => { e.preventDefault(); setDragging(true); }}
                                onDragLeave={() => setDragging(false)}
                                onDrop={handleDrop}
                                onClick={() => document.getElementById('csv-file-input')?.click()}
                                style={{
                                    border: `2px dashed ${dragging ? '#FF6900' : 'rgba(255,255,255,0.15)'}`,
                                    borderRadius: 12,
                                    padding: '48px 24px',
                                    textAlign: 'center',
                                    cursor: 'pointer',
                                    background: dragging ? 'rgba(255,105,0,0.05)' : 'rgba(255,255,255,0.02)',
                                    transition: 'all 0.2s',
                                    marginBottom: 16,
                                }}
                            >
                                <Upload size={36} color={dragging ? '#FF6900' : 'var(--text-muted)'} style={{ marginBottom: 12 }} />
                                <div style={{ fontSize: 15, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 6 }}>
                                    拖拽或点击上传 CSV
                                </div>
                                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                                    支持 Sales Navigator / Apollo / Wiza 导出格式
                                </div>
                                <input
                                    id="csv-file-input" type="file" accept=".csv"
                                    style={{ display: 'none' }}
                                    onChange={e => { if (e.target.files?.[0]) handleFile(e.target.files[0]); }}
                                />
                            </div>

                            {error && (
                                <div style={{
                                    padding: '10px 14px', borderRadius: 8, marginBottom: 12,
                                    background: 'rgba(255,68,68,0.1)', border: '1px solid rgba(255,68,68,0.25)',
                                    display: 'flex', gap: 8, alignItems: 'center', fontSize: 12, color: '#FF4444',
                                }}>
                                    <AlertCircle size={13} />
                                    {error}
                                </div>
                            )}

                            {/* Field guide */}
                            <div style={{
                                padding: '12px 14px',
                                background: 'rgba(255,255,255,0.03)',
                                borderRadius: 8, fontSize: 11, color: 'var(--text-muted)', lineHeight: 1.8,
                            }}>
                                <strong style={{ color: 'var(--text-secondary)' }}>必要字段：</strong>
                                姓名（name）、职位（title）、公司（company）、LinkedIn URL、地区（region）<br />
                                <strong style={{ color: 'var(--text-secondary)' }}>可选字段：</strong>
                                邮箱（email）、电话（phone）、行业（industry）、评分（score）
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
