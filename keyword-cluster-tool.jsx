import { useState, useRef } from "react";

const SAMPLE_KEYWORDS = `ai automation tools
best ai automation software
how to automate workflows with ai
ai workflow automation tutorial
top rated ai automation platforms
automate repetitive tasks with ai
ai automation pricing
buy ai automation software
free trial ai automation
what is ai automation
ai automation vs manual workflows
best tools for business automation
how to use zapier with ai
n8n ai automation guide
make.com ai automation tutorial
ai automation for small business
ai automation software review
zapier alternatives for ai
ai automation use cases
what is workflow automation
ai tools for content creation
best ai writing tools
automate content with ai
ai content automation review
how to automate social media with ai
ai social media scheduling tools
best ai for marketing automation
ai email automation tools
how to set up ai email sequences
ai crm automation
best ai crm tools
salesforce ai automation
hubspot ai features review
ai automation course
learn ai automation online
ai automation certification
best ai automation training
how to start with ai automation
ai automation for beginners
ai automation ROI
cost of ai automation
ai automation pricing plans
enterprise ai automation
ai automation for enterprises
large scale ai automation solutions`;

const INTENT_COLORS = {
  Informational: { bg: "#0d2137", border: "#1a4a7a", text: "#60a5fa", dot: "#3b82f6" },
  Commercial: { bg: "#1a1200", border: "#4a3200", text: "#fbbf24", dot: "#f59e0b" },
  Transactional: { bg: "#0d1f0d", border: "#1a4a1a", text: "#4ade80", dot: "#22c55e" },
  Mixed: { bg: "#1f0d1a", border: "#4a1a3a", text: "#f472b6", dot: "#ec4899" },
  Navigational: { bg: "#1a0d0d", border: "#4a1a1a", text: "#f87171", dot: "#ef4444" },
};

const ANGLE_ICONS = {
  "Pillar Page": "◈",
  "Step-by-Step Guide": "▤",
  "Comparison Table": "⊟",
  "Product/Pricing Page": "◎",
  "Listicle / Roundup": "≡",
  "Tutorial / How-To": "▶",
  "Review Post": "★",
  "Landing Page": "◆",
};

export default function KeywordClusterTool() {
  const [keywords, setKeywords] = useState("");
  const [threshold, setThreshold] = useState(0.75);
  const [clusters, setClusters] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [sortCol, setSortCol] = useState(null);
  const [sortDir, setSortDir] = useState("asc");
  const [filterIntent, setFilterIntent] = useState("All");
  const [statusMsg, setStatusMsg] = useState("");
  const tableRef = useRef(null);

  const intentFilters = ["All", "Informational", "Commercial", "Transactional", "Mixed", "Navigational"];

  async function runAnalysis() {
    const raw = keywords.trim();
    if (!raw) { setError("Paste at least a few keywords to get started."); return; }
    setError(""); setClusters(null); setLoading(true);
    setStatusMsg("Cleaning & deduplicating keywords...");

    const thresholdLabel = threshold >= 0.85 ? "narrow/niche" : threshold >= 0.75 ? "balanced" : "broad";

    const prompt = `You are an expert SEO strategist and keyword clustering engine. A user has pasted the following raw keyword list for analysis.

KEYWORD LIST:
${raw}

SIMILARITY THRESHOLD SETTING: ${threshold} (${thresholdLabel} clustering — ${threshold >= 0.85 ? "keep clusters tight and specific" : threshold >= 0.75 ? "balanced grouping" : "allow broader topic grouping"})

YOUR TASK:
1. Remove exact duplicates and near-duplicates
2. Group keywords semantically by shared topic AND search intent (not just word matching)
3. For each cluster, identify the best head term (highest-volume representative keyword)
4. Tag intent: Informational, Commercial, Transactional, Navigational, or Mixed
5. Flag Mixed intent clusters clearly
6. Suggest a specific content angle per cluster

Return ONLY a valid JSON array. No markdown, no explanation, no backticks. Just raw JSON.

Format:
[
  {
    "cluster_name": "Short topic label (3-5 words)",
    "primary_keyword": "the head term",
    "intent": "Informational|Commercial|Transactional|Navigational|Mixed",
    "mixed_flag": true|false,
    "keywords": ["kw1", "kw2", "kw3"],
    "content_angle": "Pillar Page|Step-by-Step Guide|Comparison Table|Product/Pricing Page|Listicle / Roundup|Tutorial / How-To|Review Post|Landing Page",
    "priority": "High|Medium|Low",
    "notes": "One sentence editorial note or split recommendation if mixed"
  }
]

Rules:
- Every keyword from the input must appear in exactly one cluster
- Mixed intent clusters MUST have mixed_flag: true and a split recommendation in notes
- Use the similarity threshold to decide cluster granularity
- Priority: High = large cluster + commercial/transactional intent, Medium = informational with clear audience, Low = small or navigational
- Return 4-10 clusters depending on keyword diversity`;

    try {
      setStatusMsg("Running semantic clustering via Claude...");
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          messages: [{ role: "user", content: prompt }],
        }),
      });
      const data = await res.json();
      const raw_text = data.content?.map(b => b.text || "").join("").trim();
      const clean = raw_text.replace(/```json|```/g, "").trim();
      const parsed = JSON.parse(clean);
      setStatusMsg("");
      setClusters(parsed);
    } catch (e) {
      setError("Clustering failed. Check your keyword list and try again.");
      setStatusMsg("");
    }
    setLoading(false);
  }

  function handleSort(col) {
    if (sortCol === col) setSortDir(d => d === "asc" ? "desc" : "asc");
    else { setSortCol(col); setSortDir("asc"); }
  }

  function exportCSV() {
    if (!clusters) return;
    const rows = [["Cluster Name","Primary Keyword","Intent","Keywords","Content Angle","Priority","Notes"]];
    clusters.forEach(c => rows.push([
      c.cluster_name, c.primary_keyword, c.intent,
      c.keywords.join(" | "), c.content_angle, c.priority, c.notes
    ]));
    const csv = rows.map(r => r.map(v => `"${String(v).replace(/"/g,'""')}"`).join(",")).join("\n");
    const a = document.createElement("a");
    a.href = "data:text/csv;charset=utf-8," + encodeURIComponent(csv);
    a.download = "keyword-clusters.csv";
    a.click();
  }

  let displayed = clusters ? [...clusters] : [];
  if (filterIntent !== "All") displayed = displayed.filter(c => c.intent === filterIntent);
  if (sortCol) {
    displayed.sort((a, b) => {
      const va = a[sortCol] || ""; const vb = b[sortCol] || "";
      return sortDir === "asc" ? va.localeCompare(vb) : vb.localeCompare(va);
    });
  }

  const totalKw = clusters ? clusters.reduce((s, c) => s + c.keywords.length, 0) : 0;
  const intentCounts = clusters ? clusters.reduce((acc, c) => { acc[c.intent] = (acc[c.intent]||0)+1; return acc; }, {}) : {};

  return (
    <div style={{ minHeight: "100vh", background: "#080c10", color: "#e2e8f0", fontFamily: "'IBM Plex Mono', 'Fira Code', monospace", padding: "0" }}>
      <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@300;400;500;600&family=IBM+Plex+Sans:wght@300;400;500;600&display=swap" rel="stylesheet" />

      {/* Header */}
      <div style={{ borderBottom: "1px solid #1e2d40", padding: "1.25rem 2rem", display: "flex", alignItems: "center", justifyContent: "space-between", background: "#060a0e" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#3b82f6", boxShadow: "0 0 8px #3b82f6" }} />
          <span style={{ fontSize: 13, fontWeight: 600, letterSpacing: "0.12em", color: "#94a3b8", textTransform: "uppercase" }}>Cluster.AI</span>
          <span style={{ fontSize: 11, color: "#334155", letterSpacing: "0.05em" }}>// keyword intelligence engine</span>
        </div>
        <div style={{ fontSize: 11, color: "#334155" }}>v1.0.0 — AI Automation Community</div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "260px 1fr", minHeight: "calc(100vh - 53px)" }}>

        {/* Sidebar */}
        <div style={{ borderRight: "1px solid #1e2d40", padding: "1.5rem", background: "#060a0e", display: "flex", flexDirection: "column", gap: "1.5rem" }}>
          <div>
            <div style={{ fontSize: 10, letterSpacing: "0.15em", color: "#475569", textTransform: "uppercase", marginBottom: "0.75rem" }}>// config</div>
            <div style={{ marginBottom: "1.25rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.5rem" }}>
                <span style={{ fontSize: 12, color: "#94a3b8" }}>Similarity Threshold</span>
                <span style={{ fontSize: 13, fontWeight: 600, color: "#3b82f6" }}>{threshold}</span>
              </div>
              <input type="range" min="0.5" max="0.95" step="0.05" value={threshold}
                onChange={e => setThreshold(parseFloat(e.target.value))}
                style={{ width: "100%", accentColor: "#3b82f6", cursor: "pointer" }} />
              <div style={{ display: "flex", justifyContent: "space-between", marginTop: "4px" }}>
                <span style={{ fontSize: 10, color: "#334155" }}>broad</span>
                <span style={{ fontSize: 10, color: "#334155" }}>tight</span>
              </div>
              <div style={{ marginTop: "0.5rem", padding: "6px 10px", background: "#0d1520", border: "1px solid #1e2d40", borderRadius: 4, fontSize: 11, color: "#64748b" }}>
                {threshold >= 0.85 ? "Narrow niche — tight clusters" : threshold >= 0.75 ? "Balanced — recommended" : "Broad topics — loose grouping"}
              </div>
            </div>

            <button onClick={runAnalysis} disabled={loading}
              style={{ width: "100%", padding: "10px", background: loading ? "#1e2d40" : "#1d4ed8", border: "none", borderRadius: 6, color: loading ? "#475569" : "#fff", fontSize: 13, fontWeight: 600, cursor: loading ? "default" : "pointer", letterSpacing: "0.05em", transition: "background 0.2s" }}>
              {loading ? "▸ Analyzing..." : "▸ Run Analysis"}
            </button>
          </div>

          {clusters && (
            <>
              <div>
                <div style={{ fontSize: 10, letterSpacing: "0.15em", color: "#475569", textTransform: "uppercase", marginBottom: "0.75rem" }}>// summary</div>
                {[
                  ["Clusters", clusters.length],
                  ["Keywords", totalKw],
                  ["Mixed Intent", clusters.filter(c => c.mixed_flag).length],
                  ["High Priority", clusters.filter(c => c.priority === "High").length],
                ].map(([label, val]) => (
                  <div key={label} style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", borderBottom: "1px solid #0f1e2e" }}>
                    <span style={{ fontSize: 12, color: "#64748b" }}>{label}</span>
                    <span style={{ fontSize: 13, fontWeight: 600, color: "#e2e8f0" }}>{val}</span>
                  </div>
                ))}
              </div>

              <div>
                <div style={{ fontSize: 10, letterSpacing: "0.15em", color: "#475569", textTransform: "uppercase", marginBottom: "0.75rem" }}>// filter intent</div>
                {intentFilters.map(f => {
                  const active = filterIntent === f;
                  const col = INTENT_COLORS[f];
                  return (
                    <div key={f} onClick={() => setFilterIntent(f)}
                      style={{ padding: "5px 8px", marginBottom: 4, borderRadius: 4, cursor: "pointer", fontSize: 12, display: "flex", justifyContent: "space-between", alignItems: "center", background: active ? (col?.bg || "#1e2d40") : "transparent", border: `1px solid ${active ? (col?.border || "#334155") : "transparent"}`, color: active ? (col?.text || "#e2e8f0") : "#64748b", transition: "all 0.15s" }}>
                      <span>{f}</span>
                      {f !== "All" && intentCounts[f] && <span style={{ fontSize: 10, opacity: 0.7 }}>{intentCounts[f]}</span>}
                    </div>
                  );
                })}
              </div>

              <button onClick={exportCSV}
                style={{ padding: "8px", background: "transparent", border: "1px solid #1e2d40", borderRadius: 6, color: "#64748b", fontSize: 12, cursor: "pointer", letterSpacing: "0.05em" }}>
                ↓ Export CSV
              </button>
            </>
          )}
        </div>

        {/* Main */}
        <div style={{ padding: "1.5rem 2rem", overflowX: "auto" }}>
          {!clusters && (
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.5rem", marginBottom: "1.5rem" }}>
              <div>
                <div style={{ fontSize: 10, letterSpacing: "0.15em", color: "#475569", textTransform: "uppercase", marginBottom: "0.75rem" }}>// paste keyword list</div>
                <textarea value={keywords} onChange={e => setKeywords(e.target.value)}
                  placeholder={"ai automation tools\nbest ai automation software\nhow to automate workflows\n..."}
                  style={{ width: "100%", height: 280, background: "#060a0e", border: "1px solid #1e2d40", borderRadius: 6, color: "#94a3b8", fontFamily: "'IBM Plex Mono', monospace", fontSize: 12, padding: "12px", resize: "vertical", outline: "none", lineHeight: 1.7 }} />
                {error && <div style={{ marginTop: 8, fontSize: 12, color: "#f87171" }}>{error}</div>}
                {statusMsg && <div style={{ marginTop: 8, fontSize: 12, color: "#3b82f6" }}>▸ {statusMsg}</div>}
                <div style={{ marginTop: 8, display: "flex", gap: 8 }}>
                  <button onClick={() => setKeywords(SAMPLE_KEYWORDS)}
                    style={{ fontSize: 11, color: "#475569", background: "transparent", border: "1px solid #1e2d40", borderRadius: 4, padding: "4px 10px", cursor: "pointer" }}>
                    Load sample keywords
                  </button>
                  <button onClick={() => setKeywords("")}
                    style={{ fontSize: 11, color: "#475569", background: "transparent", border: "1px solid #1e2d40", borderRadius: 4, padding: "4px 10px", cursor: "pointer" }}>
                    Clear
                  </button>
                </div>
              </div>
              <div>
                <div style={{ fontSize: 10, letterSpacing: "0.15em", color: "#475569", textTransform: "uppercase", marginBottom: "0.75rem" }}>// how it works</div>
                <div style={{ background: "#060a0e", border: "1px solid #1e2d40", borderRadius: 6, padding: "1rem" }}>
                  {[
                    ["01", "Paste", "One keyword per line. Volume + difficulty optional."],
                    ["02", "Cluster", "Semantic grouping by topic and search intent."],
                    ["03", "Review", "Head terms, intent tags, content angles assigned."],
                    ["04", "Export", "CSV download or push to Notion/Airtable."],
                  ].map(([n, title, desc]) => (
                    <div key={n} style={{ display: "flex", gap: 12, marginBottom: "1rem", alignItems: "flex-start" }}>
                      <div style={{ fontSize: 10, color: "#1d4ed8", fontWeight: 700, minWidth: 20 }}>{n}</div>
                      <div>
                        <div style={{ fontSize: 12, fontWeight: 600, color: "#94a3b8", marginBottom: 2 }}>{title}</div>
                        <div style={{ fontSize: 11, color: "#475569", lineHeight: 1.5 }}>{desc}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {clusters && (
            <>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
                <div style={{ fontSize: 10, letterSpacing: "0.15em", color: "#475569", textTransform: "uppercase" }}>
                  // {displayed.length} cluster{displayed.length !== 1 ? "s" : ""} {filterIntent !== "All" ? `— ${filterIntent}` : ""}
                </div>
                <button onClick={() => { setClusters(null); setKeywords(""); }}
                  style={{ fontSize: 11, color: "#475569", background: "transparent", border: "1px solid #1e2d40", borderRadius: 4, padding: "4px 10px", cursor: "pointer" }}>
                  ← New analysis
                </button>
              </div>

              <div style={{ overflowX: "auto" }}>
                <table ref={tableRef} style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
                  <thead>
                    <tr style={{ borderBottom: "1px solid #1e2d40" }}>
                      {[["cluster_name","Cluster"], ["primary_keyword","Head Term"], ["intent","Intent"], ["content_angle","Content Angle"], ["priority","Priority"]].map(([key, label]) => (
                        <th key={key} onClick={() => handleSort(key)}
                          style={{ padding: "8px 12px", textAlign: "left", fontSize: 10, letterSpacing: "0.1em", color: sortCol === key ? "#3b82f6" : "#475569", textTransform: "uppercase", cursor: "pointer", whiteSpace: "nowrap", userSelect: "none", fontFamily: "'IBM Plex Mono', monospace" }}>
                          {label} {sortCol === key ? (sortDir === "asc" ? "↑" : "↓") : ""}
                        </th>
                      ))}
                      <th style={{ padding: "8px 12px", textAlign: "left", fontSize: 10, letterSpacing: "0.1em", color: "#475569", textTransform: "uppercase", fontFamily: "'IBM Plex Mono', monospace" }}>Keywords</th>
                      <th style={{ padding: "8px 12px", textAlign: "left", fontSize: 10, letterSpacing: "0.1em", color: "#475569", textTransform: "uppercase", fontFamily: "'IBM Plex Mono', monospace" }}>Notes</th>
                    </tr>
                  </thead>
                  <tbody>
                    {displayed.map((c, i) => {
                      const ic = INTENT_COLORS[c.intent] || INTENT_COLORS["Mixed"];
                      const prioColor = c.priority === "High" ? "#4ade80" : c.priority === "Medium" ? "#fbbf24" : "#64748b";
                      const angleIcon = ANGLE_ICONS[c.content_angle] || "◈";
                      return (
                        <tr key={i} style={{ borderBottom: "1px solid #0f1e2e", transition: "background 0.1s" }}
                          onMouseEnter={e => e.currentTarget.style.background = "#0d1520"}
                          onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                          <td style={{ padding: "10px 12px", verticalAlign: "top" }}>
                            <div style={{ fontWeight: 600, color: "#e2e8f0", marginBottom: 2 }}>{c.cluster_name}</div>
                            {c.mixed_flag && <div style={{ fontSize: 10, color: "#f472b6", letterSpacing: "0.05em" }}>⚠ SPLIT RECOMMENDED</div>}
                          </td>
                          <td style={{ padding: "10px 12px", verticalAlign: "top" }}>
                            <code style={{ fontSize: 12, color: "#60a5fa", background: "#0d1f3a", padding: "2px 6px", borderRadius: 3 }}>{c.primary_keyword}</code>
                          </td>
                          <td style={{ padding: "10px 12px", verticalAlign: "top" }}>
                            <span style={{ display: "inline-flex", alignItems: "center", gap: 6, background: ic.bg, border: `1px solid ${ic.border}`, borderRadius: 4, padding: "3px 8px" }}>
                              <span style={{ width: 6, height: 6, borderRadius: "50%", background: ic.dot, flexShrink: 0 }} />
                              <span style={{ fontSize: 11, color: ic.text, fontWeight: 500 }}>{c.intent}</span>
                            </span>
                          </td>
                          <td style={{ padding: "10px 12px", verticalAlign: "top", whiteSpace: "nowrap" }}>
                            <span style={{ fontSize: 11, color: "#94a3b8" }}>{angleIcon} {c.content_angle}</span>
                          </td>
                          <td style={{ padding: "10px 12px", verticalAlign: "top", textAlign: "center" }}>
                            <span style={{ fontSize: 11, fontWeight: 700, color: prioColor }}>{c.priority}</span>
                          </td>
                          <td style={{ padding: "10px 12px", verticalAlign: "top", maxWidth: 280 }}>
                            <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
                              {c.keywords.map((kw, ki) => (
                                <span key={ki} style={{ fontSize: 10, background: "#0d1520", border: "1px solid #1e2d40", borderRadius: 3, padding: "2px 6px", color: "#64748b", lineHeight: 1.4 }}>{kw}</span>
                              ))}
                            </div>
                          </td>
                          <td style={{ padding: "10px 12px", verticalAlign: "top", maxWidth: 200 }}>
                            <span style={{ fontSize: 11, color: "#475569", lineHeight: 1.5 }}>{c.notes}</span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {loading && (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "4rem", gap: "1rem" }}>
              <div style={{ display: "flex", gap: 6 }}>
                {[0,1,2].map(i => (
                  <div key={i} style={{ width: 8, height: 8, borderRadius: "50%", background: "#1d4ed8", animation: `pulse 1.2s ease-in-out ${i*0.2}s infinite` }} />
                ))}
              </div>
              <div style={{ fontSize: 12, color: "#475569", letterSpacing: "0.05em" }}>{statusMsg}</div>
              <style>{`@keyframes pulse { 0%,100%{opacity:0.2;transform:scale(0.8)} 50%{opacity:1;transform:scale(1)} }`}</style>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

