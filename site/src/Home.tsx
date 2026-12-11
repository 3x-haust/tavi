import { motion } from "motion/react";
import { useState } from "react";
import styled, { createGlobalStyle, useTheme } from "styled-components";

import { Link, SiteFooter, motionPresets, usePrefs } from "@axolotl/kit";

import { rounded, tavi, taviCss } from "./design";
import data from "./frames.json";
import { Mark } from "./Mark";
import { useTyped, type Word } from "./Typed";

const GITHUB = "https://github.com/3x-haust/tavi";
const DOWNLOAD = `${GITHUB}/releases/latest`;
const MODEL = `${GITHUB}/blob/main/docs/MODEL.md`;
const FONT = "/projects/tavi/fonts/gowun-dodum.woff2";

function useL() {
  const lang = usePrefs((s) => s.lang);
  return <T,>(ko: T, en: T) => (lang === "ko" ? ko : en);
}

const hello = data.lines as Word[][];
const toggles = data.toggles as [string, string, string][];
const words = new Map(data.words as [string, string][]);
const changed = ["APIfmf", "PDFvkdlf", "3ro", "10dlf", "gksdudwjsghks"].map((k) => [k, words.get(k)!] as const);
const kept = ["deploy", "5km", "README.md", "github.com/3x-haust", "goTo"].filter((k) => words.get(k) === k);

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
        <div className="doc">
          <Toggle />
          <Mixed />
          <Learn />
          <Local />
          <Maker />
          <Install />
        </div>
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
        line={L("한/영 키 안 누르고 치는 Mac 입력기예요.", "A Mac input method for typing Korean and English without the language key.")}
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

function Hero() {
  const L = useL();
  const t = useTyped(hello, { loop: false, hold: 0 });
  const word = hello[0][0];
  const typed = t.step.done ? word.keys.length : t.step.keys.length;

  return (
    <section className="hero">
      <div className="demo-wrap">
        <button type="button" className={t.finished && !t.reduce ? "again" : "again off"} onClick={t.replay} tabIndex={t.finished && !t.reduce ? 0 : -1}>
          {L("다시 치기", "Again")}
        </button>
        <h1 className="demo" ref={t.ref}>
          <span className="sr">{L(`${word.keys}를 치면 ${word.out}`, `Type ${word.keys}, get ${word.out}`)}</span>
          <span className="keys" aria-hidden="true">
            {[...word.keys].map((k, n) => (
              <span key={n} className={n < typed ? (n === typed - 1 && !t.step.done ? "k now" : "k on") : "k"}>
                {k}
              </span>
            ))}
          </span>
          <span className="out" aria-hidden="true">
            {t.step.done}
            {t.step.marked && <span className="marked">{t.step.marked}</span>}
            {!t.finished && <span className="caret" />}
          </span>
        </h1>
      </div>
      <motion.p className="hero-sub" {...motionPresets.enter(1)}>
        {L(
          "한/영 키를 깜빡하고 쳐도 이렇게 나와요. 한영 전환 없이, 쓰던 흐름 그대로.",
          "That's 안녕하세요, typed with the keyboard still in English. Tavi fixes each word as you go.",
        )}
      </motion.p>
      <motion.div className="get" {...motionPresets.enter(2)}>
        <a className="btn" href={DOWNLOAD} data-download="mac">
          {L("Mac용 내려받기", "Download for Mac")}
        </a>
        <span>{L("Mac 입력기 · macOS 14 이상 · 무료 · 오픈소스", "Mac input method · macOS 14+ · Free · Open source")}</span>
      </motion.div>
    </section>
  );
}

function Part({ id, title, children }: { id?: string; title: string; children: React.ReactNode }) {
  return (
    <motion.section className="part" id={id} {...motionPresets.rise}>
      <h2>{title}</h2>
      {children}
    </motion.section>
  );
}

function Toggle() {
  const L = useL();
  const [on, setOn] = useState<boolean[]>(toggles.map((_, n) => n === 1));
  return (
    <Part title={L("틀리면 한/영 키를 한\u00a0번 눌러요.", "If it guesses wrong, press the language key once.")}>
      <p>
        {L(
          "so랑 go는 영어 단어라서 그대로 둬요. 「내」나 「해」를 치려던 거였다면 그때 한/영 키를 한 번 누르면 돼요. 치고 있던 단어만 바뀌어요.",
          "so and go are English words, so Tavi leaves them alone. If you meant 내 or 해, press the language key once. Only the word you are typing changes.",
        )}
      </p>
      <div className="try">
        {toggles.map(([keys, auto, flip], n) => (
          <div className="mini" key={keys}>
            <span className="mini-field">
              <span className="marked">{on[n] ? flip : auto}</span>
            </span>
            <button
              type="button"
              className="cap"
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
          "Caps Lock이든 fn이든 ⌃Space든, 쓰던 키 그대로예요. 치던 단어가 없으면 예전처럼 한/영만 바뀌어요. space, return, esc는 단어를 끝내고 원래 하던 일을 해요. vim에서도 그래요.",
          "Caps Lock, fn or ⌃Space: keep the key you already use. With no word in progress it switches languages as before. Space, return and esc finish the word and then do their usual job, in vim too.",
        )}
      </p>
    </Part>
  );
}

function Mixed() {
  const L = useL();
  return (
    <Part title={L("API를 칠 때도 멈추지 않아요.", "API를 comes out in one go.")}>
      <p>
        {L(
          "영어 바로 뒤에 「를」을, 숫자 바로 뒤에 「개」를 붙여도 한/영 키 없이 이어서 쳐요. 왼쪽처럼 치면 오른쪽처럼 나와요.",
          "Put a Korean ending right after an English word, or a counter after a number, and keep typing. The keys on the left come out as the words on the right.",
        )}
      </p>
      <ul className="conv">
        {changed.map(([k, out]) => (
          <li key={k}>
            <code>{k}</code>
            <span className="conv-out">{out}</span>
          </li>
        ))}
      </ul>
      <p className="kept">
        <span>{L("이건 친 그대로 둬요", "Left as typed")}</span>
        {kept.map((k) => (
          <code key={k}>{k}</code>
        ))}
      </p>
    </Part>
  );
}

function Learn() {
  const L = useL();
  return (
    <Part title={L("내 닉네임은 세 번이면 외워요.", "Three times, and it knows your spelling.")}>
      <p>
        {L(
          "같은 단어를 같은 모양으로 세 번 쓰면 다음부터 그대로 나와요. 3Xhaust처럼 대소문자가 섞여도요. 외운 단어는 Tavi 앱의 「내 단어」에서 고치거나 지울 수 있어요.",
          "Write a word the same way three times and it comes out that way from then on, mixed case like 3Xhaust included. Learned words are under My words in the Tavi app, where you can edit or delete them.",
        )}
      </p>
      <p className="learned" aria-label="dkssud3xhaust → 안녕3Xhaust">
        <code aria-hidden="true">dkssud3xhaust</code>
        <span aria-hidden="true">안녕3Xhaust</span>
      </p>
    </Part>
  );
}

function Local() {
  const L = useL();
  return (
    <Part title={L("친 글은 Mac 밖으로 안 나가요.", "What you type stays on your Mac.")}>
      <p>
        {L(
          "친 글은 어디로도 보내지 않아요. 문장도, 누른 키도 저장하지 않아요. 한국어인지 영어인지는 Mac 안에 있는 약 0.2MB짜리 작은 모델이 정해요. 인터넷은 하루 한 번 새 버전을 확인할 때만 쓰고, 손쉬운 사용이나 입력 모니터링 권한도 달라고 하지 않아요.",
          "What you type goes nowhere, and sentences and key presses are not saved. A tiny model on your Mac, about 0.2MB, decides Korean or English. Tavi goes online once a day to check for a new version, and never asks for Accessibility or Input Monitoring access.",
        )}
      </p>
      <p className="small">
        {L(
          "단어 하나 정하는 데 0.02ms면 돼요(개발용 Apple M5에서 100번 중 95번은 이 안에 끝나요). 단어 목록에 없던 3,000개 중에서는 96.8%를 맞혔어요. ",
          "Deciding one word takes 0.02ms (95 times out of 100, on the development Apple M5). On 3,000 words outside its word lists it got 96.8% right. ",
        )}
        <a href={MODEL}>{L("어떻게 쟀는지 보기", "How it was measured")}</a>
      </p>
    </Part>
  );
}

function Maker() {
  const L = useL();
  return (
    <motion.figure className="maker" {...motionPresets.rise}>
      <blockquote>
        {L(
          "요즘에 한영 자동으로 바뀌는 그런 거 유행인 것 같아서 저도 제 입맛대로 개발해 봤습니다.",
          "Auto Korean/English switching seemed to be the thing lately, so I built one the way I like it.",
        )}
      </blockquote>
      <figcaption>{L("만든 사람, Threads에서", "The maker, on Threads")}</figcaption>
    </motion.figure>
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
    <Part id="install" title={L("키보드 설정에서 한\u00a0번만 직접 눌러 주세요.", "One click in Keyboard Settings is on you.")}>
      <p>
        {L(
          "macOS는 다른 회사 입력기를 키보드 설정에서만 추가하게 해요. 그 한 번만 지나면 짧은 연습 화면이 바로 열려요.",
          "macOS makes you add third-party input methods yourself, in Keyboard Settings. That is the one step you do by hand. A short tutorial opens right after.",
        )}
      </p>
      <ol className="steps">
        {steps.map(([ko, en], n) => (
          <li key={n}>
            <span className="step-no">{n + 1}</span>
            <span>{L(ko, en)}</span>
          </li>
        ))}
      </ol>
      <div className="get">
        <a className="btn" href={DOWNLOAD} data-download="mac">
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

const PageStyle = createGlobalStyle<{
  $scheme: "light" | "dark";
  $lang: "ko" | "en";
}>`
  @font-face {
    font-family: "Gowun Dodum Tavi";
    src: url("${FONT}") format("woff2");
    font-weight: 400;
    font-style: normal;
    font-display: swap;
  }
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

  h1, h2, p, figure, blockquote { margin: 0; }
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

  --kfs: clamp(19px, 1.9vw, 26px);
  .hero { max-width: 1120px; margin: 0 auto; padding: clamp(88px, 15vh, 168px) 32px 0; }
  .demo-wrap { position: relative; }
  .demo { display: flex; flex-direction: column; align-items: flex-start; font-weight: 400; }
  .keys { display: flex; font: 400 var(--kfs) / 1 var(--mono); letter-spacing: 0.02em; }
  .k { color: var(--ink-3); opacity: 0.5; transition: color 0.12s, opacity 0.12s; }
  .k.on { color: var(--ink-2); opacity: 1; }
  .k.now { color: var(--blue); opacity: 1; }
  .again { position: absolute; z-index: 1; top: 0; left: calc(var(--kfs) * 8); padding: 0; border: 0; background: none; font-size: 14px; line-height: var(--kfs); color: var(--ink-2); text-decoration: underline; text-decoration-color: var(--line); text-underline-offset: 4px; cursor: pointer; transition: opacity 0.3s; }
  .again:hover { color: var(--ink); }
  .again.off { opacity: 0; pointer-events: none; }
  .out { display: block; min-height: 1.3em; margin-top: 0.12em; margin-left: -0.04em; font-family: var(--display); font-size: clamp(84px, 12.4vw, 184px); line-height: 1.3; letter-spacing: 0; white-space: pre; }
  .marked { text-decoration: underline; text-decoration-thickness: 0.035em; text-underline-offset: 0.16em; text-decoration-color: var(--blue); }
  .caret { display: inline-block; width: 0.035em; height: 0.92em; margin-left: 0.04em; vertical-align: -0.1em; background: var(--blue); animation: tavi-blink 1.05s steps(1) infinite; }
  @keyframes tavi-blink { 50% { opacity: 0; } }
  .hero-sub { max-width: 34em; margin-top: clamp(20px, 2.4vw, 32px); font-size: clamp(17px, 1.45vw, 20px); line-height: 1.65; color: var(--ink-2); }
  .get { display: flex; flex-wrap: wrap; align-items: center; gap: 10px 18px; margin-top: 32px; }
  .get span { font-size: 14px; color: var(--ink-2); }
  .btn { display: inline-flex; align-items: center; height: 46px; padding: 0 22px; border-radius: 12px; background: var(--blue); color: var(--blue-ink); font-size: 16px; font-weight: 600; text-decoration: none; transition: filter 0.15s; }
  .btn:hover { filter: brightness(1.06); }

  .doc { max-width: 1120px; margin: 0 auto; padding: clamp(120px, 14vw, 184px) 32px 0; }
  .part { max-width: 620px; }
  .part + .part, .maker + .part, .part + .maker { margin-top: clamp(88px, 10vw, 128px); }
  .part h2 { text-wrap: balance; word-break: keep-all; font-family: var(--display); font-size: clamp(28px, 2.7vw, 36px); font-weight: 400; line-height: 1.35; letter-spacing: 0; }
  .part > p { margin-top: 16px; color: var(--ink-2); line-height: 1.75; }
  .part > p.small { margin-top: 20px; font-size: 14.5px; line-height: 1.7; color: var(--ink-2); }
  .small a { color: var(--blue); text-underline-offset: 3px; }

  .try { display: flex; flex-wrap: wrap; gap: 16px 32px; margin-top: 28px; }
  .mini { display: flex; align-items: center; gap: 12px; }
  .mini-field { display: inline-flex; align-items: center; min-width: 96px; height: 56px; padding: 0 18px; border-radius: 12px; background: var(--surface); box-shadow: 0 0 0 1px var(--line), 0 0 0 4px var(--focus); font: 30px/1 var(--display); }
  .cap { display: inline-flex; align-items: center; justify-content: center; min-width: 64px; height: 38px; padding: 0 12px; border: 0; border-radius: 8px; background: linear-gradient(180deg, #fff, #f6f5f2); box-shadow: 0 1px 0 rgb(0 0 0 / 0.17), 0 3px 8px -3px rgb(60 50 30 / 0.2); color: #35363c; font-size: 13px; font-weight: 500; white-space: nowrap; cursor: pointer; transition: transform 0.08s, box-shadow 0.08s, color 0.15s; }
  &[data-scheme="dark"] .cap { background: linear-gradient(180deg, #2a2a2e, #1f1f22); box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.08), 0 1px 0 rgb(0 0 0 / 0.75); color: #e6e6eb; }
  .cap:active { transform: translateY(1px); box-shadow: 0 0 0 rgb(0 0 0 / 0.2); }
  .cap[aria-pressed="true"] { color: var(--blue); }

  .conv { margin-top: 24px; border-top: 1px solid var(--line); }
  .conv li { display: grid; grid-template-columns: minmax(0, 15em) 1fr; align-items: baseline; gap: 16px; padding: 12px 0; border-bottom: 1px solid var(--line); }
  .conv code { font-size: 15px; color: var(--ink-3); }
  .conv-out { font: 28px/1.3 var(--display); }
  .kept { display: flex; flex-wrap: wrap; align-items: baseline; gap: 6px 16px; margin-top: 18px; font-size: 14.5px; color: var(--ink-2); }
  .learned { display: flex; flex-direction: column; gap: 6px; margin-top: 28px; }
  .learned code { font-size: 17px; color: var(--ink-2); letter-spacing: 0.02em; }
  .learned span { font: clamp(44px, 5vw, 64px)/1.25 var(--display); color: var(--ink); }
  .kept code { font-size: 14.5px; color: var(--ink); }

  .maker { max-width: 860px; }
  .maker blockquote { text-wrap: balance; font: clamp(24px, 2.6vw, 36px)/1.55 var(--display); color: var(--ink); text-indent: -0.45em; }
  .maker blockquote::before { content: "“"; }
  .maker blockquote::after { content: "”"; }
  .maker figcaption { margin-top: 16px; font-size: 14px; color: var(--ink-2); }

  .steps { margin-top: 24px; border-top: 1px solid var(--line); }
  .steps li { display: flex; align-items: baseline; gap: 16px; padding: 14px 0; border-bottom: 1px solid var(--line); }
  .step-no { flex: none; width: 1.2em; font: 22px/1 var(--display); color: var(--blue); }
  .notes { margin-top: 28px; font-size: 14px; line-height: 1.65; color: var(--ink-2); }
  .notes li + li { margin-top: 6px; }

  .foot-brand { font-size: 20px; }

  @media (max-width: 640px) {
    --kfs: 17px;
    .head { padding: 16px 20px 0; }
    .head-nav { gap: 18px; }
    .head-nav a { display: none; }
    .hero { padding: 96px 20px 0; }
    .out { font-size: clamp(64px, 19vw, 84px); }
    .doc { padding: 112px 20px 0; }
    .conv li { grid-template-columns: minmax(0, 1fr) auto; }
    .conv-out { font-size: 24px; }
  }
  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after { animation: none !important; transition: none !important; }
  }
`;
