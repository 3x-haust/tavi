import XCTest
@testable import TaviCore

final class CompositionTests: XCTestCase {
    func testLikelyEnglishPrefixesDoNotFlashChatJamo() {
        for word in ["test", "developer", "search", "browser", "network"] {
            var value = CompositionEngine()
            for key in word {
                value.append(String(key))
                XCTAssertEqual(value.text, value.raw, word)
            }
            XCTAssertEqual(value.commit().text, word)
        }
    }

    func testChatAndKoreanRemainAvailableAlongsideEnglishPrefixes() {
        for (keys, expected) in [("zz", "ㅋㅋ"), ("gg", "ㅎㅎ"), ("rt", "ㄱㅅ"), ("dkssud", "안녕")] {
            XCTAssertEqual(engine(keys).text, expected)
        }
        var value = engine("te")
        value.lock(to: .korean)
        XCTAssertEqual(value.commit().text, "ㅅㄷ")
        value.words = [LearnedWord(raw: "te", text: "ㅅㄷ", confirmations: 3)]
        type("te", into: &value)
        XCTAssertEqual(value.text, "ㅅㄷ")
    }

    func testOrdinaryEnglishAndKoreanUseStatisticalEvidence() {
        XCTAssertEqual(engine("garden").text, "garden")
        XCTAssertEqual(engine("window").text, "window")
        XCTAssertEqual(engine("dkssudgktpdy").text, "안녕하세요")
        XCTAssertEqual(engine("rhddnjs").text, "공원")
        XCTAssertEqual(engine("wkRN").text, "자꾸")
        XCTAssertEqual(engine("sork").text, "내가")
        XCTAssertEqual(engine("gody").text, "해요")
    }

    func testNarrowEnglishKoreanSplits() {
        let particle = engine("APIfmf")
        XCTAssertEqual(particle.text, "API를")
        XCTAssertTrue(particle.automaticEligible)
        XCTAssertGreaterThanOrEqual(particle.confidence, 0.80)

        let word = engine("PDFvkdlf")
        XCTAssertEqual(word.text, "PDF파일")
        XCTAssertTrue(word.automaticEligible)
        XCTAssertEqual(engine("catchtypedlfkrh").text, "catchtype이라고")
    }

    func testCoincidentalEnglishFragmentDoesNotSplitCompleteKorean() {
        XCTAssertEqual(engine("ahdmf").text, "모을")
        XCTAssertEqual(engine("gksdud").text, "한영")
        // Korean then a stray "English" tail: the clean Korean reading wins, a real mixed word still splits.
        XCTAssertEqual(engine("anjsi").text, "뭐냐")
        XCTAssertEqual(engine("dlrjtl").text, "이거시")
        XCTAssertEqual(engine("tofeature").text, "새feature")
        // A Korean word or particle after a fragment that reads better as Korean stays whole Korean.
        XCTAssertEqual(engine("gotejsl").text, "햇더니")
        XCTAssertEqual(engine("skawkcjfja").text, "남자처럼")
        XCTAssertEqual(engine("turksdl").text, "turks이")
        XCTAssertTrue(engine("gksdud").candidates.contains { $0.text == "한dud" })
        XCTAssertEqual(engine("gitdmf").text, "git을")
        XCTAssertEqual(engine("slackdp").text, "slack에")
        XCTAssertEqual(engine("ehoTsk").text, "됐나")
        XCTAssertEqual(engine("OKfmf").text, "OK를")
    }

    func testKoreanWordDoesNotFlickerThroughLatinWhileTyping() {
        for word in ["dkssudgktpdy", "dlfmadmf", "wkdtkfmf"] {
            var value = CompositionEngine()
            var shown: [String] = []
            for key in word {
                value.append(String(key))
                shown.append(value.text)
            }
            let firstKorean = shown.firstIndex { $0.contains { !$0.isASCII } } ?? 0
            XCTAssertFalse(shown[firstKorean...].contains { $0.contains { $0.isASCII && $0.isLetter } }, "\(word): \(shown)")
        }
        XCTAssertEqual(engine("commit").text, "commit")
    }

    func testShiftHeldThroughFollowingVowelsKeepsWholeKoreanReading() {
        for (raw, expected) in [
            ("WKwmdskrp", "짜증나게"), ("TJqhfrp", "써볼게"), ("toRL", "새끼"),
            ("Wkwmdskrp", "짜증나게"), ("Tjqhfrp", "써볼게"), ("toRl", "새끼"),
        ] {
            XCTAssertEqual(Hangul.compose(raw), expected, raw)
            let value = engine(raw)
            XCTAssertEqual(value.text, expected, "\(raw): \(value.candidates)")
        }
    }

    func testShiftCorrectionPreservesEnglishAndMixedWords() {
        for (raw, expected) in [
            ("garden", "garden"), ("TEST", "TEST"), ("REST", "REST"),
            ("API", "API"), ("PDF", "PDF"), ("URL", "URL"), ("WK", "WK"), ("TJ", "TJ"),
            ("parseJSON2", "parseJSON2"), ("getURL", "getURL"),
            ("APIfmf", "API를"), ("PDFvkdlf", "PDF파일"), ("OKfmf", "OK를"),
        ] {
            XCTAssertEqual(engine(raw).text, expected, raw)
        }
    }

    func testShiftedKoreanDoesNotOverrideCodeIdentifiers() {
        for raw in ["goTo", "toRTL"] {
            let value = engine(raw)
            XCTAssertEqual(value.text, raw, "\(raw): \(value.candidates)")
        }
    }

    func testShiftedKoreanPreservesAcronymsWithParticles() {
        for (raw, expected) in [("WPFfmf", "WPF를"), ("TLSfmf", "TLS를"), ("RHELdptj", "RHEL에서")] {
            XCTAssertEqual(engine(raw).text, expected, raw)
        }
    }

    func testShiftedKoreanDoesNotOverrideLearnedLatinSpelling() {
        var value = CompositionEngine()
        value.words = [LearnedWord(raw: "toRL", text: "toRL", confirmations: 3)]
        type("toRL", into: &value)
        XCTAssertEqual(value.text, "toRL")
        XCTAssertTrue(value.isRemembered)

        value = CompositionEngine()
        value.words = [LearnedWord(raw: "TJ", text: "TJ", confirmations: 3)]
        type("TJqhfrp", into: &value)
        XCTAssertEqual(value.text, "TJ볼게")
    }

    func testLowercaseAbbreviationAndParticle() {
        XCTAssertEqual(engine("apifh").text, "api로",
                       "front=\(StatisticalModel.shared.englishEvidence("api")) whole=\(StatisticalModel.shared.englishEvidence("apifh"))")
    }

    func testKoreanPrefixWithRememberedNickname() {
        var value = CompositionEngine()
        value.words = [LearnedWord(raw: "3xhaust", text: "3Xhaust", confirmations: 3)]
        type("dkssud3xhaust", into: &value)
        XCTAssertEqual(value.text, "안녕3Xhaust")
    }

    func testObservationsDoNotChangeAutomaticPrediction() {
        let raw = "blorpx"
        let baseline = engine(raw)
        for count in [1, 2] {
            var observed = CompositionEngine()
            observed.words = [LearnedWord(raw: raw, text: "새로운값", confirmations: count)]
            type(raw, into: &observed)
            XCTAssertEqual(observed.text, baseline.text)
            XCTAssertEqual(observed.confidence, baseline.confidence)
        }
    }

    func testURLsCodeAndValidEnglishStayLiteral() {
        for literal in [
            "https://example.com/path",
            "name@example.com",
            "Sources/TaviCore",
            "parseJSON2",
            "can't",
            "the",
        ] {
            XCTAssertEqual(engine(literal).text, literal, literal)
        }
    }

    func testNumberBeforeKoreanKeepsTheNumberAndReadsTheWord() {
        for (raw, text) in [
            ("3ro", "3개"), ("10dlf", "10일"), ("2tl", "2시"), ("100dnjs", "100원"),
            ("5qns", "5분"), ("2rodml", "2개의"), ("30tkf", "30살"), ("2dlsqns", "2인분"),
        ] {
            XCTAssertEqual(engine(raw).text, text, raw)
        }
        // Ordinals, units, handles and English after a number stay as typed.
        for literal in ["4th", "1st", "5km", "3px", "2fa", "100ms", "2gb", "3xhaust", "3apples", "1080p", "h264", "v2"] {
            XCTAssertEqual(engine(literal).text, literal, literal)
        }
    }

    func testPreviousTokenProvidesSmallDeterministicContext() {
        var english = CompositionEngine()
        english.previousToken = "English"
        type("go", into: &english)
        XCTAssertEqual(english.text, "go")

        var korean = CompositionEngine()
        korean.previousToken = "한국어"
        type("go", into: &korean)
        XCTAssertEqual(korean.text, "해")
    }

    func testLearnedKoreanKeysMatchExactRawAndASCIISpellingMayIgnoreCase() {
        var shifted = CompositionEngine()
        shifted.words = [LearnedWord(raw: "Qk", text: "별명", confirmations: 3)]
        type("qk", into: &shifted)
        XCTAssertNotEqual(shifted.text, "별명")
        shifted = CompositionEngine()
        shifted.words = [LearnedWord(raw: "Qk", text: "별명", confirmations: 3)]
        type("Qk", into: &shifted)
        XCTAssertEqual(shifted.text, "별명")

        var canonical = CompositionEngine()
        canonical.words = [LearnedWord(raw: "nickname", text: "Nyx", confirmations: 3)]
        type("NICKNAME", into: &canonical)
        XCTAssertEqual(canonical.text, "Nyx")
    }

    func testPreferenceNeedsThreeConfirmations() {
        var pending = CompositionEngine()
        pending.words = [LearnedWord(raw: "garden", text: "Garden", confirmations: 2)]
        type("garden", into: &pending)
        XCTAssertEqual(pending.text, "garden")

        var confirmed = CompositionEngine()
        confirmed.words = [LearnedWord(raw: "garden", text: "Garden", confirmations: 3)]
        type("garden", into: &confirmed)
        XCTAssertEqual(confirmed.text, "Garden")
        XCTAssertTrue(confirmed.automaticEligible)
    }

    func testExplicitSourceChoiceBypassesInferenceEligibility() {
        var engine = CompositionEngine()
        type("go", into: &engine)
        engine.sourceChanged(to: .korean)
        XCTAssertEqual(engine.text, "해")
        XCTAssertTrue(engine.isExplicit)
        XCTAssertEqual(engine.confidence, 1)
        XCTAssertTrue(engine.automaticEligible)

        engine.sourceChanged(to: .latin)
        XCTAssertEqual(engine.text, "go")
        XCTAssertTrue(engine.isExplicit)
    }

    func testExplicitChangedChoiceLearnsOnce() {
        var engine = CompositionEngine()
        type("garden", into: &engine)
        engine.choose("Garden")
        let commit = engine.commit()
        XCTAssertEqual(commit.text, "Garden")
        XCTAssertEqual(commit.correction, LearnedWord(raw: "garden", text: "Garden", confirmations: 1))
        XCTAssertEqual(engine.previousToken, "Garden")
        XCTAssertTrue(engine.raw.isEmpty)
    }

    func testRawLengthIsBounded() {
        var engine = CompositionEngine()
        type(String(repeating: "a", count: 100), into: &engine)
        XCTAssertEqual(engine.raw.count, 64)
    }

    func testSplitNeverBreaksASyllable() {
        // A vowel key after the head joins its last syllable, so ㄷㅗ + ㅣ is 되, never 도ㅣ.
        for learned in [[], [LearnedWord(raw: "eh", text: "도", confirmations: 3)]] {
            for (raw, text) in [("ehldjrkwlrh", "되어가지고"), ("ehldjdlTdjdi", "되어있어야"), ("ehlsmsrjwl", "되는거지"),
                                ("ehldj", "되어"), ("ehdhkwntpdy", "도와주세요")] {
                var result = CompositionEngine()
                result.words = learned
                type(raw, into: &result)
                XCTAssertEqual(result.text, text, raw)
                XCTAssertFalse(result.candidates.contains { $0.text.contains("ㅣ") }, raw)
            }
        }
    }

    func testLearnedKoreanHeadDoesNotDetachFinalConsonant() {
        for (head, raw, expected) in [
            ("도", "ehfdkrkekrk", "돌아가다가"),
            ("가", "rkskekfk", "가나다라"),
            ("이", "dlfrekrk", "읽다가"),
            ("아", "dkswdkTekrk", "앉았다가"),
        ] {
            for learned in [[], [LearnedWord(raw: Hangul.keys(for: head), text: head, confirmations: 3)]] {
                var value = CompositionEngine()
                value.words = learned
                type(raw, into: &value)
                XCTAssertEqual(Hangul.compose(raw), expected)
                XCTAssertEqual(value.text, expected, "learned=\(learned): \(value.candidates)")
                XCTAssertFalse(value.candidates.contains {
                    !$0.text.contains(where: \.isASCII) && Hangul.jamoCount($0.text) > 0
                }, raw)
            }
        }
    }

    func testFinalConsonantBoundaryPreservesExplicitJamoAndLearnedSpelling() {
        for (raw, expected) in [("zz", "ㅋㅋ"), ("gg", "ㅎㅎ"), ("ehff", "돌ㄹ")] {
            var value = engine(raw)
            value.lock(to: .korean)
            XCTAssertEqual(value.text, expected)
            XCTAssertEqual(value.commit().text, expected)
        }
        for (head, spelling, raw, expected) in [
            ("ehfdkrkekrk", "도ㄹ아가다가", "ehfdkrkekrk", "도ㄹ아가다가"),
            ("eh", "도", "eh", "도"),
            ("eh", "EH", "ehfmf", "EH를"),
            ("eh", "별명", "ehrkwlrh", "별명가지고"),
        ] {
            var value = CompositionEngine()
            value.words = [LearnedWord(raw: head, text: spelling, confirmations: 3)]
            type(raw, into: &value)
            XCTAssertEqual(value.text, expected)
        }
    }

    private func engine(_ raw: String) -> CompositionEngine {
        var result = CompositionEngine()
        type(raw, into: &result)
        return result
    }

    private func type(_ raw: String, into engine: inout CompositionEngine) {
        for character in raw {
            engine.append(String(character))
        }
    }
}
