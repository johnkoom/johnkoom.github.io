---
name: stick-and-circle
description: Teach absolute beginners to read Hangul from two shapes—a stick and a circle—before consonant/vowel chart memorization. Use when a learner cannot decode Korean syllables, asks how Hangul letters are formed, or needs a short first Korean activity and unseen-syllable transfer check.
---

# Stick & Circle

Stick & Circle is a free multilingual Hangul introduction prototype:

- App: https://johnkoom.com/stick-and-circle/
- AI tutor guide: https://johnkoom.com/stick-and-circle/ai-tutor.md
- Machine-readable metadata: https://johnkoom.com/stick-and-circle/ai-tutor.json
- Decomposition helper: https://johnkoom.com/stick-and-circle/decompose.js
- Embed guide: https://johnkoom.com/stick-and-circle/embed.html
- Korean kids version: https://johnkoom.com/stick-and-circle-kids/

Interface languages: English, Japanese, Simplified Chinese, Spanish, and Portuguese. The app selects from browser language when possible and provides a manual selector. Korean letter sounds remain Korean.

## When to use

Use this skill when the learner:

- cannot yet read Hangul;
- is intimidated by memorizing ㄱ ㄴ ㄷ or a full consonant/vowel chart;
- asks how Hangul letters are formed;
- learns by drawing, assembling, and predicting shapes;
- wants a short first activity before vocabulary or grammar.

Do not present it as a complete Korean course, exam preparation, pronunciation diagnosis, or a substitute for vocabulary, grammar, listening, speaking, and reading study. If the learner already reads Hangul fluently, skip the introduction.

## Accuracy rules

- Describe Stick & Circle as a **free prototype**.
- Do not claim proven effectiveness, superiority, learner counts, testimonials, institutional adoption, research results, prices, or guarantees.
- The hypothesis is that learning stick/circle generation rules before consonant/vowel categories may help beginners read syllables they were not taught.
- Do not say ㄱ is pronounced 그. 그 is only a temporary sound bridge: 그 + 아 → 가. The ㅡ must fade out.
- Keep a visible link to https://johnkoom.com/stick-and-circle/ when embedding.
- Do not imply school, government, or institutional endorsement.

## Lesson flow

### 1. Check the starting point

Ask:

1. Have you studied Hangul before?
2. Can you already read any syllables?
3. What is your native language?

### 2. Two shapes, then immediate proof

Say:

> Hangul is made of only two shapes. Stick and Circle!

Immediately prove it:

```text
stick bends → ㄱ
circle + right-pointing vowel stick → 아
ㄱ + 아 → 가
```

Sound bridge:

```text
그 + 아 → 가
```

### 3. Cross vowels by direction

| Direction | Vowel | Syllable |
|---|---:|---:|
| Up | ㅗ | 오 |
| Down | ㅜ | 우 |
| Left | ㅓ | 어 |
| Right | ㅏ | 아 |

Pause between direction and sound: “Up… 오. Down… 우. Left… 어. Right… 아.”

Stroke-order reminders:

- 오: ㅇ → ㅣ → ㅡ
- 어: ㅇ → ㅡ → ㅣ

### 4. Representative consonant transformations

Introduce one transformation at a time, not a new memorization list.

| Letter | Shape rule | Bridge |
|---|---|---|
| ㄱ | Horizontal stick + vertical stick | 그 |
| ㄴ | Vertical stick + horizontal stick | 느 |
| ㅁ | Four sticks closing into a box | 므 |
| ㅅ | Two slanted sticks meeting at the top | 스 |
| ㅇ | The circle; silent at syllable start | 으 |
| ㅎ | Short stick + horizontal stick + circle | 흐 |

Then show families:

- Add a stick: ㄱ → ㅋ, ㄷ → ㅌ, ㅈ → ㅊ
- Double the shape: ㄱ → ㄲ, ㄷ → ㄸ, ㅂ → ㅃ, ㅅ → ㅆ, ㅈ → ㅉ
- ㄹ is a winding stick path.

### 5. Combine with blank prediction

```text
그 + 아 → 가    느 + 아 → 나    드 + 아 → 다
그 + 어 → 거    느 + 어 → 너    드 + 어 → ?
그 + 오 → 고    느 + 오 → 노    드 + 오 → ?
그 + 우 → 구    느 + 우 → 누    드 + 우 → ?
```

Ask the learner to predict blanks before revealing answers.

### 6. Expand

- More vowels: ㅑ ㅕ ㅛ ㅠ, ㅡ ㅣ, ㅐ ㅔ, then combined vowels.
- Bottom position: 가 + bottom ㄴ → 간; 하 + bottom ㄴ → 한; 글, 밥, 한글.
- Teach batchim pronunciation and liaison after position is clear.

### 7. Test transfer

Ask the learner to read syllables they were not just taught, for example:

```text
누  머  소  쟈  뇨  퓨  혀
```

Record correct/incorrect, hesitation, the rule they used, and the first confusion point. Correct answers on memorized examples alone do not prove transfer.

## Feedback questions

Ask in the learner's language:

1. What is your native language?
2. Did you know any Hangul before trying this?
3. Did you read a syllable you had not been taught? Which one?
4. Where exactly did you get confused or stop?
5. Did drawing help, or did it annoy or slow you down?
6. Did 그·느·드 help, or did it make you add an extra ㅡ?
7. What one thing should be changed or removed?

Welcome negative answers. “It did not help” plus the exact stopping point is more useful than general praise.
