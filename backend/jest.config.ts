import preset from "ts-jest/presets/index.js";

/** @type {import('ts-jest').JestConfigWithTsJest} */
export default {
  ...preset,
  testEnvironment: "node",
  transform: {
    "^.+\\.tsx?$": ["ts-jest", { tsconfig: "tsconfig.json" }],
  },
  testMatch: ["**/tests/**/*.test.ts"],
  forceExit: true,
};
