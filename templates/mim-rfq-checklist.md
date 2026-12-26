# MIM RFQ Checklist & Template

Incomplete Requests for Quotation (RFQs) are the #1 cause of slow turnaround, conservative pricing buffers, and unexpected tooling surprises in Metal Injection Molding (MIM). Providing a complete engineering and commercial package upfront allows your supplier to evaluate DFM feasibility, cavity count, sintering fixtures, and secondary operations accurately on the first pass.

*For DFM verification before quoting, see the [MIM DFM Checklist](../checklists/mim-dfm-checklist.md).*

---

## Part 1: Essential RFQ Data Checklist

### 1. Engineering Files (Required)
- [ ] **3D CAD Model:** Native neutral format — `STEP (.stp/.step)` preferred (or `IGES`). Used to evaluate wall thickness, undercuts, volume/mass, and mold pull direction.
- [ ] **2D Engineering Drawing (`PDF`):** Required to communicate **tolerances, GD&T, datums, threads, surface roughness, material callouts, heat treatment, and cosmetic/witness-mark restrictions** that a 3D model alone does not carry.
- [ ] **Revision Level:** Clear part number and drawing revision clearly stated on both files.

### 2. Material & Post-Processing
- [ ] **Target Alloy Grade:** Specific grade (e.g., 316L, 17-4PH, Fe-2Ni, Fe-8Ni, 42CrMo4) or functional requirements (hardness, tensile strength, corrosion resistance, magnetic behavior) if open to standard MIM equivalents (MPIF Standard 35 / ISO 22068 / ASTM B883).
- [ ] **Heat Treatment:** As-sintered, solution-annealed, H900 precipitation-hardened, quench-and-temper, or case-hardened (with target hardness range, e.g., HRC).
- [ ] **Surface Finish & Coating:** As-sintered (`~Ra 1.2 – 1.6 µm`, **Preliminary Engineering Reference** for ferrous/stainless MIM) or post-processed (tumbling/deburring, blasting, polishing, passivation, plating, PVD, black oxide).

### 3. Tolerances & Functional Priorities
- [ ] **Critical-to-Function (CTQ) Dimensions:** Clearly highlighted so the supplier knows which features can run as-sintered (`~±0.3%` preliminary reference, confirmed per drawing) and which need secondary sizing, CNC machining, or grinding.
- [ ] **Witness Mark Restrictions:** Areas where parting lines, gate vestiges, or ejector pin marks are **prohibited** (sealing faces, sliding rails, visible cosmetic zones).
- [ ] **Cosmetic Standards:** Which surfaces are customer-visible vs. internal/hidden.

### 4. Volume, Schedule & Commercial Terms
- [ ] **Estimated Annual Usage (EAU):** Plus expected order batch size (MOQ / release quantity per PO) and projected program life (e.g., 3–5 years). This directly determines mold cavity count (1-cavity vs. multi-cavity).
- [ ] **Sample / Prototype Needs:** Number of T1 / first-article samples required before production approval.
- [ ] **Target Timeline:** Desired date for quotation, T1 samples, and mass production start.
- [ ] **Delivery Terms (Incoterms) & Destination:** e.g., EXW, FOB Shanghai/Ningbo, CIF, or DAP destination port/city.
- [ ] **Packaging Requirements:** Bulk tray/bag, compartmented anti-scratch trays, VCI rust-preventive bags, or custom export cartons.

### 5. Inspection & Documentation Scope
- [ ] **Inspection Deliverables:** Specify whether you need a standard dimensional inspection report, material composition/density verification, or a **First-Article Inspection (FAI) report** *(available on request)*.
- [ ] **Testing Requirements:** Any application-specific functional tests (e.g., salt-spray hours for stainless/plated parts, hardness checks, torque/load tests).

---

## Part 2: Copy-Paste MIM RFQ Email / Document Template

Copy, fill in, and attach your `STEP` + `PDF` files when contacting suppliers:

```text
Subject: RFQ – Custom MIM Component – [Part Number / Rev] – [Material] – [Annual Volume] pcs/yr

Hello [Supplier / Engineering Team],

Please review the attached 3D STEP model and 2D PDF drawing and provide a quotation and preliminary DFM feedback for the following custom Metal Injection Molding (MIM) component:

1. PART IDENTIFICATION
- Part Name: [e.g., Precision Lock Cam / Actuator Lever]
- Part Number & Revision: [e.g., P/N 10425-01, Rev C]
- Application Industry: [e.g., Smart Lock / Power Tool / Industrial Transmission / Automotive]
- Current Manufacturing Method (if redesign): [e.g., 5-axis CNC / New design / Multi-piece assembly]

2. MATERIAL & FINISHING
- Target Material: [e.g., 17-4PH Stainless Steel (MPIF 35 MIM-17-4PH) or equivalent]
- Heat Treatment / Hardness: [e.g., H900 condition, target hardness per drawing / As-sintered]
- Surface Finish / Coating: [e.g., Tumbled & passivated / As-sintered / Black PVD]

3. CRITICAL FEATURES & TOLERANCES
- Critical-to-Function (CTQ) Dimensions: [e.g., Bore Ø5.00 +0.02/-0.00 mm; Slot width 3.20 ±0.03 mm]
- Gate / Ejector / Parting Line Restrictions: [e.g., No gate or ejector marks on Datum A face]
- Secondary Operations Anticipated: [e.g., Reaming Ø5.00 bore and tapping M3 thread after sintering]

4. VOLUME & COMMERCIAL REQUIREMENTS
- Estimated Annual Volume (EAU): [e.g., 50,000 pcs/year]
- Typical Order / Release Batch Size: [e.g., 10,000 pcs per PO]
- Pricing Tiers Requested: [e.g., Tooling cost (itemized) + unit price at 10k / 25k / 50k pcs]
- T1 Sample Quantity Needed: [e.g., 30–50 pcs]
- Preferred Incoterms & Destination: [e.g., FOB Shanghai / DAP Chicago, USA]
- Packaging: [e.g., Compartmented trays to prevent cosmetic scratches]

5. INSPECTION & TIMELINE
- Inspection Documents Requested: [e.g., First-Article Inspection (FAI) dimensional report with T1 samples]
- Target Quote Return Date: [YYYY-MM-DD]
- Target T1 Sample Date: [YYYY-MM-DD]

Please let us know if you recommend any geometry adjustments (wall thickness, draft, radii, or sintering support) to improve manufacturability or reduce tooling and unit cost.

Best regards,
[Your Name]
[Title & Company]
[Email / Phone]
```

---

## Common RFQ Mistakes That Delay Quotes

1. **Sending only a 3D STEP file without a 2D PDF drawing:** Without tolerances, material, or surface notes, suppliers cannot determine whether secondary machining is needed.
2. **Applying tight CNC tolerances (`±0.01 mm`) to every non-critical dimension:** Forces unnecessary secondary machining into the quote and inflates unit price.
3. **Omitting annual volume and batch size:** Tooling cavity count (1-cavity vs. 2- or 4-cavity) depends directly on annual volume; without it, pricing is guesswork.
4. **Leaving witness-mark restrictions undefined:** Can lead to gate or parting-line conflicts during T1 sampling that require mold rework.

---

## Submitting an RFQ to EPOCH SYMBOL

EPOCH SYMBOL coordinates custom MIM, press-and-sinter powder metallurgy (PM), and secondary CNC machining through our partner manufacturing facilities in Suzhou, China. We work from your 2D and 3D drawings and provide pre-tooling DFM feedback before you commit to a mold.

- **Contact & RFQ Page:** [https://www.epochsymbol.com/contact/](https://www.epochsymbol.com/contact/)
- **Direct Email:** `info@epochsymbol.com`
