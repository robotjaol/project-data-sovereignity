# PT AQUAVERA NUSANTARA — FACTORY

**Graph-Native Industrial & Enterprise Data Sovereignty Platform**

An interactive 2D reference blueprint, executive decision studio, and cross-divisional training platform for **PT Aquavera Nusantara** (bottled drinking water / AMDK manufacturing). It unifies **964 canonical entities** (963 descendants under `ROOT-FACTORY`), **2,094 semantic lineage edges**, and **137 cross-divisional forensic scenarios** across **Shop Floor**, **Top Floor**, and **Business** into one navigable graph.

![FACTORY overview canvas in light mode showing the root node and three primary territories](docs/screenshots/01-overview-light.png)

---

## Why You Need This Website

Modern factories rarely fail from a lack of data—they fail because **every division stores a different version of the truth**. Paper shift logs disagree with PLC historians, lab readings lag behind inline probes, and ERP cost models drift from real energy and scrap behavior.

**This website helps:**

- **Plant Directors & Executives** see end-to-end operational risk across OT, governance, and commercial ecosystems in one view—and walk straight into board meetings with a 6-slide presentation deck and printable decision brief.
- **QA/QC & Food Safety Teams** trace ozone drift, turbidity excursions, lab vs. inline probe collisions, and lot-to-customer recall paths before defects escape the dock.
- **Maintenance & Reliability Engineers** visualize sensor-to-asset dependencies, single points of failure (SPOF), and multi-hop outage blast radii before approving downtime or capex.
- **IT/OT & Data Governance Leads** expose timestamp skew, manual Excel overrides, ingestion latency bottlenecks, and schema conflicts across PLCs, SCADA, LIMS, and ERP.
- **Finance, PPIC & Supply Chain Managers** link water recovery, blow-molding scrap, utility tariffs, supplier lots, and 3PL OTIF penalties back to verified operational evidence.
- **New & Cross-Functional Managers** train on realistic industrial trade-offs using interactive quizzes, annotated entity cards, and bilingual UI navigation (`EN` / `ID`).

---

## Key Features

### 1. Three-Territory Canonical Knowledge Graph
- Explore a lean, non-duplicated canonical ontology from `ROOT-FACTORY` across **SHOP FLOOR DIVISION** (373 entities), **TOP FLOOR** (378 entities), and **BUSINESS** (209 entities).
- Switch between **Branch**, **Radial**, and **Force** layouts, filter by **Territory Lens** (`All 3`, `SF`, `TF`, `BIZ`), step depth incrementally (`Collapse -1` / `Expand +1`), and toggle **Cross-Zone Data Flow** links (`TF ⇄ SF`, `SF ⇄ BIZ`, `TF ⇄ BIZ`).
- Includes semantic zoom (revealing owner/classification metadata as you zoom in), quick keyword/ID filtering inside **Layers**, inline **Show All / Filter** controls for large groups, and a live minimap that shifts automatically when the inspector panel opens.
- Supports **Light** and **Dark** (*Space-Black Obsidian Studio*) themes persisted in `localStorage`.

### 2. Telemetry Alerts, Latency & SPOF Heatmap Overlay
- Color-code the entire graph—including collapsed parent territories and division groups via bottom-up subtree roll-up—by:
  - **Alerts**: Normalized 30-day telemetry alert frequency (`alerts/30d`).
  - **Latency**: Ingestion and reconciliation lag from fast PLC polling (`ms`) to slow manual/ERP syncs (`s lag`).
  - **SPOF**: Structural single-point-of-failure criticality across dependencies and scenario exposure.
- Syncs card borders, status labels, the floating scale bar, and minimap dots in real time.

### 3. Ontology Sovereignty Fusion Engine & Remediation Tracker
- Automatically synthesizes all **137 cross-divisional scenarios** to surface **12 systemic cascades**, **8 truth collisions**, ranked **SPOF blind-spots**, and an interactive **Multi-Case Combiner**.
- Track every truth collision directly inside the modal with persistent status (**Open / Assigned / Mitigated**), owner name, and due date stored in `localStorage`.
- One-click jump from any finding straight to its source node on the graph canvas.

### 4. What-If Ripple Simulator
- Trigger deterministic multi-hop BFS blast-radius simulations on any machine, sensor, policy, or supplier using four fault scenarios: **Sensor Drift**, **Asset Outage**, **Policy Breach**, and **Supplier Fault**.
- Tune **Severity** and **Wave Hops**, inspect attenuated wave scores (`H0` → `H3`), review zone impact totals (`SF` / `TF` / `BIZ` / `Cases`), and watch the pulsing crimson origin ring highlight the active fault on the canvas.

### 5. Executive Decision Briefs & Printable Reports
- Generate board-ready **Executive Decision Briefs** from either the Fusion Engine or a live Ripple Simulation.
- Export immediately via **Print / PDF** (dedicated `@media print` layout), **Markdown (`.md`)**, or **JSON (`.json`)** evidence packs.

### 6. Slide-by-Slide Boardroom Presentation Mode
- Launch a full-screen 6-slide executive deck directly from the top bar (`Present` icon or **Synthesize → Boardroom Presentation**).
- Navigate effortlessly with `←`, `→`, `Space`, or `Esc`.

### 7. Manager Sovereignty Quiz & Node Annotations
- Practice cross-divisional governance decisions with an interactive quiz generated live from truth collisions, SPOFs, and scenarios—tracking accuracy, streak, and mastery tier in `localStorage`.
- Save persistent **Manager Notes** on any entity inside the node inspector; annotated cards display a subtle indicator dot directly on the canvas.

### 8. Responsive Desktop & Mobile Workspace + Bilingual Chrome
- Compact mobile header drawer (`< md`), thumb-friendly dock controls, and full `EN | ID` UI chrome toggle (keeping canonical technical graph labels in English).
- Six one-click **Executive Storyboards** inside **Explore** jump directly to curated factory views.

---

## Feature Screenshots

### Overview Graph (Light Mode)
Root `FACTORY` branching cleanly into `BUSINESS`, `SHOP FLOOR DIVISION`, and `TOP FLOOR` with floating frosted-glass navigation, breadcrumbs, and live minimap.

![Overview light mode](docs/screenshots/01-overview-light.png)

### Dark Mode & Telemetry Alerts Heatmap
Expanded hierarchy with deterministic bottom-up subtree roll-up surfacing **Critical** (`Water Treatment`, `Filling & Packaging`, `QC & Laboratories`), **Elevated**, and **Nominal** branches alongside cross-zone flow arcs and a heatmap-synced minimap.

![Dark mode alerts heatmap](docs/screenshots/02-darkmode-heatmap-alerts.png)

### Latency Severity Heatmap & View Popover
Inspect ingestion/reconciliation lag across OT, LIMS, Governance, and Commercial domains using the unified **View** popover (`Layout`, `Territory Lens`, `Heatmap Overlay`, `Canvas Overlays`).

![Latency heatmap popover](docs/screenshots/03-heatmap-latency-popover.png)

### What-If Ripple Simulator
Simulated **Asset Outage** on `RO-02` propagating across **409 impacted nodes** with `100/100` exposure score, pulsing origin ring, wave badges (`H0` / `H1`), and per-zone impact breakdown.

![What-If Ripple Simulator](docs/screenshots/04-ripple-simulator.png)

### Ontology Sovereignty Fusion Engine & Remediation Tracker
Cross-divisional forensic synthesis exposing truth collisions with one-click source inspection and persistent **Open / Assigned / Mitigated** remediation tracking.

![Sovereignty Fusion modal with remediation tracker](docs/screenshots/05-fusion-tracker.png)

### Printable Executive Decision Brief
Boardroom-ready report summarizing KPIs, unaligned truth collisions, and recommended actions with **Print / PDF**, **MD**, and **JSON** exports.

![Executive Decision Brief modal](docs/screenshots/06-executive-brief.png)

### Manager Sovereignty Training Quiz
Live multiple-choice training built from the factory's actual truth collisions and governance scenarios with persistent mastery stats.

![Manager Sovereignty Quiz](docs/screenshots/07-training-quiz.png)

### Boardroom Presentation Mode
Full-screen 6-slide dark executive deck built for live leadership briefings.

![Boardroom Presentation deck](docs/screenshots/08-boardroom-deck.png)

### Mobile Responsive Layout
Adaptive header, compact search/theme/menu controls, and thumb-friendly bottom dock at `390×844`.

![Mobile responsive layout](docs/screenshots/09-mobile-responsive.png)

---

## Keyboard Shortcuts

| Shortcut | Action |
| --- | --- |
| `Cmd+K` / `Ctrl+K` | Open entity & natural-language search |
| `F` | Fit entire visible graph to viewport |
| `R` | Reset view to `FACTORY` root |
| `←` / `→` / `Space` | Previous / next slide in Boardroom Presentation |
| `Esc` | Close active modal, popover, or presentation deck |

*(Open the in-app **Keyboard Shortcuts** dialog from the keyboard icon in the top bar for the full list.)*

---

## Architecture & Tech Stack

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4 (`@custom-variant dark`), D3 (`d3`), Lucide Icons (`lucide-react`).
- **Core Engines (`src/engine/`)**:
  - `sovereigntyFusion.ts` — Multi-case clustering, truth collision detection, SPOF ranking, and evidence synthesis.
  - `rippleSimulator.ts` — Deterministic multi-hop BFS blast-radius propagation and executive storyboard presets.
  - `heatmapMetrics.ts` — Deterministic alert frequency, latency severity, and SPOF scoring with bottom-up subtree roll-up.
  - `quizEngine.ts` — Live training question builder and mastery tier scoring.
- **Persistence (`src/utils/storage.ts`)**: Browser `localStorage` only (stores theme preference, node notes, truth-collision remediation status/owner/due date, and quiz mastery stats). No backend, authentication, or cloud database is required.
- **Dataset Note**: All factory metrics, alert frequencies, latency values, and forensic scenario figures are deterministic seeded reference data (`SIM-2026.1-SEED`) designed for architecture blueprinting, governance workshops, and manager training—they are **not** connected to live plant PLCs or production SCADA systems.

---

## Local Development & Verification

```bash
# Install dependencies
npm install

# Start the development server (http://localhost:3000)
npm run dev

# Type-check with TypeScript
npm run lint

# Build for production
npm run build

# Run the deterministic engine & graph integrity test suite
npx tsx --test src/engine/graphEngine.test.ts
```
