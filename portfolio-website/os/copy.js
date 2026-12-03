/* The short layer: one line and three notes per project, condensed from the full bullets in src/content.js. */

export const SHORT = {
  LevelEdge: {
    line: "Price-level forecasting with a public, tamper-evident record of every forecast.",
    notes: [
      "Forecast error down 32% on 4,800 held-out forecasts (Brier 0.185 to 0.126)",
      "Scans 100 US stocks and funds after every close on AWS Lambda",
      "Paper portfolio's worst fall −24% against −33% for 60/40 (2007–2026)",
    ],
  },
  PhishAware: {
    line: "Phishing training that writes role-specific attacks and grades the cues each learner misses.",
    notes: [
      "Whole stack on one 2 GB Graviton instance, defined as one AWS CDK stack",
      "Model shrunk 89×, from 293 MB to 3.3 MB, to fit production",
      "Single sign-on for Okta, Entra ID, Google and Auth0, with OIDC and PKCE built directly",
    ],
  },
  "Derivative Hedging via Reinforcement Learning": {
    title: "RL option hedging",
    line: "Can reinforcement learning out-hedge delta hedging? Across 10,800 episodes, no.",
    notes: [
      "PPO and SAC showed no significant edge over delta hedging",
      "The Whalley-Wilmott band traded 65–87% less in every regime",
      "Every comparison tested with a 10,000-resample paired bootstrap",
    ],
  },
  NURateOn: {
    line: "Live menus, hours and dish rankings for Northeastern's three dining halls.",
    notes: [
      "Keeps loading with no scraper running: one live source, three fallbacks",
      "One vote per dish, from verified @northeastern.edu accounts only",
      "Lead author, and its only maintainer since the semester ended",
    ],
  },
};

export const RESEARCH_SHORT = [
  { match: "Fighting", label: "AI-generated phishing training", venue: "Study · Fall 2026" },
  { match: "Multimodal", label: "Multimodal ML for Parkinson's detection", venue: "Paper in progress" },
  { match: "Artificial", label: "AI coding tools in CS education", venue: "SIGCSE TS 2027 · co-author" },
];
