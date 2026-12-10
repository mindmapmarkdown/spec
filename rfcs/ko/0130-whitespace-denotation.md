# RFC 0130: `whitespace`가 무엇을 가리키는가

> **번역본이다.** 정본은 영문 [`rfcs/0130-whitespace-denotation.md`](../0130-whitespace-denotation.md)이며,
> 이 번역과 원문이 어긋나면 **원문이 이긴다**. 규범 효력을 갖는 것은 원문뿐이고,
> [`GOVERNANCE.md`](../../GOVERNANCE.md) §4의 결정도 원문을 대상으로 이루어진다.
> 어긋난 곳을 발견하면 그것은 이 파일의 결함이므로
> [이슈로 알려달라](https://github.com/mindmapmarkdown/spec/issues).
>
> MUST · MUST NOT · SHOULD 등의 요구 키워드는 대문자 영문 그대로 두었다.

| | |
|---|---|
| **상태(Status)** | Draft |
| **등급(Class)** | Normative |
| **작성자** | 정제영 `<ok@baro.pro>` |
| **작성일** | 2026-12-10 |
| **코멘트 기간 종료** | 2026-12-24 |
| **논의** | <https://github.com/mindmapmarkdown/spec/pull/130> |
| **대체하는 RFC** | — |
| **대체된 RFC** | — |

## 요약

[`spec.md` §1.3](../../spec.md#13-terminology)에 정의 하나를 더한다.
**whitespace** 는 공백(U+0020) 또는 탭(U+0009)이며, 그 밖의 어떤 문자도 아니다.
`spec.md`에서 이 낱말에 걸려 있는 규범 조항은 다섯 곳이고 **그중 아무것도 고치지
않는다** — 정의가 변경 전부다. 줄바꿈 없는 공백, em 공백, 폭 없는 줄바꿈 없는
공백, 그리고 그 밖의 모든 유니코드 공백 문자는 보통 내용이 된다. `label`에
그대로 남고, 줄이 "공백으로 끝났다"고 보지 않으며, 칼럼으로 세지 않는다.

## 동기

[spec#124](https://github.com/mindmapmarkdown/spec/issues/124)가 물은 질문이다.
이 절은 그 이슈를 인용하지 않고 **다시 쟀으며**, 결과가 이슈와 두 군데에서
다르다. 둘 다 중요하다.

### 규범 사용은 네 곳이 아니라 다섯 곳이다

이슈는 네 곳을 들었다. `495bf57` 시점의 `spec.md`에 대고 재었고,
[§1.2.2](../../spec.md#122-normative-and-informative-material)에 따라
`*(Informative)*` 제목은 그 절 전체를 덮는 것으로 읽었다.

| 어디 | 공백으로 무엇을 하는가 |
|---|---|
| §2.2, **info string** 정의 | **깎는다** — *"the rest of the opening fence line as written, with leading and trailing whitespace removed"* |
| §2.5, **P-8** | **금지한다** — *"No line may end in whitespace, except a content line of a code block"* |
| §2.6, **E-4** | **깎는다** — `label`은 인라인 내용 *"with leading and trailing whitespace removed"* |
| §2.6, **E-10** | **센다** — *"n columns of leading whitespace are removed, a tab advancing to the next multiple of four as CommonMark counts it"* |
| §2.6, **E-10** | **금지한다** — *"No line of a recorded string may end in whitespace, except a content line of a code block"* |

이 가운데 둘은 이슈가 들지 않았다. §2.2의 **info string** 정의 — 아무도 세지
않은 둘째 깎기 — 와 **E-10의 칼럼 산술**이다. 후자는 이슈가 인용한 금지와 같은
규칙이지만 다른 연산이다. 이슈가 넷째로 꼽은 §2.4.1의 표 행은 `*(Informative)*`
제목 아래에 있으며, 사용이 아니라 재진술이다.

### 물려받을 용어가 없다

[§1.5.1](../../spec.md#151-commonmark)이 CommonMark의 답을 가져오자는 논거다 —
*"this specification defines no Markdown grammar and changes none of
CommonMark's parsing rules"*. 그런데 이 다섯에는 닿지 않는다. `label`을 깎는 일,
기록된 문자열에 대한 금지, 칼럼 세기는 CommonMark의 파싱 규칙이 아니라 **이 사양
자신의 연산**이기 때문이다.

그리고 원문을 직접 읽어 보면, **CommonMark 0.31.2는 맨 `whitespace`를 정의하지
않는다.** 정의하는 것은 *"A space is U+0020."*, *"A tab is U+0009."*, 그리고 더
넓은 부류인 **Unicode whitespace character** — 유니코드 `Zs` 범주에
탭·개행·폼피드·캐리지 리턴을 더한 것 — 이다. 따라서 "CommonMark의 뜻을
물려받는다"는 것은 말 그대로는 가능한 답이 아니다. 정의된 두 용어 사이의
선택이다.

CommonMark가 실제로 하는 일은 그 둘을 **목적에 따라** 가르는 것이고, 깎는 규칙
셋은 모두 좁은 쪽을 고른다.

| CommonMark 0.31.2 | 그 문장 |
|---|---|
| 문단의 raw content (§4.8) | *"removing initial and final spaces or tabs"* |
| ATX 제목의 raw contents (§4.2) | *"stripped of leading and trailing space or tabs"* |
| 울타리 블록의 info string (§4.5) | *"trimmed of leading and trailing spaces or tabs"* |

*Unicode whitespace character*는 인라인 구분자의 좌우 판정에 쓰인다. 사람이
무엇을 낱말 경계로 읽는가가 문제인 자리다. 깎는 데에는 쓰지 않는다.

### 지금 무엇을 잃고 있는가, 재어 보면

`commonmark` 0.31.2를 쓰는 `f77926c` 시점의 `mindmapmd`에 대고 재었다. 레퍼런스
구현이며, 존재하는 유일한 구현이다. 깎기가 **셋** 있고, 서로 맞지 않는다.

| `src/lift.js` | 무엇을 지우는가 | 어느 답 |
|---|---|---|
| `trimLines`, 288행 — `/[ \t]+$/gm` | 공백, 탭 | 좁음 |
| `labelOf`, 386행 — `.trim()` | 자바스크립트의 집합 전부 | 넓음 |
| info string, 248행 — `.trim()` | 자바스크립트의 집합 전부 | 넓음 |

`lift` 뒤 `project`를 재어 본 결과다.

| 문서 | 결과 |
|---|---|
| `- ␠<U+00A0>x` | well-formed, `- x`로 투영 — **문자가 지워지고 아무것도 알리지 않는다** |
| `- ␠x<U+00A0>` | well-formed, `- x`로 투영 — 같음 |
| `- ␠<U+FEFF>x` | well-formed, `- x`로 투영 — 같음, 게다가 U+FEFF는 `Zs`도 아니다 |
| `- ␠<U+2003>x` | well-formed, `- x`로 투영 — 같음 |
| `<U+00A0>h` (문단) | **바이트 단위로 왕복한다** — `trimLines`가 좁기 때문에 |
| `- ␠<U+00A0>` | **거부**, `S-7`을 들며 |

앞의 넷은 조용한 손실이다. [`S-7`](../../spec.md#24-well-formed-trees)은 그것을
볼 수 없다. lift가 같은 넓은 깎기를 양방향에 똑같이 적용하므로, 왕복이 저자가
쓰지 않은 문서에서 닫힌다. 다섯째 경우는 **같은 구현**이 **같은 문자**에 대해
올바로 왕복하는 경우다. `trimLines`와 `labelOf`의 불일치가 겉으로 드러난 것이다.

여섯째에는 결과가 하나 더 있다. 마크다운 문서가 `S-7`에 닿는다는 것이고, 이는
RFC 0114 *Motivation* §3 표의 한 칸을 거짓으로 만든다 — 그 RFC의 결정이 이미
기록해 둔 사실이다.

### 후보 집합 셋은 서로 멀다

모든 행을 인용하지 않고 재었다.

| 문자 | 공백 또는 탭 | CommonMark *Unicode whitespace* | `Zs`만 | JS `.trim()` | Python `.strip()` |
|---|---|---|---|---|---|
| U+0020 공백 | **예** | 예 | 예 | 예 | 예 |
| U+0009 탭 | **예** | 예 | — | 예 | 예 |
| U+000A, U+000C, U+000D | — | 예 | — | 예 | 예 |
| U+000B 줄 태뷸레이션 | — | — | — | 예 | 예 |
| U+00A0 줄바꿈 없는 공백 | — | 예 | 예 | 예 | 예 |
| U+1680, U+2000–U+200A, U+202F, U+205F, U+3000 | — | 예 | 예 | 예 | 예 |
| U+2028, U+2029 | — | — | — | 예 | 예 |
| U+001C–U+001F, U+0085 | — | — | — | — | 예 |
| U+FEFF | — | — | — | **예** | **아니오** |

`.trim()`은 *공백 또는 탭*보다 **23**자 넓고, `Zs`만보다 **8**자 넓고,
CommonMark의 *Unicode whitespace character*보다 **4**자 넓다. 이슈는 둘째 숫자를
첫째에 대고 보고했다. 둘 다 위 표에 있다.

마지막 행이 "호스트 언어가 깎는 대로"라고 쓰면 안 되는 이유다. 자바스크립트와
파이썬은 U+FEFF에서 서로 반대로 갈라지고, 자기 집합을 밝히지 않는 사양은 그
불일치를 자기 구현 둘 사이의 적합성 차이로 물려받는다.

### 아무것도 하지 않으면

언어가 다른 적합한 구현 둘이 네 타수짜리 문서에 서로 다른 트리를 주고, 사양에는
둘 중 어느 쪽도 틀렸다고 할 문장이 없다. 그것이 이 프로젝트가 없애려고 존재하는
결함이며, [§1.4.3](../../spec.md#143-conformance-must-be-decidable)은 적합성을
판정할 수 없는 요구는 요구가 아니라고 말한다.

## 상세 설계

### 정의

[§1.3](../../spec.md#13-terminology)의 **첫** 항목으로, **document** 앞에
넣는다. §1.3의 머리 주석은 용어가 의존 순서로 정의된다고 하고 *"the last two
entries are pointers rather than definitions"*라고 한다. 첫 자리는 둘 다
만족한다 — 이 정의는 아무것에도 의존하지 않고, 마지막 둘에 관한 문장도 그대로
참이다.

```markdown
**whitespace** — A space (U+0020) or a tab (U+0009), and no other character.
Where this specification trims, forbids, measures, or tests whitespace, it
means those two characters and no others.
```

그리고 그 바로 아래, 정보성으로:

```markdown
*(Informative)* CommonMark defines a wider class, *Unicode whitespace
character* — the Unicode `Zs` category plus tab, line feed, form feed and
carriage return — and uses it for inline delimiter flanking, where the question
is what a reader sees as a word boundary. Its three trimming rules, for a
paragraph's raw content, an ATX heading's raw contents, and a fenced block's
info string, all say *spaces or tabs*. This definition is that same choice, so
that no rule here reaches wider than the substrate it reads. A host language's
own trim is not a substitute for it: JavaScript's `String.prototype.trim()`
removes U+FEFF and Python's `str.strip()` does not, and both remove the whole
`Zs` category.
```

### 그 밖에는 아무것도 고치지 않는다

위 표의 다섯 자리는 지금 문장을 그대로 둔다. `E-4` 옆이 아니라 §1.3에서 답하는
이유가 그것이다. 다섯 자리에 다섯 문장을 주면 어긋날 문장이 다섯 개가 되고, 이슈
자신의 과소 집계 — 아무도 눈치채지 못한 사용 둘 — 가 이미 어긋나 있었다는
증거다.

그러면 각각은 이렇게 읽힌다.

| | 정의가 생기면 |
|---|---|
| info string (§2.2) | 운이 아니라 정확히 CommonMark §4.5와 일치한다 |
| `P-8` (§2.5) | 줄이 U+00A0으로 끝나는 것은 된다. 공백이나 탭으로 끝나는 것은 안 된다 |
| `E-4` (§2.6) | `label`은 앞뒤의 공백·탭만 빼고 모든 공백 문자를 지킨다 |
| `E-10`의 산술 (§2.6) | 펼쳐야 할 문자는 탭 하나이고, 이미 이름이 적혀 있다 |
| `E-10`의 금지 (§2.6) | `P-8`과 같다 |

`E-10`의 산술이 이것이 애초부터 의도된 독법이었다는 가장 강한 내부 증거다. 이미
*"a tab advancing to the next multiple of four as CommonMark counts it"*이라고
쓰고, 다른 문자는 하나도 들지 않는다. 넓은 독법이라면 공백 전체에 대한 칼럼
세기가 U+3000이 어느 칼럼까지 나아가는지를 말해야 하는데, 그것은 CommonMark가
탭에 대해서만 답하고 나머지에는 답하지 않는 질문이다.

### 요구 키워드

이 변경에는 **RFC 2119 키워드가 없다**. 정의이고, 그것을 쓰는 요구 —
`E-4`·`E-10`· `P-8` — 는 이미 각자의 `MUST`를 지고 있다. 템플릿은 *"the
normative requirements … written as they would appear in spec.md"*를 요구하지만,
정직한 답은 요구가 바뀌지 않고 그것이 가리키는 것만 바뀐다는 것이다. 등급이
[`GOVERNANCE.md` §3](../../GOVERNANCE.md#3-classes-of-change)의 Normative인
이유는, 구현이 오늘 만들어 내는 트리가 사양이 규정하는 트리이기를 그친다는 데
있다.

### 예제

둘 다 §2.6의 `E-4` 옆에 들어가며, [CONTRIBUTING.md §6](../../CONTRIBUTING.md)이
정의하는 `example` 형식으로 쓴다. **이 RFC는 그 문자를 literal이 아니라
`<U+00A0>`으로 적는다.** diff로 검토되는 문서 안의 보이지 않는 문자가 바로 이
RFC가 이름 붙이려는 사고이기 때문이다. 이 예제를 내리는 변경이 `spec.md`에 실제
코드포인트를 넣고, JSON 쪽은 어느 쪽으로든 원문에서 읽히는 `\u00a0` 이스케이프로
담는다.

`label`은 줄바꿈 없는 공백을 지킨다:

    ````example
    - <U+00A0>x
    .
    {"content":[],"children":[
      {"kind":"item","label":"\u00a0x","content":[],"children":[]}]}
    ````

그 문자는 마커의 공백과 `x` 사이에 있다. label이 그것을 지키고, 문서는
정규형이다 — 트리를 투영하면 같은 바이트가 돌아온다. 오늘 레퍼런스 구현은 이
문서에 `x`라는 label을 준다.

줄이 그것으로 끝날 수 있다:

    ````example
    - x<U+00A0>
    .
    {"content":[],"children":[
      {"kind":"item","label":"x\u00a0","content":[],"children":[]}]}
    ````

U+00A0은 공백이 아니므로 `P-8`과 `E-10`은 이 줄을 금지하지 않는다. 현재 구현이
아무것도 탐지하지 못하는 방향으로 틀리는 경우가 이것이다 — 지워지고, 투영이
왕복하고, `S-7`이 충족된다.

세 번째 경우는 스위트에 들어가야 하지만 아직 거기에 안전하게 쓸 수 없다. 원문이
literal **공백**으로 끝나는 label, 그래서 공백 없는 label로 깎여야 하는 경우다.
`spec.md`의 울타리 블록 안에 있는 뒤쪽 공백은 보통의 편집기가, 그리고 많은 `git`
설정이 지운다. 그러면 예제가 조용히 다른 예제가 되어 버린다. 우회하지 않고
*미해결 질문*에 적어 두는 이유는, 고칠 자리가 추출기이기 때문이다.

### 왕복에 미치는 영향

*공백 또는 탭* 밖의 유니코드 공백 문자를 하나도 담지 않은 문서에는 **없다**.
스위트의 모든 예제가 그런 문서다 — 54개 전부 — 그래서 `extract-examples
--check`가 드리프트를 보고하지 않고 스위트 전체가 그대로 통과한다.

그런 문자를 담은 문서에서는 왕복이 **고쳐진다**. 오늘 `- ␠<U+00A0>x`는 label이
`x`인 트리로 lift되고, `- x`로 투영되고, 다시 같은 트리로 lift된다. 그래서
저자가 쓴 문자가 파괴된 채로 `S-7`이 충족된다. 정의가 생기면 label이
`<U+00A0>x`로 lift되고, 왔던 바이트로 그대로 투영된다.

### 경계 사례와 악의적 입력

- **U+FEFF**는 어떤 도구에게는 문서 맨 앞의 바이트 순서 표시이고, 이
  사양에게는 내용이다. `label`에서든 `source`에서든 그대로 지킨다. 현재 동작에서
  달라지는 점이며, 의도한 것이다. 코드포인트를 조용히 지우는 사양은 왕복을
  약속할 수 없다.
- **U+2028, U+2029**는 여기서 줄 끝이 아니다.
  [§1.3](../../spec.md#13-terminology)의 **document**는 CommonMark가 정의하는
  셋만 받아들이고, `L-14`가 그것을 각각 하나의 개행으로 기록한다. 내용이며,
  공백이 아니다.
- **양방향 제어와 그 밖의 형식 제어 문자**(`Cf`)는 내용이다. 어느 것도 공백이
  아니므로 어느 것도 깎이지 않고, label이 혼란스럽게 렌더링되는 것은 적합성
  문제가 아니라 렌더링 문제다.
- **한계.** 집합이 literal로 이름 붙은 코드포인트 둘이므로, 실행 중에 열거할
  것이 없고 유니코드 개정과 함께 커질 표도 없다. 이것이 이 변경이 [`SECURITY.md`
  §2.2](../../SECURITY.md#22-unsafe-requirements-in-the-specification-itself)에
  내놓는 답 전부다 — 코드포인트 둘을 맞춰 보는 구현은 병적인 입력으로 느려지거나
  틀리게 만들 수 없지만, 일반 범주를 맞춰 보는 구현은 그 플랫폼의 유니코드 표가
  하는 일을 무엇이든 물려받는다.

### 어떻게 시험하는가

위의 예제 둘이 스위트에 들어가면 스위트를 돌리는 어떤 구현에게도 이 문제가
판정된다. 더할 도구 검사는 없다. 질문이 "규칙이 어떤 문자를 가리키는가"이고,
가리킴을 시험하는 유일한 방법은 그 문자를 담은 문서를 넣어 보는 것이다.

스위트가 여전히 시험할 수 없는 것은 뒤쪽 **공백** 경우다. 위에 적은 이유
때문이다. 추출기가 뒤쪽 공백을 담을 수 있게 되기 전까지는, 아무것도 깎지 않는
구현이 이 RFC가 더하는 모든 예제를 통과한다. 실제 구멍이며, 덮지 않고 이름을
적어 둔다.

### 기존 글과의 상호작용

- **§1.5.1**은 인용하고 고치지 않는다. 이 사양은 여전히 마크다운 문법을
  정의하지 않는다. CommonMark도 이름 붙인 집합을, CommonMark가 수행하지 않는
  연산에 대해 이름 붙일 뿐이다.
- **§2.2.1의 빈 항목 판정** — *"a marker followed only by whitespace opens an
  empty item, and anything else begins content"* — 은 정보성이고, 그 독법이
  바뀐다. `- ␠<U+00A0>`은 빈 항목이 아니라 `<U+00A0>`을 label로 갖는 항목이
  된다. 그것이 옳은 답이고, 위에서 여섯째로 재어 본 경우가 `S-7`에 더는 닿지
  않게 되는 이유다.
- **RFC 0114의 *Motivation* §3 표**는 기록으로서 영향을 받지 않는다. 틀린 칸
  하나는 0114 자신의 결정에서 이미 교정되었고, 그 교정은 이 RFC가 어느 답을
  택하든 그대로 성립한다.
- **`mindmapmd`
  [#34](https://github.com/mindmapmarkdown/mindmapmd/issues/34)** 가 이것으로
  풀리는 구현 결함이다. 첫째 원인이 `labelOf`와 `trimLines`의 불일치이고, 고치는
  방향은 `labelOf`를 좁히는 것이다. 위의 측정은 그 이슈에 자리를 하나 더한다 —
  `lift.js:248`의 info string도 넓게 깎는데, 아무도 기록해 두지 않았다.
- **`spec.md`의 Version 행과 [`CHANGELOG.md`](../../CHANGELOG.md)**는 이 RFC가
  건드리지 않는다. 이것을 내리는 변경이 건드리며, 그 변경은 다음 릴리스 전에
  [`VERSIONING.md` §6](../../VERSIONING.md#6-release-procedure)의 항목을 필요로
  한다.

## 대안

**아무것도 하지 않는다.** 그 논거는, 손상이 보고된 문서가 없고 사양이 아직
`Draft` 라는 것이다. 측정에서 진다. 레퍼런스 구현이 오늘 문자를 하나 조용히
지우고 있고, `S-7`은 구조적으로 그것을 알아챌 수 없다. 손실이 대칭이기 때문이다.
파괴된 문자에 대해 실패할 수 없는 왕복 시험은 증거가 아니며, 이 프로젝트의 중심
약속이 왕복이다. 아무것도 하지 않으면 다섯 사용 중 둘 — info string과 칼럼 산술
— 도 발견되지 않은 채 남는다. 그 둘은 질문을 던져서만 찾았다.

**CommonMark의 *Unicode whitespace character*.** 누구나 먼저 손이 가는 쪽이다.
기반에 정의된 용어이므로 물려받으면 새 문장이 필요 없다. 세 가지로 진다. 첫째,
저자가 입력한 문자를 지운다 — U+00A0은 `Zs`이므로 label 끝의 줄바꿈 없는 공백이
파괴되는데, 줄바꿈 없는 공백은 압도적으로 일부러 입력하는 문자다. 둘째, 그래도
어느 호스트 언어의 trim과도 맞지 않는다. 자바스크립트와 4자, 파이썬과 8자
차이이므로 `.trim()`에 손을 뻗는 구현은 여전히 틀리고, 다만 덜 눈에 띈다. 셋째,
`E-10`을 깨뜨린다. `Zs` 전체에 대한 칼럼 세기는 U+3000이 어느 칼럼까지
나아가는지 말해야 하는데 그것에 답하는 것이 없다. 즉 넓은 집합은 좁은 집합이
필요로 하지 않는 새 산술 규칙을 요구한다.

**호스트 언어가 깎는 대로 물려받는다.** 아무도 이것을 적어 두지는 않겠지만, 모든
구현이 기본값으로 하고 있는 일이므로 기록된 답을 받을 값이 있다. 이것은 사양이
아니다. 위에서 재었듯 자바스크립트는 U+FEFF를 지우고 파이썬은 지우지 않으며,
파이썬은 U+001C–U+001F와 U+0085를 지우고 자바스크립트는 지우지 않는다. 적합한
구현 둘이, 어느 저자든 실수로 만들어 낼 수 있는 문서에서 갈라진다.

**사용처마다 다섯 번 정의한다.** 각 규칙을 그 자리에서 읽을 수 있게 한다는
장점이 있다. 이 RFC 자신의 *동기*에 있는 증거에 진다. 낱말이 다섯 곳에 쓰이는데
그중 둘이 문서의 평생 동안 눈에 띄지 않았다. 정의의 사본 다섯은 그중 넷만 고칠
기회가 다섯 번이라는 뜻이고, 그것은 [`CLAUDE.md`](../../CLAUDE.md)와
[`GOVERNANCE.md`](../../GOVERNANCE.md)가 절차에 대해 똑같이 경고하는 실패이며
가리킴에도 똑같이 적용된다.

**넓은 문자들을 내용으로 정의하는 대신 금지한다.** `label`이 공백 외의 유니코드
공백 문자를 담아서는 안 된다(MUST NOT)고 규칙을 쓸 수 있다. 문서를 없애서
모호함을 없애는 방법이다. 진다. 보통의 CJK 글과 조판된 글을 부적합으로 만들기
때문이다 — U+3000은 전각 공백이고 실제 한국어·일본어 문서에 나온다 — 그리고
"당신의 마크다운이 살아남는다" 를 약속하는 포맷이 까다로운 문자에 파일을
거부하는 것으로 답할 수는 없다.

**선행 사례.** 여기서 관련 있는 선행 사례는 CommonMark이고, 이미 같은 문제를
만나 해결해 두었다. 좁은 부류와 넓은 부류를 둘 다 정의하고 목적에 따라 배정한다
— 깎는 데에는 좁은 것, 낱말 경계에는 넓은 것. 이 RFC는 그 배정을 새로 만들지
않고 받아들인다. OPML과 JSON Canvas는 이 문제를 만나지 않는다. 둘 다 label을
XML이나 JSON 문자열 값으로 담으므로, 앞뒤 공백은 각자의 컨테이너 포맷이 답하는
직렬화 문제이고 포맷이 규정하는 깎기가 아니다. 여기에는 맞출 상대가 없으며,
그래서 이것은 CommonMark의 용어로 정리한다.

## 미해결 질문

**차단하는 질문 — 없다.** 이슈가 물은 질문은 정의로 온전히 답해지고, 예제 둘이
구현자에게 그것을 판정해 준다.

**차단하지 않음: 추출기가 뒤쪽 공백을 담지 못한다.** 스위트에는 마크다운이 줄을
literal 공백으로 끝내는 예제가 필요한데, 오늘 `spec.md`는 그것을 안전하게 담을
수 없다. RFC 0114의 거부 예제 종류가 건드릴 기계와 같은 것이므로, 고칠
자연스러운 자리는 여기가 아니라 그쪽이다. 그때까지 `E-4` 깎기의 뒤쪽 공백 절반은
규정되어 있으면서 시험되지 않는다.

**차단하지 않음: `commonmark.js`를 상류에 보고해야 하는가.** 재어 보면
`lib/inlines.js:983`이 블록의 문자열 내용을 `.trim()`으로 깎으므로,
`<U+00A0>h`가 인라인 텍스트 `h`로 파싱된다. CommonMark 0.31.2 §4.8은 raw
content가 `<U+00A0>h`라고 말한다. 선택이 아니라 인용된 문장과의 어긋남으로
보이지만, 이 RFC는 레퍼런스 구현인 `cmark`에 대고 확인하지 않았고, 포트 하나에
대한 측정 하나로 상류 보고를 올려서는 안 된다. 어느 쪽이든 여기서는 아무것도
바뀌지 않는다. 깎이지 않은 텍스트가 필요한 구현은 그것을 문서에서 읽으며,
`mindmapmd`가 `source`에 대해 이미 그렇게 한다.

**차단하지 않음: U+000B·U+2028·U+2029가 애초에 허용되어야 하는가.** 이 RFC
아래에서 그것들은 내용이고, 자바스크립트가 깎지만 CommonMark가 어느 뜻으로도
공백으로 보지 않는 문자 셋이다. *문서*가 그것을 담을 수 있는가는 이 정의의
질문이 아니라 §1.3의 **document**의 질문이며, 재어 본 문서 가운데 그것을 담은
것은 없다.

## 결정과 근거
