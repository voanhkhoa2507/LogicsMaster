# LogiMaster v2 — Product Audit, Design System & Simulation Architecture

> **Living Product**: https://logics-master.web.app/  
> **Direction**: *Logistics Operations Control Tower + Professional Learning Platform + Interactive Technical Atlas*  
> **Date**: 2026-12-30

---

## 1. Live & Codebase Product Audit

### 1.1. Features Preserved 100% (Non-Regression Inventory)
- **Authentication & RBAC**: Firebase Authentication (`Email/Password`) + Firestore `users/{uid}` profiles (`LEARNER`, `INSTRUCTOR`, `ADMIN`) + RBAC `firestore.rules`.
- **Dashboard & Gamification**: XP, Level progression, Learning Streak, Weekly Study Goal, Competency Radar & Study Trend charts, Badges, Resume-in-progress actions.
- **Learning Roadmaps (19 Roadmaps)**: 8 Core (L0–L6) + 11 Specialized, career recommender wizard, roadmap selection persisted in Firestore.
- **Courses & Lessons (10 Courses · 14 10-Section Lessons)**: International Std vs Vietnam Practice (with update dates) vs Extended Insights, bilingual EN–VI terminology, SM-2 Flashcards, Bookmarks, Personal Notes, Inline Quiz, References.
- **Certification Center (8 Certs)**: FIATA Diploma (15 modules), FIATA Higher Diploma SCM (8 modules), IATA Cargo, ASCM CSCP/CPIM/CLTD, CILT, ICC Incoterms® 2020 with transparent independent-training disclaimers.
- **Exam Center (42 Bilingual Questions · 10 Formats · 6 Exams)**: Custom Practice Builder, Simulation Mode timer, reload-safe auto-save, LogiAI lockdown during active Simulation Exam, auto-grading, weakness-to-lab remediation.
- **Tools & Calculators (6 Calculators)**: CBM, Chargeable Weight, Air Freight TACT, Container Loading, Landed Cost, Freight Cost.
- **Community, LogiAI Assistant, Profile & Admin CMS** (User role management, Exam config, Course/Question creation, Case manual grading, UTF-8 CSV Export).

### 1.2. Critical UX & Pedagogical Gaps Identified
1. **Labs are Form-Only (`LabWorkspaceClient.tsx`)**:
   - Learners only see an email + form inputs. There is no interactive end-to-end **Swimlane Process Map**, no visual distinction between **Physical Flow**, **Information/Document Flow**, and **Financial Flow**, no playable simulation stepping, no inline disruption handling, and no clickable field context or "Xem mô phỏng ví dụ" walkthrough.
2. **Cases Lack Real Branching & Consequence Simulation (`CaseStudyClient.tsx`)**:
   - Choices are static radio buttons. Selecting Feeder vs Next Vessel vs Switch Carrier in `CASE-FF-01` (Blank Sailing) does not mutate the process map, ETD/ETA, Freight Cost, Transshipment flag, L/C compliance status, or Customer Satisfaction in real time.
3. **Enterprise 3PL Capstone (`LAB-CAP-01`) Is Not a Control Tower**:
   - Currently 5 flat numeric/select inputs instead of an integrated multi-department Control Tower (`Sales`, `Pricing`, `Operations`, `Documentation`, `Warehouse & Trucking`, `Customs`, `Destination Agent`, `Finance`) with live cross-department state coupling (cost/revenue/margin, ETD/ETA, VGM, Document Validation).
4. **Visual Monotony & Generic Template Signals**:
   - Identical navy-to-teal gradient hero banners repeated across 7 pages.
   - Uniform rounded white cards (`rounded-xl shadow-soft`) on every screen instead of purpose-built layouts per module.
   - Minor polish bugs: raw Markdown markers (`**`, `###`) visible in `/assistant`; truncated quick-fill button labels (`"Học"`, `"Giảng"`, `"Quản"`) on `/login`.

---

## 2. Real-World UI/UX Reference Synthesis

*(Note: Mobbin MCP returned a paid-plan requirement — `Mobbin MCP requires a paid plan. Upgrade at https://mobbin.com/pricing` — so design synthesis draws from verified real-world SaaS references: **Flexport / Project44 Control Tower**, **Linear & Stripe Operational UI**, **SaaSFrame Logistics Patterns**, and **shadcn/ui Blocks**.)*

| Reference Product / Source | Adopted Pattern for LogiMaster |
|---|---|
| **Flexport / Project44 Control Tower** | Tri-pane Operations Console, Dual-layer Planned vs. Actual shipment milestone timeline, Exception-first Playbook cards with live ETA/Cost/Risk delta badges, Contextual Slide-over Inspection Drawer. |
| **Linear / Stripe Operational UI** | Hairline `1px` borders + surface elevation ladder instead of heavy drop shadows; restrained status pills (tinted bg + hairline border); `Inter` + `IBM Plex Mono` with strict `tabular-nums` for shipment IDs, weights, costs, and timestamps. |
| **SaaSFrame & Cargonix Patterns** | High-density sortable operational tables, mode/layer toggles (Physical / Information / Financial), live department switcher tabs in Control Tower. |
| **shadcn/ui Blocks** | Grouped App Shell sidebar navigation, accessible Tabs, Slide-over Inspector Drawers, compact Timeline & Data Table primitives, `Ctrl+K` / `⌘K` Command Quick-Jump Menu. |

---

## 3. LogiMaster Design System ("Maritime Control Tower & Technical Atlas")

### 3.1. Brand Identity & Color Tokens
- **Primary Brand Signature**: **Maritime Petrol Teal (`#0E7490` / `#0D9488`)** anchored against **Deep Ink Navy (`#0A1628`)** — consistent brand identity across every module.
- **Light Mode Surface Ladder**:
  - Canvas: `#F6F7F4` (Warm Editorial Off-White)
  - Surface 1 (Panels/Cards): `#FFFFFF` with hairline `#DCE2EA` (`1px solid`)
  - Surface 2 (Inset / Tables / Controls): `#EFF2F5`
- **Dark Mode Surface Ladder (24/7 Control Room)**:
  - Canvas: `#060D17`
  - Surface 1: `#0C1726` with hairline `rgba(148, 163, 184, 0.14)`
  - Surface 2: `#112035`
- **Semantic Flow Tokens (Strict System-Wide Convention)**:
  - **Physical Flow (Hàng hóa / Container / Xe)**: `#0D9488` (Petrol Teal — solid line + moving Shipment Marker)
  - **Information & Document Flow (Booking, SI, B/L, C/O, VNACCS)**: `#2563EB` (Cobalt Blue — dashed animated line)
  - **Financial Flow (Báo giá, Freight, Local Charges, Thanh toán, P&L)**: `#D97706` (Muted Signal Amber — dotted line)
  - **Incident / Exception / Discrepancy**: `#DC2626` (Crimson Alert)

### 3.2. Typography
- **UI & Editorial**: `Inter` (Vietnamese diacritics, tight `-0.015em` headings)
- **Operational & Telemetry Data**: `IBM Plex Mono` (`font-variant-numeric: tabular-nums` enforced on every Shipment ID, Container No., HS Code, Weight, CBM, ETD/ETA, Cost, Margin, XP, Timer).

### 3.3. Module-Specific Layout Differentiation
1. **Home (`/`)**: Editorial Technical Atlas — asymmetric hero on deep ink maritime backdrop with crisp grid pattern + live mini-telemetry preview strip + 3-flow showcase + structured career tracks index.
2. **Dashboard (`/dashboard`)**: Control Tower Overview — flat hairline operational status bar, active resume bar (Lesson / Exam / Saved Simulation Session), 6 tabular-nums KPI tiles, 8-Dimension Competency Radar & Remediation Queue, Career Path tracker, Recent Simulation Activity, Badges.
3. **Learning Page (`/lessons/[slug]`)**: Wide Editorial Reader (`max-w-7xl`) — return-to-simulation sticky banner when opened from a Lab/Case, 10-section structured prose, embedded diagrams, right-hand Terminology/Mindmap/Notes dock.
4. **Lab Workspace (`/labs/[slug]`)**: Full-bleed **3-Zone Operations Console** — Shipment Telemetry Header, Interactive `@xyflow/react` Swimlane Process Map + Playback Controls + Flow Layer Toggles + Node Inspector Drawer + Live Event Log, Hands-On Form Workspace with Field Helpers & "Xem mô phỏng ví dụ" Walkthrough, State-Diff Assessment.
5. **Case Study (`/cases/[slug]`)**: **Incident Command & Branching Decision Room** — Live KPI Delta Strip (ETD/ETA, Cost, L/C Compliance, Risk, Customer Satisfaction) + Reactive React Flow Process Map + Chronological Event Timeline + Branching Decision Tree + Written Analysis + Weighted Rubric Post-Mortem.
6. **Enterprise 3PL Capstone (`/labs/enterprise-3pl-capstone-lab`)**: **Enterprise 3PL Control Tower** — 8-Department Switcher (`Sales`, `Pricing`, `Operations`, `Documentation`, `Warehouse & Trucking`, `Customs`, `Destination Agent`, `Finance`) with live cross-department linked data model + 8-Lane Process Map.
7. **Certification Center (`/certifications`)**: Accredited Exam Board layout — structured syllabus matrix, readiness meters, independent-prep governance notices.

---

## 4. Shared Simulation Engine Architecture

Data-driven, reusable engine (zero hardcoded per-lab diagram components):
- `src/lib/simulation-types.ts`: Strongly typed schema for `SimulationScenario`, `ProcessLane`, `ProcessNodeDef`, `ProcessEdgeDef` (`PHYSICAL` | `INFORMATION` | `FINANCIAL`), `IncidentTrigger`, `BranchOption`, `SimulationState`, `EventLogEntry`, `Competency8D`.
- `src/lib/simulation-engine.ts`: Pure deterministic state reducer (`createInitialSimulationState`, `getVisibleOrderedNodes`, `advanceSimulationStep`, `previousSimulationStep`, `jumpToSimulationNode`, `triggerManualIncident`, `resolveIncidentDecision`, `compute8DCompetency`) + dual persistence (`localStorage` + Firestore `simulationSessions`).
- `src/lib/simulation-scenarios.ts`: 16 authentic, domain-specific Swimlane scenarios (**all 9 Labs** + **all 7 Case Studies**).
- `src/components/simulation/ProcessMapCanvas.tsx`: Custom `@xyflow/react` renderer with swimlane backdrops, custom telemetry nodes, moving Shipment Marker, Physical/Information/Financial layer toggles, Play/Pause/Next/Prev/Speed/Step-by-Step controls, MiniMap, Zoom/Pan, Node Detail Inspector Drawer, Incident Resolution Banner, and Event Log.
