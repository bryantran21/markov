import { Fragment, useState, type ReactNode } from "react";

interface Step {
  label: string;
  text: string;
}

interface SteppedProps {
  question: string;
  /** Small tags above the question (difficulty, role, style). */
  tags: string[];
  steps: Step[];
  answer: string;
  /** Optional trail of topics the problem draws on. */
  uses?: { id: string; title: string }[];
  onGo?: (id: string) => void;
  children?: ReactNode;
}

/** A practice problem that opens one hint at a time, then the answer. */
export function Stepped({
  question,
  tags,
  steps,
  answer,
  uses,
  onGo,
}: SteppedProps) {
  const [shown, setShown] = useState(0);
  const all = [...steps.map((s) => s.label), "Answer"];
  return (
    <div className="sp">
      <div className="sp-tags">
        {tags.map((t) => (
          <span key={t} className="sp-tag">
            {t}
          </span>
        ))}
      </div>
      <p className="sp-q">{question}</p>
      {steps.slice(0, shown).map((s) => (
        <p key={s.label} className="sp-step">
          <span>{s.label}</span>
          {s.text}
        </p>
      ))}
      {shown > steps.length && (
        <p className="sp-step sp-answer">
          <span>Answer</span>
          <b>{answer}</b>
        </p>
      )}
      <div className="sp-row">
        {all.map((label, i) => (
          <button
            key={label}
            type="button"
            className="btn ghost"
            disabled={i !== shown}
            onClick={() => setShown(i + 1)}
          >
            {label}
          </button>
        ))}
        {shown > 0 && (
          <button
            type="button"
            className="sp-reset"
            onClick={() => setShown(0)}
          >
            Hide
          </button>
        )}
      </div>
      {uses && uses.length > 0 && (
        <p className="sp-uses">
          Uses:{" "}
          {uses.map((u, i) => (
            <Fragment key={u.id}>
              {i > 0 && " › "}
              <a
                href={`#learn/${u.id}`}
                onClick={(e) => {
                  if (!onGo) return;
                  e.preventDefault();
                  onGo(u.id);
                }}
              >
                {u.title}
              </a>
            </Fragment>
          ))}
        </p>
      )}
    </div>
  );
}
