import { LIVE } from '@/lib/apex/content';
import CountUp from './CountUp';
import Countdown from './Countdown';

/** Commit profile sparkline: white line, single red dot at the current point. */
export function Sparkline({ data, className = '' }: { data: number[]; className?: string }) {
  if (data.length < 2) return null;
  const W = 400;
  const H = 180;
  const max = Math.max(...data) || 1;
  const pts = data.map((v, i) => [8 + (i / (data.length - 1)) * (W - 24), H - 8 - (v / max) * (H - 24)]);
  const d = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
  const [lx, ly] = pts[pts.length - 1];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={className} aria-hidden>
      <path d={d} fill="none" stroke="#F2EFEA" strokeWidth={2} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
      <circle cx={lx} cy={ly} r={6} fill="#E3120B" />
    </svg>
  );
}

/**
 * During a hackathon this becomes a scoreboard. Before it starts it shows the countdown.
 * Data comes from LIVE in lib/apex/content.ts.
 */
export default function LiveWidget({ startsAt }: { startsAt: string }) {
  if (!LIVE.isLive) {
    return (
      <div className="flex h-full flex-col border border-line bg-surface p-6">
        <div className="flex items-center justify-between">
          <span className="chip chip-muted">● Live</span>
          <span className="label text-paper/85">Табло</span>
        </div>
        <p className="mt-8 text-paper/85">Табло включится в момент старта. До старта:</p>
        <div className="mt-4">
          <Countdown to={startsAt} />
        </div>
        <p className="mt-auto pt-8 text-[14px] text-paper/85">
          Во время хакатона здесь — отсчёт до вершины, профиль коммитов и команды в строю.
        </p>
      </div>
    );
  }
  return (
    <div className="flex h-full flex-col border border-line bg-surface p-6">
      <div className="flex items-center justify-between">
        <span className="chip chip-signal">
          <span className="h-2 w-2 rounded-full bg-ink" /> Live
        </span>
        <span className="label text-paper/85">Час {LIVE.hour} / 24</span>
      </div>
      <CountUp value={LIVE.commits} className="num mt-8 block text-[64px]" />
      <span className="mt-2 text-paper/85">коммитов за ночь</span>
      <Sparkline data={LIVE.profile} className="mt-auto h-auto w-full pt-8" />
    </div>
  );
}
