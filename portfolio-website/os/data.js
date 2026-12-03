/* PhishAware's own library scenarios and cue taxonomy, copied from the product
   (database/init/03-seed.js and src/server/cues.ts in shlok-p07/Phish-Aware). */
export const CUE_LABELS = {
  sender_domain: "Mismatched sender domain",
  mismatched_link: "Suspicious or mismatched link",
  urgency_language: "Urgency or pressure to act fast",
  generic_greeting: "Generic greeting (no personal name)",
  credential_request: "Asks for a password or payment info",
  spelling_grammar: "Spelling or grammar mistakes",
  unexpected_attachment: "Unexpected attachment",
  suspicious_qr: "Suspicious QR code",
};

export const SCENARIOS = [
  {
    isPhish: true, sender: "Accounts Payable <ap@northwlnd.example>",
    subject: "URGENT: wire transfer approval needed today",
    body: "Hi Alex, the CFO needs this wire approved before 3pm. Use the portal below.",
    link: "Approve transfer",
    cues: [
      { type: "urgency_language", explanation: "A same-day deadline pressures you to skip verification." },
      { type: "sender_domain", explanation: "northwlnd.example swaps an i for an l in northwind." },
    ],
  },
  {
    isPhish: true, sender: "Rewards Team <rewards@nw-perks.example>",
    subject: "You've earned a $500 gift card",
    body: "Congratulations! Sign in with your work account to claim your reward.",
    link: "Claim reward",
    cues: [
      { type: "credential_request", explanation: "A gift card never needs your work password." },
      { type: "sender_domain", explanation: "nw-perks.example is not a Northwind domain." },
    ],
  },
  {
    isPhish: true, sender: "IT Service Desk <it-desk@northwind-support.example>",
    subject: "Your mailbox will be suspended",
    body: "Dear user, your mailbox exceeded its quota. Re-validate within 24 hours to avoid suspension.",
    link: "Re-validate mailbox",
    cues: [
      { type: "generic_greeting", explanation: "Real IT messages address you by name." },
      { type: "mismatched_link", explanation: "The link text says northwind.example but points elsewhere." },
    ],
  },
  {
    isPhish: false, sender: "Mona Manager <mona@northwind.example>",
    subject: "Team lunch on Friday",
    body: "Hi team, lunch is at noon on Friday in the 4th-floor kitchen. Reply if you have dietary needs.",
    cues: [],
  },
  {
    isPhish: false, sender: "Expenses <expenses@northwind.example>",
    subject: "Your monthly expense report is ready",
    body: "Your October report is ready to review in the usual expenses portal.",
    cues: [],
  },
];
