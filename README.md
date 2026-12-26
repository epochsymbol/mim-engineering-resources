# MIM Engineering Resources

**Last updated:** 2026-12-26 | **Version:** `0.2.0` ([Changelog](./CHANGELOG.md)) | **Citation:** [`CITATION.cff`](./CITATION.cff)

Open, practical engineering guides, Design for Manufacturing (DFM) checklists, editable SVG schematics, illustrative walkthroughs, RFQ templates, and browser-based engineering tools for **Metal Injection Molding (MIM)** and precision sintered metal components.

Maintained by **[EPOCH SYMBOL](https://www.epochsymbol.com/)** (Suzhou Epoch Symbol Network Technology Co., Ltd.) — a B2B precision metal components export and supply-chain partner in Suzhou, Jiangsu, China, working with partner manufacturing facilities to supply custom MIM, powder metallurgy (PM), secondary-machined, and surface-treated metal parts to overseas OEMs.

---

## Live Interactive Engineering Tools (Free, No Login Required)

| Online Tool | Direct Access URL | Local Source in This Repo |
| :--- | :--- | :--- |
| **Free Engineering Tools Hub** | [https://www.epochsymbol.com/tools/](https://www.epochsymbol.com/tools/) | [`calculators/README.md`](./calculators/README.md) |
| **MIM Design Checklist (28-Item DFM Self-Check)** | [https://www.epochsymbol.com/tools/mim-design-checklist/](https://www.epochsymbol.com/tools/mim-design-checklist/) | [`calculators/mim-design-checklist/`](./calculators/mim-design-checklist/) |
| **MIM vs. CNC Cost Comparison Calculator** | [https://www.epochsymbol.com/tools/mim-vs-cnc-cost-calculator/](https://www.epochsymbol.com/tools/mim-vs-cnc-cost-calculator/) | [`calculators/mim-vs-cnc/`](./calculators/mim-vs-cnc/) |

---

## Repository Technical Navigation

| Directory / File | Resource | Status | Summary |
| :--- | :--- | :---: | :--- |
| [`guides/mim-design-guide.md`](./guides/mim-design-guide.md) | **MIM Design Guide** | Active | Wall thickness, radii, draft, holes/undercuts, sintering support, and realistic tolerances with verified parameter sources. |
| [`checklists/mim-dfm-checklist.md`](./checklists/mim-dfm-checklist.md) | **MIM DFM Checklist** | Active | Pre-tooling review checklist covering geometry, feedstock/material, molding, sintering stability, tolerances, and inspection scope. |
| [`guides/mim-vs-cnc.md`](./guides/mim-vs-cnc.md) | **MIM vs. CNC Machining Guide** | Active | Engineering and cost-structure comparison of MIM, CNC machining, and hybrid MIM + selective CNC workflows. |
| [`templates/mim-rfq-checklist.md`](./templates/mim-rfq-checklist.md) | **MIM RFQ Checklist & Template** | Active | Structured data checklist and copy-paste RFQ template to reduce quotation back-and-forth. |
| [`calculators/`](./calculators/) | **Interactive Browser Tools** | Active | Pure HTML/CSS/JS **MIM Design Checklist** (20/20 unit tests) and **MIM vs. CNC Cost Calculator** (18/18 unit tests; editable demo parameters only). |
| [`diagrams/`](./diagrams/) | **6 Editable SVG Diagrams** | Active | Clean engineering schematics for wall thickness, fillets, draft/ejection, sintering support, cross-holes/undercuts, and illustrative cost curve. |
| [`examples/`](./examples/) | **Illustrative Teaching Examples** | Active | Clearly labeled non-production walkthroughs: 316L smart-lock latch DFM redesign and 6-metric MIM vs. CNC cash-flow example. |
| [`references/`](./references/) | **Standards & Verified Sources** | Active | Live-verified links to MPIF, MIMA (MPIF Standard 35 — 2025), ASTM B883-24, ISO 22068:2012, EPMA, and an 8-dimension parameter traceability matrix. |

---

## Preliminary Engineering Reference Data (Subject to Drawing & Manufacturing Facility Confirmation)

The figures below are **Preliminary Engineering Reference Data** *(subject to drawing and manufacturing facility confirmation)* for standard ferrous/stainless alloys. They are general engineering reference ranges—not factory-certified capability guarantees, as no original partner-factory technical datasheet is published in this repository. All final specifications are confirmed per 2D/3D drawing and material grade during pre-tooling DFM review. For full parameter traceability and public standards references, see [`references/standards-and-sources.md`](./references/standards-and-sources.md).

| Parameter | Metal Injection Molding (MIM) | Press-and-Sinter Powder Metallurgy (PM) | Classification & Condition |
| :--- | :--- | :--- | :--- |
| **Typical sintered density** | `≥ 7.6 g/cm³` | `6.8 – 7.2 g/cm³` | **Preliminary Engineering Reference** (standard ferrous/stainless alloys, as-sintered) |
| **Typical as-sintered surface roughness** | `~Ra 1.2 – 1.6 µm` | `Ra 1.6 – 3.2 µm` | **Preliminary Engineering Reference** (prior to tumbling, polishing, grinding, or coating) |
| **Typical as-sintered dimensional accuracy** | `~±0.3%` of nominal dimension | `~±0.3%` of nominal dimension | **Preliminary Engineering Reference** (subject to drawing; tighter CTQ features via secondary CNC/grinding) |
| **Preliminary wall thickness window** | `1.0 – 4.0 mm` | Depends on pressing axis & L/D ratio | **Preliminary design guideline** (subject to alloy and DFM review) |

---

## Mapping Between GitHub Resources & epochsymbol.com Articles

| GitHub Engineering Resource | Companion Page on `epochsymbol.com` |
| :--- | :--- |
| [`guides/mim-design-guide.md`](./guides/mim-design-guide.md) & [`diagrams/`](./diagrams/) | [Metal Injection Molding (MIM) Design Guide](https://www.epochsymbol.com/insights/mim-design-guide/) |
| [`guides/mim-vs-cnc.md`](./guides/mim-vs-cnc.md) & [`examples/illustrative-gear-mim-vs-cnc-cost.md`](./examples/illustrative-gear-mim-vs-cnc-cost.md) | [MIM vs. CNC Machining Guide](https://www.epochsymbol.com/insights/mim-vs-cnc-machining/) |
| [`calculators/mim-vs-cnc/`](./calculators/mim-vs-cnc/) | [Live MIM vs. CNC Cost Calculator](https://www.epochsymbol.com/tools/mim-vs-cnc-cost-calculator/) |
| [`calculators/mim-design-checklist/`](./calculators/mim-design-checklist/) & [`checklists/mim-dfm-checklist.md`](./checklists/mim-dfm-checklist.md) | [Live MIM Design Checklist](https://www.epochsymbol.com/tools/mim-design-checklist/) |
| [`references/standards-and-sources.md`](./references/standards-and-sources.md) | [Powder Metallurgy vs. MIM](https://www.epochsymbol.com/insights/powder-metallurgy-vs-mim/) · [PM Tolerances](https://www.epochsymbol.com/insights/powder-metallurgy-tolerances/) · [Materials](https://www.epochsymbol.com/materials/) · [Capabilities](https://www.epochsymbol.com/capabilities/) |

---

## Maintainer & Technical Review Policy

- **Maintainer:** **EPOCH SYMBOL** (Suzhou Epoch Symbol Network Technology Co., Ltd., Suzhou, Jiangsu, China) — B2B precision metal components export and supply-chain partner. EPOCH SYMBOL does not operate a self-owned manufacturing plant; production, tooling, secondary CNC machining, and surface finishing are coordinated through partner manufacturing facilities.
- **Technical Review & Scope:** Capability baselines (`≥ 7.6 g/cm³` MIM density, `6.8–7.2 g/cm³` PM density, `~Ra 1.2–1.6 µm` / `Ra 1.6–3.2 µm` roughness, and `~±0.3%` as-sintered tolerance) are reviewed against partner manufacturing facility inputs. General industry rules of thumb and calculator default prices are explicitly labeled as preliminary references or editable demonstration parameters and are **not** binding quotations or guaranteed specifications.
- **Engineering Inquiries & DFM Review:** We work from customer-supplied 2D drawings and 3D CAD models, provide pre-tooling DFM feedback, and coordinate tooling, sampling, production, and shipment through our partner manufacturing facilities in Suzhou. First-article inspection (FAI) reports are available on request.
  - **Website:** [https://www.epochsymbol.com/](https://www.epochsymbol.com/)
  - **RFQ / Technical Contact:** [https://www.epochsymbol.com/contact/](https://www.epochsymbol.com/contact/) | `info@epochsymbol.com`

---

## License

This repository uses a dual license (unchanged):

- **Documentation, guides, checklists, templates, diagrams, and illustrative examples** — [Creative Commons Attribution 4.0 International (CC BY 4.0)](https://creativecommons.org/licenses/by/4.0/). Summary: [`LICENSE-DOCS-CC-BY-4.0.txt`](./LICENSE-DOCS-CC-BY-4.0.txt).
- **Calculator source code** under [`calculators/`](./calculators/) (HTML, CSS, and JavaScript) — [MIT License](./LICENSE-CODE-MIT.txt), Copyright (c) 2026 EPOCH SYMBOL.

See [`LICENSE`](./LICENSE) for the full dual-license scope, trademark notice, and engineering disclaimer. The EPOCH SYMBOL name and logos are not licensed for use beyond reasonable attribution.
