# LogiMaster – Architecture, Research & Standards Documentation

> **Core Philosophy**: *"Learn the Knowledge – Practice the Skills – Simulate the Business – Prove Your Competency."*

---

## 1. Phase 1 Analysis: OneNetLab Reference Benchmark

During Phase 1, the live publicly accessible experience at `https://onenetlab.com/` was inspected strictly within unauthenticated public routes (zero login bypass, zero proprietary code/text copying). The architectural patterns adapted natively to Logistics & Supply Chain Education in **LogiMaster** include:

| Pattern Observed | Native LogiMaster Logistics Adaptation |
| :--- | :--- |
| Domain-native visual metaphors (T568B cable roadmap, 19" rack category sidebar) | **Multimodal Supply Chain Transit Spine** (`Level 0 → Level 6` transit nodes on Roadmaps) + **3-Term Textbook Library** (`Kỳ 1 → Kỳ 3`) + operational simulation consoles |
| Closed-loop pedagogy (`Theory ↔ Lab ↔ Exam ↔ Automated Remediation`) | Every Lesson links to a live **3-Pane Operational Lab** & micro-quiz; Post-Exam analytics rank **Labs & Lessons to Practice** by wrong-answer frequency |
| 3-Pane Lab Workspace with segmented objective bar & state-diff grading | Left brief + clickable segmented objective bar (`0/N`) + collapsible contract/tariff/ASN tables + **Expected vs. Actual State Diff** auto-grader + progressive hints + telemetry |
| Custom Practice Session Builder + Distractor Explanations | Filterable by Domain, Difficulty, **Wrong-Answer Drill**, and **Due-for-Review** queue; explanations detail both why the right answer works and why distractors fail |
| Bilingual `VI \| EN` toggle + Light/Dark switch + Exam AI Lockdown | Instant `VI \| EN` UI & terminology switching across lessons/questions; **LogiAI Tutor** strictly locks out during active `SIMULATION` exam attempts |
| Resume Learning banner (`Đang học dở`) | Dashboard hero banner linking straight back to the learner's latest unfinished lesson, lab, or active exam |

*Login-gated note*: Paid/account-only resources on OneNetLab (full PDF reader, extended 504-question English bank, cross-device progress sync, daily AI quota) were respected and not bypassed.

---

## 2. Verified International & Vietnam Authoritative Standards Matrix

### 2.1. International Certifications & Regulatory Bodies

1. **FIATA Diploma in Freight Forwarding (FDFF) — 15 Minimum Standards Modules**
   - Source: [FIATA Minimum Standards](https://fiata.org/what-we-do/vocational-training/) (locally delivered in Vietnam by VLA / VLI – Vietnam Logistics Research and Development Institute).
   - Modules:
     1. `FDFF-M01` Introduction to Freight Forwarding
     2. `FDFF-M02` Sea / Maritime Transport
     3. `FDFF-M03` Maritime Containers
     4. `FDFF-M04` Road Transport
     5. `FDFF-M05` Rail Transport
     6. `FDFF-M06` Inland Waterway Transport
     7. `FDFF-M07` Air Transport
     8. `FDFF-M08` Multimodal Transport
     9. `FDFF-M09` Customs Procedures
     10. `FDFF-M10` Transport Insurance
     11. `FDFF-M11` Dangerous Goods
     12. `FDFF-M12` Logistics and Supply Chain Management
     13. `FDFF-M13` Safety and Security
     14. `FDFF-M14` Information Technology & Digital Operations in Freight Forwarding
     15. `FDFF-M15` Sustainability in the Freight Industry
2. **FIATA Higher Diploma in Supply Chain Management (FHDSCM) — 8 Modules**
   - `FHD-M01` Introduction to SCM · `FHD-M02` Global Marketing Management · `FHD-M03` Production & Operations Management · `FHD-M04` Global Purchasing Management · `FHD-M05` International Transport Management · `FHD-M06` Financial Management · `FHD-M07` Contract Management · `FHD-M08` Final Project / Research Assignment.
3. **ASCM / APICS (`CSCP`, `CPIM`, `CLTD`)**
   - Source: [ASCM Official Certifications](https://www.ascm.org/learning-development/certifications-credentials/)
   - Verified format (all 3): **150 MCQs** (130 scored + 20 pretest), **210 minutes (3.5 hours)**, scaled **200–350 (pass: 300)**, computer-based via Pearson VUE / OnVUE, no formal prerequisites.
   - Modules: CSCP (8 modules), CPIM (9 modules), CLTD (9 modules).
4. **IATA Cargo Introductory**
   - Format reference: 100 MCQs, 180 minutes, 60% pass (90% distinction), TACT rules, AWB completion, DGR fundamentals.
5. **CILT International Diploma**
   - Format reference: 4 units (1 mandatory core + electives), 3-hour scenario/essay exam per unit, 50% pass.
6. **ICC Incoterms® 2020 (ICC Publication No. 723E)**
   - 11 rules: 7 Any Mode (`EXW`, `FCA`, `CPT`, `CIP`, `DAP`, `DPU`, `DDP`) + 4 Sea & Inland Waterway (`FAS`, `FOB`, `CFR`, `CIF`).
   - ICC Academy Certificate: 60-minute online exam, ~70–75% pass.
7. **Other Global Standards**:
   - **WCO Harmonized System (HS 2022)** — 7th Edition nomenclature.
   - **WTO Customs Valuation Agreement** — 6 valuation methods.
   - **IMO SOLAS Chapter VI Reg 2 (VGM)** — Mandatory since 01/07/2016; **IMDG Code** for maritime DG.

### 2.2. Vietnam Legal & Institutional Framework (Verified with Effective Dates)

| Authority / Document | Citation & Date | Notes & Operational Scope |
| :--- | :--- | :--- |
| **Cục Hải quan (Bộ Tài chính)** | **Nghị định 29/2025/NĐ-CP** (24/02/2025, hiệu lực 01/03/2025) & **Quyết định 382/QĐ-BTC** (26/02/2025, hiệu lực 01/03/2025) | Sắp xếp lại từ *Tổng cục Hải quan* thành *Cục Hải quan* theo mô hình 3 cấp (Trung ương và các *Chi cục Hải quan khu vực*), vận hành VNACCS/VCIS. |
| **Luật Hải quan** | **Luật số 54/2014/QH13** | Quy định gốc về thủ tục, kiểm tra, giám sát và kiểm soát hải quan. |
| **Thủ tục & Thuế XNK** | **Thông tư 38/2015/TT-BTC** (25/03/2015), sửa đổi bởi **Thông tư 39/2018/TT-BTC** (20/04/2018) | Quy định chi tiết thủ tục hải quan, phân luồng, trị giá tính thuế, C/O và quản lý thuế XNK. |
| **Luật Quản lý ngoại thương** | **Luật số 05/2017/QH14** | Khung pháp lý gốc về hoạt động ngoại thương và xuất xứ hàng hóa. |
| **Hướng dẫn XNK chung** | **Nghị định 69/2018/NĐ-CP** (15/05/2018) | Danh mục cấm XNK, giấy phép, tạm nhập tái xuất, gia công, quá cảnh. |
| **Xuất xứ hàng hóa (C/O)** | **Nghị định 31/2018/NĐ-CP** (08/03/2018) | Bộ Công Thương quản lý, nộp hồ sơ điện tử qua `ecosys.gov.vn` / `co.moit.gov.vn`. |
| **Bộ Xây dựng & Hàng hải** | **Bộ luật Hàng hải 2015 (95/2015/QH13)**; hợp nhất quản lý vận tải & hạ tầng từ 2025 | Quy hoạch cảng biển, hạ tầng vận tải đa phương thức và dịch vụ logistics. |
| **Hiệp hội Ngành nghề** | **VLA** (`vla.com.vn`), **VALOMA** (`valoma.vn`) | Đào tạo, phát triển nhân lực và đối thoại chính sách logistics Việt Nam. |

> **Important Compliance Notice**: All legal citations carry an update date and reminder to re-verify live amendments on official government portals (`chinhphu.vn`, `customs.gov.vn`, `moit.gov.vn`) prior to real-world declarations.

---

## 3. Technical Architecture & Database Portability

- **Framework**: Next.js 15.2.4 (App Router), React 19, TypeScript 5.7, Tailwind CSS 3.4.
- **Database**: Prisma ORM **v6.5.0** with **SQLite (`file:./dev.db`)** for zero-friction local execution (PostgreSQL & Docker are not installed in this dev workspace). Every enum-like column is stored as portable `String` and structured arrays/objects as JSON strings so moving to **PostgreSQL** in production only requires updating `provider = "postgresql"` and `DATABASE_URL` in `prisma/schema.prisma`.
- **Security & RBAC**: `bcryptjs` password hashing + `jose` HS256 JWT stored in `HttpOnly`, `SameSite=Lax` cookie (`logimaster_token`). Role guards enforce `LEARNER`, `INSTRUCTOR`, and `ADMIN` permissions across pages and `/api/admin/*`.
- **Separation of Content & UI**: All roadmaps, courses, 10-part lessons, labs, case studies, questions, exams, and certification modules live cleanly in `prisma/seed-data/*.ts` and are queried dynamically from SQLite via Prisma.

### 3.1. Entity Relationship Overview (18 Core Models)
- **Identity & Gamification**: `User` 1—N `UserBadge`
- **Career Roadmaps**: `Roadmap` 1—N `RoadmapStage` (Levels 0–6 linked by slugs to Lessons, Labs, Cases, Exams, Certs)
- **Curriculum & Retention**: `Course` 1—N `Chapter` 1—N `Lesson`; `Lesson` 1—N `LessonProgress`, `LessonNote`, `LessonBookmark`; `User` 1—N `FlashcardReview`
- **Certifications**: `Certification` (JSON modules & prep roadmaps linked to exams)
- **Practical Labs**: `Lab` 1—N `LabSubmission`
- **Case Studies**: `CaseStudy` 1—N `CaseAttempt`
- **Assessment Engine**: `Question` N—M `Exam` (via `ExamQuestion`); `Exam` 1—N `ExamAttempt` (also supports custom practice attempts where `examId` is `null`)
- **Community**: `CommunityPost` 1—N `CommunityComment`

### 3.2. Sitemap (App Routes)
- Public: `/`, `/login`, `/register`
- Learner App: `/dashboard`, `/roadmaps`, `/roadmaps/[slug]`, `/courses`, `/courses/[slug]`, `/courses/review`, `/lessons/[slug]`, `/certifications`, `/certifications/[slug]`, `/labs`, `/labs/[slug]`, `/cases`, `/cases/[slug]`, `/exams`, `/exams/[slug]`, `/exams/attempts/[attemptId]/take`, `/exams/attempts/[attemptId]`, `/tools`, `/analytics`, `/community`, `/assistant`, `/profile`
- Staff CMS: `/admin` (`ADMIN` & `INSTRUCTOR` only)

---

## 4. Mandatory Training Disclaimers

1. **Certifications**: LogiMaster is an independent training & simulation platform. It does **not** issue official FIATA, IATA, ASCM/APICS, CILT, or ICC certificates. Platform-authored practice exams are clearly labeled when official proprietary exam blueprints are restricted.
2. **Customs Clearance Lab**: All HS codes, duty rates, valuation figures, and VNACCS-like declaration forms are simulated training exercises only and do **not** transmit live declarations to Vietnam Customs.
