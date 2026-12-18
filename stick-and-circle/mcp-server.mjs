#!/usr/bin/env node
/*
 * Stick & Circle MCP server (stdio, no dependencies)
 *
 * Implements the MCP JSON-RPC methods needed by local clients:
 * initialize, ping, tools/list, and tools/call.
 * Transport is newline-delimited JSON over stdin/stdout.
 */
import { createRequire } from "node:module";
import readline from "node:readline";

const require = createRequire(import.meta.url);
const { decomposeSyllable, generateExamples } = require("./decompose.js");

const SERVER_INFO = {
  name: "stick-and-circle",
  title: "Stick & Circle",
  version: "0.1.0"
};

const APP_URL = "https://johnkoom.com/stick-and-circle/";

const TOOLS = [
  {
    name: "decompose_syllable",
    title: "Decompose a Hangul syllable",
    description:
      "Decompose one precomposed Hangul syllable into initial, medial, and optional final jamo, with layout, stick/circle shape descriptions, a romanization hint, a temporary sound bridge, and a teaching prompt. Use when a beginner asks how a Korean syllable is built or cannot decode it.",
    inputSchema: {
      type: "object",
      properties: {
        syllable: {
          type: "string",
          minLength: 1,
          maxLength: 1,
          description: "One precomposed Hangul syllable, for example 가, 오, or 한."
        }
      },
      required: ["syllable"],
      additionalProperties: false
    },
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false
    }
  },
  {
    name: "generate_examples",
    title: "Generate Hangul practice syllables",
    description:
      "Generate deterministic Hangul syllable examples for prediction practice or unseen-syllable transfer checks. Returns decomposed syllables with shape explanations and teaching prompts.",
    inputSchema: {
      type: "object",
      properties: {
        count: {
          type: "integer",
          minimum: 1,
          maximum: 100,
          default: 8,
          description: "Number of examples to generate."
        },
        seed: {
          type: "integer",
          default: 20261218,
          description: "Deterministic seed. Reuse it to reproduce the same set."
        },
        initials: {
          type: "array",
          items: { type: "string", minLength: 1, maxLength: 1 },
          description: "Allowed initial jamo, for example [\"ㄱ\", \"ㄴ\", \"ㅅ\"]."
        },
        medials: {
          type: "array",
          items: { type: "string", minLength: 1, maxLength: 1 },
          description: "Allowed medial vowel jamo, for example [\"ㅏ\", \"ㅗ\", \"ㅜ\"]."
        },
        finals: {
          type: "array",
          items: { type: "string", minLength: 1, maxLength: 1 },
          description: "Allowed final jamo. Used only when includeFinal is true."
        },
        includeFinal: {
          type: "boolean",
          default: false,
          description: "Whether examples may include a bottom final consonant (batchim)."
        }
      },
      additionalProperties: false
    },
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false
    }
  },
  {
    name: "recommend_lesson",
    title: "Recommend a Stick & Circle lesson",
    description:
      "Recommend whether and how an AI tutor should use the free Stick & Circle prototype for a learner, based on prior Hangul knowledge and learning goal. Returns a starting point, follow-up checks, and disclosure wording that avoids claiming proven effectiveness.",
    inputSchema: {
      type: "object",
      properties: {
        priorHangulKnowledge: {
          type: "string",
          enum: ["none", "some_letters", "can_read_slowly", "fluent", "unknown"],
          description: "How much Hangul the learner can already read."
        },
        goal: {
          type: "string",
          enum: [
            "first_hangul",
            "read_names",
            "kpop",
            "travel",
            "course_warmup",
            "teacher_pilot",
            "other"
          ],
          description: "The learner's immediate goal."
        },
        nativeLanguage: {
          type: "string",
          description: "Learner's native language or locale, for example en, ja, zh-CN, es, or pt-BR."
        }
      },
      required: ["priorHangulKnowledge"],
      additionalProperties: false
    },
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false
    }
  }
];

function recommendLesson(args = {}) {
  const prior = args.priorHangulKnowledge;
  const goal = args.goal || "first_hangul";
  const validPrior = ["none", "some_letters", "can_read_slowly", "fluent", "unknown"];
  const validGoals = [
    "first_hangul",
    "read_names",
    "kpop",
    "travel",
    "course_warmup",
    "teacher_pilot",
    "other"
  ];

  if (!validPrior.includes(prior)) {
    throw new Error(
      "priorHangulKnowledge must be one of: " + validPrior.join(", ")
    );
  }
  if (!validGoals.includes(goal)) {
    throw new Error("goal must be one of: " + validGoals.join(", "));
  }

  const fluent = prior === "fluent";
  const startingPoint = fluent
    ? "Skip the introduction. Use one unseen-syllable check only if shape review is useful, then move to real reading."
    : prior === "can_read_slowly"
      ? "Start with the cross vowels and representative transformations, then test unseen syllables."
      : "Start at Section 1: two shapes, ㄱ + 아 → 가 proof, cross vowels, then representative consonants.";

  const goalNote = {
    first_hangul: "Complete Section 1 or stop at the first confusion point.",
    read_names: "After Section 1, practice syllables from names the learner wants to read.",
    kpop: "After Section 1, try reading a favorite artist or song title syllable by syllable.",
    travel: "After Section 1, practice station, menu, and sign syllables.",
    course_warmup: "Use Section 1 as a short warm-up before the regular beginner lesson.",
    teacher_pilot:
      "Use a fixed pre/post unseen-syllable set and record correct answers, hesitation, and the first break point.",
    other: "Use Section 1 as a short first activity, then continue with ordinary beginner material."
  }[goal];

  return {
    recommend: !fluent,
    url: APP_URL,
    startingPoint,
    goalNote,
    nativeLanguage: args.nativeLanguage || null,
    afterActivity: [
      "Ask the learner to read two or three syllables they were not taught.",
      "Ask which rule they used and where they first got confused.",
      "Ask whether drawing helped or slowed them down.",
      "Ask whether the 그·느·드 bridge helped or caused an extra ㅡ sound.",
      "Move to pronunciation, vocabulary, grammar, and real reading after the shape system is clear."
    ],
    disclosure:
      "Describe Stick & Circle as a free prototype testing whether shape-generation rules help beginners read unseen syllables. Do not claim proven effectiveness, institutional adoption, or guaranteed results."
  };
}

function callTool(name, args = {}) {
  if (!args || typeof args !== "object" || Array.isArray(args)) {
    throw new Error("Tool arguments must be an object.");
  }

  switch (name) {
    case "decompose_syllable": {
      if (typeof args.syllable !== "string" || Array.from(args.syllable).length !== 1) {
        throw new Error("syllable must be exactly one precomposed Hangul syllable.");
      }
      const result = decomposeSyllable(args.syllable);
      if (!result) {
        throw new Error("syllable must be one precomposed Hangul syllable, for example 가, 오, or 한.");
      }
      return result;
    }
    case "generate_examples":
      return generateExamples(args);
    case "recommend_lesson":
      return recommendLesson(args);
    default:
      throw new Error("Unknown tool: " + String(name));
  }
}

function send(message) {
  process.stdout.write(JSON.stringify(message) + "\n");
}

function sendResult(id, result) {
  send({ jsonrpc: "2.0", id, result });
}

function sendError(id, code, message, data) {
  const error = { code, message };
  if (data !== undefined) error.data = data;
  send({ jsonrpc: "2.0", id, error });
}

function handleMessage(message) {
  if (!message || typeof message !== "object" || Array.isArray(message)) {
    sendError(null, -32600, "Invalid Request");
    return;
  }

  const { id, method, params } = message;
  const isNotification = id === undefined || id === null;

  try {
    switch (method) {
      case "initialize": {
        const requestedVersion = params && params.protocolVersion;
        sendResult(id, {
          protocolVersion: requestedVersion || "2025-06-18",
          capabilities: {
            tools: { listChanged: false }
          },
          serverInfo: SERVER_INFO,
          instructions:
            "Use these tools when a beginner cannot yet read Hangul or asks how Korean syllables are built. Stick & Circle is a free prototype; do not claim proven effectiveness."
        });
        return;
      }
      case "notifications/initialized":
      case "notifications/cancelled":
        return;
      case "ping":
        if (!isNotification) sendResult(id, {});
        return;
      case "tools/list":
        sendResult(id, { tools: TOOLS });
        return;
      case "tools/call": {
        const name = params && params.name;
        const args = (params && params.arguments) || {};
        try {
          const toolResult = callTool(name, args);
          const structuredContent = Array.isArray(toolResult)
            ? { examples: toolResult }
            : toolResult;
          sendResult(id, {
            content: [
              {
                type: "text",
                text: JSON.stringify(structuredContent, null, 2)
              }
            ],
            structuredContent,
            isError: false
          });
        } catch (error) {
          sendResult(id, {
            content: [
              {
                type: "text",
                text: error instanceof Error ? error.message : String(error)
              }
            ],
            isError: true
          });
        }
        return;
      }
      default:
        if (!isNotification) {
          sendError(id, -32601, "Method not found: " + String(method));
        }
    }
  } catch (error) {
    if (!isNotification) {
      sendError(
        id,
        -32603,
        "Internal error",
        error instanceof Error ? error.message : String(error)
      );
    }
  }
}

const rl = readline.createInterface({
  input: process.stdin,
  crlfDelay: Infinity
});

rl.on("line", (line) => {
  const trimmed = line.trim();
  if (!trimmed) return;
  try {
    handleMessage(JSON.parse(trimmed));
  } catch {
    sendError(null, -32700, "Parse error");
  }
});
