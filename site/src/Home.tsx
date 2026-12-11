import { motion } from "motion/react";
import { useState, type ReactNode } from "react";
import styled, { createGlobalStyle, useTheme } from "styled-components";

import { Link, SiteFooter, ease, motionPresets, usePrefs } from "@axolotl/kit";

import { serif, tavi, taviCss } from "./design";
import data from "./frames.json";
import { Mark } from "./Mark";
import { Keys, useTyped, type Word } from "./Typed";

const GITHUB = "https://github.com/3x-haust/tavi";
const DOWNLOAD = `${GITHUB}/releases/latest`;
const MODEL = `${GITHUB}/blob/main/docs/MODEL.md`;

function useL() {
  const lang = usePrefs((s) => s.lang);
  return <T,>(ko: T, en: T) => (lang === "ko" ? ko : en);
}

const heroKo = [data.hero.ko as Word[]];
const heroEn = [data.hero.en as Word[]];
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
        <Link className="head-brand" href="/tavi" aria-label="Tavi">
          <Mark className="head-mark" />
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
        <Hero key={lang} />
        <Keys1 />
        <Mixed />
        <Learn />
        <Local />
        <Install />
      </main>
      <SiteFooter
        lang={lang}
        width={1120}
        brand={
          <Link className="foot-brand" href="/tavi" aria-label="Tavi">
            <Mark className="foot-mark" />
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

function Row({ no, note, children, className }: { no?: ReactNode; note?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <div className={`row${className ? ` ${className}` : ""}`}>
      <div className="row-no">{no}</div>
      <div className="row-text">{children}</div>
      <aside className="row-note">{note}</aside>
    </div>
  );
}

function Hero() {
  const L = useL();
  const lang = usePrefs((s) => s.lang);
  const t = useTyped(lang === "ko" ? heroKo : heroEn, { loop: false, hold: 0 });
  const final = t.finals[0];
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero-head" ref={t.ref}>
        <h1 id="hero-title" className="hero-title">
          <span className="ghost" aria-hidden="true">
            {final}
          </span>
          <span className="sr">{final}</span>
          <span className="live" aria-hidden="true">
            {t.step.done}
            {t.step.marked && <span className="marked">{t.step.marked}</span>}
            <span className="caret" />
          </span>
        </h1>
      </div>
      <Row
        note={
          <div className="hero-note" aria-hidden={!t.finished ? true : undefined}>
            <p className="note-label">{L("누른 키", "Keys pressed")}</p>
            <p className="note-keys">{t.finished ? <span className="keyrun">{t.step.keys || data.hero[lang].map((w) => w.keys).join(" ")}</span> : <Keys keys={t.step.keys} space={t.step.space} />}</p>
            <p className="note-small">
              {L("같은 키를 Tavi에 그대로 넣었을 때 나온 글자예요.", "Every letter above is what Tavi showed for these keys.")}
            </p>
            {t.finished && !t.reduce && (
              <button type="button" className="note-link" onClick={t.replay}>
                {L("다시 쳐 보기", "Type it again")}
              </button>
            )}
          </div>
        }
      >
        <motion.p className="hero-line" {...motionPresets.enter(2)}>
          {L(
            "Tavi는 한국어와 영어를 한 번에 치게 해 주는 macOS 입력기예요. 쓰던 흐름 그대로 치면 단어마다 알아서 맞춰요.",
            "Tavi is a macOS input method for people who write Korean and English together. Keep typing the way you were, and each word comes out right.",
          )}
        </motion.p>
        <motion.p className="hero-get" {...motionPresets.enter(3)}>
          <a href={DOWNLOAD}>{L("Tavi 내려받기", "Download Tavi")} →</a>
          <span>{L("macOS 14 이상 · 무료 · MIT", "macOS 14+ · free · MIT")}</span>
        </motion.p>
      </Row>
    </section>
  );
}

function Keys1() {
  const L = useL();
  const [on, setOn] = useState<boolean[]>(toggles.map(() => false));
  const flip = (n: number) => setOn((v) => v.map((x, i) => (i === n ? !x : x)));
  const word = (n: number) => (
    <motion.span key={`${n}-${on[n]}`} className="inline-word" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3, ease }}>
      {on[n] ? toggles[n][2] : toggles[n][1]}
    </motion.span>
  );
  const key = (n: number) => (
    <button type="button" className="inline-key" aria-pressed={on[n]} onClick={() => flip(n)} aria-label={L(`${toggles[n][0]}에서 한영 키 누르기`, `Press the switch key on ${toggles[n][0]}`)}>
      {L("한영", "⇄")}
    </button>
  );
  const rows: [string, string, string][] = [
    [L("그냥 치기", "Typing"), "한국어인지 영어인지 단어마다 Tavi가 정해요.", "Tavi picks Korean or English for each word."],
    [L("한영 키", "Switch key"), "Tavi가 틀렸으면 한 번 눌러요. 치고 있던 단어만 바뀌어요.", "If Tavi guessed wrong, press it once. Only the word you are typing changes."],
    ["Space", "단어를 확정하고 한 칸 띄어요.", "Locks in the word and adds a space."],
    ["Enter", "단어를 확정하고 바로 보내요. 두 번 안 눌러도 돼요.", "Locks in the word and sends it. One press is enough."],
    ["Esc", "단어를 확정하고 Esc는 앱으로 넘겨요. vim에서도 똑같아요.", "Locks in the word and hands Esc to the app, so vim works as usual."],
  ];
  return (
    <section className="chapter">
      <Row no="§1" note={L("Caps Lock, fn, ⌃Space 무엇이든 그대로예요.", "Caps Lock, fn or ⌃Space. Whichever you use.")}>
        <motion.h2 {...motionPresets.rise}>{L("누르던 키 그대로 써요.", "Your keys stay where they are.")}</motion.h2>
        <p className="body">
          {L(
            "한영을 바꾸던 키를 그대로 써요. 치고 있는 단어가 있으면 그 단어를 바꾸고, 없으면 예전처럼 입력 소스를 바꿔요.",
            "Keep the key you already use to switch. Mid-word, it flips that word. Otherwise it switches the input source as before.",
          )}
        </p>
      </Row>
      <Row
        note={
          <p className="note-small">
            {L("눌러 보세요. 바뀌는 글자도 엔진에서 나온 그대로예요.", "Press it. The swap is the engine's own result too.")}
          </p>
        }
      >
        <p className="body try">
          {L(
            <>
              so나 go는 영어 단어라서 Tavi가 그대로 둬요. 내나 해를 치려던 거면 한영 키를 한 번 누르면 돼요. 직접 눌러 보세요.{" "}
              <span className="try-words">
                {word(0)}
                {key(0)} {word(1)}
                {key(1)}
              </span>
            </>,
            <>
              so and go are English words, so Tavi leaves them. If you meant 내 or 해, press the switch key once. Try it.{" "}
              <span className="try-words">
                {word(0)}
                {key(0)} {word(1)}
                {key(1)}
              </span>
            </>,
          )}
        </p>
      </Row>
      <Row>
        <table className="book-table">
          <thead>
            <tr>
              <th scope="col">{L("키", "Key")}</th>
              <th scope="col">{L("하는 일", "What it does")}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(([k, ko, en]) => (
              <tr key={k}>
                <th scope="row">{k}</th>
                <td>{L(ko, en)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Row>
    </section>
  );
}

function Mixed() {
  const L = useL();
  const t = useTyped(lines, { loop: true, hold: 1600 });
  const shown = t.reduce ? t.finals : t.finals.slice(0, t.step.line);
  return (
    <section className="chapter">
      <Row no="§2">
        <motion.h2 {...motionPresets.rise}>{L("API를, PDF파일도 멈추지 않고 쳐요.", "Mixed words come out right.")}</motion.h2>
        <p className="body">
          {L(
            "영어 뒤에 붙는 조사, 숫자 뒤에 붙는 단위도 알아서 나눠요. 파일 이름이나 주소, 코드는 친 그대로 둬요.",
            "Tavi splits an English word from the Korean ending after it, and a number from its counter. File names, URLs and code stay exactly as you typed them.",
          )}
        </p>
      </Row>
      <Row
        note={
          !t.reduce && (
            <div aria-hidden="true">
              <p className="note-label">{L("누른 키", "Keys pressed")}</p>
              <p className="note-keys">
                <Keys keys={t.step.keys} space={t.step.space} />
              </p>
            </div>
          )
        }
      >
        <div className="manuscript" ref={t.ref} aria-label={t.finals.join(" / ")} role="img">
          {shown.map((s, n) => (
            <p key={n} className="ms-line ms-done">
              {s}
            </p>
          ))}
          {!t.reduce && (
            <p className="ms-line">
              {t.step.done}
              {t.step.marked && <span className="marked">{t.step.marked}</span>}
              <span className="caret" />
            </p>
          )}
        </div>
      </Row>
      <Row>
        <div className="leaders">
          <div>
            <p className="leaders-title">{L("이렇게 바꿔요", "Converted")}</p>
            <ul>
              {changes.map(([k, out]) => (
                <li key={k}>
                  <code>{k}</code>
                  <i aria-hidden="true" />
                  <span>{out}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="leaders-title">{L("그대로 둬요", "Left as typed")}</p>
            <ul>
              {keeps.map(([k, label]) => (
                <li key={k}>
                  <code>{k}</code>
                  <i aria-hidden="true" />
                  <span className="dim">{L(...label)}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Row>
    </section>
  );
}

function Learn() {
  const L = useL();
  return (
    <section className="chapter">
      <Row
        no="§3"
        note={
          <ol className="tally">
            <li>
              <b>I</b> {L("한 번째: 보고만 있어요", "Once: watching")}
            </li>
            <li>
              <b>II</b> {L("두 번째: 아직 보고만 있어요", "Twice: still watching")}
            </li>
            <li className="on">
              <b>III</b> {L("세 번째: 이제 이렇게 써요", "Three times: it's yours")}
            </li>
          </ol>
        }
      >
        <motion.h2 {...motionPresets.rise}>{L("내 닉네임은 세 번이면 외워요.", "Three times, and it knows your spelling.")}</motion.h2>
        <p className="body">
          {L(
            "같은 표기로 세 번 확정하면 그다음부터 그렇게 써요. 3Xhaust처럼 대소문자가 섞여도 친 그대로 기억해요. 대소문자를 마음대로 바꾸지는 않아요.",
            "Confirm the same spelling three times and Tavi uses it from then on. Mixed case like 3Xhaust stays exactly as you typed it. It never changes case on its own.",
          )}
        </p>
      </Row>
      <Row note={<p className="note-small">{L("세 번 확정한 뒤에 친 결과예요.", "After confirming it three times.")}</p>}>
        <p className="display-line">
          <code>dkssud3xhaust</code>
          <span className="arrow">→</span>
          <span>안녕3Xhaust</span>
        </p>
        <p className="body small">
          {L(
            "외운 단어는 Tavi 앱의 「내 단어」에서 보고 고치고 지울 수 있어요. 자주 쓴 표기가 먼저 나와요.",
            "Learned words are in My words in the Tavi app, where you can edit or delete them. The spelling you use most wins.",
          )}
        </p>
      </Row>
    </section>
  );
}

function Local() {
  const L = useL();
  const facts: [string, string, string, string][] = [
    ["약 0.2MB", "~0.2MB", "Mac 안에 있는 작은 통계 모델 하나로 정해요.", "One small statistical model on your Mac makes every call."],
    ["보내는 글 0", "Nothing sent", "친 글은 어디로도 보내지 않아요. 문장도, 누른 키도 저장하지 않아요.", "What you type goes nowhere. Sentences and key presses are not saved."],
    ["하루 한 번", "Once a day", "인터넷은 새 버전이 나왔는지 볼 때만 써요.", "It goes online only to check for a new version."],
    ["권한 요청 0", "No permissions", "손쉬운 사용이나 입력 모니터링 권한을 달라고 하지 않아요.", "It never asks for Accessibility or Input Monitoring access."],
  ];
  return (
    <section className="chapter">
      <Row no="§4">
        <motion.h2 {...motionPresets.rise}>{L("친 글은 Mac 밖으로 안 나가요.", "What you type stays on your Mac.")}</motion.h2>
      </Row>
      {facts.map(([bko, ben, ko, en], n) => (
        <Row key={n} className="fact" note={<p className="note-figure">{L(bko, ben)}</p>}>
          <p className="body">
            {L(ko, en)}
            {n === 0 && <sup>1</sup>}
          </p>
        </Row>
      ))}
      <Row>
        <ol className="footnotes">
          <li>
            <span>
            {L(
              "단어 하나를 정하는 데 0.02ms 걸려요 (p95, 개발용 Apple M5에서 쟀어요). 단어 목록에 없던 3,000개 중에 96.8%를 맞혔어요.",
              "It takes 0.02ms to decide one word (p95, measured on the development Apple M5). It got 96.8% right on 3,000 words that are not in its word lists.",
            )}{" "}
            <a href={MODEL}>{L("어떻게 쟀는지 보기", "How we measured")}</a>
            </span>
          </li>
        </ol>
      </Row>
    </section>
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
    <section className="chapter" id="install">
      <Row no="§5" note={L("macOS 14 이상에서 돌아가요.", "Runs on macOS 14 or later.")}>
        <motion.h2 {...motionPresets.rise}>{L("설치는 세 단계면 끝나요.", "Three steps to install.")}</motion.h2>
        <p className="body">
          {L(
            "다른 회사 입력기는 macOS 키보드 설정에서만 추가할 수 있어요. 그 한 번만 직접 눌러 주세요. 추가하면 짧은 연습 화면이 바로 열려요.",
            "macOS only lets you add a third-party input method in Keyboard Settings, so that one click is yours. Then a short tutorial opens.",
          )}
        </p>
      </Row>
      <Row>
        <ol className="steps">
          {steps.map(([ko, en], n) => (
            <li key={n}>{L(ko, en)}</li>
          ))}
        </ol>
        <p className="hero-get">
          <a href={DOWNLOAD}>{L("Tavi 내려받기", "Download Tavi")} →</a>
        </p>
      </Row>
      <Row>
        <ol className="footnotes plain">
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
        </ol>
      </Row>
    </section>
  );
}

const PageStyle = createGlobalStyle<{ $scheme: "light" | "dark"; $lang: "ko" | "en" }>`
  html, body { overflow-x: clip; }
  html body {
    background: ${(p) => tavi[p.$scheme].page};
    color: ${(p) => tavi[p.$scheme].ink};
    font: 18px/1.7 ${serif};
    word-break: ${(p) => (p.$lang === "ko" ? "keep-all" : "normal")};
    overflow-wrap: ${(p) => (p.$lang === "ko" ? "anywhere" : "normal")};
  }
`;

const Root = styled.div`
  ${taviCss}

  color: var(--ink);
  font: 18px/1.7 var(--serif);
  -webkit-font-smoothing: antialiased;
  font-kerning: normal;

  h1, h2 { margin: 0; font-weight: 400; }
  p { margin: 0; }
  ul, ol { margin: 0; padding: 0; list-style: none; }
  code { font-family: var(--mono); }
  a { color: inherit; text-decoration-thickness: 1px; text-underline-offset: 0.22em; }
  a:hover { color: var(--blue); }
  a:focus-visible, button:focus-visible { outline: 1.5px solid var(--blue); outline-offset: 3px; border-radius: 4px; }
  button { font: inherit; color: inherit; }

  .skip { position: absolute; left: -999px; top: 8px; z-index: 30; padding: 8px 12px; background: var(--ink); color: var(--page); }
  .skip:focus { left: 8px; }
  .sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }

  .head { display: flex; align-items: baseline; justify-content: space-between; max-width: 1180px; margin: 0 auto; padding: 30px 40px 0; font-size: 15px; color: var(--ink-2); }
  .head-brand { display: inline-flex; align-items: center; gap: 2px; color: var(--ink); text-decoration: none; font-style: italic; font-size: 19px; }
  .head-mark { width: 28px; height: 28px; margin: -6px 0 -6px -8px; }
  .head-nav { display: flex; gap: 26px; }
  .head-nav a, .head-nav button { padding: 0; border: 0; background: none; cursor: pointer; text-decoration: none; color: var(--ink-2); }
  .head-nav a:hover, .head-nav button:hover { color: var(--ink); text-decoration: underline; }

  .row { display: grid; grid-template-columns: 96px minmax(0, 620px) 230px; column-gap: 56px; justify-content: center; max-width: 1180px; margin: 0 auto; padding: 0 40px; }
  .row-no { padding-top: 0.55em; font: 13px/1 var(--mono); color: var(--ink-3); text-align: right; }
  .row-note { padding-top: 0.35em; font: 12.5px/1.65 var(--mono); color: var(--ink-3); word-break: normal; }
  .row + .row { margin-top: 36px; }

  .hero { padding: clamp(80px, 13vh, 150px) 0 clamp(72px, 10vw, 128px); }
  .hero-head { max-width: 1180px; margin: 0 auto 48px; padding: 0 40px; }
  .hero-title { display: grid; max-width: 1040px; margin: 0 auto; font-size: clamp(50px, 8.4vw, 124px); line-height: 1.12; letter-spacing: -0.02em; }
  &[data-lang="ko"] .hero-title { letter-spacing: -0.03em; line-height: 1.22; }
  .ghost, .live { grid-area: 1 / 1; }
  .ghost { visibility: hidden; }
  .marked { text-decoration: underline; text-decoration-color: var(--blue); text-decoration-thickness: 0.045em; text-underline-offset: 0.14em; }
  .caret { display: inline-block; width: 0.06em; min-width: 2px; height: 0.92em; margin-left: 0.04em; vertical-align: -0.1em; background: var(--blue); animation: tavi-blink 1.1s steps(1) infinite; }
  @keyframes tavi-blink { 50% { opacity: 0; } }
  .hero-line { font-size: 22px; line-height: 1.6; color: var(--ink-2); max-width: 30em; }
  .hero-get { display: flex; flex-wrap: wrap; align-items: baseline; gap: 6px 22px; margin-top: 26px; font-size: 20px; }
  .hero-get a { color: var(--blue); }
  .hero-get span { font: 13px var(--mono); color: var(--ink-3); }

  .note-label { margin-bottom: 8px; }
  .note-keys { min-height: 3.6em; color: var(--ink-2); }
  .keyrun { display: inline-flex; flex-wrap: wrap; gap: 1px 2px; font: 13px/1.6 var(--mono); }
  .k { padding: 0 2px; border-radius: 3px; transition: background 0.12s, color 0.12s; }
  .k.hit { background: var(--blue-soft); color: var(--blue); }
  .k.sp { margin-left: 4px; color: var(--ink-3); }
  .note-small { margin-top: 10px; }
  .row-note > .note-small:first-child { margin-top: 0; }
  .note-link { margin-top: 10px; padding: 0; border: 0; background: none; font: inherit; color: var(--blue); text-decoration: underline; text-underline-offset: 3px; cursor: pointer; }

  .chapter { padding: clamp(64px, 8vw, 112px) 0; }
  .chapter + .chapter { padding-top: 0; }
  .chapter + .chapter::before { content: ""; display: block; max-width: 1058px; margin: 0 auto clamp(64px, 8vw, 112px); border-top: 1px solid var(--line); }
  @media (max-width: 1140px) { .chapter + .chapter::before { margin-left: 40px; margin-right: 40px; } }
  @media (max-width: 860px) { .chapter + .chapter::before { margin-left: 24px; margin-right: 24px; } }
  .chapter h2 { font-size: clamp(32px, 3.6vw, 46px); line-height: 1.22; letter-spacing: -0.02em; margin-bottom: 22px; }
  .body { font-size: 19px; line-height: 1.75; }
  .body.small { margin-top: 20px; font-size: 16.5px; color: var(--ink-2); }
  sup { margin-left: 2px; font: 11px var(--mono); color: var(--blue); }

  .try { line-height: 1.9; }
  .try-words { white-space: nowrap; }
  .inline-word { display: inline-block; min-width: 1.2em; font-style: italic; text-decoration: underline; text-decoration-color: var(--blue); text-decoration-thickness: 1.5px; text-underline-offset: 0.2em; }
  .inline-key { margin: 0 4px 0 6px; padding: 1px 7px 2px; border: 1px solid var(--line); border-radius: 5px; background: none; font: 12.5px/1.5 var(--mono); color: var(--ink-2); cursor: pointer; vertical-align: 0.12em; transition: color 0.15s, background 0.15s, border-color 0.15s; }
  .inline-key:hover { color: var(--blue); border-color: var(--blue); }
  .inline-key[aria-pressed="true"] { background: var(--blue-soft); color: var(--blue); border-color: transparent; }

  .book-table { width: 100%; border-collapse: collapse; border-top: 1.5px solid var(--rule); border-bottom: 1.5px solid var(--rule); font-size: 17px; }
  .book-table thead th { padding: 10px 0 8px; border-bottom: 1px solid var(--line); font: 12px var(--mono); letter-spacing: 0.04em; color: var(--ink-3); text-align: left; }
  .book-table tbody th { width: 120px; padding: 12px 16px 12px 0; font: 14px var(--mono); font-weight: 400; text-align: left; vertical-align: baseline; white-space: nowrap; }
  .book-table td { padding: 12px 0; color: var(--ink-2); vertical-align: baseline; }
  .book-table tbody tr:first-child th, .book-table tbody tr:first-child td { padding-top: 16px; }
  .book-table tbody tr:last-child th, .book-table tbody tr:last-child td { padding-bottom: 16px; }

  .manuscript { min-height: 8.4em; font-size: 28px; line-height: 1.55; }
  .ms-line { min-height: 1.55em; white-space: pre-wrap; word-break: normal; }
  .ms-done { color: var(--ink-3); }
  .ms-line .caret { height: 0.95em; }

  .leaders { display: grid; grid-template-columns: 1fr 1fr; gap: 48px; }
  .leaders-title { margin-bottom: 10px; font: 12px var(--mono); color: var(--ink-3); }
  .leaders li { display: flex; align-items: baseline; gap: 8px; padding: 6px 0; font-size: 18px; }
  .leaders code { font-size: 14px; color: var(--ink-2); }
  .leaders i { flex: 1; min-width: 16px; border-bottom: 1.5px dotted var(--line); transform: translateY(-4px); }
  .leaders .dim { font-size: 15px; color: var(--ink-2); }

  .tally li { display: flex; gap: 10px; padding: 4px 0; }
  .tally b { width: 26px; flex: none; font: italic 15px var(--serif); color: var(--ink-3); }
  .tally .on, .tally .on b { color: var(--blue); }

  .display-line { display: flex; flex-wrap: wrap; align-items: baseline; gap: 14px; font-size: 34px; letter-spacing: -0.01em; }
  .display-line code { font-size: 17px; color: var(--ink-2); }
  .arrow { font-size: 22px; color: var(--ink-3); }

  .fact + .fact { margin-top: 18px; }
  .note-figure { font: italic 22px/1.4 var(--serif); color: var(--ink); }

  .footnotes { counter-reset: fn; padding-top: 18px; border-top: 1px solid var(--line); font-size: 15px; line-height: 1.7; color: var(--ink-2); }
  .footnotes li { counter-increment: fn; display: grid; grid-template-columns: 22px 1fr; }
  .footnotes li::before { content: counter(fn); font: 11px/2.2 var(--mono); color: var(--blue); }
  .footnotes.plain li::before { content: "*"; color: var(--ink-3); }
  .footnotes li + li { margin-top: 8px; }

  .steps { counter-reset: st; }
  .steps li { counter-increment: st; display: grid; grid-template-columns: 44px 1fr; padding: 14px 0; border-bottom: 1px solid var(--line); font-size: 19px; }
  .steps li:first-child { border-top: 1.5px solid var(--rule); }
  .steps li::before { content: counter(st) "."; font-style: italic; color: var(--ink-3); }

  .foot-brand { display: inline-flex; align-items: center; font: italic 22px var(--serif); text-decoration: none; }
  .foot-mark { width: 34px; height: 34px; margin-left: -8px; }

  @media (max-width: 1100px) {
    .row { grid-template-columns: minmax(0, 620px) 220px; column-gap: 44px; }
    .row-no { grid-column: 1 / -1; text-align: left; padding: 0 0 10px; }
    .row-no:empty { display: none; }
  }
  @media (max-width: 860px) {
    .row { grid-template-columns: minmax(0, 1fr); padding: 0 24px; }
    .row-note { padding-top: 18px; }
    .row-note:empty { display: none; }
    .head { padding: 22px 24px 0; }
    .head-nav { gap: 18px; }
    .hero-head { padding: 0 24px; }
    .leaders { grid-template-columns: 1fr; gap: 28px; }
    .fact .row-note { order: -1; padding: 0 0 2px; }
    .fact + .fact { margin-top: 26px; }
  }
  @media (max-width: 640px) {
    font-size: 17px;
    .head-nav a { display: none; }
    .hero { padding-top: 64px; }
    .hero-title { font-size: clamp(40px, 11.6vw, 60px); }
    .hero-line { font-size: 19px; }
    .body { font-size: 17.5px; }
    .chapter h2 { font-size: 30px; }
    .manuscript { font-size: 22px; min-height: 6.4em; }
    .display-line { font-size: 26px; }
    .book-table tbody th { width: 92px; }
  }
  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after { animation: none !important; transition: none !important; }
  }
`;
