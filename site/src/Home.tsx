import { motion, useScroll, useTransform } from "motion/react";
import { useState } from "react";
import styled, { createGlobalStyle, useTheme } from "styled-components";

import { Link, SiteFooter, ease, fonts, motionPresets, usePrefs } from "@axolotl/kit";

import { tavi, taviCss } from "./design";
import data from "./frames.json";
import { Mark } from "./Mark";
import { Typing } from "./Typing";

const GITHUB = "https://github.com/3x-haust/tavi";
const DOWNLOAD = `${GITHUB}/releases/latest`;
const MODEL = `${GITHUB}/blob/main/docs/MODEL.md`;

function useL() {
  const lang = usePrefs((s) => s.lang);
  return <T,>(ko: T, en: T) => (lang === "ko" ? ko : en);
}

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
  ["4th · 5km · 3px", ["순서와 단위", "Ordinals and units"]],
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
      <Top />
      <main id="main">
        <Hero />
        <Keys />
        <Rules />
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
            <span>Tavi</span>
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

function Top() {
  const L = useL();
  const lang = usePrefs((s) => s.lang);
  const setLang = usePrefs((s) => s.setLang);
  const other = lang === "ko" ? "en" : "ko";
  const { scrollY } = useScroll();
  const edge = useTransform(scrollY, [0, 80], [0, 1]);
  return (
    <header className="top">
      <motion.span className="top-edge" style={{ opacity: edge }} aria-hidden="true" />
      <div className="top-in">
        <Link className="brand" href="/tavi" aria-label="Tavi">
          <Mark className="brand-mark" />
          <span>Tavi</span>
        </Link>
        <nav className="nav" aria-label={L("사이트", "Site")}>
          <a className="nav-link nav-hide" href="#install">
            {L("설치", "Install")}
          </a>
          <a className="nav-link nav-hide" href={GITHUB}>
            GitHub
          </a>
          <button type="button" className="nav-link" lang={other} onClick={() => setLang(other)}>
            {lang === "ko" ? "EN" : "한국어"}
          </button>
          <a className="btn btn-sm" href={DOWNLOAD}>
            {L("받기", "Get Tavi")}
          </a>
        </nav>
      </div>
    </header>
  );
}

function Hero() {
  const L = useL();
  return (
    <section className="hero">
      <div className="hero-dots" aria-hidden="true" />
      <motion.div className="hero-icon" {...motionPresets.enter(0)}>
        <Mark />
      </motion.div>
      <motion.h1 {...motionPresets.enter(1)}>
        {L(
          <>
            한/영 키,
            <br />
            이제 안 눌러도 돼요.
          </>,
          <>
            Stop reaching for
            <br />
            the language key.
          </>,
        )}
      </motion.h1>
      <motion.p className="hero-sub" {...motionPresets.enter(2)}>
        {L(
          "Tavi는 한국어와 영어를 한 번에 치게 해 주는 macOS 입력기예요. 그냥 치면 단어마다 알아서 맞춰요.",
          "Tavi is a macOS input method for people who write Korean and English together. You just type, and each word comes out right.",
        )}
      </motion.p>
      <motion.div className="hero-cta" {...motionPresets.enter(3)}>
        <a className="btn btn-lg" href={DOWNLOAD}>
          <svg className="btn-ico" viewBox="0 0 16 16" aria-hidden="true">
            <path d="M8 2.5v8m0 0L4.8 7.3M8 10.5l3.2-3.2M3 13.5h10" />
          </svg>
          {L("Tavi 받기", "Download Tavi")}
        </a>
        <span className="hero-meta">{L("macOS 14 이상 · 무료 · MIT", "macOS 14+ · Free · MIT")}</span>
      </motion.div>
      <motion.div className="hero-demo" {...motionPresets.enter(4)}>
        <Typing label={L("Tavi로 친 문장:", "Sentences typed with Tavi:")} keysLabel={L("누른 키", "Keys")} />
        <p className="hero-note">
          {L(
            "같은 키를 Tavi에 그대로 넣었을 때 화면에 나온 모습이에요. 밑줄 친 단어는 아직 치고 있는 단어예요.",
            "This is exactly what Tavi showed for these keys. The underlined word is still being typed.",
          )}
        </p>
      </motion.div>
    </section>
  );
}

function Keys() {
  const L = useL();
  const [on, setOn] = useState<boolean[]>(toggles.map(() => false));
  const rows: [string[], string, string][] = [
    [[L("그냥 치기", "Typing")], "한국어인지 영어인지 단어마다 Tavi가 정해요.", "Tavi picks Korean or English for each word."],
    [[L("한/영 키", "Switch key")], "Tavi가 틀렸으면 한 번 눌러요. 치고 있던 단어만 바뀌어요.", "If Tavi guessed wrong, press it once. Only the word you are typing changes."],
    [["Space"], "단어를 확정하고 한 칸 띄어요.", "Locks in the word and adds a space."],
    [["Enter"], "단어를 확정하고 바로 보내요. 두 번 안 눌러도 돼요.", "Locks in the word and sends it. One press is enough."],
    [["Esc"], "단어를 확정하고 Esc는 앱으로 넘겨요. vim에서도 똑같아요.", "Locks in the word and hands Esc to the app, so vim works as usual."],
  ];
  return (
    <section className="block keys-block">
      <motion.div className="block-head" {...motionPresets.rise}>
        <h2>{L("누르던 키 그대로 써요.", "Your keys stay where they are.")}</h2>
        <p className="lede">
          {L(
            "Caps Lock이든 fn이든 ⌃Space든, 한/영을 바꾸던 키를 그대로 써요. 치고 있는 단어가 있으면 그 단어를 바꾸고, 없으면 예전처럼 입력 소스를 바꿔요.",
            "Caps Lock, fn or Control-Space: keep the key you already use to switch. Mid-word, it flips that word. Otherwise it switches the input source as before.",
          )}
        </p>
      </motion.div>
      <div className="keys-grid">
        <ul className="key-list">
          {rows.map(([caps, ko, en], n) => (
            <motion.li key={n} {...motionPresets.item(n)}>
              <span className="caps">
                {n === 0 ? (
                  <b className="plain">{caps[0]}</b>
                ) : (
                  caps.map((c) => <kbd key={c}>{c}</kbd>)
                )}
              </span>
              <span>{L(ko, en)}</span>
            </motion.li>
          ))}
        </ul>
        <motion.div className="flip" {...motionPresets.rise}>
          <p className="flip-title">{L("눌러 보세요", "Try it")}</p>
          <div className="flip-rows">
            {toggles.map(([keys, auto, ko], n) => (
              <div className="flip-row" key={keys}>
                <span className="flip-word">
                  <motion.span key={String(on[n])} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, ease }}>
                    {on[n] ? ko : auto}
                  </motion.span>
                </span>
                <button
                  type="button"
                  className="flip-key"
                  aria-pressed={on[n]}
                  aria-label={L(`${keys}: 한/영 키 누르기`, `${keys}: press the switch key`)}
                  onClick={() => setOn((v) => v.map((x, i) => (i === n ? !x : x)))}
                >
                  {L("한/영", "⇄")}
                </button>
              </div>
            ))}
          </div>
          <p className="flip-note">
            {L(
              "so나 go는 영어 단어라서 그대로 둬요. 내나 해를 치려던 거면 한/영 키를 한 번 누르면 돼요.",
              "so and go are English words, so Tavi leaves them. If you meant 내 or 해, press the switch key once.",
            )}
          </p>
        </motion.div>
      </div>
    </section>
  );
}

function Rules() {
  const L = useL();
  return (
    <section className="block">
      <motion.div className="block-head" {...motionPresets.rise}>
        <h2>{L("API를, PDF파일도 멈추지 않고 쳐요.", "Mixed words come out right.")}</h2>
        <p className="lede">
          {L(
            "영어 뒤에 붙는 조사, 숫자 뒤에 붙는 단위도 알아서 나눠요. 파일 이름이나 주소, 코드는 친 그대로 둬요.",
            "Tavi splits an English word from the Korean ending after it, and a number from its counter. File names, URLs and code stay exactly as you typed them.",
          )}
        </p>
      </motion.div>
      <div className="rules">
        <motion.div className="rule" {...motionPresets.item(0)}>
          <p className="rule-title">{L("이렇게 바꿔요", "Converted")}</p>
          <ul>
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
        </motion.div>
        <motion.div className="rule" {...motionPresets.item(1)}>
          <p className="rule-title">{L("그대로 둬요", "Left as typed")}</p>
          <ul>
            {keeps.map(([k, label]) => (
              <li key={k}>
                <code>{k}</code>
                <span className="why">{L(...label)}</span>
              </li>
            ))}
          </ul>
        </motion.div>
      </div>
    </section>
  );
}

function Learn() {
  const L = useL();
  const steps: [string, string][] = [
    ["보고만 있어요", "Watching"],
    ["아직 보고만 있어요", "Still watching"],
    ["이제 이렇게 써요", "From now on, your spelling"],
  ];
  return (
    <section className="block learn">
      <motion.div className="block-head" {...motionPresets.rise}>
        <h2>{L("내 닉네임은 세 번이면 외워요.", "Three times, and it knows your spelling.")}</h2>
        <p className="lede">
          {L(
            "같은 표기로 세 번 확정하면 그다음부터 그렇게 써요. 3Xhaust처럼 대소문자가 섞여도 친 그대로 기억해요. 대소문자를 마음대로 바꾸지는 않아요.",
            "Confirm the same spelling three times and Tavi uses it from then on. Mixed case like 3Xhaust stays exactly as you typed it. It never changes case on its own.",
          )}
        </p>
      </motion.div>
      <div className="learn-row">
        {steps.map(([ko, en], n) => (
          <motion.div key={n} className={`learn-step${n === 2 ? " learned" : ""}`} {...motionPresets.item(n)}>
            <span className="count">{n + 1}</span>
            <span className="dots" aria-hidden="true">
              {[0, 1, 2].map((d) => (
                <i key={d} className={d <= n ? "on" : undefined} />
              ))}
            </span>
            <span className="learn-text">{L(ko, en)}</span>
          </motion.div>
        ))}
      </div>
      <motion.p className="learn-after" {...motionPresets.rise}>
        <code>dkssud3xhaust</code>
        <span className="arrow" aria-hidden="true">
          →
        </span>
        <b>안녕3Xhaust</b>
        <span className="why">{L("배운 뒤", "after learning")}</span>
      </motion.p>
      <p className="small">
        {L(
          "외운 단어는 Tavi 앱의 「내 단어」에서 보고 고치고 지울 수 있어요. 자주 쓴 표기가 먼저 나와요.",
          "Learned words are in My words in the Tavi app, where you can edit or delete them. The spelling you use most wins.",
        )}
      </p>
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
    <section className="block local">
      <motion.div className="block-head" {...motionPresets.rise}>
        <h2>{L("친 글은 Mac 밖으로 안 나가요.", "What you type stays on your Mac.")}</h2>
      </motion.div>
      <ul className="facts">
        {facts.map(([bko, ben, ko, en], n) => (
          <motion.li key={n} {...motionPresets.item(n)}>
            <b>{L(bko, ben)}</b>
            <span>{L(ko, en)}</span>
          </motion.li>
        ))}
      </ul>
      <motion.div className="measured" {...motionPresets.rise}>
        <p>
          <b>0.02ms</b>
          <span>{L("단어 하나를 정하는 데 걸려요 (p95, 개발용 Apple M5에서 쟀어요)", "to decide one word (p95, measured on the development Apple M5)")}</span>
        </p>
        <p>
          <b>96.8%</b>
          <span>{L("단어 목록에 없던 3,000개 중에 맞힌 비율이에요", "right on 3,000 words that are not in its word lists")}</span>
        </p>
        <a href={MODEL}>{L("어떻게 쟀는지 보기", "How we measured")}</a>
      </motion.div>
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
    <section className="block install" id="install">
      <motion.div className="install-card" {...motionPresets.rise}>
        <div className="install-head">
          <h2>{L("설치는 세 단계면 끝나요.", "Three steps to install.")}</h2>
          <p className="lede">
            {L(
              "다른 회사 입력기는 macOS 키보드 설정에서만 추가할 수 있어요. 그 한 번만 직접 눌러 주세요. 추가하면 짧은 연습 화면이 바로 열려요.",
              "macOS only lets you add a third-party input method in Keyboard Settings, so that one click is yours. Then a short tutorial opens.",
            )}
          </p>
          <div className="hero-cta">
            <a className="btn btn-lg" href={DOWNLOAD}>
              {L("Tavi 받기", "Download Tavi")}
            </a>
            <span className="hero-meta">{L("macOS 14 이상", "macOS 14 or later")}</span>
          </div>
        </div>
        <ol className="install-steps">
          {steps.map(([ko, en], n) => (
            <motion.li key={n} {...motionPresets.item(n)}>
              <span className="num">{n + 1}</span>
              <span>{L(ko, en)}</span>
            </motion.li>
          ))}
        </ol>
      </motion.div>
      <div className="notes">
        <p>
          {L(
            "아직 Apple 공증 전이에요. 처음 열 때 막히면 시스템 설정 → 개인정보 보호 및 보안에서 「그래도 열기」를 눌러 주세요.",
            "Tavi is not notarized yet. If macOS blocks it the first time, go to System Settings → Privacy & Security → Open Anyway.",
          )}
        </p>
        <p>
          {L(
            "지우고 싶으면 Tavi 앱 설정에서 「입력기 제거…」를 누르고 Tavi를 휴지통에 버리면 돼요.",
            "To remove it, click Settings → Remove Input Method… in the Tavi app, then move Tavi to the Trash.",
          )}
        </p>
      </div>
    </section>
  );
}

const PageStyle = createGlobalStyle<{ $scheme: "light" | "dark"; $lang: "ko" | "en" }>`
  html, body { overflow-x: clip; }
  html body {
    background: ${(p) => tavi[p.$scheme].page};
    color: ${(p) => tavi[p.$scheme].ink};
    font: 16px/1.6 ${fonts.text};
    word-break: ${(p) => (p.$lang === "ko" ? "keep-all" : "normal")};
    overflow-wrap: ${(p) => (p.$lang === "ko" ? "anywhere" : "normal")};
  }
`;

const Root = styled.div`
  ${taviCss}

  color: var(--ink);
  font: 16px/1.6 var(--font);
  -webkit-font-smoothing: antialiased;

  h1, h2, h3 { margin: 0; font-weight: 650; text-wrap: balance; }
  p { margin: 0; text-wrap: pretty; }
  ul, ol { margin: 0; padding: 0; list-style: none; }
  code { font-family: var(--mono); }
  a { color: inherit; }
  a:focus-visible, button:focus-visible { outline: 2px solid var(--blue); outline-offset: 3px; border-radius: 8px; }
  kbd {
    display: inline-grid; place-items: center; min-width: 30px; height: 30px; padding: 0 10px;
    border-radius: 8px; background: var(--key); box-shadow: var(--key-edge);
    font: 500 13.5px/1 var(--font); color: var(--ink); white-space: nowrap;
  }

  .skip { position: absolute; left: -999px; top: 8px; z-index: 30; padding: 8px 12px; border-radius: 8px; background: var(--ink); color: var(--page); }
  .skip:focus { left: 8px; }

  .top { position: sticky; top: 0; z-index: 20; background: color-mix(in srgb, var(--page) 82%, transparent); backdrop-filter: saturate(1.4) blur(14px); -webkit-backdrop-filter: saturate(1.4) blur(14px); }
  .top-edge { position: absolute; inset: auto 0 0; height: 1px; background: var(--line); }
  .top-in { display: flex; align-items: center; justify-content: space-between; max-width: 1120px; height: 60px; margin: 0 auto; padding: 0 24px; }
  .brand { display: inline-flex; align-items: center; gap: 6px; font-size: 18px; font-weight: 650; letter-spacing: -0.02em; text-decoration: none; }
  .brand-mark { width: 34px; height: 34px; margin-left: -8px; }
  .nav { display: flex; align-items: center; gap: 2px; }
  .nav-link { padding: 6px 11px; border: 0; border-radius: 9px; background: none; font: inherit; font-size: 14.5px; color: var(--ink-2); text-decoration: none; cursor: pointer; }
  .nav-link:hover { background: var(--panel); color: var(--ink); }

  .btn { display: inline-flex; align-items: center; gap: 8px; height: 42px; padding: 0 20px; border-radius: 999px; background: var(--blue); color: #fff; font-size: 15px; font-weight: 600; text-decoration: none; white-space: nowrap; transition: filter 0.15s, transform 0.15s; }
  &[data-scheme="dark"] .btn { color: #0f1420; }
  .btn:hover { filter: brightness(1.07); }
  .btn:active { transform: translateY(1px); }
  .btn-sm { height: 34px; margin-left: 8px; padding: 0 15px; font-size: 14px; }
  .btn-lg { height: 50px; padding: 0 24px; font-size: 16.5px; }
  .btn-ico { width: 16px; height: 16px; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }

  main { overflow: clip; }

  .hero { position: relative; padding: clamp(56px, 8vw, 104px) 24px clamp(72px, 9vw, 120px); text-align: center; }
  .hero-dots {
    position: absolute; inset: 0; z-index: -1;
    background-image: radial-gradient(var(--dot) 1.2px, transparent 1.3px);
    background-size: 22px 22px;
    mask-image: radial-gradient(70% 60% at 50% 40%, #000 30%, transparent 100%);
    -webkit-mask-image: radial-gradient(70% 60% at 50% 40%, #000 30%, transparent 100%);
  }
  .hero-icon { display: grid; place-items: center; width: 92px; height: 92px; margin: 0 auto 36px; border-radius: 23%; background: #fdf9f1; box-shadow: 0 0 0 1px rgb(44 45 52 / 0.06), 0 18px 40px -18px rgb(60 52 30 / 0.45); }
  .hero-icon svg { width: 100%; height: 100%; --mark: #3a3b45; --mark-bar: #5585c6; }
  .hero h1 { font-family: var(--display); font-size: clamp(42px, 6.6vw, 84px); line-height: 1.08; letter-spacing: -0.045em; }
  &[data-lang="ko"] .hero h1 { line-height: 1.2; letter-spacing: -0.035em; }
  .hero-sub { max-width: 34em; margin: 24px auto 0; font-size: clamp(17px, 1.6vw, 20px); color: var(--ink-2); }
  .hero-cta { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 12px 18px; margin-top: 34px; }
  .hero-meta { font-size: 14px; color: var(--ink-2); }
  .hero-demo { margin-top: clamp(48px, 6vw, 72px); }
  .hero-note { max-width: 36em; margin: 18px auto 0; font-size: 13.5px; color: var(--ink-3); }

  .block { max-width: 1120px; margin: 0 auto; padding: clamp(64px, 8vw, 112px) 24px; }
  .block + .block { border-top: 1px solid var(--line); }
  .block-head { max-width: 640px; }
  .block h2 { font-family: var(--display); font-size: clamp(30px, 3.6vw, 46px); line-height: 1.12; letter-spacing: -0.035em; }
  &[data-lang="ko"] .block h2 { line-height: 1.25; letter-spacing: -0.03em; }
  .lede { margin-top: 18px; font-size: 17.5px; color: var(--ink-2); }
  .small { margin-top: 22px; font-size: 14.5px; color: var(--ink-2); }
  .arrow { color: var(--ink-3); }
  .why { font-size: 13.5px; color: var(--ink-3); }

  .keys-grid { display: grid; grid-template-columns: 1.25fr 1fr; gap: 40px; align-items: start; margin-top: 48px; }
  .key-list li { display: grid; grid-template-columns: 132px 1fr; gap: 20px; align-items: center; padding: 16px 0; border-bottom: 1px solid var(--line); font-size: 15.5px; }
  .key-list li:first-child { padding-top: 0; }
  .key-list li > span:last-child { color: var(--ink-2); }
  .caps { display: flex; }
  .plain { font-size: 15px; font-weight: 600; }
  .flip { padding: 26px 28px 24px; border-radius: 22px; background: var(--sheet); box-shadow: var(--lift); }
  .flip-title { font-size: 13.5px; font-weight: 600; color: var(--ink-3); }
  .flip-rows { margin-top: 16px; }
  .flip-row { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 12px 0; }
  .flip-row + .flip-row { border-top: 1px solid var(--line); }
  .flip-word { min-width: 3em; font-family: var(--display); font-size: 34px; font-weight: 500; letter-spacing: -0.02em; }
  .flip-word span { display: inline-block; text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 8px; text-decoration-color: var(--blue); }
  .flip-key {
    min-width: 76px; height: 44px; padding: 0 16px; border: 0; border-radius: 10px; cursor: pointer;
    background: var(--key); box-shadow: var(--key-edge); font: 600 15px/1 var(--font); color: var(--ink);
    transition: transform 0.08s, box-shadow 0.08s, background 0.15s, color 0.15s;
  }
  .flip-key:hover { color: var(--blue); }
  .flip-key:active { transform: translateY(2px); box-shadow: 0 0 0 1px var(--line); }
  .flip-key[aria-pressed="true"] { background: var(--blue-soft); color: var(--blue); }
  .flip-note { margin-top: 14px; font-size: 13.5px; color: var(--ink-2); }

  .rules { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-top: 48px; }
  .rule { padding: 26px 28px; border-radius: 22px; background: var(--panel); }
  .rule-title { margin-bottom: 8px; font-size: 13.5px; font-weight: 600; color: var(--ink-2); }
  .rule li { display: flex; align-items: baseline; gap: 12px; padding: 11px 0; }
  .rule li + li { border-top: 1px solid var(--line); }
  .rule code { font-size: 15px; color: var(--ink-2); }
  .rule b { font-size: 19px; font-weight: 600; }
  .rule .why { margin-left: auto; }

  .learn-row { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-top: 48px; }
  .learn-step { display: flex; flex-direction: column; gap: 14px; padding: 22px 24px; border-radius: 20px; background: var(--panel); }
  .learn-step.learned { background: var(--blue-soft); }
  .count { font-family: var(--display); font-size: 40px; font-weight: 600; line-height: 1; letter-spacing: -0.03em; color: var(--ink-3); }
  .learned .count { color: var(--blue); }
  .dots { display: flex; gap: 6px; }
  .dots i { width: 9px; height: 9px; border-radius: 50%; background: var(--line); }
  .dots i.on { background: var(--ink-2); }
  .learned .dots i.on { background: var(--blue); }
  .learn-text { font-size: 15.5px; font-weight: 500; }
  .learn-after { display: flex; flex-wrap: wrap; align-items: baseline; gap: 12px; margin-top: 28px; padding: 22px 26px; border-radius: 20px; background: var(--sheet); box-shadow: var(--lift); }
  .learn-after code { font-size: 16px; color: var(--ink-2); }
  .learn-after b { font-size: 24px; font-weight: 600; letter-spacing: -0.01em; }

  .facts { display: grid; grid-template-columns: repeat(4, 1fr); gap: 32px; margin-top: 48px; }
  .facts li { display: flex; flex-direction: column; gap: 10px; }
  .facts b { font-family: var(--display); font-size: clamp(28px, 2.8vw, 36px); font-weight: 650; letter-spacing: -0.03em; line-height: 1.1; }
  .facts span { font-size: 15px; color: var(--ink-2); }
  .measured { display: flex; flex-wrap: wrap; align-items: baseline; gap: 14px 40px; margin-top: 52px; padding-top: 24px; border-top: 1px dashed var(--line); }
  .measured p { display: flex; align-items: baseline; gap: 10px; }
  .measured b { font: 600 18px/1 var(--mono); white-space: nowrap; }
  .measured span { font-size: 14px; color: var(--ink-2); }
  .measured a { margin-left: auto; font-size: 14px; color: var(--ink-2); text-underline-offset: 4px; }

  .install-card { display: grid; grid-template-columns: 1fr 1fr; gap: 48px; padding: clamp(32px, 5vw, 56px); border-radius: 28px; background: var(--sheet); box-shadow: var(--lift); position: relative; overflow: hidden; }
  .install-head .hero-cta { justify-content: flex-start; }
  .install-steps { display: flex; flex-direction: column; gap: 10px; align-self: center; }
  .install-steps li { display: flex; align-items: center; gap: 16px; padding: 16px 20px; border-radius: 999px; background: var(--page); box-shadow: 0 0 0 1px var(--line); font-size: 15.5px; font-weight: 500; }
  .num { display: grid; place-items: center; flex: none; width: 30px; height: 30px; border-radius: 50%; background: var(--ink); color: var(--page); font-size: 14px; font-weight: 650; }
  .notes { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; margin-top: 22px; padding: 0 8px; font-size: 14px; color: var(--ink-2); }

  .foot-brand { display: inline-flex; align-items: center; gap: 4px; font-size: 20px; font-weight: 650; letter-spacing: -0.02em; text-decoration: none; }
  .foot-mark { width: 34px; height: 34px; margin-left: -7px; }

  @media (max-width: 960px) {
    .keys-grid, .install-card { grid-template-columns: 1fr; }
    .facts { grid-template-columns: 1fr 1fr; }
    .nav-hide { display: none; }
  }
  @media (max-width: 640px) {
    .top-in { padding: 0 16px; }
    .block { padding-left: 20px; padding-right: 20px; }
    .hero { padding-left: 16px; padding-right: 16px; }
    .hero-icon { width: 76px; height: 76px; margin-bottom: 28px; }
    .rules, .learn-row, .notes { grid-template-columns: 1fr; }
    .learn-step { flex-direction: row; align-items: center; padding: 18px 20px; }
    .count { font-size: 30px; min-width: 28px; }
    .facts { gap: 26px 20px; }
    .key-list li { grid-template-columns: 1fr; gap: 8px; }
    .rule { padding: 20px 20px; }
    .install-steps li { border-radius: 18px; align-items: flex-start; }
    .measured a { margin-left: 0; }
    .measured p { flex-direction: column; gap: 6px; }
  }
  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after { animation: none !important; transition: none !important; }
  }
`;
