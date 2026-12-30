import "fast-text-encoding";

type TextEncodingModule = {
  TextDecoder?: typeof globalThis.TextDecoder;
  TextEncoder?: typeof globalThis.TextEncoder;
};

const encoding = require("fast-text-encoding") as TextEncodingModule;
const g = globalThis as typeof globalThis & TextEncodingModule;

if (typeof g.TextDecoder === "undefined" && encoding.TextDecoder) {
  g.TextDecoder = encoding.TextDecoder;
}
if (typeof g.TextEncoder === "undefined" && encoding.TextEncoder) {
  g.TextEncoder = encoding.TextEncoder;
}

require("expo-router/entry");
