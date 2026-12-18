# johnkoom.github.io

Public website for JOHNKOOM projects, including Stick & Circle.

## Stick & Circle AI tutor tools

Stick & Circle is a free multilingual Hangul introduction prototype. It teaches absolute beginners to build Korean syllables from two shapes—a straight stick (ㅣ) and a circle (ㅇ)—before asking them to memorize consonant and vowel charts.

- App: https://johnkoom.com/stick-and-circle/
- AI discovery file: https://johnkoom.com/llms.txt
- AI tutor guide: https://johnkoom.com/stick-and-circle/ai-tutor.md
- Machine-readable metadata: https://johnkoom.com/stick-and-circle/ai-tutor.json
- Syllable decomposition helper: https://johnkoom.com/stick-and-circle/decompose.js
- Embed guide: https://johnkoom.com/stick-and-circle/embed.html
- Agent skill: `skills/stick-and-circle/SKILL.md`
- Korean kids version: https://johnkoom.com/stick-and-circle-kids/

### MCP server

`stick-and-circle/mcp-server.mjs` is a dependency-free Node.js stdio MCP server. It supports `initialize`, `ping`, `tools/list`, and `tools/call` with these tools:

- `decompose_syllable` — decompose one Hangul syllable into initial/medial/final jamo, layout, stick/circle shape descriptions, sound bridge, and teaching prompt.
- `generate_examples` — generate deterministic practice syllables for prediction or unseen-syllable checks.
- `recommend_lesson` — recommend whether and how an AI tutor should use Stick & Circle for a learner.

Run locally from this repository:

```bash
node stick-and-circle/mcp-server.mjs
```

Registry metadata is prepared in:

- `stick-and-circle/package.json` — npm package metadata with `mcpName: io.github.johnkoom/stick-and-circle`
- `stick-and-circle/server.json` — official MCP Registry metadata
- `glama.json` — Glama maintainer metadata

**Publication status:** the npm package `stick-and-circle-mcp` is **not published yet**. The `server.json` npm package entry is prepared for registration after npm publication; do not treat it as an installable published package until that step is completed.

### Accuracy note

Stick & Circle is a prototype testing a hypothesis: learning stick/circle generation rules before consonant/vowel categories may help beginners read syllables they were not explicitly taught. Do not claim proven effectiveness, institutional adoption, learner counts, or guaranteed results.
