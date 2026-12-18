/*
 * Stick & Circle — Hangul syllable decomposition helper
 *
 * Works in browsers (window.StickCircleDecompose) and Node.js
 * (const { decomposeSyllable } = require("./decompose.js")).
 *
 * The shape descriptions are a teaching model: Hangul letters are described
 * as combinations of straight sticks and the circle ㅇ. Sound hints are
 * bridges for beginners, not a complete account of Korean phonology.
 */
(function (root, factory) {
  "use strict";
  var api = factory();
  if (typeof module === "object" && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.StickCircleDecompose = api;
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  var S_BASE = 0xac00;
  var L_COUNT = 19;
  var V_COUNT = 21;
  var T_COUNT = 28;
  var N_COUNT = V_COUNT * T_COUNT;
  var S_COUNT = L_COUNT * N_COUNT;

  var INITIALS = [
    "ㄱ", "ㄲ", "ㄴ", "ㄷ", "ㄸ", "ㄹ", "ㅁ", "ㅂ", "ㅃ", "ㅅ",
    "ㅆ", "ㅇ", "ㅈ", "ㅉ", "ㅊ", "ㅋ", "ㅌ", "ㅍ", "ㅎ"
  ];
  var MEDIALS = [
    "ㅏ", "ㅐ", "ㅑ", "ㅒ", "ㅓ", "ㅔ", "ㅕ", "ㅖ", "ㅗ", "ㅘ",
    "ㅙ", "ㅚ", "ㅛ", "ㅜ", "ㅝ", "ㅞ", "ㅟ", "ㅠ", "ㅡ", "ㅢ", "ㅣ"
  ];
  var FINALS = [
    "", "ㄱ", "ㄲ", "ㄳ", "ㄴ", "ㄵ", "ㄶ", "ㄷ", "ㄹ", "ㄺ",
    "ㄻ", "ㄼ", "ㄽ", "ㄾ", "ㄿ", "ㅀ", "ㅁ", "ㅂ", "ㅄ", "ㅅ",
    "ㅆ", "ㅇ", "ㅈ", "ㅊ", "ㅋ", "ㅌ", "ㅍ", "ㅎ"
  ];

  var INITIAL_ROMANIZATION = [
    "g", "kk", "n", "d", "tt", "r", "m", "b", "pp", "s",
    "ss", "", "j", "jj", "ch", "k", "t", "p", "h"
  ];
  var MEDIAL_ROMANIZATION = [
    "a", "ae", "ya", "yae", "eo", "e", "yeo", "ye", "o", "wa",
    "wae", "oe", "yo", "u", "wo", "we", "wi", "yu", "eu", "ui", "i"
  ];
  // Representative final sounds only. Liaison and other contextual changes
  // are deliberately left to a fuller pronunciation lesson.
  var FINAL_ROMANIZATION = [
    "", "k", "k", "k", "n", "n", "n", "t", "l", "k",
    "m", "l", "l", "l", "p", "l", "m", "p", "p", "t",
    "t", "ng", "t", "t", "k", "t", "p", "t"
  ];

  var CONSONANT_SHAPES = {
    "ㄱ": {
      primitives: ["stick", "stick"],
      parts: ["horizontal stick", "vertical stick"],
      description: "A horizontal stick bends down into a vertical stick."
    },
    "ㄲ": {
      primitives: ["stick", "stick", "stick", "stick"],
      parts: ["ㄱ", "ㄱ"],
      description: "Two ㄱ shapes side by side: the doubled, tense form."
    },
    "ㄴ": {
      primitives: ["stick", "stick"],
      parts: ["vertical stick", "horizontal stick"],
      description: "A vertical stick bends right into a horizontal stick."
    },
    "ㄷ": {
      primitives: ["stick", "stick", "stick"],
      parts: ["horizontal stick", "vertical stick", "horizontal stick"],
      description: "Horizontal, vertical, then horizontal sticks make an open corner shape."
    },
    "ㄸ": {
      primitives: ["stick", "stick", "stick", "stick", "stick", "stick"],
      parts: ["ㄷ", "ㄷ"],
      description: "Two ㄷ shapes side by side: the doubled, tense form."
    },
    "ㄹ": {
      primitives: ["stick", "stick", "stick", "stick", "stick"],
      parts: ["winding stick path"],
      description: "One winding path of straight sticks turns right, down, left, down, and right."
    },
    "ㅁ": {
      primitives: ["stick", "stick", "stick", "stick"],
      parts: ["vertical stick", "horizontal stick", "vertical stick", "horizontal stick"],
      description: "Four sticks close into a box."
    },
    "ㅂ": {
      primitives: ["stick", "stick", "stick", "stick"],
      parts: ["vertical stick", "vertical stick", "horizontal stick", "horizontal stick"],
      description: "Two vertical sticks are joined by horizontal sticks."
    },
    "ㅃ": {
      primitives: ["stick", "stick", "stick", "stick", "stick", "stick", "stick", "stick"],
      parts: ["ㅂ", "ㅂ"],
      description: "Two ㅂ shapes side by side: the doubled, tense form."
    },
    "ㅅ": {
      primitives: ["stick", "stick"],
      parts: ["slanted stick", "slanted stick"],
      description: "Two slanted sticks meet at the top like a roof."
    },
    "ㅆ": {
      primitives: ["stick", "stick", "stick", "stick"],
      parts: ["ㅅ", "ㅅ"],
      description: "Two ㅅ shapes side by side: the doubled, tense form."
    },
    "ㅇ": {
      primitives: ["circle"],
      parts: ["circle"],
      description: "The circle itself. At the start of a syllable it is a silent placeholder; at the bottom it sounds like -ng."
    },
    "ㅈ": {
      primitives: ["stick", "stick", "stick"],
      parts: ["horizontal stick", "slanted stick", "slanted stick"],
      description: "A horizontal stick sits above two slanted sticks."
    },
    "ㅉ": {
      primitives: ["stick", "stick", "stick", "stick", "stick", "stick"],
      parts: ["ㅈ", "ㅈ"],
      description: "Two ㅈ shapes side by side: the doubled, tense form."
    },
    "ㅊ": {
      primitives: ["stick", "stick", "stick", "stick"],
      parts: ["short vertical stick", "horizontal stick", "slanted stick", "slanted stick"],
      description: "ㅈ with one extra short stick on top."
    },
    "ㅋ": {
      primitives: ["stick", "stick", "stick"],
      parts: ["ㄱ", "middle horizontal stick"],
      description: "ㄱ with one extra horizontal stick through the middle."
    },
    "ㅌ": {
      primitives: ["stick", "stick", "stick", "stick"],
      parts: ["ㄷ", "middle horizontal stick"],
      description: "ㄷ with one extra horizontal stick through the middle."
    },
    "ㅍ": {
      primitives: ["stick", "stick", "stick", "stick"],
      parts: ["horizontal stick", "vertical stick", "vertical stick", "horizontal stick"],
      description: "Horizontal sticks above and below, joined by two vertical sticks."
    },
    "ㅎ": {
      primitives: ["stick", "stick", "circle"],
      parts: ["short vertical stick", "horizontal stick", "circle"],
      description: "A short stick and a horizontal stick sit above the circle."
    },
    "ㄳ": { primitives: ["stick", "stick", "stick", "stick"], parts: ["ㄱ", "ㅅ"], description: "A bottom cluster made from ㄱ and ㅅ." },
    "ㄵ": { primitives: ["stick", "stick", "stick", "stick", "stick"], parts: ["ㄴ", "ㅈ"], description: "A bottom cluster made from ㄴ and ㅈ." },
    "ㄶ": { primitives: ["stick", "stick", "stick", "stick", "circle"], parts: ["ㄴ", "ㅎ"], description: "A bottom cluster made from ㄴ and ㅎ." },
    "ㄺ": { primitives: ["stick", "stick", "stick", "stick", "stick", "stick", "stick"], parts: ["ㄹ", "ㄱ"], description: "A bottom cluster made from ㄹ and ㄱ." },
    "ㄻ": { primitives: ["stick", "stick", "stick", "stick", "stick", "stick", "stick", "stick", "stick"], parts: ["ㄹ", "ㅁ"], description: "A bottom cluster made from ㄹ and ㅁ." },
    "ㄼ": { primitives: ["stick", "stick", "stick", "stick", "stick", "stick", "stick", "stick", "stick"], parts: ["ㄹ", "ㅂ"], description: "A bottom cluster made from ㄹ and ㅂ." },
    "ㄽ": { primitives: ["stick", "stick", "stick", "stick", "stick", "stick", "stick"], parts: ["ㄹ", "ㅅ"], description: "A bottom cluster made from ㄹ and ㅅ." },
    "ㄾ": { primitives: ["stick", "stick", "stick", "stick", "stick", "stick", "stick", "stick", "stick"], parts: ["ㄹ", "ㅌ"], description: "A bottom cluster made from ㄹ and ㅌ." },
    "ㄿ": { primitives: ["stick", "stick", "stick", "stick", "stick", "stick", "stick", "stick", "stick"], parts: ["ㄹ", "ㅍ"], description: "A bottom cluster made from ㄹ and ㅍ." },
    "ㅀ": { primitives: ["stick", "stick", "stick", "stick", "stick", "stick", "stick", "circle"], parts: ["ㄹ", "ㅎ"], description: "A bottom cluster made from ㄹ and ㅎ." },
    "ㅄ": { primitives: ["stick", "stick", "stick", "stick", "stick", "stick"], parts: ["ㅂ", "ㅅ"], description: "A bottom cluster made from ㅂ and ㅅ." }
  };

  var VOWEL_SHAPES = {
    "ㅏ": { direction: "right", layout: "vertical", parts: ["vertical stick", "short stick to the right"], description: "A vertical stick with a short stick pointing right." },
    "ㅐ": { direction: "right", layout: "vertical", parts: ["ㅏ", "vertical stick"], description: "ㅏ with another vertical stick: ㅏ + ㅣ." },
    "ㅑ": { direction: "right", layout: "vertical", parts: ["vertical stick", "two short sticks to the right"], description: "Like ㅏ, but with two short sticks pointing right." },
    "ㅒ": { direction: "right", layout: "vertical", parts: ["ㅑ", "vertical stick"], description: "ㅑ with another vertical stick: ㅑ + ㅣ." },
    "ㅓ": { direction: "left", layout: "vertical", parts: ["short stick to the left", "vertical stick"], description: "A vertical stick with a short stick pointing left." },
    "ㅔ": { direction: "left", layout: "vertical", parts: ["ㅓ", "vertical stick"], description: "ㅓ with another vertical stick: ㅓ + ㅣ." },
    "ㅕ": { direction: "left", layout: "vertical", parts: ["two short sticks to the left", "vertical stick"], description: "Like ㅓ, but with two short sticks pointing left." },
    "ㅖ": { direction: "left", layout: "vertical", parts: ["ㅕ", "vertical stick"], description: "ㅕ with another vertical stick: ㅕ + ㅣ." },
    "ㅗ": { direction: "up", layout: "horizontal", parts: ["short stick up", "horizontal stick"], description: "A horizontal stick with a short stick pointing up." },
    "ㅘ": { direction: "up-right", layout: "mixed", parts: ["ㅗ", "ㅏ"], description: "A combined vowel: ㅗ + ㅏ." },
    "ㅙ": { direction: "up-right", layout: "mixed", parts: ["ㅗ", "ㅐ"], description: "A combined vowel: ㅗ + ㅐ." },
    "ㅚ": { direction: "up-right", layout: "mixed", parts: ["ㅗ", "ㅣ"], description: "A combined vowel: ㅗ + ㅣ." },
    "ㅛ": { direction: "up", layout: "horizontal", parts: ["two short sticks up", "horizontal stick"], description: "Like ㅗ, but with two short sticks pointing up." },
    "ㅜ": { direction: "down", layout: "horizontal", parts: ["horizontal stick", "short stick down"], description: "A horizontal stick with a short stick pointing down." },
    "ㅝ": { direction: "down-left", layout: "mixed", parts: ["ㅜ", "ㅓ"], description: "A combined vowel: ㅜ + ㅓ." },
    "ㅞ": { direction: "down-left", layout: "mixed", parts: ["ㅜ", "ㅔ"], description: "A combined vowel: ㅜ + ㅔ." },
    "ㅟ": { direction: "down-right", layout: "mixed", parts: ["ㅜ", "ㅣ"], description: "A combined vowel: ㅜ + ㅣ." },
    "ㅠ": { direction: "down", layout: "horizontal", parts: ["horizontal stick", "two short sticks down"], description: "Like ㅜ, but with two short sticks pointing down." },
    "ㅡ": { direction: "flat", layout: "horizontal", parts: ["horizontal stick"], description: "One flat horizontal stick." },
    "ㅢ": { direction: "flat-right", layout: "mixed", parts: ["ㅡ", "ㅣ"], description: "A combined vowel: ㅡ + ㅣ." },
    "ㅣ": { direction: "vertical", layout: "vertical", parts: ["vertical stick"], description: "One vertical stick: the stick itself." }
  };

  function cloneShape(shape) {
    return {
      primitives: shape.primitives.slice(),
      parts: shape.parts.slice(),
      description: shape.description
    };
  }

  function isHangulSyllable(value) {
    if (typeof value !== "string" || Array.from(value).length !== 1) return false;
    var code = value.codePointAt(0);
    return code >= S_BASE && code < S_BASE + S_COUNT;
  }

  function composeSyllable(initial, medial, final) {
    var l = typeof initial === "number" ? initial : INITIALS.indexOf(initial);
    var v = typeof medial === "number" ? medial : MEDIALS.indexOf(medial);
    var t = final === undefined || final === null || final === ""
      ? 0
      : (typeof final === "number" ? final : FINALS.indexOf(final));
    if (l < 0 || l >= L_COUNT) throw new RangeError("Unknown initial consonant: " + initial);
    if (v < 0 || v >= V_COUNT) throw new RangeError("Unknown medial vowel: " + medial);
    if (t < 0 || t >= T_COUNT) throw new RangeError("Unknown final consonant: " + final);
    return String.fromCodePoint(S_BASE + (l * V_COUNT + v) * T_COUNT + t);
  }

  function bridgeSyllable(initialIndex, medialIndex) {
    return {
      initialWithEu: composeSyllable(initialIndex, MEDIALS.indexOf("ㅡ"), 0),
      vowelAlone: composeSyllable(INITIALS.indexOf("ㅇ"), medialIndex, 0)
    };
  }

  function decomposeSyllable(syllable, options) {
    options = options || {};
    if (!isHangulSyllable(syllable)) {
      if (options.throwOnInvalid) {
        throw new TypeError("Expected one precomposed Hangul syllable, got: " + String(syllable));
      }
      return null;
    }

    var codePoint = syllable.codePointAt(0);
    var offset = codePoint - S_BASE;
    var initialIndex = Math.floor(offset / N_COUNT);
    var medialIndex = Math.floor((offset % N_COUNT) / T_COUNT);
    var finalIndex = offset % T_COUNT;
    var initial = INITIALS[initialIndex];
    var medial = MEDIALS[medialIndex];
    var final = FINALS[finalIndex];
    var vowelShape = VOWEL_SHAPES[medial];
    var bridge = bridgeSyllable(initialIndex, medialIndex);
    var romanization = INITIAL_ROMANIZATION[initialIndex] +
      MEDIAL_ROMANIZATION[medialIndex] +
      FINAL_ROMANIZATION[finalIndex];

    var result = {
      syllable: syllable,
      codePoint: "U+" + codePoint.toString(16).toUpperCase().padStart(4, "0"),
      romanizationHint: romanization,
      layout: vowelShape.layout,
      initial: {
        role: "initial",
        jamo: initial,
        index: initialIndex,
        position: vowelShape.layout === "horizontal" ? "top" : "left",
        romanizationHint: INITIAL_ROMANIZATION[initialIndex],
        silent: initial === "ㅇ",
        shape: cloneShape(CONSONANT_SHAPES[initial])
      },
      medial: {
        role: "medial",
        jamo: medial,
        index: medialIndex,
        position: vowelShape.layout === "vertical" ? "right" : (vowelShape.layout === "horizontal" ? "below-initial" : "right-and-below"),
        direction: vowelShape.direction,
        romanizationHint: MEDIAL_ROMANIZATION[medialIndex],
        shape: {
          primitives: medial === "ㅣ" || medial === "ㅡ" ? ["stick"] : ["stick", "stick"],
          parts: vowelShape.parts.slice(),
          description: vowelShape.description
        }
      },
      final: final ? {
        role: "final",
        jamo: final,
        index: finalIndex,
        position: "bottom",
        romanizationHint: FINAL_ROMANIZATION[finalIndex],
        shape: cloneShape(CONSONANT_SHAPES[final])
      } : null,
      bridge: {
        initialWithEu: bridge.initialWithEu,
        vowelAlone: bridge.vowelAlone,
        pattern: bridge.initialWithEu + " + " + bridge.vowelAlone + " → " + composeSyllable(initialIndex, medialIndex, 0),
        note: "The ㅡ in the first bridge syllable is a temporary sound handle. Fade it out; do not keep pronouncing an extra ㅡ."
      },
      teachingPrompt: "Build " + syllable + " from " + initial + " + " + medial +
        (final ? " + bottom " + final : "") +
        ". Say " + bridge.initialWithEu + " + " + bridge.vowelAlone +
        ", then blend them into " + composeSyllable(initialIndex, medialIndex, 0) +
        (final ? " and close it with bottom " + final + "." : ".")
    };

    return result;
  }

  function decomposeText(text, options) {
    options = options || {};
    return Array.from(String(text == null ? "" : text))
      .filter(isHangulSyllable)
      .map(function (syllable) { return decomposeSyllable(syllable, options); });
  }

  function seededRandom(seed) {
    var state = (Number(seed) || 1) >>> 0;
    return function () {
      state = (state * 1664525 + 1013904223) >>> 0;
      return state / 4294967296;
    };
  }

  function pick(list, random) {
    return list[Math.floor(random() * list.length)];
  }

  function generateExamples(options) {
    options = options || {};
    var count = Math.max(1, Math.min(100, Number(options.count) || 8));
    var random = seededRandom(options.seed == null ? 20261218 : options.seed);
    var initials = options.initials && options.initials.length
      ? options.initials.filter(function (jamo) { return INITIALS.indexOf(jamo) >= 0; })
      : ["ㄱ", "ㄴ", "ㄷ", "ㄹ", "ㅁ", "ㅂ", "ㅅ", "ㅇ", "ㅈ", "ㅎ"];
    var medials = options.medials && options.medials.length
      ? options.medials.filter(function (jamo) { return MEDIALS.indexOf(jamo) >= 0; })
      : ["ㅏ", "ㅓ", "ㅗ", "ㅜ", "ㅡ", "ㅣ"];
    var finals = options.includeFinal
      ? (options.finals && options.finals.length
        ? options.finals.filter(function (jamo) { return FINALS.indexOf(jamo) > 0; })
        : ["ㄱ", "ㄴ", "ㄹ", "ㅁ", "ㅂ", "ㅇ"])
      : [""];
    if (!initials.length) throw new RangeError("No valid initials supplied.");
    if (!medials.length) throw new RangeError("No valid medials supplied.");
    if (!finals.length) throw new RangeError("No valid finals supplied.");

    var seen = Object.create(null);
    var examples = [];
    var attempts = 0;
    while (examples.length < count && attempts < count * 100) {
      attempts += 1;
      var syllable = composeSyllable(pick(initials, random), pick(medials, random), pick(finals, random));
      if (seen[syllable]) continue;
      seen[syllable] = true;
      examples.push(decomposeSyllable(syllable));
    }
    return examples;
  }

  return {
    version: "1.0.0",
    INITIALS: INITIALS.slice(),
    MEDIALS: MEDIALS.slice(),
    FINALS: FINALS.slice(),
    isHangulSyllable: isHangulSyllable,
    composeSyllable: composeSyllable,
    decomposeSyllable: decomposeSyllable,
    decomposeText: decomposeText,
    generateExamples: generateExamples
  };
});
