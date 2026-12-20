// Speed and quality checks (spec section 09). Lighthouse simulates a mid-range phone on slow 4G.
// Run `pnpm build` first. Reports stay in .lighthouseci and are never uploaded publicly.
const origin = "http://localhost:3100";
const score = ["error", { minScore: 0.95, aggregationMethod: "median-run" }];

const common = {
  // Only a warning: this score depends on how busy the computer is, and the same page can vary by
  // 20 points. The steady measures below, and the JavaScript limit in e2e, fail the check.
  "categories:performance": ["warn", score[1]],
  "categories:accessibility": score,
  "categories:best-practices": score,
  "largest-contentful-paint": ["error", { maxNumericValue: 2000, aggregationMethod: "median-run" }],
  "cumulative-layout-shift": ["error", { maxNumericValue: 0.05, aggregationMethod: "median-run" }],
};

module.exports = {
  ci: {
    collect: {
      startServerCommand: "pnpm exec next start --port 3100",
      startServerReadyPattern: "Ready in",
      url: [`${origin}/bn`, `${origin}/en`, `${origin}/bn/sign-in`],
      numberOfRuns: 3,
    },
    assert: {
      assertMatrix: [
        {
          matchingUrlPattern: "/(bn|en)$",
          assertions: { ...common, "categories:seo": score },
        },
        // Sign-in is hidden from search engines on purpose, so it has no SEO check.
        { matchingUrlPattern: "/sign-in$", assertions: common },
      ],
    },
    upload: { target: "filesystem", outputDir: ".lighthouseci/reports" },
  },
};
