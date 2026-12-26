# Illustrative Example: Smart-Lock Latch DFM Redesign (CNC to MIM)

**Last updated:** 2026-12-26  
**Classification:** *Illustrative Teaching Example — Not a Real Customer Production Case Study*  
**Companion Checklist:** [`checklists/mim-dfm-checklist.md`](../checklists/mim-dfm-checklist.md) | [Live 28-Item Interactive Tool](https://www.epochsymbol.com/tools/mim-design-checklist/)

---

## 1. Scenario Overview (Hypothetical Teaching Part)

A product engineering team is transitioning a compact **316L stainless steel smart-lock latch** (envelope ~28 × 14 × 9 mm, estimated mass ~12 g) from multi-axis CNC machining to **Metal Injection Molding (MIM)** to support growing annual production volume.

- **Target material:** 316L austenitic stainless steel (industry designation reference: [MPIF Standard 35 — 2025](https://www.mimaweb.org/MPIFStandard35.aspx) / [ASTM B883-24](https://store.astm.org/b0883-24.html))
- **Preliminary Engineering Reference Data (subject to drawing and manufacturing facility confirmation) applied:**
  - Typical ferrous/stainless MIM sintered density: `≥ 7.6 g/cm³` (as-sintered)
  - Typical as-sintered surface roughness: `~Ra 1.2 – 1.6 µm`
  - Typical as-sintered dimensional accuracy: `~±0.3%` of nominal dimension *(subject to 2D drawing)*
  - Preliminary wall thickness window: `1.0 – 4.0 mm` *(subject to DFM review)*

---

## 2. Initial CNC Drawing Review (Before MIM DFM)

When the original CNC drawing is evaluated against the **28-item MIM Design Checklist**, 5 high-risk / caution issues surface immediately:

| Checklist Area | Original CNC Feature | DFM Risk Identified | Severity |
| :--- | :--- | :--- | :--- |
| **Wall Thickness** | Solid 7.5 mm thick pivot boss adjoining a 2.0 mm latch arm (3.75:1 ratio) | Slow debinding, internal void risk, and differential sintering shrinkage distortion ([Diagram 01](../diagrams/01-uniform-vs-nonuniform-wall-thickness.svg)) | **High Risk** |
| **Corners & Radii** | Sharp 90° internal step at latch engagement shoulder | Feedstock flow hesitation, stress concentration, and green-part cracking ([Diagram 02](../diagrams/02-fillets-vs-sharp-corners.svg)) | **High Risk** |
| **Ejector & Witness Marks** | No witness-free zones specified on 2D drawing | Risk of gate vestige or ejector pin marks landing on the sliding latch face ([Diagram 03](../diagrams/03-mim-draft-and-ejection-direction.svg)) | **Caution** |
| **Sintering Support** | Curved bottom profile with an 11 mm cantilevered tongue | Gravity sag during ~15%–20% sintering shrinkage; would require custom ceramic setter ([Diagram 04](../diagrams/04-sintering-support-methods.svg)) | **High Risk** |
| **Tolerance Strategy** | Blanket `±0.02 mm` applied to all dimensions, including non-mating outer profile | Unnecessary secondary CNC machining on every surface, inflating unit cost | **High Risk** |

---

## 3. MIM-Friendly Redesign Actions (Hybrid MIM + Selective CNC)

| Issue | Redesign Action Taken | Expected Engineering Outcome |
| :--- | :--- | :--- |
| **Thick 7.5 mm boss** | Added a cored-out pocket on the non-functional back face, reducing wall thickness around the pivot to a uniform **2.2–2.5 mm** (within the `1.0–4.0 mm` preliminary window). | Faster debinding, uniform shrinkage, lower feedstock mass, and reduced sink risk. |
| **Sharp 90° shoulder** | Added **R 0.4 mm** internal fillet (general industry rule of thumb `R ≥ 0.25–0.5 mm`) and **0.2 mm** edge break on non-mating outer corners; mating counter-part chamfered for clearance. | Smooth cavity fill, reduced mold wear, and lower green-part cracking risk. |
| **Witness marks & draft** | Added **1.0° draft** on deep pocket walls and called out a clear **non-functional back face** for ejector pins and a recessed edge gate. | Clean sliding latch face without post-molding hand blending. |
| **Sintering orientation** | Flattened two co-planar pads on the back face so the part sits stably on a **standard flat ceramic setter plate**. | Eliminates custom ceramic setter fixture NRE and improves flatness stability. |
| **Tolerance allocation** | Relaxed general non-critical features to **`~±0.3%` as-sintered** (preliminary engineering reference) and isolated **1 CTQ pivot bore** (`Ø4.00 +0.015/-0.000 mm`) for **selective secondary reaming** after sintering. | Captures ~95% net-shape MIM savings while holding precision bearing fit on the single CTQ bore. |

---

## 4. Resulting Checklist & RFQ Readiness

After updating the 3D STEP model and 2D PDF drawing:
- All **28 checklist items** are evaluated (`completionPct = 100%`), **0 High Risk** flags remain, and the single CTQ secondary machining operation is explicitly documented in the RFQ package using [`templates/mim-rfq-checklist.md`](../templates/mim-rfq-checklist.md).
- Inspection scope specifies a dimensional report and **First-Article Inspection (FAI) report** with T1 samples (available on request).
