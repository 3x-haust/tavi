import { motion } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import styled, { createGlobalStyle, useTheme } from "styled-components";

import { Link, SiteFooter, motionPresets, usePrefs } from "@axolotl/kit";

import { rounded, tavi, taviCss } from "./design";
import data from "./frames.json";
import { keyboardCss, keyboardHtml, keysFor } from "./keyboard";
import { Mark } from "./Mark";
import { useTyped, type Word } from "./Typed";

const GITHUB = "https://github.com/3x-haust/tavi";
const DOWNLOAD = `${GITHUB}/releases/latest`;
const MODEL = `${GITHUB}/blob/main/docs/MODEL.md`;

function useL() {
  const lang = usePrefs((s) => s.lang);
  return <T,>(ko: T, en: T) => (lang === "ko" ? ko : en);
}

const lines = data.lines as Word[][];
const toggles = data.toggles as [string, string, string][];

const changes: [string, string][] = [
  ["APIfmf", "API를"],
  ["apifh", "api로"],
  ["PDFvkdlf", "PDF파일"],
  ["3ro", "3개"],
  ["10dlf", "10일"],
];

const keeps: [string, [string, string]][] = [
  ["deploy", ["영어 단어", "English word"]],
  ["4th · 5km · 3px", ["순서와 단위", "Ordinals, units"]],
  ["README.md", ["파일 이름", "File name"]],
  ["github.com/3x-haust", ["주소", "URL"]],
  ["goTo", ["코드", "Code"]],
];

export function TaviHome() {
  const scheme = useTheme().scheme;
  const lang = usePrefs((s) => s.lang);
  const setLang = usePrefs((s) => s.setLang);
  const L = useL();
  const other = lang === "ko" ? "en" : "ko";

  return (
    <Root data-scheme={scheme} data-lang={lang}>
      <PageStyle $scheme={scheme} $lang={lang} />
      <a className="skip" href="#main">
        {L("본문 바로가기", "Skip to content")}
      </a>
      <header className="head">
        <Link className="brand" href="/tavi" aria-label="Tavi">
          <Mark className="brand-mark" />
          Tavi
        </Link>
        <nav className="head-nav" aria-label={L("사이트", "Site")}>
          <a href="#install">{L("설치", "Install")}</a>
          <a href={GITHUB}>GitHub</a>
          <button type="button" lang={other} onClick={() => setLang(other)}>
            {lang === "ko" ? "English" : "한국어"}
          </button>
        </nav>
      </header>
      <main id="main">
        <Hero />
        <KeysPart />
        <Mixed />
        <Learn />
        <Local />
        <Install />
      </main>
      <SiteFooter
        lang={lang}
        width={1120}
        brand={
          <Link className="brand foot-brand" href="/tavi" aria-label="Tavi">
            <Mark className="brand-mark" />
            Tavi
          </Link>
        }
        line={L("Tavi는 한국어와 영어를 한 번에 치게 해 주는 macOS 입력기예요.", "A macOS input method for people who write Korean and English together.")}
        nav={
          <>
            <a href={DOWNLOAD}>{L("내려받기", "Download")}</a>
            <a href={GITHUB}>{L("소스 코드", "Source code")}</a>
            <a href={MODEL}>{L("모델 설명", "How the model works")}</a>
            <button type="button" lang={other} onClick={() => setLang(other)}>
              {lang === "ko" ? "English" : "한국어"}
            </button>
          </>
        }
        aside={<Link href="/">{L("아홀로틀이 만들어요", "Made by Axolotl")}</Link>}
      />
    </Root>
  );
}

function Keyboard({ note, down }: { note: string; down: string[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const html = useMemo(() => keyboardHtml(note), [note]);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const nodes = down.flatMap((id) => [...el.querySelectorAll(`[data-k="${CSS.escape(id)}"]`)]);
    nodes.forEach((n) => n.classList.add("down"));
    return () => nodes.forEach((n) => n.classList.remove("down"));
  }, [down, html]);
  return <div ref={ref} className="kb" aria-hidden="true" dangerouslySetInnerHTML={{ __html: html }} />;
}

function Hero() {
  const L = useL();
  const t = useTyped(lines, { loop: true, hold: 1700 });
  const [down, setDown] = useState<string[]>([]);
  const press = t.step.press;
  useEffect(() => {
    if (!press) return;
    setDown(keysFor(press));
    const tm = window.setTimeout(() => setDown([]), 115);
    return () => window.clearTimeout(tm);
  }, [t.i, press]);

  return (
    <section className="hero" aria-labelledby="hero-title">
      <motion.h1 id="hero-title" className="hero-title" {...motionPresets.enter(0)}>
        {L(
          <>
            dkssudgktpdy를 쳐도
            <br />
            안녕하세요가 됩니다.
          </>,
          <>
            Type dkssudgktpdy,
            <br />
            get 안녕하세요.
          </>,
        )}
      </motion.h1>
      <motion.p className="hero-sub" {...motionPresets.enter(1)}>
        {L(
          "Tavi는 한국어와 영어를 한 번에 치게 해 주는 macOS 입력기예요. 쓰던 흐름 그대로 치면 단어마다 알아서 맞춰요.",
          "Tavi is a macOS input method for people who write Korean and English together. Keep typing the way you were, and each word comes out right.",
        )}
      </motion.p>
      <motion.div className="hero-get" {...motionPresets.enter(2)}>
        <a className="btn" href={DOWNLOAD}>
          {L("Mac용 내려받기", "Download for Mac")}
        </a>
        <span>{L("macOS 14 이상 · 무료 · 오픈소스", "macOS 14+ · Free · Open source")}</span>
      </motion.div>

      <motion.div className="stage" ref={t.ref} {...motionPresets.enter(3)}>
        <p className="sr">{t.finals.join(" / ")}</p>
        <div className="field" aria-hidden="true">
          <span className="field-text">
            {t.reduce ? t.finals[t.finals.length - 1] : t.step.done}
            {t.step.marked && <span className="marked">{t.step.marked}</span>}
            <span className="caret" />
          </span>
        </div>
        <div className="kb-wrap">
          <Keyboard note={L("안 눌러도 돼요", "No need to press")} down={down} />
        </div>
        <p className="stage-note">
          {L(
            "같은 키를 Tavi에 그대로 넣었을 때 화면에 나온 모습이에요. 밑줄 친 단어는 아직 치고 있는 단어예요.",
            "This is exactly what Tavi showed for these keys. The underlined word is still being typed.",
          )}
        </p>
      </motion.div>
    </section>
  );
}

function Part({ id, title, lede, children }: { id?: string; title: string; lede?: string; children: React.ReactNode }) {
  return (
    <section className="part" id={id}>
      <div className="part-head">
        <motion.h2 {...motionPresets.rise}>{title}</motion.h2>
        {lede && <p className="lede">{lede}</p>}
      </div>
      <div className="part-body">{children}</div>
    </section>
  );
}

function KeysPart() {
  const L = useL();
  const [on, setOn] = useState<boolean[]>(toggles.map(() => false));
  const rows: [string, string, string, string][] = [
    [L("그냥 치기", "Typing"), "abc", "한국어인지 영어인지 단어마다 Tavi가 정해요.", "Tavi picks Korean or English for each word."],
    ["한/영", "", "Tavi가 틀렸으면 한 번 눌러요. 치고 있던 단어만 바뀌어요.", "If Tavi guessed wrong, press it once. Only the word you are typing changes."],
    ["space", "", "단어를 확정하고 한 칸 띄어요.", "Locks in the word and adds a space."],
    ["return", "", "단어를 확정하고 바로 보내요. 두 번 안 눌러도 돼요.", "Locks in the word and sends it. One press is enough."],
    ["esc", "", "단어를 확정하고 Esc는 앱으로 넘겨요. vim에서도 똑같아요.", "Locks in the word and hands Esc to the app, so vim works as usual."],
  ];
  return (
    <Part
      title={L("누르던 키 그대로 써요.", "Your keys stay where they are.")}
      lede={L(
        "Caps Lock이든 fn이든 ⌃Space든, 한/영을 바꾸던 키를 그대로 써요. 치고 있는 단어가 있으면 그 단어를 바꾸고, 없으면 예전처럼 입력 소스를 바꿔요.",
        "Caps Lock, fn or ⌃Space: keep the key you already use. Mid-word, it flips that word. Otherwise it switches the input source as before.",
      )}
    >
      <ul className="keyrows">
        {rows.map(([k, , ko, en], n) => (
          <li key={n}>
            <span className={n === 0 ? "cap plain" : "cap"}>{k}</span>
            <span>{L(ko, en)}</span>
          </li>
        ))}
      </ul>
      <div className="try">
        <p className="try-label">{L("눌러 보세요", "Try it")}</p>
        <div className="try-row">
          {toggles.map(([keys, auto, flip], n) => (
            <div className="mini" key={keys}>
              <span className="mini-field">
                <span className="marked">{on[n] ? flip : auto}</span>
              </span>
              <button
                type="button"
                className="cap press"
                aria-pressed={on[n]}
                aria-label={L(`${keys}에서 한/영 키 누르기`, `Press the language key on ${keys}`)}
                onClick={() => setOn((v) => v.map((x, i) => (i === n ? !x : x)))}
              >
                한/영
              </button>
            </div>
          ))}
        </div>
        <p className="small">
          {L(
            "so나 go는 영어 단어라서 그대로 둬요. 내나 해를 치려던 거면 한/영 키를 한 번 누르면 돼요.",
            "so and go are English words, so Tavi leaves them. If you meant 내 or 해, press the language key once.",
          )}
        </p>
      </div>
    </Part>
  );
}

function Mixed() {
  const L = useL();
  return (
    <Part
      title={L("API를, PDF파일도 멈추지 않고 쳐요.", "Mixed words come out right.")}
      lede={L(
        "영어 뒤에 붙는 조사, 숫자 뒤에 붙는 단위도 알아서 나눠요. 파일 이름이나 주소, 코드는 친 그대로 둬요.",
        "Tavi splits an English word from the Korean ending after it, and a number from its counter. File names, URLs and code stay exactly as you typed them.",
      )}
    >
      <div className="pair">
        <div className="sheet">
          <p className="sheet-title">{L("이렇게 바꿔요", "Converted")}</p>
          <ul className="conv">
            {changes.map(([k, out]) => (
              <li key={k}>
                <code>{k}</code>
                <span className="arrow" aria-hidden="true">
                  →
                </span>
                <b>{out}</b>
              </li>
            ))}
          </ul>
        </div>
        <div className="sheet">
          <p className="sheet-title">{L("그대로 둬요", "Left as typed")}</p>
          <ul className="conv">
            {keeps.map(([k, label]) => (
              <li key={k}>
                <code>{k}</code>
                <span className="dim">{L(...label)}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Part>
  );
}

function Learn() {
  const L = useL();
  const steps: [string, string][] = [
    ["보고만 있어요", "Watching"],
    ["아직 보고만 있어요", "Still watching"],
    ["이제 이렇게 써요", "Now it's yours"],
  ];
  return (
    <Part
      title={L("내 닉네임은 세 번이면 외워요.", "Three times, and it knows your spelling.")}
      lede={L(
        "같은 표기로 세 번 확정하면 그다음부터 그렇게 써요. 3Xhaust처럼 대소문자가 섞여도 친 그대로 기억해요.",
        "Confirm the same spelling three times and Tavi uses it from then on. Mixed case like 3Xhaust stays exactly as you typed it.",
      )}
    >
      <ol className="count">
        {steps.map(([ko, en], n) => (
          <li key={n} className={n === 2 ? "on" : undefined}>
            <span className="dots" aria-hidden="true">
              {[0, 1, 2].map((d) => (
                <i key={d} className={d <= n ? "f" : undefined} />
              ))}
            </span>
            <span>
              <b>{L(`${n + 1}번째`, `${["Once", "Twice", "Three times"][n]}`)}</b> {L(ko, en)}
            </span>
          </li>
        ))}
      </ol>
      <div className="learned">
        <code>dkssud3xhaust</code>
        <span className="arrow" aria-hidden="true">
          →
        </span>
        <span className="learned-out">안녕3Xhaust</span>
      </div>
      <p className="small">
        {L(
          "외운 단어는 Tavi 앱의 「내 단어」에서 보고 고치고 지울 수 있어요. 자주 쓴 표기가 먼저 나와요.",
          "Learned words are in My words in the Tavi app, where you can edit or delete them. The spelling you use most wins.",
        )}
      </p>
    </Part>
  );
}

function Local() {
  const L = useL();
  const facts: [string, string, string, string][] = [
    ["약 0.2MB", "~0.2MB", "Mac 안에 있는 작은 통계 모델 하나로 정해요.", "One small statistical model on your Mac makes every call."],
    ["0", "0", "보내는 글. 친 글은 어디로도 보내지 않아요. 문장도, 누른 키도 저장하지 않아요.", "Words sent. What you type goes nowhere. Sentences and key presses are not saved."],
    ["하루 한 번", "Once a day", "인터넷은 새 버전이 나왔는지 볼 때만 써요.", "It goes online only to check for a new version."],
    ["0", "0", "권한 요청. 손쉬운 사용이나 입력 모니터링 권한을 달라고 하지 않아요.", "Permission prompts. It never asks for Accessibility or Input Monitoring access."],
  ];
  return (
    <Part title={L("친 글은 Mac 밖으로 안 나가요.", "What you type stays on your Mac.")}>
      <ul className="facts">
        {facts.map(([bko, ben, ko, en], n) => (
          <li key={n}>
            <b>{L(bko, ben)}</b>
            <span>{L(ko, en)}</span>
          </li>
        ))}
      </ul>
      <p className="measured">
        {L(
          "단어 하나를 정하는 데 0.02ms 걸려요 (p95, 개발용 Apple M5에서 쟀어요). 단어 목록에 없던 3,000개 중에 96.8%를 맞혔어요.",
          "It takes 0.02ms to decide one word (p95, measured on the development Apple M5). It got 96.8% right on 3,000 words that are not in its word lists.",
        )}{" "}
        <a href={MODEL}>{L("어떻게 쟀는지 보기", "How we measured")}</a>
      </p>
    </Part>
  );
}

function Install() {
  const L = useL();
  const steps: [string, string][] = [
    ["DMG를 받아서 Tavi를 응용 프로그램 폴더로 옮겨요.", "Download the DMG and drag Tavi to Applications."],
    ["Tavi를 열고 「키보드 설정 열기」를 눌러요.", "Open Tavi and click Open Keyboard Settings."],
    ["앱에 나오는 영상대로 + → 한국어 → Tavi → 추가를 눌러요.", "Follow the video in the app: + → Korean → Tavi → Add."],
  ];
  return (
    <Part
      id="install"
      title={L("설치는 세 단계면 끝나요.", "Three steps to install.")}
      lede={L(
        "다른 회사 입력기는 macOS 키보드 설정에서만 추가할 수 있어요. 그 한 번만 직접 눌러 주세요. 추가하면 짧은 연습 화면이 바로 열려요.",
        "macOS only lets you add a third-party input method in Keyboard Settings, so that one click is yours. Then a short tutorial opens.",
      )}
    >
      <ol className="steps">
        {steps.map(([ko, en], n) => (
          <li key={n}>
            <span className="step-no">{n + 1}</span>
            <span>{L(ko, en)}</span>
          </li>
        ))}
      </ol>
      <div className="hero-get left">
        <a className="btn" href={DOWNLOAD}>
          {L("Mac용 내려받기", "Download for Mac")}
        </a>
        <span>{L("macOS 14 이상", "macOS 14 or later")}</span>
      </div>
      <ul className="notes">
        <li>
          {L(
            "아직 Apple 공증 전이에요. 처음 열 때 막히면 시스템 설정 → 개인정보 보호 및 보안에서 「그래도 열기」를 눌러 주세요.",
            "Tavi is not notarized yet. If macOS blocks it the first time, go to System Settings → Privacy & Security → Open Anyway.",
          )}
        </li>
        <li>
          {L(
            "지우고 싶으면 Tavi 앱 설정에서 「입력기 제거…」를 누르고 Tavi를 휴지통에 버리면 돼요.",
            "To remove it, click Settings → Remove Input Method… in the Tavi app, then move Tavi to the Trash.",
          )}
        </li>
      </ul>
    </Part>
  );
}

const PageStyle = createGlobalStyle<{ $scheme: "light" | "dark"; $lang: "ko" | "en" }>`
  html, body { overflow-x: clip; }
  html body {
    background: ${(p) => tavi[p.$scheme].page};
    color: ${(p) => tavi[p.$scheme].ink};
    font: 17px/1.6 ${rounded};
    word-break: ${(p) => (p.$lang === "ko" ? "keep-all" : "normal")};
    overflow-wrap: ${(p) => (p.$lang === "ko" ? "anywhere" : "normal")};
  }
`;

const Root = styled.div`
  ${taviCss}

  color: var(--ink);
  font: 17px/1.6 var(--rounded);
  -webkit-font-smoothing: antialiased;

  h1, h2, p { margin: 0; }
  ul, ol { margin: 0; padding: 0; list-style: none; }
  code { font-family: var(--mono); }
  a { color: inherit; }
  a:focus-visible, button:focus-visible { outline: 2px solid var(--blue); outline-offset: 3px; border-radius: 6px; }
  button { font: inherit; color: inherit; }

  .skip { position: absolute; left: -999px; top: 8px; z-index: 30; padding: 8px 12px; background: var(--ink); color: var(--page); }
  .skip:focus { left: 8px; }
  .sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }

  .head { display: flex; align-items: center; justify-content: space-between; max-width: 1120px; margin: 0 auto; padding: 22px 32px 0; }
  .brand { display: inline-flex; align-items: center; gap: 2px; font-size: 19px; font-weight: 700; letter-spacing: -0.01em; text-decoration: none; color: var(--ink); }
  .brand-mark { width: 34px; height: 34px; margin-left: -8px; }
  .head-nav { display: flex; align-items: center; gap: 26px; font-size: 15px; }
  .head-nav a, .head-nav button { padding: 0; border: 0; background: none; color: var(--ink-2); text-decoration: none; cursor: pointer; }
  .head-nav a:hover, .head-nav button:hover { color: var(--ink); }

  .hero { padding: clamp(64px, 9vw, 112px) 24px 0; text-align: center; }
  .hero-title { font-size: clamp(42px, 6.2vw, 84px); font-weight: 700; line-height: 1.08; letter-spacing: -0.035em; }
  &[data-lang="ko"] .hero-title { letter-spacing: -0.045em; line-height: 1.14; }
  .hero-sub { max-width: 34em; margin: 26px auto 0; font-size: clamp(17px, 1.6vw, 20px); line-height: 1.6; color: var(--ink-2); }
  .hero-get { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 10px 18px; margin-top: 32px; }
  .hero-get.left { justify-content: flex-start; margin-top: 28px; }
  .hero-get span { font-size: 14px; color: var(--ink-3); }
  .btn { display: inline-flex; align-items: center; height: 46px; padding: 0 22px; border-radius: 12px; background: var(--blue); color: var(--blue-ink); font-size: 16px; font-weight: 600; text-decoration: none; box-shadow: 0 1px 0 rgb(255 255 255 / 0.2) inset, 0 6px 16px -8px var(--blue); transition: filter 0.15s; }
  .btn:hover { filter: brightness(1.06); }

  .stage { position: relative; max-width: 960px; margin: clamp(56px, 7vw, 88px) auto 0; }
  .stage::before { content: ""; position: absolute; inset: 18% -12% -6%; z-index: -1; background: radial-gradient(closest-side, var(--blue-soft), transparent); opacity: 0.7; pointer-events: none; }
  .field { display: flex; align-items: center; max-width: 620px; height: 72px; margin: 0 auto 44px; padding: 0 24px; border-radius: 14px; background: var(--surface); box-shadow: 0 0 0 1px var(--line), 0 0 0 5px var(--focus), var(--lift); text-align: left; }
  .field-text { font-size: 28px; font-weight: 500; letter-spacing: -0.01em; white-space: pre; overflow: hidden; }
  .marked { text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 0.2em; text-decoration-color: var(--blue); }
  .caret { display: inline-block; width: 2px; height: 1.05em; margin-left: 2px; vertical-align: -0.16em; background: var(--blue); animation: tavi-blink 1.05s steps(1) infinite; }
  @keyframes tavi-blink { 50% { opacity: 0; } }
  .kb-wrap { padding-top: 34px; }
  ${keyboardCss("var(--rounded)")}
  @media (min-width: 1180px) {
    .kb-wrap { padding-top: 0; }
    .tip { left: auto; right: calc(100% + 3.4cqw); bottom: auto; top: 50%; transform: translateY(-50%); }
    .tip::after { left: 100%; top: 50%; transform: translateY(-50%); border: 0.7cqw solid transparent; border-left-color: var(--kb-tip); border-right: 0; }
  }
  .stage-note { max-width: 30em; margin: 28px auto 0; font-size: 14px; color: var(--ink-3); }

  .part { display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); gap: 32px 72px; max-width: 1056px; margin: 0 auto; padding: clamp(80px, 10vw, 136px) 32px 0; }
  .part h2 { font-size: clamp(28px, 2.9vw, 38px); font-weight: 700; line-height: 1.2; letter-spacing: -0.03em; }
  .lede { margin-top: 18px; font-size: 17px; line-height: 1.7; color: var(--ink-2); }
  .small { margin-top: 18px; font-size: 14.5px; line-height: 1.65; color: var(--ink-3); }
  .part-body { padding-top: 6px; }

  .cap { display: inline-flex; align-items: center; justify-content: center; min-width: 64px; height: 34px; padding: 0 12px; border: 0; border-radius: 8px; background: linear-gradient(180deg, #fff, #f6f5f2); box-shadow: 0 1px 0 rgb(0 0 0 / 0.17), 0 3px 8px -3px rgb(60 50 30 / 0.2); color: #35363c; font-size: 13px; font-weight: 500; white-space: nowrap; }
  &[data-scheme="dark"] .cap { background: linear-gradient(180deg, #1f1f22, #171719); box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.07), 0 1px 0 rgb(0 0 0 / 0.75); color: #e6e6eb; }
  .cap.plain { background: none; box-shadow: none; color: var(--ink-3); min-width: 64px; }
  .keyrows li { display: grid; grid-template-columns: 96px 1fr; align-items: center; gap: 16px; padding: 12px 0; border-bottom: 1px solid var(--line); }
  .keyrows li:first-child { padding-top: 0; }
  .keyrows li > span:last-child { color: var(--ink-2); }
  .cap.press { cursor: pointer; transition: transform 0.08s, box-shadow 0.08s, color 0.15s; }
  .cap.press:active { transform: translateY(1px); box-shadow: 0 0 0 rgb(0 0 0 / 0.2); }
  .cap.press[aria-pressed="true"] { color: var(--blue); }

  .try { margin-top: 36px; padding: 24px; border-radius: 20px; background: var(--surface); box-shadow: var(--lift); }
  .try-label { font-size: 13px; font-weight: 600; color: var(--ink-3); }
  .try-row { display: flex; flex-wrap: wrap; gap: 14px 28px; margin-top: 14px; }
  .mini { display: flex; align-items: center; gap: 12px; }
  .mini-field { display: inline-flex; align-items: center; min-width: 88px; height: 44px; padding: 0 16px; border-radius: 10px; box-shadow: 0 0 0 1px var(--line); font-size: 22px; font-weight: 500; }

  .pair { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
  .sheet { padding: 22px 24px; border-radius: 20px; background: var(--surface); box-shadow: var(--lift); }
  .sheet-title { margin-bottom: 8px; font-size: 13px; font-weight: 600; color: var(--ink-3); }
  .conv li { display: flex; align-items: baseline; gap: 10px; padding: 9px 0; border-bottom: 1px solid var(--line); }
  .conv li:last-child { border-bottom: 0; padding-bottom: 0; }
  .conv code { font-size: 13.5px; color: var(--ink-2); }
  .conv b { margin-left: auto; font-size: 19px; font-weight: 600; }
  .conv .dim { margin-left: auto; font-size: 14px; color: var(--ink-3); white-space: nowrap; }
  .arrow { color: var(--ink-3); }

  .count li { display: flex; align-items: center; gap: 16px; padding: 12px 0; border-bottom: 1px solid var(--line); color: var(--ink-2); }
  .count li:first-child { padding-top: 0; }
  .count b { font-weight: 600; color: var(--ink); margin-right: 4px; }
  .count .on, .count .on b { color: var(--blue); }
  .dots { display: inline-flex; gap: 5px; }
  .dots i { width: 9px; height: 9px; border-radius: 50%; box-shadow: inset 0 0 0 1.5px var(--ink-3); }
  .dots i.f { background: var(--ink-3); box-shadow: none; }
  .count .on .dots i { background: var(--blue); box-shadow: none; }
  .learned { display: flex; flex-wrap: wrap; align-items: baseline; gap: 14px; margin-top: 28px; padding: 22px 24px; border-radius: 16px; background: var(--surface); box-shadow: 0 0 0 1px var(--line), 0 0 0 5px var(--focus); }
  .learned code { font-size: 15px; color: var(--ink-2); }
  .learned-out { font-size: 28px; font-weight: 600; letter-spacing: -0.01em; }

  .facts { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
  .facts li { display: flex; flex-direction: column; gap: 8px; padding: 22px 24px; border-radius: 20px; background: var(--surface); box-shadow: var(--lift); }
  .facts b { font-size: 30px; font-weight: 700; letter-spacing: -0.03em; }
  .facts span { font-size: 15px; line-height: 1.6; color: var(--ink-2); }
  .measured { margin-top: 22px; font-size: 14.5px; line-height: 1.65; color: var(--ink-3); }
  .measured a { color: var(--blue); text-underline-offset: 3px; }

  .steps li { display: flex; align-items: baseline; gap: 16px; padding: 14px 0; border-bottom: 1px solid var(--line); font-size: 17px; }
  .steps li:first-child { padding-top: 0; }
  .step-no { flex: none; display: inline-grid; place-items: center; width: 28px; height: 28px; border-radius: 50%; background: var(--blue-soft); color: var(--blue); font-size: 14px; font-weight: 700; transform: translateY(-1px); }
  .notes { margin-top: 28px; font-size: 14px; line-height: 1.65; color: var(--ink-3); }
  .notes li + li { margin-top: 6px; }

  .foot-brand { font-size: 20px; }

  @media (max-width: 860px) {
    .part { grid-template-columns: minmax(0, 1fr); gap: 28px; padding-left: 20px; padding-right: 20px; }
    .pair, .facts { grid-template-columns: 1fr; }
  }
  @media (max-width: 640px) {
    .head { padding: 16px 20px 0; }
    .head-nav { gap: 18px; }
    .head-nav a { display: none; }
    .hero { padding: 56px 20px 0; }
    .hero-title { font-size: clamp(32px, 10vw, 48px); }
    .stage { margin-top: 48px; margin-left: -20px; margin-right: -20px; padding: 8px 0 0 20px; overflow: hidden; -webkit-mask-image: linear-gradient(90deg, #000 calc(100% - 26px), transparent calc(100% - 2px)); mask-image: linear-gradient(90deg, #000 calc(100% - 26px), transparent calc(100% - 2px)); }
    .field { height: 56px; margin: 0 20px 4px 0; padding: 0 16px; }
    .field-text { font-size: 20px; }
    .stage::before { inset: 18% 0 0; }
    .kb-wrap { width: calc((100% - 22px) / 0.7737); padding-top: 44px; padding-bottom: 28px; }
    .kb-row { height: 6.7cqw; }
    .kk.letter .ka, .kk.num .kb-b { font-size: max(13px, 3cqw); font-weight: 500; }
    .kk.mod .ka { font-size: max(12px, 2.6cqw); }
    .kk i { white-space: nowrap; }
    .kk-arrows { visibility: hidden; }
    .kk.mod:not(:has(.ka)) .kb-b { display: block; left: 1.3cqw; right: auto; bottom: 1.1cqw; font-size: 12px; color: var(--kb-label-2); }
    .kk.mod.down .kb-b { color: var(--kb-hit); }
    .tip { left: calc(-1.9cqw - 15px); width: max-content; max-width: 5.9em; padding: 5px 7px; border-radius: 8px; font-size: 12px; line-height: 1.25; text-align: left; white-space: normal; }
    .tip::after { left: calc(1.9cqw + 24px); }
    .stage-note { margin: 4px 20px 0 4px; text-align: left; }
    .part h2 { text-wrap: balance; }
    .facts b { font-size: 26px; }
    .head-nav button { position: relative; }
    .head-nav button::after, .brand::after, .measured a::after, .cap.press::after { content: ""; position: absolute; inset: -11px -8px; }
    .brand { position: relative; }
    .brand::after { inset: -6px -4px; }
    .measured a { position: relative; }
    .measured a::after { inset: -15px -4px; }
    .cap.press { position: relative; }
    .cap.press::after { inset: -6px -4px; }
  }
  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after { animation: none !important; transition: none !important; }
  }
`;
