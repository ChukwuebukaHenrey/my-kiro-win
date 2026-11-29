# Submission — Kiroween 2026

Text for the submission form, plus the demo video script. Items marked **[you]** need the builder's decision before submitting.

## Form text

**Category:** Skeleton Crew. **Bonus:** Best Student Project: Skeleton Crew (the builder is currently enrolled; proof such as a student email, LinkedIn, year/degree and school may be requested). **[you]** Social Blitz and/or Blog, only if those posts are published during the Submission Period.

**Problem.** AI coding agents can generate interactive learning and promo activities quickly, but the output can contain structural errors: branches that point nowhere, loops that trap players, invalid answer references, unsafe links.

**What it is.** DREAME is an open-source toolkit for structured playable activities. Activities are JSON manifests. A validator checks them before playback, a pure runtime plays them, and an accessible React renderer shows them. Activity types are plugins that developers can add. Each app is a static site with no accounts, no analytics and no application backend for storing activities. Kiro development instructions (specs, steering, hooks and a custom agent config) ship in `.kiro/`.

**What the checks do.** The toolkit checks activity definitions against documented structural and supported semantic rules before playback. These checks catch specified errors, such as missing references or prohibited cycles. They do not establish factual accuracy, accessibility, the correctness of custom code, or that every possible interaction behaves as intended. Property-based tests provide evidence for the properties tested; they are not a universal proof of correctness.

**Prior art.** H5P with Lumi (extensible, offline, exportable), Twine (branching stories), Genially, and Optimove Minigames (AI-generated marketing games through MCP) already cover parts of this space.

**Hypothesis.** A small, inspectable toolkit with explicit validation and Kiro-specific workflows makes structured playable applications easier to build and maintain. Not yet compared with other tools; claimed as a hypothesis only.

**Landing site** (https://dreame-three.vercel.app/): what DREAME is, how it works, and links to both apps.

**App 1 — Shop Challenge** (https://my-kiro-win-shop-challenge.vercel.app/): for small online sellers. Shoppers build a gift bundle under a budget and an occasion, get a suggestion, and contact the seller on WhatsApp or Telegram.

**App 2 — Practice Path** (https://my-kiro-win-practice-path.vercel.app/): for tutors. Learners answer, read why, missed questions come back in a review round, and learners can send their result to the tutor. Progress stays on the device. The "Check an activity" page (`/check`) shows the validator at work: paste or break a manifest, see each error with its JSON path and line, fix it, then play it.

**How the template works.** Node-type registry, strict precompiled schemas, a staged graph validator, a pure seeded reducer, shared accessible views, property-based tests, and `pnpm create-app <name>`, which made a third app (quiz-sprint) in 1.4 s with three printed hand edits and one unprinted test edit (see KIRO_LOG.md).

**Testing instructions.** Open any of the three URLs; no login is needed. Demo activities are at `/play/demo/shop-gift-bundle` and `/play/demo/practice-fractions`. For the checker: open `/check` in Practice Path, press "Load a broken example", then "Check".

**Kiro.** Built with Kiro specs, steering, four agent hooks, MCP (Context7) and fast-check property tests from 18 to 27 Nov 2026. Later work (the visual pass, the Check page, the rest of create-app, the custom agent config and the docs) was done in Claude Code because Kiro credits ran low; the README section "How Kiro and other agents were used" lists each part and KIRO_LOG.md marks each entry. The `activity-author` custom agent config is in `.kiro/agents/` but has not been run in Kiro, because no Kiro credits were left. Its instructions were run once by a Claude Code sub-agent as a stand-in, which wrote `activities/practice-photosynthesis.json` (validated and fact-checked by hand).

**Pre-existing work.** None beyond the open-source packages listed in ASSETS.md.

## Demo video script (under 3 minutes)

Record at 1280×720 or larger, browser zoom 125%, no music with copyright. Times are targets.

| Time | Screen | Narration (claims only in the §0 / §0a wording) |
|---|---|---|
| 0:00–0:20 | Title card, then the README "The problem" paragraph | "AI coding agents can generate interactive learning and promo activities quickly, but the output can contain structural errors: branches that point nowhere, loops that trap players, invalid answer references, unsafe links. DREAME checks activity definitions before anyone plays them." |
| 0:20–0:50 | Shop Challenge: landing → play the gift bundle → pick items under the budget → suggestion → contact buttons | "Shop Challenge is for small online sellers. A shopper builds a bundle under a budget, gets a suggestion, and messages the seller. No sign-up and no tracking." |
| 0:50–1:20 | Practice Path: play the fractions lesson, miss one question, read the explanation, see it again in the review round, then the summary | "Practice Path is for tutors. Learners answer, read why, and every question they missed comes back in a review round. Progress stays on this device." |
| 1:20–2:15 | Practice Path → "Check an activity". Press "Load a broken example" (answer key), then Check: "1 error found", the path `/nodes/2/config/correctOptionId`, line 94. Press "Show in editor": `"zz"` is selected. Type `"a"` over it, press Check: "No errors found". Then load the loop example and Check: `dag/cycle`, with the cycle listed. | "Both apps play JSON manifests. Here is one an agent got wrong: the answer key names an option that does not exist. The checker names the rule, the exact JSON path and the line. Show in editor takes me there. I fix it, check again, and it passes. A loop that would trap learners is caught the same way. These checks catch specified errors, such as missing references or prohibited cycles. They do not establish factual accuracy." |
| 2:15–2:35 | Press "Play this activity" and answer the first question | "Once it passes, I can play it straight away, in the same player the app uses." |
| 2:35–2:55 | Terminal: `pnpm create-app quiz-sprint` output (22 files), then `.kiro/specs`, `.kiro/steering`, `.kiro/hooks` in the file tree | "New apps start from a scaffold. The toolkit was built spec-first with Kiro: specs, steering rules, hooks that validate every manifest on save, and property-based tests. The README says which parts were built with Kiro and which with another agent." |
| 2:55–3:00 | End card: repo URL, both app URLs, MIT | — |

Shots to capture beforehand: the `/check` flow twice (in case of a mis-click), and one Android clip of Practice Path if time allows.
