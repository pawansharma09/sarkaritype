# SarkariType

Precision typing practice and strict TCS iON exam simulator built for Indian Government Exam typing tests (**SSC CGL DEST**, **SSC CHSL**, and **RRB NTPC**).

## Key Features
- **Practice Mode:** Guided inline typing surface, smooth gliding caret, live WPM & Accuracy counters, synthesized mechanical key clicks, and `Tab` + `Enter` quick restart.
- **Gov Exam Mode (TCS iON Simulator):** Split-screen passage + plain unassisted typing box with spellcheck, autocorrect, autocomplete, copy, paste, and right-click strictly disabled.
  - Presets for **SSC CGL (DEST)** (`15m`, `2,000 KD`, `<= 5%` CPT or `<= 20%` standard), **SSC CHSL** (`10m`, `35 WPM`, `<= 7%`), **RRB NTPC** (`10m`, `300+ words`, 5% exemption + 10-word excess penalty deduction), and **Custom Timers** (`2m`, `5m`, `10m`, `15m`).
  - Granular strictness toggles: Backspace (`Disabled` / `Current Word` / `Allowed`), `No Word Highlight`, `Blind Reveal`, `Manual Scroll Only`, and optional `Exam-Hall Audio`.
- **15 Categorized Passages + Custom Paste:** 350–450 word passages spanning Public Policy, Indian Economy & Budget, Railways & Digital India, Polity, Science & Environment, and Hard Exam Traps.
- **Word-Level Alignment & Diagnostics:** Semi-global word alignment engine classifying Full Mistakes (omitted, substituted, extra) and Half Mistakes (capitalization, punctuation, spacing), interactive diff review, Weak-Keys QWERTY heatmap with 2-minute targeted drills, and local progress analytics.

## Local Development
```bash
npm install
npm run dev
```

## Production Build & Deployment
100% static client-side bundle, ready for zero-config GitHub-to-Vercel deployment (`npm run build` outputs `dist/`).
