import { byOp, medianMs, OP_NAME, OP_SYMBOL, secs, slowest, type Solve } from './timing'

/** End-of-run view of time per question: by operation, the slowest ones, then every question. */
export function Breakdown({ solves }: { solves: Solve[] }) {
  if (!solves.length) return null
  const ops = byOp(solves)
  // Scale bars to the slowest solved question; an unfinished one just fills its bar.
  const max = Math.max(1, ...solves.filter((s) => s.solved).map((s) => s.ms))
  const median = medianMs(solves)
  const worst = slowest(solves, 8)
  const bar = (ms: number) => ({ width: `${Math.min(100, Math.max(2, (ms / max) * 100))}%` })

  const row = (s: Solve, i: number) => (
    <li key={i} className={'ab-row' + (s.solved ? '' : ' open')}>
      <span className="ab-q">
        {s.text} = {s.answer}
      </span>
      <span className="ab-bar">
        <i style={bar(s.ms)} />
      </span>
      <span className="ab-t">{s.solved ? secs(s.ms) : 'ran out'}</span>
    </li>
  )

  return (
    <div className="card arith-breakdown">
      <h3>Time per question</h3>
      <p className="ab-cap">
        Median {secs(median)} per question. Each time runs from when the question appeared to when your
        answer was complete. The amber bar is the question still showing when time ran out.
      </p>

      {ops.length > 0 && (
        <ul className="ab-ops">
          {ops.map((o) => (
            <li key={o.op} title={OP_NAME[o.op]}>
              <b aria-label={OP_NAME[o.op]}>{OP_SYMBOL[o.op]}</b>
              <span>{o.count} solved</span>
              <strong>{secs(o.avgMs)}</strong>
            </li>
          ))}
        </ul>
      )}

      <h4>Where you slowed down</h4>
      <ol className="ab-list">{worst.map(row)}</ol>

      <details className="ab-all">
        <summary>Every question, in order ({solves.length})</summary>
        <ol className="ab-list">{solves.map(row)}</ol>
      </details>
    </div>
  )
}
