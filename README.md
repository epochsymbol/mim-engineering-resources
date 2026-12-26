# MIM Engineering Resources

Open, practical engineering guides, Design for Manufacturing (DFM) checklists, RFQ templates, and process comparison references for **Metal Injection Molding (MIM)** and precision sintered metal components.

Maintained by **[EPOCH SYMBOL](https://www.epochsymbol.com/)** (Suzhou Epoch Symbol Network Technology Co., Ltd.) — a B2B precision metal components export and supply-chain partner in Suzhou, China, working with partner manufacturing facilities to supply custom MIM, powder metallurgy (PM), and secondary-machined parts to overseas OEMs.

---

## Who This Repository Is For

- **Mechanical & Product Design Engineers** adapting CNC-machined, investment-cast, or multi-piece assemblies into net-shape MIM parts.
- **Manufacturing & Quality Engineers** reviewing tooling layouts, sintering stability, tolerance stack-ups, and secondary machining plans before tooling kickoff.
- **Sourcing & Supply-Chain Managers** evaluating MIM vs. CNC machining economics and assembling complete RFQ packages for faster, more accurate quotations.

---

## Repository Contents

| Path | Resource | Description |
| :--- | :--- | :--- |
| [`guides/mim-design-guide.md`](./guides/mim-design-guide.md) | **MIM Design Guide** | Core geometry rules: wall thickness transitions, radii, draft, holes/threads/undercuts, gate/ejector placement, sintering support, and realistic tolerances. |
| [`checklists/mim-dfm-checklist.md`](./checklists/mim-dfm-checklist.md) | **MIM DFM Checklist** | Actionable pre-tooling review checklist covering geometry, feedstock/material selection, molding, sintering stability, tolerances, and inspection scope. |
| [`guides/mim-vs-cnc.md`](./guides/mim-vs-cnc.md) | **MIM vs. CNC Machining Guide** | Objective engineering and cost-structure comparison between MIM, CNC machining, and hybrid MIM + CNC workflows. |
| [`templates/mim-rfq-checklist.md`](./templates/mim-rfq-checklist.md) | **MIM RFQ Checklist & Template** | Structured data checklist and copy-paste RFQ template to reduce quotation back-and-forth and surface DFM risks early. |
| [`calculators/mim-vs-cnc/`](./calculators/mim-vs-cnc/) | **MIM vs. CNC Cost Comparison Calculator** | Browser-based HTML/CSS/JS tool for effective unit cost, total program cost, and break-even volume. Default figures are editable demonstration parameters, not a formal quote. See [`calculators/README.md`](./calculators/README.md). |
| [`calculators/mim-design-checklist/`](./calculators/mim-design-checklist/) | **MIM Design Checklist** | Interactive 28-item DFM self-check for wall thickness, fillets, draft, holes, tooling marks, sintering support, tolerances, and RFQ readiness. Live tool: [https://www.epochsymbol.com/tools/mim-design-checklist/](https://www.epochsymbol.com/tools/mim-design-checklist/). |
| [`diagrams/`](./diagrams/) | **Engineering Diagrams** *(Planned)* | Clean schematic illustrations of wall transitions, corner fillets, parting lines, and sintering support. |
| [`examples/`](./examples/) | **DFM Redesign Examples** *(Planned)* | Anonymized, non-proprietary geometry examples showing how machining features convert to moldable MIM designs. |
| [`references/`](./references/) | **Standards & References** *(Planned)* | Index of authoritative industry standards (MPIF Standard 35, ISO 22068, ASTM B883, EPMA, MIMA). |

---

## Baseline Process Reference (Preliminary Evaluation Only)

The figures below reflect typical baseline capabilities for parts supplied through EPOCH SYMBOL's partner manufacturing facilities in Suzhou, China, and are intended for initial feasibility screening only. Final specifications are always confirmed per drawing and material grade.

| Parameter | Metal Injection Molding (MIM) | Press-and-Sinter Powder Metallurgy (PM) | Notes |
| :--- | :--- | :--- | :--- |
| **Typical sintered density** | `≥ 7.6 g/cm³` | `6.8 – 7.2 g/cm³` | Depends on alloy system and sintering cycle |
| **Typical as-sintered surface roughness** | `~Ra 1.2 – 1.6 µm` | `Ra 1.6 – 3.2 µm` | Finer finishes available via tumbling, polishing, or machining |
| **Typical as-sintered dimensional accuracy** | `~±0.3%` of nominal dimension | `~±0.3%` of nominal dimension | Preliminary reference; tighter features use sizing, CNC, or grinding |

> **Important disclaimer:** Engineering guidelines, wall-thickness ranges, and shrinkage figures in this repository are general industry references—not guaranteed tolerances, binding quotes, or universal process limits. Always validate final geometry, material properties, and critical tolerances with your manufacturing partner before releasing production tooling.

---

## Authoritative Industry Standards Referenced

Where technical principles or material designations are discussed in this repository, they align with publicly recognized powder metallurgy and MIM standards bodies:

- **MPIF Standard 35** — *Materials Standards for Metal Injection Molded Parts* and *Materials Standards for PM Structural Parts* (Metal Powder Industries Federation)
- **ISO 22068** — *Sintered metal injection moulded materials — Specifications*
- **ASTM B883** — *Standard Specification for Metal Injection Molded (MIM) Materials*
- **EPMA** — European Powder Metallurgy Association design guides and educational resources
- **MIMA** — Metal Injection Molding Association technical resources

---

## Related Technical Articles on epochsymbol.com

- [Metal Injection Molding (MIM) Design Guide](https://www.epochsymbol.com/insights/mim-design-guide/)
- [MIM vs. CNC Machining: How to Choose for Small Precision Metal Parts](https://www.epochsymbol.com/insights/mim-vs-cnc-machining/)
- [Powder Metallurgy vs. MIM](https://www.epochsymbol.com/insights/powder-metallurgy-vs-mim/)
- [Powder Metallurgy Tolerances](https://www.epochsymbol.com/insights/powder-metallurgy-tolerances/)
- [MIM & PM Materials Overview](https://www.epochsymbol.com/materials/)
- [Capabilities Overview](https://www.epochsymbol.com/capabilities/)

---

## Engineering Inquiries & DFM Review

EPOCH SYMBOL works from customer-supplied 2D drawings and 3D CAD models. While we do not offer standalone product design services, we provide pre-tooling DFM feedback and coordinate tooling, sampling, production, secondary machining, and shipment through our partner manufacturing base in Suzhou. First-article inspection (FAI) reports are available on request.

- **Website:** [https://www.epochsymbol.com/](https://www.epochsymbol.com/)
- **RFQ / Technical Contact:** [https://www.epochsymbol.com/contact/](https://www.epochsymbol.com/contact/) | `info@epochsymbol.com`

---

## License

This repository uses a dual license:

- **Documentation, guides, checklists, and templates** — [Creative Commons Attribution 4.0 International (CC BY 4.0)](https://creativecommons.org/licenses/by/4.0/). You may share and adapt this material, including for commercial use, if you give appropriate credit to EPOCH SYMBOL, link to the license, and indicate if changes were made. Summary: [`LICENSE-DOCS-CC-BY-4.0.txt`](./LICENSE-DOCS-CC-BY-4.0.txt). Legal code: <https://creativecommons.org/licenses/by/4.0/legalcode>.
- **Calculator source code** under [`calculators/`](./calculators/) (HTML, CSS, and JavaScript) — [MIT License](./LICENSE-CODE-MIT.txt), Copyright (c) 2026 EPOCH SYMBOL.

See [`LICENSE`](./LICENSE) for the full dual-license scope, trademark notice, and engineering disclaimer. The EPOCH SYMBOL name and logos are not licensed for use beyond reasonable attribution.
