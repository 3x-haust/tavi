import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import styled from "styled-components";

import { ease } from "@axolotl/kit";

import data from "./frames.json";

type Word = { keys: string; frames: string[]; out: string };
type Step = { line: number; done: string; marked: string; keys: string; space: boolean; wait: number };

const lines = data.lines as Word[][];

function timeline(): Step[] {
  const steps: Step[] = [];
  lines.forEach((words, line) => {
    let done = "";
    steps.push({ line, done, marked: "", keys: "", space: false, wait: 700 });
    words.forEach((w) => {
      w.frames.forEach((f, k) => {
        steps.push({ line, done, marked: f, keys: w.keys.slice(0, k + 1), space: false, wait: 95 + ((k * 37 + w.keys.length * 13) % 70) });
      });
      steps.push({ line, done, marked: w.frames[w.frames.length - 1], keys: w.keys, space: false, wait: 320 });
      done += `${w.out} `;
      steps.push({ line, done, marked: "", keys: w.keys, space: true, wait: 300 });
    });
    steps.push({ line, done, marked: "", keys: "", space: false, wait: line === lines.length - 1 ? 2600 : 1100 });
  });
  return steps;
}

const final = lines.map((words) => words.map((w) => w.out).join(" "));

export function Typing({ label, keysLabel }: { label: string; keysLabel: string }) {
  const steps = useMemo(timeline, []);
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const visible = useInView(ref, { margin: "-80px" });
  const [i, setI] = useState(0);

  useEffect(() => {
    if (reduce || !visible) return;
    const t = window.setTimeout(() => setI((n) => (n + 1) % steps.length), steps[i].wait);
    return () => window.clearTimeout(t);
  }, [i, reduce, visible, steps]);

  const s = steps[i];
  const shown = reduce ? final : final.slice(0, s.line);

  return (
    <Sheet ref={ref} role="img" aria-label={`${label} ${final.join(" / ")}`}>
      <div className="sheet-bar" aria-hidden="true">
        <i />
        <i />
        <i />
      </div>
      <div className="sheet-body" aria-hidden="true">
        <AnimatePresence initial={false}>
          {shown.map((t, n) => (
            <motion.p
              key={`${n}-${t}`}
              className="line done"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.25 } }}
              transition={{ duration: 0.4, ease }}
            >
              {t}
            </motion.p>
          ))}
        </AnimatePresence>
        {!reduce && (
          <p className="line now">
            {s.done}
            {s.marked && <span className="marked">{s.marked}</span>}
            <span className="caret" />
          </p>
        )}
      </div>
      {!reduce && (
        <div className="keys" aria-hidden="true">
          <span className="keys-label">{keysLabel}</span>
          <span className="keys-row">
            {[...s.keys].map((k, n) => (
              <kbd key={n} className={!s.space && n === s.keys.length - 1 ? "hit" : undefined}>
                {k}
              </kbd>
            ))}
            {s.keys && <kbd className={`space${s.space ? " hit" : ""}`}>Space</kbd>}
          </span>
        </div>
      )}
    </Sheet>
  );
}

const Sheet = styled.div`
  position: relative;
  width: 100%;
  max-width: 820px;
  margin: 0 auto;
  border-radius: 22px;
  background: var(--sheet);
  box-shadow: var(--lift);
  text-align: left;

  .sheet-bar {
    display: flex;
    gap: 7px;
    padding: 16px 18px 0;
  }
  .sheet-bar i {
    width: 11px;
    height: 11px;
    border-radius: 50%;
    background: var(--line);
  }
  .sheet-body {
    min-height: 236px;
    padding: 22px 40px 18px;
  }
  .line {
    min-height: 1.5em;
    font-family: var(--display);
    font-size: clamp(22px, 2.6vw, 30px);
    font-weight: 500;
    letter-spacing: -0.015em;
    line-height: 1.5;
    white-space: pre-wrap;
    word-break: normal;
  }
  .done {
    color: var(--ink-2);
  }
  .now {
    color: var(--ink);
  }
  .marked {
    text-decoration: underline;
    text-decoration-thickness: 2px;
    text-underline-offset: 6px;
    text-decoration-color: var(--blue);
  }
  .caret {
    display: inline-block;
    width: 2px;
    height: 1.05em;
    margin-left: 1px;
    vertical-align: -0.14em;
    background: var(--blue);
    animation: tavi-blink 1.1s steps(1) infinite;
  }
  @keyframes tavi-blink {
    50% {
      opacity: 0;
    }
  }

  .keys {
    display: flex;
    align-items: center;
    gap: 14px;
    min-height: 66px;
    padding: 14px 40px 18px;
    border-top: 1px solid var(--line);
  }
  .keys-label {
    font: 500 12px/1 var(--mono);
    color: var(--ink-3);
  }
  .keys-row {
    display: flex;
    flex-wrap: wrap;
    gap: 5px;
  }
  kbd {
    display: inline-grid;
    place-items: center;
    min-width: 26px;
    height: 30px;
    padding: 0 7px;
    border-radius: 7px;
    background: var(--key);
    box-shadow: var(--key-edge);
    font: 500 14px/1 var(--mono);
    color: var(--ink-2);
    transition: background 0.12s, color 0.12s;
  }
  kbd.space {
    min-width: 72px;
    margin-left: 6px;
    font-family: var(--font);
    font-size: 12.5px;
  }
  kbd.hit {
    background: var(--blue-soft);
    color: var(--blue);
  }

  @media (max-width: 640px) {
    border-radius: 18px;
    .sheet-body {
      min-height: 176px;
      padding: 14px 20px 12px;
    }
    .keys {
      padding: 12px 20px 16px;
      align-items: flex-start;
    }
    .keys-label {
      padding-top: 9px;
    }
    kbd {
      min-width: 22px;
      height: 27px;
      padding: 0 5px;
      font-size: 13px;
    }
    kbd.space {
      min-width: 56px;
    }
  }
`;
