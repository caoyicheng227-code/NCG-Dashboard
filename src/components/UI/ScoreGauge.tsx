

interface ScoreGaugeProps {
    score: number; // 1-10
    size?: number;
}

export default function ScoreGauge({ score, size = 52 }: ScoreGaugeProps) {
    const radius = (size - 8) / 2;
    const circumference = 2 * Math.PI * radius;
    const progress = (score / 10) * 0.75; // 3/4 circle
    void progress; // used in arc calculation below

    const getColor = (s: number) => {
        if (s >= 8) return '#22C55E';
        if (s >= 6) return '#FF8800';
        return '#FF4444';
    };

    const color = getColor(score);
    const startAngle = 135; // degrees

    return (
        <div style={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
            <svg width={size} height={size} style={{ transform: `rotate(${startAngle}deg)` }}>
                {/* Background track */}
                <circle
                    cx={size / 2} cy={size / 2} r={radius}
                    fill="none"
                    stroke="rgba(255,255,255,0.08)"
                    strokeWidth={4}
                    strokeDasharray={`${circumference * 0.75} ${circumference * 0.25}`}
                    strokeLinecap="round"
                />
                {/* Progress */}
                <circle
                    cx={size / 2} cy={size / 2} r={radius}
                    fill="none"
                    stroke={color}
                    strokeWidth={4}
                    strokeDasharray={`${circumference * 0.75 * (score / 10)} ${circumference * (1 - 0.75 * (score / 10))}`}
                    strokeLinecap="round"
                    style={{ filter: `drop-shadow(0 0 4px ${color}80)`, transition: 'stroke-dasharray 0.5s ease' }}
                />
            </svg>
            {/* Score label */}
            <div style={{
                position: 'absolute', inset: 0,
                display: 'flex', flexDirection: 'column',
                alignItems: 'center', justifyContent: 'center',
                transform: 'translateY(-2px)',
            }}>
                <span style={{ fontSize: size > 60 ? 22 : 13, fontWeight: 800, color, lineHeight: 1 }}>{score}</span>
                {size > 60 && <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>/10</span>}
            </div>
        </div>
    );
}
