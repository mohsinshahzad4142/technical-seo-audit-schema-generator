'use client';

interface ScoreGaugeProps {
  score: number;
  grade: 'A' | 'B' | 'C' | 'D' | 'F';
  passed: number;
  warnings: number;
  critical: number;
  wordCount: number;
}

export function ScoreGauge({
  score,
  grade,
  passed,
  warnings,
  critical,
  wordCount,
}: ScoreGaugeProps) {
  const radius = 64;
  const strokeWidth = 10;
  const circumference = 2 * Math.PI * radius;
  const arcFraction = 0.75; // 270-degree technical arc
  const totalArcLength = circumference * arcFraction;
  const filledLength = totalArcLength * (Math.max(0, Math.min(100, score)) / 100);

  const tone =
    score >= 90
      ? { stroke: '#16A34A', text: 'text-emerald-700', label: 'Search Ready' }
      : score >= 75
        ? { stroke: '#0F766E', text: 'text-teal-700', label: 'Solid Foundation' }
        : score >= 55
          ? { stroke: '#D97706', text: 'text-amber-700', label: 'Needs Optimization' }
          : { stroke: '#DC2626', text: 'text-red-700', label: 'Critical Issues' };

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6 p-6 bg-white border border-slate-200 rounded-xl">
      <div className="relative w-40 h-40 shrink-0 flex items-center justify-center">
        <svg
          className="w-40 h-40 -rotate-[225deg]"
          viewBox="0 0 160 160"
          role="img"
          aria-label={`Technical SEO score ${score} out of 100`}
        >
          <circle
            cx="80"
            cy="80"
            r={radius}
            fill="none"
            stroke="#E2E8F0"
            strokeWidth={strokeWidth}
            strokeDasharray={`${totalArcLength} ${circumference}`}
            strokeLinecap="round"
          />
          <circle
            cx="80"
            cy="80"
            r={radius}
            fill="none"
            stroke={tone.stroke}
            strokeWidth={strokeWidth}
            strokeDasharray={`${filledLength} ${circumference}`}
            strokeLinecap="round"
            className="transition-[stroke-dasharray] duration-500 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center pt-1">
          <span className="font-mono text-4xl font-semibold tracking-tight text-slate-900 tabular-nums">
            {score}
          </span>
          <span className="text-xs font-medium text-slate-500 tabular-nums">out of 100</span>
        </div>
      </div>

      <div className="flex-1 w-full min-w-0">
        <div className="flex items-baseline justify-between gap-4 border-b border-slate-100 pb-3">
          <div>
            <p className="text-xs font-medium text-slate-500">Audit Rating</p>
            <p className={`text-lg font-semibold ${tone.text}`}>
              Grade {grade} · {tone.label}
            </p>
          </div>
          <span className="font-mono text-xs text-slate-500 tabular-nums whitespace-nowrap">
            {wordCount} words parsed
          </span>
        </div>

        <dl className="grid grid-cols-3 gap-4 pt-4">
          <div>
            <dt className="text-xs text-slate-500">Passed</dt>
            <dd className="mt-1 font-mono text-xl font-semibold text-emerald-700 tabular-nums">
              {passed}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Warnings</dt>
            <dd className="mt-1 font-mono text-xl font-semibold text-amber-700 tabular-nums">
              {warnings}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Critical</dt>
            <dd className="mt-1 font-mono text-xl font-semibold text-red-700 tabular-nums">
              {critical}
            </dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
