# Metal Injection Molding (MIM) Design Guide

**Last updated:** 2026-12-26 | **Parameter & source index:** [`references/standards-and-sources.md`](../references/standards-and-sources.md)

A practical engineering reference for designing small, complex precision metal parts for **Metal Injection Molding (MIM)**. This guide focuses on geometry decisions that directly affect feedstock flow, mold release, debinding integrity, sintering distortion, and total manufacturing cost.

*Companion article: [MIM Design Guide on epochsymbol.com](https://www.epochsymbol.com/insights/mim-design-guide/)*

---

## 1. How MIM Process Physics Drive Part Design

A part originally drawn for CNC machining or die casting rarely transfers directly to MIM without modification. Every MIM component passes through four physical stages:

1. **Injection Molding (Green Part):** Fine metal powder mixed with a polymer/wax binder (feedstock) is injected into an oversized mold cavity.
2. **Debinding (Brown Part):** Most of the binder is removed chemically, catalytically, or thermally, leaving a fragile porous metal skeleton.
3. **Sintering (As-Sintered Part):** High-temperature furnace sintering fuses the metal particles into a dense solid (typically `≥ 7.6 g/cm³` for common ferrous and stainless MIM alloys), causing isotropic volumetric shrinkage (commonly ~15–20% linear shrinkage as a general industry reference, depending on feedstock and alloy).
4. **Secondary Operations (Optional):** Coining/sizing, CNC machining, tapping, heat treatment, or surface finishing on features requiring tighter tolerances or specific surface properties.

**Design takeaway:** Good MIM geometry makes the cavity easy to fill, the green part easy to eject without cracking, the brown part quick and uniform to debind, and the sintering part stable against gravity at furnace temperatures.

---

## 2. Wall Thickness & Section Transitions

Uniform wall thickness is the single highest-leverage design rule in MIM.

- **Preliminary design range:** `1.0 – 4.0 mm` is a practical starting window for many MIM components *(general industry reference; thinner walls down to ~0.5 mm or thicker sections may be feasible depending on alloy, flow length, and debinding method, subject to DFM review)*.
- **Avoid heavy solid masses:** Thick cross-sections slow debinding, increase the risk of internal voids or blistering, raise material cost, and prolong cycle time. Core out non-functional thick sections into uniform walls.
- **Use gradual transitions:** Where thick and thin regions must meet, blend them with generous tapers or fillets rather than abrupt steps. Abrupt transitions cause jetting, uneven packing density, and differential shrinkage warpage.
- **Prefer ribs over thick walls:** To add stiffness, use thin reinforcing ribs (typically 50–70% of the nominal wall thickness as a general rule of thumb) instead of thickening the entire wall.

---

## 3. Radii, Fillets, and Edge Breaks

Sharp internal corners act as stress risers in the fragile green/brown state and impede feedstock flow during cavity filling.

- **Add internal fillets:** Apply generous radii at wall-to-wall, wall-to-boss, and rib-to-base junctions wherever function permits (a common general rule of thumb is `R ≥ 0.25 – 0.5 mm` minimum, larger when space allows).
- **Avoid unnecessary sharp external edges:** Sharp corners on mold cavities wear faster and can cause chipping during handling of green parts. Allow small edge breaks (`0.1 – 0.3 mm`) unless a sharp functional edge is strictly required.
- **Clearly mark functional sharp edges:** If a mating or sealing edge must remain sharp, call it out explicitly on the 2D drawing so the toolmaker can plan parting line placement or a secondary machining pass.

---

## 4. Draft Angles and Mold Release

The molded green part must eject cleanly from the steel cavity without dragging or cracking.

- **MIM vs. plastic molding:** Because MIM feedstock is heavily filled with metal powder and undergoes slight cooling contraction differently from unfilled plastics, MIM does not always require large plastic-style draft angles on every short wall.
- **Where draft matters most:** Deep ribs, long vertical walls, narrow bosses, and textured surfaces benefit from draft (commonly `0.5° – 2°` per side as a general industry reference, confirmed during tooling review).
- **Coordinate mold-opening direction early:** Define the primary pull direction before freezing the CAD model so that core pins, shut-offs, and draft directions align naturally.

---

## 5. Holes, Threads, Undercuts, and Fine Features

MIM excels at net-shape 3D complexity that would require multiple CNC setups, but every tooling action adds cost and maintenance risk.

| Feature Type | MIM Capability | Engineering Guidance |
| :--- | :--- | :--- |
| **Through-holes & blind holes** | Moldable directly | Align axes parallel to the mold-opening direction whenever possible. Avoid excessively high length-to-diameter (L/D) ratios on unsupported core pins, which can deflect under injection pressure. |
| **Cross-holes** | Moldable via side-actions (slides) | Feasible, but increases mold complexity and introduces a small witness line around the slide shut-off. Evaluate whether post-sintering drilling is more economical at lower volumes. |
| **External threads** | Moldable across a split mold | Practical for standard functional threads; include a small flat at the parting line to avoid feather-edged flash. |
| **Internal threads** | Limited directly in mold | Unscrewing cores add significant tooling cost. For tight-class or small internal threads, molding a pilot hole and tapping after sintering is usually more cost-effective. |
| **External undercuts** | Moldable with slides | Keep undercut geometry simple and aligned along a single side-action axis. |
| **Internal undercuts** | Difficult / high tooling cost | Avoid where possible; redesign with pass-through shut-offs, split assemblies, or secondary machining. |
| **Knurling, slots, logos, part numbers** | Easily molded | Raised or recessed markings parallel to mold pull add virtually zero per-part cost once cut into the mold. |

**Key principle:** The objective of MIM design is to minimize **total landed cost**, not to force 100% of features into the mold. Selective secondary CNC machining on one or two tight features is standard practice.

---

## 6. Parting Lines, Gate Marks, and Ejector Pin Marks

Every injection-molded part carries tooling witness marks. Agreeing on their locations **before** cutting steel avoids costly mold rework after sampling.

- **Parting line:** The seam where the two mold halves meet. Place it along an exterior edge or non-mating step—never across a precision sealing surface, bearing bore, or critical datum if avoidable.
- **Gate mark:** Where feedstock enters the cavity. Gates are typically positioned at the thickest section to ensure full packing. Identify cosmetic or mating zones where a gate vestige is unacceptable.
- **Ejector pin marks:** Small circular impressions left on the side of the part pushed out of the cavity. Specify allowable ejector surfaces on the 2D drawing.

---

## 7. Sintering Shrinkage and Support Strategy

During sintering, the component softens near its melting range and shrinks significantly. Gravity can cause unsupported spans to sag or thin walls to bow.

- **Provide a flat resting plane:** Design at least one stable, flat surface so the part can sit directly on standard flat ceramic setter trays without needing custom sintering fixtures.
- **Minimize unsupported overhangs:** Long cantilevers, tall thin legs, or asymmetrical overhangs may sag during sintering. Add temporary support geometry, balance mass symmetry, or budget for custom ceramic setter fixtures.
- **Account for friction drag:** On very long, flat parts, friction between the shrinking part and the setter tray can cause slight distortion; discuss flatness tolerances on long spans during DFM review.

---

## 8. Realistic Tolerances and Surface Finish

Specifying unnecessarily tight tolerances on every dimension is one of the fastest ways to inflate MIM tooling and inspection costs.

- **As-sintered dimensional accuracy (preliminary engineering reference):** Approximately `±0.3%` of the nominal dimension is a practical starting point for initial evaluation (for example, `±0.06 mm` on a `20 mm` nominal feature). This is a preliminary reference and must be confirmed per drawing and feature type.
- **Small dimensions:** On very small features (e.g., under ~5–10 mm), absolute tolerance floors apply rather than pure percentage scaling; confirm minimum practical tolerance bands during DFM review.
- **As-sintered surface roughness (preliminary engineering reference):** Typically `~Ra 1.2 – 1.6 µm` on as-sintered ferrous/stainless MIM surfaces prior to tumbling, polishing, or coating *(consistent with MIMA's ~32 rms as-sintered class per [MIMA Designing with MIM](https://www.mimaweb.org/DesignCenter/DesigningwithMIM.aspx))*.
- **When tighter tolerances are required:** Clearly distinguish **critical-to-function (CTQ)** dimensions from general non-critical dimensions on the 2D drawing. Critical bores, mating widths, or flatness callouts can be held tighter via post-sintering **coining/sizing, CNC machining, reaming, or grinding**.

For a deeper look at sintered tolerances, see [Powder Metallurgy Tolerances](https://www.epochsymbol.com/insights/powder-metallurgy-tolerances/).

---

## 9. Common MIM Material Families

Material selection affects feedstock availability, shrinkage factor, sintering atmosphere, and achievable mechanical properties. Common MIM material families referenced in **MPIF Standard 35**, **ISO 22068**, and **ASTM B883** include:

- **Stainless Steels:** 316L, 304L, 17-4PH, 420, 440C — corrosion resistance, structural strength, wear resistance (lock hardware, watch & eyewear components, consumer electronics, industrial hardware).
- **Iron-Nickel Alloys:** Fe-2Ni, Fe-8Ni, Fe-50Ni — toughness, general structural parts, automotive & power-tool components.
- **Low-Alloy & Tool Steels:** 42CrMo4, M2 — high strength and wear resistance after heat treatment.
- **Soft Magnetic Alloys:** FeSi3, FeCo49/FeCo50 — magnetic circuits, actuators, and industrial sensors.
- **Tungsten Alloys & Cemented Carbides:** W-Ni-Fe, W-Ni-Cu, WC-Co — high-density counterweights and wear components.

*See [EPOCH SYMBOL Materials Overview](https://www.epochsymbol.com/materials/) for typical grades; final alloy availability and mechanical properties are confirmed per part at quotation.*

---

## 10. Quick Feasibility Check: Is Your Part a Good MIM Candidate?

MIM is generally worth evaluating when your part meets **most** of these criteria:

- [ ] Compact size and relatively low mass (small precision metal components where CNC cycle time is high relative to material volume)
- [ ] Complex 3D geometry (undercuts, cross-holes, gear teeth, organic contours, or multi-axis features)
- [ ] Medium to high recurring annual volume capable of amortizing mold tooling cost
- [ ] Opportunity to consolidate 2 or more machined/stamped parts into a single net-shape component
- [ ] Material suited to standard MIM alloy feedstocks (especially hard-to-machine stainless or alloy steels)

**When MIM is usually NOT the right fit:**
- Low-volume prototypes or one-off runs (use [CNC machining](./mim-vs-cnc.md) instead)
- Large, heavy, or thick-walled blocks (high feedstock cost and debinding difficulty)
- Simple 2D prismatic or cylindrical shapes (press-and-sinter [Powder Metallurgy](https://www.epochsymbol.com/insights/powder-metallurgy-vs-mim/) or screw machining is usually cheaper)

---

## Next Steps

- Run your CAD model through the [MIM DFM Checklist](../checklists/mim-dfm-checklist.md) before requesting tooling quotes.
- Compare process economics in [MIM vs. CNC Machining](./mim-vs-cnc.md).
- Prepare your quotation package using the [MIM RFQ Checklist & Template](../templates/mim-rfq-checklist.md).


---

## Supporting Diagrams & Verified References

- **Engineering Diagrams:** [Wall Thickness](../diagrams/01-uniform-vs-nonuniform-wall-thickness.svg) | [Fillets vs. Sharp Corners](../diagrams/02-fillets-vs-sharp-corners.svg) | [Draft & Ejection](../diagrams/03-mim-draft-and-ejection-direction.svg) | [Sintering Support](../diagrams/04-sintering-support-methods.svg) | [Cross-Holes & Undercuts](../diagrams/05-cross-holes-and-undercuts.svg)
- **Standards & Parameter Traceability:** [`references/standards-and-sources.md`](../references/standards-and-sources.md) (MPIF Standard 35 [2025], ASTM B883-24, ISO 22068:2012, MIMA, EPMA)
