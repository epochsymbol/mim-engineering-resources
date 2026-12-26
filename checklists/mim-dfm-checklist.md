# MIM Design for Manufacturing (DFM) Checklist

**Last updated:** 2026-12-26 | **Interactive web tool:** [epochsymbol.com/tools/mim-design-checklist/](https://www.epochsymbol.com/tools/mim-design-checklist/) | **Sources:** [`references/standards-and-sources.md`](../references/standards-and-sources.md)

Use this pre-tooling engineering checklist to audit a 3D CAD model and 2D drawing **before** requesting final MIM tooling quotations or cutting steel. Catching geometry, sintering, or tolerance conflicts at the CAD stage is fast and inexpensive; fixing them after mold sampling is not.

*Reference guide: [MIM Design Guide](../guides/mim-design-guide.md) | Live article: [epochsymbol.com/insights/mim-design-guide/](https://www.epochsymbol.com/insights/mim-design-guide/)*

---

## 1. Part Suitability & Geometry Fundamentals

- [ ] **Overall size & mass screened:** Confirmed the component is a small, complex 3D metal part suited to MIM rather than a simple 2D shape (better for press-and-sinter PM) or a large/heavy block (better for CNC or casting).
- [ ] **Part consolidation evaluated:** Checked whether adjacent brackets, pins, keys, or bosses currently assembled from 2+ pieces can be combined into one molded MIM component.
- [ ] **Nominal wall thickness checked:** Walls generally fall within a practical preliminary window (commonly `1.0 – 4.0 mm` as an industry starting reference); any walls thinner than `1.0 mm` or thicker than `4.0 mm` are flagged for supplier DFM review.
- [ ] **Thick sections cored out:** Non-functional heavy masses are hollowed or relieved to avoid debinding defects, internal voids, and uneven shrinkage.
- [ ] **Wall transitions blended:** Abrupt steps between thick and thin sections are replaced with smooth tapers or generous fillets.
- [ ] **Ribs proportioned properly:** Reinforcing ribs are kept thinner than the adjoining base wall (general rule of thumb: ~50–70% of nominal wall) to prevent sink marks and internal voids.

---

## 2. Corners, Radii & Draft Angles

- [ ] **Internal corners filleted:** Sharp internal corners at wall, rib, and boss intersections have been replaced with radii (`R ≥ 0.25 – 0.5 mm` general starting point, larger where function permits).
- [ ] **External edge breaks allowed:** Non-functional external edges allow a small radius or chamfer (`0.1 – 0.3 mm`) to reduce mold wear and green-part chipping.
- [ ] **Functional sharp edges explicitly noted:** Any edge that must remain sharp for sealing, latching, or mating is clearly identified on the 2D drawing.
- [ ] **Mold-opening direction defined:** Primary pull direction is established and minimizes the number of side-actions (slides) required.
- [ ] **Draft angles reviewed:** Deep walls, narrow slots, tall bosses, and textured surfaces have draft evaluated (commonly `0.5° – 2°` per side as a general reference, confirmed with the toolmaker).

---

## 3. Holes, Threads & Undercuts

- [ ] **Hole orientation optimized:** Through-holes and blind holes are aligned parallel to the mold-opening direction wherever possible.
- [ ] **Core-pin slenderness checked:** Long, thin blind holes or deep narrow slots are flagged so the toolmaker can check core-pin deflection risk.
- [ ] **Cross-holes & external undercuts justified:** Each feature requiring a side-action slide is verified as necessary (or evaluated for post-sintering drilling/machining instead).
- [ ] **Internal undercuts eliminated or flagged:** Internal undercuts have been redesigned out where possible, or explicitly marked for secondary machining.
- [ ] **Thread strategy decided:** External threads include a small parting-line flat if molded; precision or small internal threads are planned as molded pilot holes + post-sintering tapping.
- [ ] **Text, logos & part IDs:** Any molded markings are oriented perpendicular to the mold-opening direction with adequate stroke width and shallow depth.

---

## 4. Tooling Witness Marks (Parting Line, Gate & Ejectors)

- [ ] **Parting line location proposed:** Proposed parting line avoids precision sealing faces, bearing surfaces, and critical cosmetic surfaces.
- [ ] **Gate exclusion zones marked:** Drawing clearly indicates surfaces where a gate vestige is **not** permitted (e.g., sliding interfaces, mating datum planes, visible cosmetic faces).
- [ ] **Ejector pin exclusion zones marked:** Drawing specifies where ejector pin marks are acceptable vs. prohibited.
- [ ] **Flash / vestige limits realistic:** Allowable residual step or vestige height (e.g., recessed pad for gate/ejector) is defined rather than left ambiguous.

---

## 5. Sintering Stability & Distortion Control

- [ ] **Flat sintering support plane available:** Part has at least one stable, flat surface to rest on standard flat ceramic setter trays during sintering.
- [ ] **Overhangs and cantilevers reviewed:** Unsupported spans, tall thin legs, or asymmetrical arms are minimized or flagged to assess whether custom ceramic sintering fixtures are needed.
- [ ] **Long/flat feature warpage risk noted:** Flatness, straightness, and concentricity requirements on long or thin-walled geometries are flagged for sintering distortion review (and potential post-sintering sizing/coining).

---

## 6. Tolerances, Secondary Operations & Surface Finish

- [ ] **Critical-to-function (CTQ) dimensions separated:** Truly functional mating dimensions are clearly distinguished from general reference dimensions—avoiding blanket tight tolerances across the entire drawing.
- [ ] **As-sintered preliminary tolerance range checked:** General tolerances align with typical as-sintered capability (`~±0.3%` of nominal dimension as EPOCH SYMBOL's preliminary evaluation baseline, confirmed per drawing).
- [ ] **Secondary operations identified:** Features tighter than as-sintered capability (precision bores, critical flatness, tapped threads, sharp slots) are mapped to secondary sizing, CNC machining, reaming, or grinding—with machining stock allowance discussed with the supplier.
- [ ] **Datums and GD&T realistic:** Datum features are accessible, stable, and measurable on the finished part.
- [ ] **Surface roughness specified realistically:** General surfaces accept typical as-sintered finish (`~Ra 1.2 – 1.6 µm` preliminary reference for MIM); any smoother cosmetic or sealing zones specify the required post-process (e.g., tumbling, polishing, grinding, plating, PVD, black oxide).

---

## 7. Material, Heat Treatment & Quality Scope

- [ ] **Standard MIM alloy selected:** Target alloy corresponds to an established MIM material grade (referenced in [MPIF Standard 35 (2025)](https://www.mimaweb.org/MPIFStandard35.aspx), [ASTM B883-24](https://store.astm.org/b0883-24.html), or [ISO 22068:2012](https://www.iso.org/ics/77.160/x/)) such as 316L, 17-4PH, Fe-2Ni, Fe-8Ni, or 42CrMo4—or target mechanical/corrosion requirements are stated so an equivalent grade can be recommended. *(Mechanical property targets are alloy- and heat-treatment-specific; confirm test certificates per PO.)*
- [ ] **Density and mechanical expectations aligned:** Typical ferrous/stainless MIM sintered density (`≥ 7.6 g/cm³`, **Preliminary Engineering Reference** in as-sintered condition) and heat-treatment state (as-sintered vs. H900/quench-and-temper) match functional load requirements.
- [ ] **Post-processing compatibility checked:** Planned surface treatments (e.g., plating, passivation, PVD, heat treatment) are compatible with the chosen alloy and sintered density.
- [ ] **Inspection & documentation scope defined:** Required inspection deliverables (such as dimensional reports or First-Article Inspection [FAI] reports, available on request) and sampling quantities are stated up front.

---

## DFM Review Outcome Summary (Optional Copy-Paste Block)

```text
Part Number / Rev:
Target Material & Heat Treatment:
Estimated Annual Volume:
Primary DFM Risks Identified:
  1. [e.g., 6.5 mm thick boss — core out to 2.5 mm uniform wall]
  2. [e.g., Ø4.00 +0.015/-0.000 mm bore — plan secondary reaming]
  3. [e.g., Unsupported 18 mm cantilever — confirm ceramic setter requirement]
Action Required Before Tooling Quote:
```

---

## Next Step

Once your design clears this checklist, assemble your quotation package using the [MIM RFQ Checklist & Template](../templates/mim-rfq-checklist.md) or send your 2D/3D files for a pre-tooling DFM review via [epochsymbol.com/contact/](https://www.epochsymbol.com/contact/).
