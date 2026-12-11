import { useInView, useReducedMotion } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";

export type Word = { keys: string; frames: string[]; out: string };
type Step = { line: number; done: string; marked: string; keys: string; space: boolean; press: string; wait: number };

function timeline(lines: Word[][], hold: number): Step[] {
  const steps: Step[] = [];
  lines.forEach((words, line) => {
    let done = "";
    steps.push({ line, done, marked: "", keys: "", space: false, press: "", wait: 650 });
    words.forEach((w, n) => {
      w.frames.forEach((f, k) => {
        steps.push({ line, done, marked: f, keys: w.keys.slice(0, k + 1), space: false, press: w.keys[k], wait: 105 + ((k * 37 + w.keys.length * 13) % 70) });
      });
      steps.push({ line, done, marked: w.frames[w.frames.length - 1], keys: w.keys, space: false, press: "", wait: 260 });
      done += n === words.length - 1 ? w.out : `${w.out} `;
      steps.push({ line, done, marked: "", keys: w.keys, space: true, press: " ", wait: 240 });
    });
    steps.push({ line, done, marked: "", keys: "", space: false, press: "", wait: hold });
  });
  return steps;
}

export function useTyped(lines: Word[][], { loop, hold = 1400 }: { loop: boolean; hold?: number }) {
  const steps = useMemo(() => timeline(lines, hold), [lines, hold]);
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const visible = useInView(ref, { margin: "-60px" });
  const [i, setI] = useState(0);
  const [run, setRun] = useState(0);
  const last = steps.length - 1;

  useEffect(() => {
    if (reduce || !visible) return;
    if (!loop && i === last) return;
    const t = window.setTimeout(() => setI((n) => (n + 1) % steps.length), steps[i].wait);
    return () => window.clearTimeout(t);
  }, [i, reduce, visible, steps, loop, last, run]);

  const finals = useMemo(() => lines.map((words) => words.map((w) => w.out).join(" ")), [lines]);
  const step = reduce ? { ...steps[last], done: finals[finals.length - 1] } : steps[i];
  return {
    ref,
    i: reduce ? last : i,
    step,
    finals,
    reduce: !!reduce,
    finished: reduce || (!loop && i === last),
    replay: () => {
      setI(0);
      setRun((r) => r + 1);
    },
  };
}

export function Keys({ keys, space }: { keys: string; space: boolean }) {
  return (
    <span className="keyrun">
      {[...keys].map((k, n) => (
        <span key={n} className={!space && n === keys.length - 1 ? "k hit" : "k"}>
          {k}
        </span>
      ))}
      {keys && <span className={space ? "k sp hit" : "k sp"}>␣</span>}
    </span>
  );
}
