# Cluster.AI — Keyword Intelligence Engine

> An AI-powered keyword clustering tool built for the AI automation community. Transform raw keyword lists into a semantic content map — eliminating cannibalization and organizing topics by search intent.

![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)
![Built With React](https://img.shields.io/badge/Built%20With-React-61DAFB?logo=react)
![Powered By Claude](https://img.shields.io/badge/Powered%20By-Claude%20AI-blueviolet)

---

## What It Does

Most keyword tools give you a spreadsheet. This gives you a **content strategy**.

Paste any raw keyword list and Cluster.AI will:

- **Deduplicate and clean** noise keywords automatically
- **Group semantically** by topic and search intent — not just word matching
- **Assign a head term** (primary keyword) to each cluster
- **Tag search intent** — Informational, Commercial, Transactional, Navigational, or Mixed
- **Flag mixed-intent clusters** and recommend splits before content assignment
- **Suggest a content angle** per cluster (Pillar Page, Step-by-Step Guide, Comparison Table, etc.)
- **Score priority** so you know where to start
- **Export to CSV** for use in Notion, Airtable, or any CMS

---

## Demo

| Cluster Name | Head Term | Intent | Content Angle | Priority |
|---|---|---|---|---|
| AI Workflow Automation | ai automation tools | Informational | Pillar Page | High |
| AI Automation Software Reviews | best ai automation software | Commercial | Listicle / Roundup | High |
| AI Automation Pricing | ai automation pricing | Transactional | Product/Pricing Page | Medium |
| Getting Started with AI | how to automate workflows | Informational | Step-by-Step Guide | Medium |

---

## Getting Started

### Prerequisites

- Node.js 18+
- An [Anthropic API key](https://console.anthropic.com/)

### Installation

```bash
git clone https://github.com/dcash10181-gh/keyword-cluster-tool.git
cd keyword-cluster-tool
npm install
```

### Configuration

Create a `.env` file in the root directory:

```env
ANTHROPIC_API_KEY=your_api_key_here
```

### Run

```bash
npm run dev
```

Open `http://localhost:3000` in your browser.

---

## Usage

1. **Paste your keyword list** — one keyword per line in the input area. Volume and difficulty columns are optional.
2. **Adjust the similarity threshold** using the sidebar slider:
   - `0.5 – 0.70` → Broad topics, loose grouping
   - `0.75 – 0.80` → Balanced (recommended default)
   - `0.85 – 0.95` → Narrow niche, tight clusters
3. **Click "Run Analysis"** — Claude handles deduplication, embedding, clustering, intent tagging, and scoring.
4. **Review the results table** — sortable by any column, filterable by intent type.
5. **Export** — download as CSV or configure a webhook to push to Notion or Airtable.

---

## Features

| Feature | Details |
|---|---|
| Semantic clustering | Groups by meaning, not string matching |
| Intent classification | Informational / Commercial / Transactional / Navigational / Mixed |
| Mixed-intent flagging | Warns when a cluster needs to be split |
| Content angle suggestions | 8 editorial formats mapped to each cluster |
| Priority scoring | High / Medium / Low based on cluster size and intent |
| Sortable table | Click any column header to sort |
| Intent filtering | Sidebar filter to isolate specific intent types |
| CSV export | One-click download of full cluster map |

---

## Tech Stack

- **Frontend** — React + IBM Plex Mono (monospace terminal aesthetic)
- **AI Engine** — Anthropic Claude (`claude-sonnet-4-20250514`)
- **Clustering Logic** — Semantic prompt engineering with structured JSON output
- **Styling** — Inline CSS with CSS variables for dark mode support

---

## Roadmap

- [ ] SERP overlap clustering mode (cross-reference live ranking URLs)
- [ ] Notion and Airtable webhook push
- [ ] Keyword volume + difficulty CSV import with auto-prioritization
- [ ] Multi-language keyword support
- [ ] Shareable cluster map links

---

## Contributing

Pull requests are welcome. For major changes, please open an issue first to discuss what you'd like to change.

1. Fork the repo
2. Create your feature branch (`git checkout -b feature/your-feature`)
3. Commit your changes (`git commit -m 'feat: add your feature'`)
4. Push to the branch (`git push origin feature/your-feature`)
5. Open a Pull Request

---

## License

[MIT](LICENSE) — free to use, modify, and distribute.

---

## Author

Built by **Duane Cash** — AI engineer, creative technologist, and patent holder across AI, IoT, and AR domains.

- GitHub: [@dcash10181-gh](https://github.com/dcash10181-gh)

---

> *"Clusters are a starting hypothesis. The algorithm finds the signal — you apply the strategy."*
