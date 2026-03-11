import type { Lead } from '../../types';
import { FUNCTION_LABELS } from '../LeadList/FunctionTabs';

const SEGMENT_LABELS: Record<string, string> = {
    'installation-equipment': '安装与设备',
    'automation-security': '工业自动化&安防',
    'consumer-iot': '消费级物联网',
    'new-energy-power': '新能源与电力',
};

// NCG Copilot script templates by segment × function
const SCRIPTS: Record<string, Record<string, string>> = {
    'installation-equipment': {
        pm: '针对您的低压配电&安装设备项目，科思创 Makrolon® FR PC 提供 UL 94 V-0 认证的阻燃外壳材料，并支持模块化卡扣设计，帮助您的产品快速通过 CE/UL/CCC 认证。',
        qa: '在安装设备阻燃合规领域，科思创 Makrolon® 2456 FR 已通过 UL 94 V-0、IEC 60695-11 及 RoHS，是施耐德、罗格朗等头部企业的认证标准材料，助您 QA 验证提速 30%。',
        purchasing: '科思创为安装设备行业提供 Makrolon® / Bayblend® FR 系列的批量供应协议，支持年框定价、VMI 库存管理及全球多工厂交付，确保您的供应链零断货。',
        pmo: '科思创提供从材料备样到认证支持的全流程技术服务，帮助您的安装设备项目在首批量产节点前完成材料切换，缩短 DfM 验证周期。',
        engineering: '科思创 Makrolon® 阻燃 PC 的高 CTI 值（≥600V）和优异的机械强度，完全满足安装设备外壳对绝缘性和结构刚性的双重要求，支持快速技术文件交付。',
    },
    'automation-security': {
        pm: '针对您的安防摄像头/自动化设备产品，科思创 Makrolon® 2807 高韧 PC 提供 IK10 级抗冲击性和 IP67 密封兼容性，是海康、大华同类产品的首选规格材料。',
        qa: '在工业自动化&安防领域，科思创 Makrolon® UV 系列提供 3000h 氙灯老化测试认证，满足 IP67 防护和户外 10 年耐候要求，帮助您的 QA 团队高效通过认证。',
        purchasing: '科思创为自动化安防行业提供 Makrolon® 2807 的全球供应链管理，支持季度锁价、JIT 交付，确保您规模化采购的成本稳定和供应连续性。',
        pmo: '科思创技术团队提供 DfM 设计共创服务，帮助您的自动化/安防产品项目在材料选型阶段就消除后续量产风险，确保项目节点达成。',
        engineering: '科思创 Makrolon® 2807 PC 的 Charpy 冲击强度（65 kJ/m²）和 UL 94 V-0 阻燃等级，完全满足工业机器人防护罩和安防设备外壳的工程技术规格。',
    },
    'consumer-iot': {
        pm: '针对您的消费物联网产品，科思创 Bayblend® T65 PC/ABS 提供高品质哑光表面（免喷涂）和 UL 94 HB/V-2 阻燃性，帮助您的 IoT 产品实现高颜值+低成本的完美平衡。',
        qa: '消费 IoT 产品通常需要 CCC、CE、FCC 多国同步认证。科思创 Bayblend® FR3010 已完整覆盖上述认证体系，提供预认证数据包，大幅加速您的 QA 认证流程。',
        purchasing: '科思创为消费 IoT 行业提供 Bayblend® T 系列的灵活订货方案，支持小批次快速响应和大批次优惠定价，适配您快速迭代的产品研发节奏。',
        pmo: '科思创提供物料备样→小试→量产的全阶段技术支持，帮助您的 IoT 产品在 NPI 阶段就完成材料锁定，减少因材料问题导致的项目延期风险。',
        engineering: '科思创 Makrolon® 及 Desmopan® TPU 系列可满足消费 IoT 产品从硬质外壳（PC）到软质护套（TPU）的全材料需求，一站式解决方案降低您的供应商管理成本。',
    },
    'new-energy-power': {
        pm: '针对您的新能源充电桩/逆变器产品，科思创 Makrolon® 2456 FR UV 提供 UL 94 V-0 阻燃+户外 10 年耐候双认证，是全球头部充电桩品牌的外壳材料首选规格。',
        qa: '新能源产品通常面临 TÜV/UL/IEC 多认证叠加的挑战。科思创 Makrolon® FR 系列已完整覆盖 IEC 62477、UL 1741、EN 61800 等新能源行业核心标准，助您认证提速 40%。',
        purchasing: '科思创与新能源龙头（宁德、BYD、阳光电源）建立了长期战略采购协议框架，为您提供年框定价、全球多工厂保供和碳足迹溯源数据，助力 ESG 采购目标达成。',
        pmo: '科思创为新能源储能&充电设施项目提供材料样品快速响应（5 工作日）和全球认证数据包，帮助您的项目在首批量产节点前完成所有材料合规验证。',
        engineering: '科思创 Makrolon® 高 CTI（≥600V）FR PC 满足 BMS/逆变器外壳对电气绝缘和阻燃安全的严苛工程要求，支持高达 125°C 长期使用温度（RTI）。',
    },
};

export default function NCGCopilot({ lead }: { lead: Lead }) {
    const segment = lead.segment;
    const fn = lead.keyFunction;
    const script = SCRIPTS[segment]?.[fn] ?? '正在根据赛道和职能生成定制话术…';

    const fnLabel = FUNCTION_LABELS[fn] || fn;

    const SEGMENT_COLORS: Record<string, string> = {
        'installation-equipment': '#60A5FA',
        'automation-security': '#A78BFA',
        'consumer-iot': '#34D399',
        'new-energy-power': '#FBBF24',
    };
    const color = SEGMENT_COLORS[segment] || '#FF6900';

    const emailScript = lead.iceBreaker?.email || '';
    const wechatScript = lead.iceBreaker?.wechat || '';

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{
                    fontSize: 10, padding: '2px 8px', borderRadius: 99, fontWeight: 700,
                    background: `${color}20`, border: `1px solid ${color}40`, color,
                }}>
                    {SEGMENT_LABELS[segment]}
                </div>
                <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>×</span>
                <div style={{ fontSize: 10, padding: '2px 8px', borderRadius: 99, fontWeight: 700, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: 'var(--text-secondary)' }}>
                    {fnLabel}
                </div>
            </div>

            {/* Main script */}
            <div style={{
                padding: '14px 16px', borderRadius: 10,
                background: `${color}0d`, border: `1px solid ${color}30`,
                fontSize: 13, lineHeight: 1.7, color: 'var(--text-primary)',
            }}>
                {script}
            </div>

            {/* Quick scripts */}
            {(emailScript || wechatScript) && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {emailScript && (
                        <ScriptBox label="📧 邮件话术" content={emailScript} />
                    )}
                    {wechatScript && (
                        <ScriptBox label="💬 微信话术" content={wechatScript} />
                    )}
                </div>
            )}
        </div>
    );
}

function ScriptBox({ label, content }: { label: string; content: string }) {
    return (
        <div style={{ border: '1px solid var(--border-subtle)', borderRadius: 8, overflow: 'hidden' }}>
            <div style={{ padding: '6px 12px', background: 'rgba(255,255,255,0.04)', fontSize: 11, color: 'var(--text-muted)', fontWeight: 600 }}>
                {label}
            </div>
            <div style={{ padding: '10px 12px', fontSize: 12, lineHeight: 1.6, color: 'var(--text-secondary)' }}>
                {content}
            </div>
        </div>
    );
}

