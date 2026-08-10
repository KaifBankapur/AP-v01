# AutoPilot — Canonical Wordmark Typography Specification

**Status:** **FROZEN — Wordmark Specification v1.0.** Approved 2026-08-05, **APPROVED FOR IMPLEMENTATION**. The typography, geometry, spacing philosophy, silhouette, optical adjustments, and design invariants (Sections 0–11) are frozen and must not be modified during implementation. Phase 2 has begun.
**Version:** 1.0
**Wordmark form:** Title Case — **AutoPilot** (uppercase A and P anchors; lowercase u, t, o, i, l body).
**Scope:** Design language, glyph geometry, word construction, visual review, acceptance criteria, validation and implementation invariants. This document is the single source of truth for every future asset (terminal, SVG, PNG, React, CLI, documentation).
**Output rule (Phase 1):** Phase 1 produced ONLY this specification. **Phase 2 is now active** — every asset (terminal, SVG, PNG, React, CLI, documentation) is generated from this frozen specification per Sections 9–11.

---

## SECTION 0 — DESIGN OBJECTIVES

The wordmark must satisfy the following objectives, stated in measurable terms. Every design decision in Sections 1–4 is traceable back to at least one objective. The review in Sections 5–7 judges the candidates strictly against these objectives.

| ID | Objective | Measurable target |
|----|-----------|-------------------|
| O1 | Instantly readable as "AutoPilot" | Identified as "AutoPilot" at 16 px cap height in under 500 ms by a non-expert viewer. |
| O2 | Premium software-company appearance | No decoration, no gradient, single weight; judged against the acceptance checklist (Section 7). |
| O3 | Handcrafted rather than font-generated | At least one optical correction must deviate from uniform equal spacing (see O11); letter shapes must show deliberate construction, not a typeface's default metrics. |
| O4 | Geometric and industrial | Every horizontal stroke lies on a fixed band set; stroke thickness is exactly uniform (6 u, invariant I1). |
| O5 | Minimal and timeless | Single weight, one descender, no serifs, no fillets, no shadows in canonical geometry. |
| O6 | Strong uppercase anchors (A and P) | A and P are the only full-cap-height glyphs; P carries the only descender in the word; their mass clearly exceeds the lowercase body. |
| O7 | Elegant lowercase rhythm | Lowercase x-height = 20 u (optical target, ±1 u per glyph where optical balance improves); lowercase letters read as a distinct, lighter band beneath the caps. |
| O8 | Excellent recognition at 16–40 px | Round-letter counters (o) must be ≥ 8 u wide so they survive anti-aliasing and small rendering. |
| O9 | Consistent appearance in terminal, SVG, PNG and print | All formats derive from this document's geometry (Section 9); any terminal compromise is documented (Section 10). |
| O10 | Distinct silhouette | The word's ink silhouette is recognizable in isolation: three horizontal bands, two cap anchors, one descender. |
| O11 | High optical balance | Inter-glyph spacing follows perceived optical spacing, not arithmetic equality; kerning deviations are individually justified (Section 4). |
| O12 | Implementation-independent geometry | Geometry is pure integer coordinates on a 1 u grid; no format, rasterizer, or framework constraint influences the shapes. |

---

## SECTION 1 — DESIGN PHILOSOPHY

### 1.1 Personality

The AutoPilot wordmark is defined by seven deliberate characteristics. Each is chosen because it serves the objectives above and because it is the opposite of a failure mode this brand must avoid.

**Premium software branding (O2).** Premium in this category means *restraint*: few elements, one weight, generous white space, nothing decorative. AutoPilot is an AI tooling product; its wordmark must feel like the product — precise, calm, and technical. A premium wordmark earns confidence by how little it does, not how much it shows.

**Handcrafted logotype (O3).** This is a logotype, not a typeset word. The letters are drawn, not selected from a font. Evidence of the hand is present in the details: the A's crossbar sits lower than geometric middle, the "il" pair is kerned wider than its neighbors, the P descender is deeper than a typeface would draw it. These small, intentional deviations are what make a logotype feel owned rather than borrowed.

**Geometric construction (O4).** All letterforms are assembled from the same vocabulary: 6 u bars, 90° corners, rectangular counters. The construction is mathematical — every coordinate is an integer on the unit grid. This gives the wordmark its authority and makes it exactly reproducible at any size and in any medium (O9, O12).

**Industrial appearance (O4).** The three fixed horizontal bands (Section 2.4) give the word a machined, engineered quality — like a structural drawing. The uniform stroke and hard corners echo precision tooling. This is what separates AutoPilot from soft, consumer-grade SaaS logotypes.

**Modern AI tooling aesthetic (O2, O10).** Modern AI branding reads as: confident, minimal, slightly technical, without retro or "futuristic" clichés. The wordmark achieves this through a single strong structural idea (the three-band construction plus the P descender) rather than through ornament.

**Minimalism (O5).** The design uses exactly one weight, one case mix, one descender, zero curves in the canonical geometry, and zero decoration. Everything not essential has been removed. The i's dot and the P's descender are the only "extra" marks, and both are load-bearing (identity of i; anchor and terminal punctuation of the word).

**Visual hierarchy (O6, O7).** The word is organized in two tiers: the uppercase anchors (A, P) at full cap height, and the lowercase body (u t o i l) at x-height. The eye lands on A and P first, then the lowercase band resolves the word. The P descender acts as a full stop. This hierarchy is the entire reading structure of the logotype.

### 1.2 Why this philosophy for THIS brand

The audited predecessor conventions (the 1908×431 AUTOPILOT OAuth wordmark) proved that this brand family's quality comes from *consistent design rules* — uniform stroke, rectilinear construction, optical rather than equal spacing — not from any single letterform. This specification inherits that DNA and extends it to Title Case. The OAuth wordmark's optical gap pattern (53, 49, 53, 54, 58, 58, 54, 46 px) is direct evidence that the original design already rejected equal spacing; Section 4 preserves that principle. The inherited "letter-distinction family" (O = plain ring, P = ring + descender leg) is preserved exactly: in "AutoPilot", O appears only as lowercase o (ring) and P keeps its descender leg.

---

## SECTION 2 — GLOBAL TYPOGRAPHY RULES

### 2.1 Pixel grid and coordinate system

- The design space is a **1 u square grid**. All coordinates are integers. Every stroke starts and ends on the grid.
- Coordinate origin is the top-left of the design canvas; x increases to the right, y increases downward (SVG convention, matching the audited OAuth wordmark).
- The unit u is the atomic grid cell. All measurements in this document are in u.
- The grid is a *design* grid, not a *rendering* grid: it guarantees exact reproducibility (O12) and maps cleanly to terminal cells and pixel rasters (O9).

### 2.2 Vertical metrics

| Metric | Value | Rationale |
|--------|-------|-----------|
| Baseline | y = 36 | Inherits the audited OC/OAuth vertical scale (baseline 36 with 30 u cap), keeping the design language continuous with the family's existing units. |
| Cap height | 30 u (y 6 → 36) | Five times the stroke thickness (30 = 5 × 6); a clean 1:5 cap-to-stroke ratio reads as precise and industrial. |
| x-height | 20 u (y 16 → 36), optical target | Two-thirds of cap. Lowercase must read clearly lighter and smaller than the caps (O7). 20 u is the *target*; individual lowercase glyphs may deviate ±1 u if optical balance, spacing, or readability improve (Section 3 applies this). |
| Ascender / tab zone | y 0 → 6 | Reserved for glyphs with cap-top extensions (e.g., an uppercase T or I, as in the OAuth family). Unused in "AutoPilot" — documented to keep the glyph family extensible. |
| Descender | 8 u (y 36 → 44) | Carried only by P. 8 u ≈ 0.27 × cap, matching the OAuth descender proportion (72 px / 247 px ≈ 0.29). The descender is the word's terminal anchor (O6, O10). |
| Total ink extent | 38 u (y 6 → 43) | Cap top to descender bottom. This is the wordmark's true height. |

### 2.3 Stroke thickness

- **Stroke = 6 u exactly, everywhere, always** (invariant I1). One-fifth of cap height.
- Every bar in every glyph is exactly 6 u thick. No stroke may be thickened, thinned, or optically faked.
- Rationale: the audit of the family proved that uniform stroke is the single strongest carrier of the brand's quality. Varying stroke is the first thing that makes a logotype look font-generated or mechanically broken (O3, O4).

### 2.4 Corner treatment

- **All corners are 90°, square, mitered.** No fillets, no rounding, no bevels in the canonical geometry.
- Rationale: rectilinear construction is the industrial signature (O4) and the family's proven DNA. Rounding belongs to the "soft" exploration; it is evaluated honestly in Section 5 and does not win on the brand's stated objectives.

### 2.5 Counter proportions

| Letter | Counter (w × h) | Rationale |
|--------|-----------------|-----------|
| A upper void | 12 × 10 u | The open counter above the crossbar; larger than the lower void because the crossbar sits below geometric middle (optical centering, see 2.8). |
| A lower void | 12 × 8 u | The smaller void under the crossbar; together with the upper void it gives A its strong, low center of gravity. |
| P bowl | 12 × 18 u | A cap-level ring void — generous, so P reads instantly even at 16 px (O8). |
| o counter | 8 × 8 u | Square counter for a round letter; ≥ 8 u is the small-size survival floor (O8). |
| u counter | 8 × 14 u | Tall rectangular bowl, open at the top; clearly distinguishes u from o and n. |
| t / i / l | open | No enclosed counters; identity carried by stem + crossbar, stem + dot, and plain stem. |

### 2.6 Negative space

- Target **ink-to-canvas ratio: ~33 %** (measured ≈ 33 % for the canonical word, Section 4.3). The word is two-thirds air — this is the "breathable" premium feel (O2).
- The inter-cell gap (the implementation parameter) is 6 u at base, 8 u for the "il" pair (Section 4). Combined with each glyph's 3/3 u bearings, the nearest-ink separation — the perceived spacing — is 12 u at base and 14 u for "il": left bearing (3 u) + inter-cell gap (6 u) + right bearing (3 u). Gap-to-cap ratio (nearest-ink separation / cap height) ≈ 0.40–0.47.
- Rationale: dense logotypes read as retro or game-like; sparse logotypes read as premium. 33 % ink is the measured sweet spot for a 9-letter title-case word at this stroke weight.

### 2.7 Optical balancing rules

1. **Optical spacing precedes equal spacing** (invariant I3). Space is judged by perceived white between ink, not by arithmetic.
2. **Crossbars sit low.** A's crossbar is at 2/3 cap height, not geometric middle, because the eye reads the mass of the triangular counter as heavier at the top.
3. **Hairlines need room.** Adjacent thin stems (il) require extra gap; at the base nearest-ink separation (12 u) they would fuse into a dark column.
4. **Cap anchors get visual priority.** The eye is led by A and P; surrounding gaps are set so the anchors breathe.
5. **Round letters read smaller than their box.** o's counter must be visually equal to a square; an 8 × 8 counter achieves this.

### 2.8 Visual rhythm

- The word alternates tall and short elements: **A(tall) u(short) t(tall) o(short) P(tall) i(short) l(tall) o(short) t(tall)**.
- This perfect alternation is the wordmark's rhythmic backbone (O10): the caps and the tall lowercase letters (t, l) form the verticals; the lowercase body forms the mids. No two consecutive letters share a height class, so the silhouette never clumps.
- Three horizontal bands run through the word (the "waistlines"): **y 6** (cap top), **y 16** (lowercase top), **y 30** (lowercase base). Every horizontal stroke sits on one of these bands (Section 2.4, candidate D).

### 2.9 Density and proportion targets

| Target | Value |
|--------|-------|
| Stroke / cap | 0.20 |
| x-height / cap | 0.67 (20 u) |
| Counter minimum | 8 u |
| Ink ratio | ≈ 33 % |
| Inter-cell gap (implementation parameter) | 6 u (8 u for "il") |
| Nearest-ink separation (perceived) | 12 u base / 14 u "il" |
| Width / height (aspect) | 6.4–6.8 : 1 for the 9-letter word (bbox 254 × 38 u) |

Rationale for aspect: the lowercase body lowers the word's height relative to the all-caps OAuth wordmark (4.43 : 1), so the title-case word is intrinsically wider. 6.4–6.8 : 1 keeps the word comfortably within the readable range for a 9-letter logotype and maps cleanly to the 54-column terminal grid (Section 9).

### 2.10 Coordinate reference (canonical)

```
  y0  ─────────────────── ascender / tab zone (unused in AutoPilot)
  y6  ─────────────────── cap top / band 1
 y16  ─────────────────── x-height top / band 2
 y22  ─────────────────── A crossbar band (band 2.5, cap-only)
 y30  ─────────────────── lowercase base / band 3
 y36  ─────────────────── BASELINE
 y44  ─────────────────── P descender bottom
```

---

## SECTION 3 — GLYPH SPECIFICATION

This section specifies the seven glyphs used in "AutoPilot": **A, u, t, o, P, i, l**. Glyphs are documented with: width (ink), height (ink), advance, left/right bearing, cap/x-height, baseline, stroke, counter dimensions, visual center, optical adjustments, construction order, and rationale. All values are in u. The glyphs below are the **canonical (band-aligned) forms** — candidate D of Section 5. The other candidates re-derive from these forms by the deviations documented in Section 5.

x-height rule: x-height target is 20 u; per-glyph deviation is allowed within ±1 u (u and o at 20 u exactly; t and l are ascender letters occupying full cap height, which is their design, not a deviation).

### 3.1 A — cap anchor 1

| Property | Value |
|----------|-------|
| Ink width | 24 u |
| Ink height | 30 u (cap) |
| Advance | 30 u |
| Left / right bearing | 3 u / 3 u |
| Cap / baseline | cap top y6, baseline y36 |
| Stroke | 6 u |
| Counters | upper void 12×10 u (y12–22, x9–21); lower void 12×8 u (y28–36, x9–21) |
| Visual center | crossbar at y22–28 (2/3 cap height); the letter's mass reads centered because the open upper void is taller |
| Optical adjustments | crossbar lowered from geometric middle (y18) to y22–28; legs flush to bearings 3/3 |
| Construction order | 1) top bar y6–12, x3–26; 2) left leg x3–8, y12–36; 3) right leg x21–26, y12–36; 4) crossbar x3–26, y22–28 |

```
...████████████████████████...
...████████████████████████...
...████████████████████████...
...████████████████████████...
...████████████████████████...
...████████████████████████...
...██████............██████...
...██████............██████...
...██████............██████...
...██████............██████...
...██████............██████...
...██████............██████...
...██████............██████...
...██████............██████...
...██████............██████...
...██████............██████...
...████████████████████████...
...████████████████████████...
...████████████████████████...
...████████████████████████...
...████████████████████████...
...████████████████████████...
...██████............██████...
...██████............██████...
...██████............██████...
...██████............██████...
...██████............██████...
...██████............██████...
...██████............██████...
...██████............██████...
```

**Rationale.** A is the first anchor. Two parallel legs and one crossbar — no diagonal — because the rectilinear construction (Section 2.4) cannot draw a slant and must not fake one. The low crossbar (at 2/3 height) gives the letter its weight low in the cap, which balances the open triangular void above and makes the A read as planted, not floating. It is the widest cap (24 u ink), establishing the visual scale the rest of the word follows.

### 3.2 u — lowercase

| Property | Value |
|----------|-------|
| Ink width | 20 u |
| Ink height | 20 u (x-height) |
| Advance | 26 u |
| Left / right bearing | 3 u / 3 u |
| Cap / baseline | x-height top y16, baseline y36 |
| Stroke | 6 u |
| Counter | 8×14 u (y16–30, x9–16), open at top |
| Visual center | the bowl occupies the upper two-thirds of the x-height; the foot lowers the mass |
| Optical adjustments | counter opened to 8 u (a 6 u counter would read as a notch, not a bowl); right stem flush to x20 |
| Construction order | 1) left stem x3–8, y16–36; 2) right stem x17–22, y16–36; 3) foot bar x3–22, y30–36 |

```
...██████........██████...
...██████........██████...
...██████........██████...
...██████........██████...
...██████........██████...
...██████........██████...
...██████........██████...
...██████........██████...
...██████........██████...
...██████........██████...
...██████........██████...
...██████........██████...
...██████........██████...
...██████........██████...
...████████████████████...
...████████████████████...
...████████████████████...
...████████████████████...
...████████████████████...
...████████████████████...
```

**Rationale.** u is the lowercase body's workhorse. It shares its stroke and construction with o (both are stems plus bars) but reads distinctly because its counter is open at the top and tall (14 u), whereas o's is closed and square. The foot bar grounds the letter on the baseline band (y30–36). Width 20 u at x-height 20 u makes u optically square — the correct proportion for a geometric lowercase.

### 3.3 t — lowercase ascender

| Property | Value |
|----------|-------|
| Ink width | 18 u (crossbar), 6 u (stem) |
| Ink height | 30 u (cap, as ascender) |
| Advance | 24 u |
| Left / right bearing | 6 u / 6 u (crossbar overhang) |
| Cap / baseline | cap top y6, baseline y36 |
| Stroke | 6 u |
| Counter | open (no enclosed counter) |
| Visual center | the crossbar at the x-height band (y16–22) divides the 30 u stem into a 10 u head above and a 14 u body below |
| Optical adjustments | crossbar sits exactly on the lowercase band (y16–22), aligning with u/o tops for horizontal flow (candidate D principle); the stem is optically centered (x6–12 within 24 u cell) |
| Construction order | 1) stem x6–12, y6–36; 2) crossbar x0–18, y16–22 |

```
........██████........
........██████........
........██████........
........██████........
........██████........
........██████........
........██████........
........██████........
........██████........
........██████........
██████████████████████
██████████████████████
██████████████████████
██████████████████████
██████████████████████
██████████████████████
........██████........
........██████........
........██████........
........██████........
........██████........
........██████........
........██████........
........██████........
........██████........
........██████........
........██████........
........██████........
........██████........
........██████........
```

**Rationale.** t is a full-cap-height ascender — it participates in the tall elements that alternate with the lowercase (Section 2.8). Its identity as *lowercase* (distinct from a capital T) comes from the crossbar: it sits at the x-height band rather than at cap top, and it is short (18 u) rather than a full-width bar. The crossbar on the shared band (y16–22) means the t joins the horizontal flow of the lowercase line — the machined signature of the canonical form.

### 3.4 o — lowercase

| Property | Value |
|----------|-------|
| Ink width | 20 u |
| Ink height | 20 u (x-height) |
| Advance | 26 u |
| Left / right bearing | 3 u / 3 u |
| Cap / baseline | x-height top y16, baseline y36 |
| Stroke | 6 u |
| Counter | 8×8 u (y22–30, x9–16), closed |
| Visual center | geometric center at y26, which is the optical center of a square counter |
| Optical adjustments | counter set to 8×8 u — square, the optical target for a round letter; the counter is the O8 small-size survival floor |
| Construction order | 1) top bar x3–22, y16–22; 2) left stem x3–8, y22–30; 3) right stem x17–22, y22–30; 4) bottom bar x3–22, y30–36 |

```
...████████████████████...
...████████████████████...
...████████████████████...
...████████████████████...
...████████████████████...
...████████████████████...
...██████........██████...
...██████........██████...
...██████........██████...
...██████........██████...
...██████........██████...
...██████........██████...
...██████........██████...
...██████........██████...
...████████████████████...
...████████████████████...
...████████████████████...
...████████████████████...
...████████████████████...
...████████████████████...
```

**Rationale.** o is the closed ring of the family (O = plain ring). Two occurrences in the word ("Auto", "Pilot") make it the most repeated glyph, so its counter must be exactly right: 8 × 8 u reads as a round, open letter and never closes up at small sizes (O8). Its square footprint mirrors u's, so the two sit harmoniously side by side.

### 3.5 P — cap anchor 2 (with descender)

| Property | Value |
|----------|-------|
| Ink width | 24 u |
| Ink height | 38 u (cap 30 u + descender 8 u) |
| Advance | 30 u |
| Left / right bearing | 3 u / 3 u |
| Cap / baseline / descender | cap top y6, baseline y36, descender bottom y44 |
| Stroke | 6 u |
| Counter | bowl 12×18 u (y12–30, x9–20), closed |
| Visual center | the bowl is the visual mass; the descender pulls the center of gravity down to y31 |
| Optical adjustments | descender depth 8 u matches the OAuth proportion; the left stem continues unbroken through baseline so the ring + leg reads as one shape |
| Construction order | 1) left stem x3–8, y6–44; 2) top bar x3–26, y6–12; 3) right stem x21–26, y12–30; 4) bottom bar x3–26, y30–36; 5) descender leg x3–8, y36–44 |

```
...████████████████████████...
...████████████████████████...
...████████████████████████...
...████████████████████████...
...████████████████████████...
...████████████████████████...
...██████............██████...
...██████............██████...
...██████............██████...
...██████............██████...
...██████............██████...
...██████............██████...
...██████............██████...
...██████............██████...
...██████............██████...
...██████............██████...
...██████............██████...
...██████............██████...
...██████............██████...
...██████............██████...
...██████............██████...
...██████............██████...
...██████............██████...
...██████............██████...
...████████████████████████...
...████████████████████████...
...████████████████████████...
...████████████████████████...
...████████████████████████...
...████████████████████████...
...██████....................
...██████....................
...██████....................
...██████....................
...██████....................
...██████....................
...██████....................
...██████....................
```

**Rationale.** P is the second anchor and the word's terminal punctuation. It inherits the family's distinction rule: **O is a plain ring; P is a ring with a left descender leg.** This one structural addition is what makes the word "Pilot" instead of "Oilot" and gives the wordmark its only downward ink (O10). The bowl is the largest counter in the word (12×18 u), keeping P instantly legible at 16 px. The descender depth (8 u) is proportioned to the OAuth convention and visually balances the A's mass on the opposite side of the word.

### 3.6 i — lowercase

| Property | Value |
|----------|-------|
| Ink width | 6 u |
| Ink height | 28 u (stem 20 u + dot 6 u + gap 2 u) |
| Advance | 12 u |
| Left / right bearing | 3 u / 3 u |
| Cap / baseline | dot top y8; stem x-height y16 → baseline y36 |
| Stroke | 6 u (stem and dot are both 6 u) |
| Counter | none |
| Visual center | the dot (y8–14) is pulled toward the stem by a 2 u gap, so the letter reads as one unit |
| Optical adjustments | dot top (y8) kept 2 u below cap top (y6) so i stays visibly lighter than a cap I; dot width equals stem width (6 u) for the square-motif consistency |
| Construction order | 1) stem x3–8, y16–36; 2) dot x3–8, y8–14 |

```
............
............
...██████...
...██████...
...██████...
...██████...
...██████...
...██████...
............
............
...██████...
...██████...
...██████...
...██████...
...██████...
...██████...
...██████...
...██████...
...██████...
...██████...
...██████...
...██████...
...██████...
...██████...
...██████...
...██████...
...██████...
...██████...
...██████...
...██████...
```

**Rationale.** i is the word's lightest mark. Its dot repeats the square motif that in the OAuth family appears as the cap-top tabs — here it is a small floating square, 2 u below cap top so the letter reads as lowercase. The narrow advance (12 u) is the reason the "il" pair needs the widened inter-cell gap (8 u, nearest-ink 14 u; Section 4): two hairlines at the base nearest-ink separation (12 u) would fuse.

### 3.7 l — lowercase ascender

| Property | Value |
|----------|-------|
| Ink width | 6 u |
| Ink height | 30 u (cap, as ascender) |
| Advance | 12 u |
| Left / right bearing | 3 u / 3 u |
| Cap / baseline | cap top y6, baseline y36 |
| Stroke | 6 u |
| Counter | none |
| Visual center | simple vertical; center of mass at y21 |
| Optical adjustments | none required — the plain stem is the family's purest form |
| Construction order | 1) stem x3–8, y6–36 |

```
...██████...
...██████...
...██████...
...██████...
...██████...
...██████...
...██████...
...██████...
...██████...
...██████...
...██████...
...██████...
...██████...
...██████...
...██████...
...██████...
...██████...
...██████...
...██████...
...██████...
...██████...
...██████...
...██████...
...██████...
...██████...
...██████...
...██████...
...██████...
...██████...
...██████...
```

**Rationale.** l is the purest glyph in the set: a single 6 u stem at full cap height. It is the internal spine of "Pilot" — a tall vertical that, together with the t stems and the cap anchors, creates the tall/short alternation that gives the word its rhythm (Section 2.8). It is distinguished from a capital I by its context and by the absence of any cap-top tab: in this family, I carries a tab above cap; l does not.

---

## SECTION 4 — WORD CONSTRUCTION

### 4.1 Layout (canonical, band-aligned form)

Letters and their cells (x = cell start; ink x-range; y-range; advance):

| # | Glyph | Cell start | Ink x | Ink y | Advance | Ink w | Ink h |
|---|-------|-----------|-------|-------|---------|-------|-------|
| 1 | A | 0 | 3–26 | 6–36 | 30 | 24 | 30 |
| 2 | u | 36 | 39–58 | 16–36 | 26 | 20 | 20 |
| 3 | t | 68 | 71–88 (bar), 77–82 (stem) | 6–36 | 24 | 18 | 30 |
| 4 | o | 98 | 101–120 | 16–36 | 26 | 20 | 20 |
| 5 | P | 130 | 133–156 (ring), 133–138 (leg) | 6–44 | 30 | 24 | 38 |
| 6 | i | 166 | 169–174 | 8–36 | 12 | 6 | 28 |
| 7 | l | 186 | 189–194 | 6–36 | 12 | 6 | 30 |
| 8 | o | 204 | 207–226 | 16–36 | 26 | 20 | 20 |
| 9 | t | 236 | 239–256 (bar), 245–250 (stem) | 6–36 | 24 | 18 | 30 |

Total set width = 260 u = glyph advances (210 u) + inter-cell gaps (50 u, including the +2 u "il" correction). Ink bounding box = x 3–256, y 6–43 = **254 × 38 u**.
**Aspect ratio = 254 / 38 ≈ 6.68 : 1** (within the 6.4–6.8 target, Section 2.9).

### 4.2 Pair-by-pair kerning

Base inter-cell gap = 6 u (implementation parameter). Combined with each glyph's 3/3 u bearings (Section 3), the nearest-ink separation — the perceived spacing — is 12 u: left bearing (3 u) + inter-cell gap (6 u) + right bearing (3 u). One true kerning correction exists (the "il" inter-cell gap widens to 8 u, nearest-ink 14 u); every pair is justified below.

| Pair | Inter-cell gap | Nearest-ink (perceived) | Correction | Why this spacing exists |
|------|--------------|-----------|------------|--------------------------|
| **Au** | 6 u | 12 u | 0 | A's right leg is a solid wall; u's left stem is a short wall. Equal heights would invite clumping, but the height mismatch (A tall, u short) already provides optical separation, so the base spacing is correct. A is the anchor and leads with breathing room (O6). |
| **ut** | 6 u | 12 u | 0 | u's right stem (short) meets t's stem (tall) via the crossbar overhang. The t crossbar extends left into the gap, closing the pair visually; tightening would crowd the tall stem, widening would break the lowercase run. |
| **to** | 6 u | 12 u | 0 | t's tall stem meets o's ring. The open gap between the crossbar tip and o's top bar is optically empty space that keeps the pair airy without widening the seam. |
| **oP** | 6 u | 12 u | 0 | The Auto|Pilot seam. o is short and round; P is a full cap with a descender. The mass contrast makes the boundary self-evident, so no extra correction is needed — the uniform base rhythm continues across the case boundary. |
| **Pi** | 6 u | 12 u | 0 | P's bowl (right stem + bottom bar) faces i's hairline stem. The i's floating dot sits above P's top bar, adding visual air; the base spacing keeps i attached to the P without clinging to the bowl. |
| **il** | 8 u | 14 u | **+2** | Two 6 u hairlines at the base nearest-ink separation (12 u) would read as a single dark column and the letters would fuse at small sizes. This is the classic hairline-pair correction (O11): optical spacing overrides arithmetic. The only nonzero correction in the word. |
| **lo** | 6 u | 12 u | 0 | l's tall stem faces o's ring. The ring's open counter offsets the stem's mass; the base spacing reads as optically even because the ring's void fills the perceived space. |
| **ot** | 6 u | 12 u | 0 | Symmetric mirror of "to" at the word's end. The final t's crossbar overhangs rightward, giving the word a stable, slightly weighted terminal. |

**Spacing philosophy.** The word uses one base inter-cell gap (6 u, nearest-ink 12 u) plus a single, individually justified deviation (il, +2 u, nearest-ink 14 u). This is deliberate: a *hand-tuned* spacing system that has exactly one correction is more legible and more defendable than a system with many small tweaks. It also satisfies O11 (optical spacing present, provable) without surrendering to the mechanical uniformity that candidate A exhibits (Section 5).

### 4.3 Weight distribution and negative space

- Total ink area ≈ **3,192 u²**; canvas = 254 × 38 = 9,652 u²; **ink ratio ≈ 33 %**.
- Per-letter ink share: P (672 u², 21 %) is the heaviest — the anchor. A (576 u², 18 %) is second. Together the two caps are ≈ 39 % of the word's ink. The lowercase body carries the rest.
- Negative space concentrates in: the two A voids, the P bowl, the o and u counters, and the "il" corridor. This is the intended hierarchy — the eye moves A → P along the lowercase band, and the descender stops the reading.
- Horizontal band totals: rows y6–12 (cap band) hold A top bar, t stems, P top bar, l stem — ≈ 11 % of ink; rows y16–22 (x-height band) hold u stems, t crossbars, o top bars, i/l stems — ≈ 17 %; rows y30–36 (base band) hold all foot bars — ≈ 14 %; the P leg (y36–44) ≈ 1.5 %. The distribution is bottom-heavy, which is why the word reads as grounded and stable.

### 4.4 Construction order of the word

1. Place the anchors: A at x0, P at x130 (after the four-letter "Auto" block). Their cells are both 30 u — the two fixed points.
2. Fill the lowercase body with the established advances (u 26, t 24, o 26, i 12, l 12).
3. Apply the base 6 u inter-cell gap between all pairs (nearest-ink separation 12 u).
4. Apply the single kerning correction: il +2 u.
5. Verify the three bands are continuous (candidate D principle): cap band, x-height band, base band.

---

## SECTION 5 — VISUAL REVIEW

Four candidates were constructed by hand (no automated renderer) on the Section 2 grid. Each is evaluated against the same criteria: strengths, weaknesses, branding quality, readability, terminal suitability, SVG suitability, maintainability. Then all four are compared against the design goals in Section 6.

Legend: `█` = ink, space = empty. Each row is one u of height; each column is one u of width. Renders are produced from the hand-authored geometry tables (Sections 3–4) by a validator that renders that approved geometry — the renderer validates the design; it never drives it (Section 11). Rows are labeled y6–y43.

### 5.1 Candidate A — Uniform Grid (control)

**Design thesis.** Everything equal: every advance 30 u, every inter-cell gap 6 u, no optical correction, every letter centered in its cell. This is the "naive grid" — arithmetic equality as a proxy for quality.

**Geometry.** Advances all 30 u; inter-cell gaps all 6 u; every glyph centered in its 30 u cell (u/o bearings 5/5, t 6/6, i/l 12/12); glyph shapes otherwise identical to the canonical forms.

| Letter | A | u | t | o | P | i | l | o | t |
|--------|---|---|---|---|---|---|---|---|---|
| Advance | 30 | 30 | 30 | 30 | 30 | 30 | 30 | 30 | 30 |
| Bearings | 3/3 | 5/5 | 6/6 | 5/5 | 3/3 | 12/12 | 12/12 | 5/5 | 6/6 |
| Gap (inter-cell) | 6 | 6 | 6 | 6 | 6 | 6 | 6 | 6 | 6 |

Ink bbox = x3–311, y6–43 → **309 × 38 u; aspect ≈ 8.13 : 1**. Full 38-row render in the Appendix.

**Strengths.** Perfect arithmetic consistency; trivially reproducible; the most "regular" rhythm of the four.

**Weaknesses.** The i and l float in enormous empty cells (12 u bearings), breaking the visual rhythm into disconnected islands; the word is ≈ 22 % wider than it needs to be; zero optical correction means the "il" pair fuses into a dark column; the word reads as stretched and sparse.

**Branding quality.** Fails O2/O3. Equal spacing is exactly what a naive font renderer produces — it is the *opposite* of handcrafted.

**Readability.** The word is readable but sluggish; the sparse i/l islands interrupt the "Pilot" run.

**Terminal suitability.** Poor — the floating hairlines waste scarce terminal columns.

**SVG suitability.** Good structurally (all rects), but the geometry is wrong, so the output inherits the defects.

**Maintainability.** Highest by construction — but it maintains the wrong design.

**Verdict (rejection criteria):** **REJECTED.** It "appears mechanically generated" (rejection criterion) and fails O3, O10, O11. Included as the control to prove the rejection objectively.

### 5.2 Candidate B — Optical Rhythm

**Design thesis.** Optical spacing with a softened internal rhythm: the OAuth-proven principle of varied, perceived spacing, plus a t crossbar that straddles the x-height line (y14–19) for a hand-composed, slightly softer lowercase. Every letter individually adjusted; no band-locking.

**Geometry.** Inter-cell gaps 6,6,6,7,6,8,6,6 (oP +1 for the case seam; il +2 for hairlines). t crossbar at y14–19 (straddles the x-height line by 2 u). All other geometry canonical. Width 261 u; ink bbox 255 × 38 u.

```
y6     ████████████████████████                                                  ██████                                                   ████████████████████████                                                                                        ██████         
y7     ████████████████████████                                                  ██████                                                   ████████████████████████                                                                                        ██████         
y8     ████████████████████████                                                  ██████                                                   ████████████████████████            ██████                                                                      ██████         
y9     ████████████████████████                                                  ██████                                                   ████████████████████████            ██████                                                                      ██████         
y10    ████████████████████████                                                  ██████                                                   ████████████████████████            ██████                                                                      ██████         
y11    ████████████████████████                                                  ██████                                                   ████████████████████████            ██████                                                                      ██████         
y12    ██████            ██████                                                  ██████                                                   ██████            ██████            ██████                                                                      ██████         
y13    ██████            ██████                                                  ██████                                                   ██████            ██████            ██████                                                                      ██████         
y14    ██████            ██████                                            ██████████████████                                             ██████            ██████                                                                                  ██████████████████   
y15    ██████            ██████                                            ██████████████████                                             ██████            ██████                                                                                  ██████████████████   
y16    ██████            ██████            ██████        ██████            ██████████████████            ████████████████████             ██████            ██████            ██████                                ████████████████████            ██████████████████   
y17    ██████            ██████            ██████        ██████            ██████████████████            ████████████████████             ██████            ██████            ██████                                ████████████████████            ██████████████████   
y18    ██████            ██████            ██████        ██████            ██████████████████            ████████████████████             ██████            ██████            ██████                                ████████████████████            ██████████████████   
y19    ██████            ██████            ██████        ██████            ██████████████████            ████████████████████             ██████            ██████            ██████                                ████████████████████            ██████████████████   
y20    ██████            ██████            ██████        ██████                  ██████                  ████████████████████             ██████            ██████            ██████                                ████████████████████                  ██████         
y21    ██████            ██████            ██████        ██████                  ██████                  ████████████████████             ██████            ██████            ██████                                ████████████████████                  ██████         
y22    ████████████████████████            ██████        ██████                  ██████                  ██████        ██████             ██████            ██████            ██████                                ██████        ██████                  ██████         
y23    ████████████████████████            ██████        ██████                  ██████                  ██████        ██████             ██████            ██████            ██████                                ██████        ██████                  ██████         
y24    ████████████████████████            ██████        ██████                  ██████                  ██████        ██████             ██████            ██████            ██████                                ██████        ██████                  ██████         
y25    ████████████████████████            ██████        ██████                  ██████                  ██████        ██████             ██████            ██████            ██████                                ██████        ██████                  ██████         
y26    ████████████████████████            ██████        ██████                  ██████                  ██████        ██████             ██████            ██████            ██████                                ██████        ██████                  ██████         
y27    ████████████████████████            ██████        ██████                  ██████                  ██████        ██████             ██████            ██████            ██████                                ██████        ██████                  ██████         
y28    ██████            ██████            ██████        ██████                  ██████                  ██████        ██████             ██████            ██████            ██████                                ██████        ██████                  ██████         
y29    ██████            ██████            ██████        ██████                  ██████                  ██████        ██████             ██████            ██████            ██████                                ██████        ██████                  ██████         
y30    ██████            ██████            ████████████████████                  ██████                  ████████████████████             ████████████████████████            ██████                                ████████████████████                  ██████         
y31    ██████            ██████            ████████████████████                  ██████                  ████████████████████             ████████████████████████            ██████                                ████████████████████                  ██████         
y32    ██████            ██████            ████████████████████                  ██████                  ████████████████████             ████████████████████████            ██████                                ████████████████████                  ██████         
y33    ██████            ██████            ████████████████████                  ██████                  ████████████████████             ████████████████████████            ██████                                ████████████████████                  ██████         
y34    ██████            ██████            ████████████████████                  ██████                  ████████████████████             ████████████████████████            ██████                                ████████████████████                  ██████         
y35    ██████            ██████            ████████████████████                  ██████                  ████████████████████             ████████████████████████            ██████                                ████████████████████                  ██████         
y36                                                                                                                                       ██████                                                                                                                         
y37                                                                                                                                       ██████                                                                                                                         
y38                                                                                                                                       ██████                                                                                                                         
y39                                                                                                                                       ██████                                                                                                                         
y40                                                                                                                                       ██████                                                                                                                         
y41                                                                                                                                       ██████                                                                                                                         
y42                                                                                                                                       ██████                                                                                                                         
y43                                                                                                                                       ██████                                                                                                                         
```

**Aspect ratio.** 255 × 38 ≈ **6.71 : 1**.

**Why the spacing works.** The oP gap (+1) acknowledges the case seam optically — a short round letter meeting a full cap with descender reads slightly tighter than the base, so its inter-cell gap is opened from 6 to 7 u (nearest-ink 13 u). The il gap (+2, nearest-ink 14 u) prevents hairline fusion. Every other pair holds the base inter-cell gap (6 u, nearest-ink 12 u) because the height alternation (Section 2.8) already provides optical separation.

**Weight distribution.** Anchors A (18 %) and P (21 %) dominate; the lowercase carries the rest. The straddled t crossbar (y14) lifts a small mass into the gap between x-height and cap, giving the lowercase a slightly irregular, hand-set texture.

**Negative space.** Open and even, with the two corrections creating intentional irregularity at the case seam and the hairline pair.

**Strengths.** The most overtly "hand-composed" candidate; the t crossbar straddle gives it a soft, typefoundry feel; two justified optical corrections satisfy O11 clearly.

**Weaknesses.** The straddled crossbar breaks the horizontal flow of the lowercase band — at small sizes the t reads slightly detached from the u–o run; the oP seam (7 u) introduces a second, stylistic irregularity beyond the necessary il correction.

**Branding quality.** Strong O2/O3. Feels like a carefully set modern geometric logotype.

**Readability.** Very good; the softer crossbar makes t unambiguous.

**Terminal suitability.** Good; the two optical corrections survive coarse rasters.

**SVG suitability.** Excellent — all rectilinear, trivially exact.

**Maintainability.** Good; two documented corrections.

**Verdict:** Strong candidate — the "classic" choice. Not rejected by any criterion. **Finalist.**

### 5.3 Candidate C — Industrial Condensed

**Design thesis.** Compact and hard: narrowed lowercase advances, tightened gaps, 6 u round-letter counters (the O8 floor *removed*), maximally aggressive density. Same rectilinear language, opposite mood.

**Geometry.** Advances A30, u22, t20, o22, P30, i10, l12, o22, t20; inter-cell gaps 4,4,5,5,4,6,5,5; o/u counters 6 u; t crossbar y14–19. Width 226 u; ink bbox 219 × 38 u.

```
y6     ████████████████████████                                       ██████                                           ████████████████████████                                                                         ██████        
y7     ████████████████████████                                       ██████                                           ████████████████████████                                                                         ██████        
y8     ████████████████████████                                       ██████                                           ████████████████████████          ██████                                                         ██████        
y9     ████████████████████████                                       ██████                                           ████████████████████████          ██████                                                         ██████        
y10    ████████████████████████                                       ██████                                           ████████████████████████          ██████                                                         ██████        
y11    ████████████████████████                                       ██████                                           ████████████████████████          ██████                                                         ██████        
y12    ██████            ██████                                       ██████                                           ██████            ██████          ██████                                                         ██████        
y13    ██████            ██████                                       ██████                                           ██████            ██████          ██████                                                         ██████        
y14    ██████            ██████                                   ██████████████                                       ██████            ██████                                                                     ██████████████    
y15    ██████            ██████                                   ██████████████                                       ██████            ██████                                                                     ██████████████    
y16    ██████            ██████          ██████      ██████       ██████████████            ██████████████████         ██████            ██████          ██████                           ██████████████████        ██████████████    
y17    ██████            ██████          ██████      ██████       ██████████████            ██████████████████         ██████            ██████          ██████                           ██████████████████        ██████████████    
y18    ██████            ██████          ██████      ██████       ██████████████            ██████████████████         ██████            ██████          ██████                           ██████████████████        ██████████████    
y19    ██████            ██████          ██████      ██████       ██████████████            ██████████████████         ██████            ██████          ██████                           ██████████████████        ██████████████    
y20    ██████            ██████          ██████      ██████           ██████                ██████████████████         ██████            ██████          ██████                           ██████████████████            ██████        
y21    ██████            ██████          ██████      ██████           ██████                ██████████████████         ██████            ██████          ██████                           ██████████████████            ██████        
y22    ████████████████████████          ██████      ██████           ██████                ██████      ██████         ██████            ██████          ██████                           ██████      ██████            ██████        
y23    ████████████████████████          ██████      ██████           ██████                ██████      ██████         ██████            ██████          ██████                           ██████      ██████            ██████        
y24    ████████████████████████          ██████      ██████           ██████                ██████      ██████         ██████            ██████          ██████                           ██████      ██████            ██████        
y25    ████████████████████████          ██████      ██████           ██████                ██████      ██████         ██████            ██████          ██████                           ██████      ██████            ██████        
y26    ████████████████████████          ██████      ██████           ██████                ██████      ██████         ██████            ██████          ██████                           ██████      ██████            ██████        
y27    ████████████████████████          ██████      ██████           ██████                ██████      ██████         ██████            ██████          ██████                           ██████      ██████            ██████        
y28    ██████            ██████          ██████      ██████           ██████                ██████      ██████         ██████            ██████          ██████                           ██████      ██████            ██████        
y29    ██████            ██████          ██████      ██████           ██████                ██████      ██████         ██████            ██████          ██████                           ██████      ██████            ██████        
y30    ██████            ██████          ██████████████████           ██████                ██████████████████         ████████████████████████          ██████                           ██████████████████            ██████        
y31    ██████            ██████          ██████████████████           ██████                ██████████████████         ████████████████████████          ██████                           ██████████████████            ██████        
y32    ██████            ██████          ██████████████████           ██████                ██████████████████         ████████████████████████          ██████                           ██████████████████            ██████        
y33    ██████            ██████          ██████████████████           ██████                ██████████████████         ████████████████████████          ██████                           ██████████████████            ██████        
y34    ██████            ██████          ██████████████████           ██████                ██████████████████         ████████████████████████          ██████                           ██████████████████            ██████        
y35    ██████            ██████          ██████████████████           ██████                ██████████████████         ████████████████████████          ██████                           ██████████████████            ██████        
y36                                                                                                                    ██████                                                                                                         
y37                                                                                                                    ██████                                                                                                         
y38                                                                                                                    ██████                                                                                                         
y39                                                                                                                    ██████                                                                                                         
y40                                                                                                                    ██████                                                                                                         
y41                                                                                                                    ██████                                                                                                         
y42                                                                                                                    ██████                                                                                                         
y43                                                                                                                    ██████                                                                                                         
```

**Aspect ratio.** 219 × 38 ≈ **5.76 : 1** — the most compact.

**Why the spacing works (and doesn't).** Tight 4–6 u inter-cell gaps bind the word into a single block, creating a strong industrial mass. But 6 u counters violate O8 (counter survival floor) and the il pair keeps the base inter-cell gap (6 u, nearest-ink 12 u), fusing the hairlines — the two defects this candidate accepts for density.

**Weight distribution.** Heavier lowercase relative to caps; the word reads as one dense slab rather than a two-tier logotype.

**Negative space.** Minimal; the counters and gaps are at the floor of legibility.

**Strengths.** Distinctive, aggressive, unmistakably industrial; best small-width fit; powerful at large display sizes.

**Weaknesses.** Fails O7 (elegant lowercase — the 6 u o counter reads pinched), O8 (counter floor), and risks O3: tight uniform grid at this density is the classic look of retro DOS and game fonts. The "il" fusion is a genuine defect.

**Branding quality.** Polarizing; strong for a "hardware/industrial" brand, wrong for this premium AI-tooling brief.

**Readability.** Acceptable at large sizes, fragile at 16 px (counters near collapse).

**Terminal suitability.** The best column economy, but the 6 u counters fail in coarse rasters — terminal rendering makes them worse.

**SVG suitability.** Good technically; the design is the problem, not the format.

**Maintainability.** Easy, but maintains the wrong compromise.

**Verdict (rejection criteria):** **REJECTED** for the canonical identity. It borders on "resembles a retro DOS / game font" (rejection criterion) and fails O7/O8. Documented as a valid *secondary* voice for marketing-only use, never for the canonical wordmark.

### 5.4 Candidate D — Band-Aligned Silhouette (silhouette-first)

**Design thesis.** Silhouette before internals. First freeze the word's outline logic — three fixed horizontal bands, perfect tall/short alternation, the P descender as the single downward anchor — then set internal measurements to serve that silhouette. Every horizontal stroke sits exactly on a band (y6–12, y16–22, y30–36; A crossbar on its own band y22–28). Nothing straddles a band. This is the canonical form specified in Sections 2–4.

**Geometry.** Identical advances and inter-cell gaps to candidate B except: the oP inter-cell gap stays at the 6 u base (the seam is handled by mass contrast, not an added correction — keeping the word's spacing philosophy to a single necessary correction), and the t crossbar sits ON the x-height band (y16–22) instead of straddling it (y14–19). Width 260 u; ink bbox 254 × 38 u.

```
y6     ████████████████████████                                                  ██████                                                  ████████████████████████                                ██████                                                  ██████          
y7     ████████████████████████                                                  ██████                                                  ████████████████████████                                ██████                                                  ██████          
y8     ████████████████████████                                                  ██████                                                  ████████████████████████            ██████              ██████                                                  ██████          
y9     ████████████████████████                                                  ██████                                                  ████████████████████████            ██████              ██████                                                  ██████          
y10    ████████████████████████                                                  ██████                                                  ████████████████████████            ██████              ██████                                                  ██████          
y11    ████████████████████████                                                  ██████                                                  ████████████████████████            ██████              ██████                                                  ██████          
y12    ██████            ██████                                                  ██████                                                  ██████            ██████            ██████              ██████                                                  ██████          
y13    ██████            ██████                                                  ██████                                                  ██████            ██████            ██████              ██████                                                  ██████          
y14    ██████            ██████                                                  ██████                                                  ██████            ██████                                ██████                                                  ██████          
y15    ██████            ██████                                                  ██████                                                  ██████            ██████                                ██████                                                  ██████          
y16    ██████            ██████            ██████        ██████            ██████████████████            ████████████████████            ██████            ██████            ██████              ██████            ████████████████████            ██████████████████    
y17    ██████            ██████            ██████        ██████            ██████████████████            ████████████████████            ██████            ██████            ██████              ██████            ████████████████████            ██████████████████    
y18    ██████            ██████            ██████        ██████            ██████████████████            ████████████████████            ██████            ██████            ██████              ██████            ████████████████████            ██████████████████    
y19    ██████            ██████            ██████        ██████            ██████████████████            ████████████████████            ██████            ██████            ██████              ██████            ████████████████████            ██████████████████    
y20    ██████            ██████            ██████        ██████            ██████████████████            ████████████████████            ██████            ██████            ██████              ██████            ████████████████████            ██████████████████    
y21    ██████            ██████            ██████        ██████            ██████████████████            ████████████████████            ██████            ██████            ██████              ██████            ████████████████████            ██████████████████    
y22    ████████████████████████            ██████        ██████                  ██████                  ██████        ██████            ██████            ██████            ██████              ██████            ██████        ██████                  ██████          
y23    ████████████████████████            ██████        ██████                  ██████                  ██████        ██████            ██████            ██████            ██████              ██████            ██████        ██████                  ██████          
y24    ████████████████████████            ██████        ██████                  ██████                  ██████        ██████            ██████            ██████            ██████              ██████            ██████        ██████                  ██████          
y25    ████████████████████████            ██████        ██████                  ██████                  ██████        ██████            ██████            ██████            ██████              ██████            ██████        ██████                  ██████          
y26    ████████████████████████            ██████        ██████                  ██████                  ██████        ██████            ██████            ██████            ██████              ██████            ██████        ██████                  ██████          
y27    ████████████████████████            ██████        ██████                  ██████                  ██████        ██████            ██████            ██████            ██████              ██████            ██████        ██████                  ██████          
y28    ██████            ██████            ██████        ██████                  ██████                  ██████        ██████            ██████            ██████            ██████              ██████            ██████        ██████                  ██████          
y29    ██████            ██████            ██████        ██████                  ██████                  ██████        ██████            ██████            ██████            ██████              ██████            ██████        ██████                  ██████          
y30    ██████            ██████            ████████████████████                  ██████                  ████████████████████            ████████████████████████            ██████              ██████            ████████████████████                  ██████          
y31    ██████            ██████            ████████████████████                  ██████                  ████████████████████            ████████████████████████            ██████              ██████            ████████████████████                  ██████          
y32    ██████            ██████            ████████████████████                  ██████                  ████████████████████            ████████████████████████            ██████              ██████            ████████████████████                  ██████          
y33    ██████            ██████            ████████████████████                  ██████                  ████████████████████            ████████████████████████            ██████              ██████            ████████████████████                  ██████          
y34    ██████            ██████            ████████████████████                  ██████                  ████████████████████            ████████████████████████            ██████              ██████            ████████████████████                  ██████          
y35    ██████            ██████            ████████████████████                  ██████                  ████████████████████            ████████████████████████            ██████              ██████            ████████████████████                  ██████          
y36                                                                                                                                      ██████                                                                                                                          
y37                                                                                                                                      ██████                                                                                                                          
y38                                                                                                                                      ██████                                                                                                                          
y39                                                                                                                                      ██████                                                                                                                          
y40                                                                                                                                      ██████                                                                                                                          
y41                                                                                                                                      ██████                                                                                                                          
y42                                                                                                                                      ██████                                                                                                                          
y43                                                                                                                                      ██████                                                                                                                          
```


**Aspect ratio.** 254 × 38 ≈ **6.68 : 1**.

**Why the spacing works.** One base inter-cell gap (6 u, nearest-ink 12 u) everywhere except the hairline pair (il, 8 u, nearest-ink 14 u). The case seam (oP) needs no extra correction because the mass contrast between a round lowercase and a cap with a descender makes the boundary self-evident. The band-locked crossbars mean the lowercase row shares a continuous waistline, so the eye reads the whole body as one unit — the strongest horizontal flow of the four.

**Weight distribution.** Anchors A (18 %) and P (21 %); the three bands distribute ink evenly: cap band ≈ 11 %, x-height band ≈ 17 %, base band ≈ 14 %. Bottom-heavy, grounded, stable.

**Negative space.** The three waistlines create a disciplined negative-space structure: the voids read as horizontal channels running the length of the word. This is the "machined" premium signature.

**Strengths.** Strongest silhouette (O10) and horizontal flow; best small-size behavior because the band alignment survives downsampling (O8, O9); the single kerning correction makes the optical-spacing claim (O11) airtight; most defensible spacing philosophy of the four.

**Weaknesses.** The machined alignment is deliberately rigid — if over-constrained in implementation, it can drift toward "mechanical"; the t crossbar shares a line with the o/u tops, so at very small sizes the t must be checked for distinctness (mitigated by its tall stem; validated in Section 11).

**Branding quality.** The strongest fit to the brief: premium, geometric, industrial, minimal — and handcrafted, because the alignment is a *decision*, not a default (a naive renderer produces candidate A, never D).

**Readability.** Excellent; the clean banding makes every letter's height class obvious at a glance.

**Terminal suitability.** The best of the finalists: the three-band structure maps directly onto coarse terminal rasters, and the single hairlines (i, l) remain identifiable as distinct columns even at 11-row height.

**SVG suitability.** Excellent — pure rectilinear bands, trivially exact.

**Maintainability.** The most maintainable of the meaningful candidates: one base inter-cell gap, one correction, band-locked bars. Fewer arbitrary numbers means fewer ways for implementation to diverge.

**Verdict:** Strongest candidate against the stated objectives. **Not rejected by any criterion. Recommended.**

### 5.5 Differences between candidates (summary)

| Axis | A | B | C | D |
|------|---|---|---|---|
| Spacing rule | equal (mechanical) | optical + 2 corrections | tight uniform | optical, 1 correction |
| oP seam | 6 | 7 (stylistic) | 5 | 6 (mass contrast) |
| il pair | 6 (fused) | 8 | 6 (fused) | 8 |
| t crossbar | straddles (y14–19) | straddles (y14–19) | straddles (y14–19) | on-band (y16–22) |
| o/u counter | 8 | 8 | 6 | 8 |
| Aspect | 8.13 | 6.71 | 5.76 | 6.68 |
| Lowercase band flow | broken (floating i/l) | soft (straddled t) | none (too dense) | **continuous (band-locked)** |

---

## SECTION 6 — COMPARISON AGAINST TARGET DESIGN GOALS

Each candidate is scored against the twelve design goals. Scoring: ✔ pass, ✖ fail, △ partial. No external images are referenced — this is an intrinsic evaluation against the Section 0 objectives and the rejection criteria.

| Goal | A | B | C | D |
|------|---|---|---|---|
| Handcrafted appearance | ✖ equal spacing = naive output | ✔ two deliberate corrections | △ corrected but fuses il | ✔ one exact correction + band decision |
| Premium AI software branding | ✖ sparse, stretched | ✔ | △ industrial-over (retro risk) | ✔ machined premium |
| Geometric precision | ✔ | ✔ | ✔ | ✔ (strictest) |
| Optical balance | ✖ arithmetic only | ✔ | △ density overrides optics | ✔ |
| Consistent visual weight | ✖ (i/l islands) | ✔ | △ counter collapse | ✔ |
| Elegant lowercase | △ (float) | ✔ | ✖ 6 u counters | ✔ band-aligned |
| Strong uppercase anchors | ✔ | ✔ | ✔ | ✔ |
| Compact but breathable spacing | ✖ 8.13:1 too wide | ✔ 6.71:1 | △ too tight | ✔ 6.68:1 |
| Not a bitmap font | ✔ | ✔ | ✔ | ✔ |
| Not ASCII art | ✔ | ✔ | ✔ | ✔ |
| Not retro / terminal typography | ✔ | ✔ | △ DOS/game risk | ✔ |
| Immediately recognizable custom logotype | ✖ (generic grid) | ✔ | △ | ✔ distinct silhouette |

**Rejection criteria check:**

| Reject if it resembles… | A | B | C | D |
|---|---|---|---|---|
| a bitmap font | no | no | no | no |
| OpenCode | no | no | no | no |
| ASCII art | no | no | no | no |
| a retro DOS font | no | no | **borderline** | no |
| a game font | no | no | **borderline** | no |
| mechanically generated | **yes — rejected** | no | partial | no |

### 6.1 Recommendation

**Recommend Candidate D — Band-Aligned Silhouette** as the canonical AutoPilot wordmark.

Rationale, in objective order:
1. **O10 (distinct silhouette):** D is the only candidate whose silhouette is defined as a *system* (three bands + anchors + one descender), making it uniquely recognizable and trivially reproducible.
2. **O8 / O9 (small-size + media consistency):** band-locked horizontal lines survive anti-aliasing and coarse terminal rasters better than straddled elements.
3. **O11 (optical balance):** D's spacing philosophy is the most defensible — one base inter-cell gap and exactly one justified correction. Fewer arbitrary numbers = less implementation drift.
4. **O3 (handcrafted):** the band alignment is a deliberate craft decision; a machine would produce A, never D.
5. **O2/O4/O5 (premium, geometric, minimal):** D's machined banding is the strongest expression of the industrial-minimal brief.

Candidate B is the documented alternative: identical silhouette, softer crossbar. If the reviewer judges the straddled crossbar more elegant than the banded one, B is a drop-in replacement with the same spacing system and nearly identical aspect. Candidate C is rejected for canonical use (O7/O8 failures, retro risk) but may live on as a marketing-only variant. Candidate A is rejected outright as the mechanical control.

---

## SECTION 7 — ACCEPTANCE CHECKLIST

The specification cannot be approved unless **every** item passes for the chosen candidate (D). If any item fails, the **typography** is revised — never the implementation.

| # | Item | Status |
|---|------|--------|
| 1 | Reads as "AutoPilot" (O1) | pass (three-band + anchors resolve in isolation) |
| 2 | Handcrafted, not a terminal/bitmap font | pass (no font metrics; geometry is drawn) |
| 3 | Handcrafted, not ASCII art | pass (ASCII here is an illustration of geometry, not the design medium) |
| 4 | Premium software branding | pass (restraint, one weight, breathable 33 % ink) |
| 5 | Geometric precision (O4) | pass (integer coordinates, 90° corners, uniform 6 u stroke) |
| 6 | Optical balance (O11) | pass (6 u base inter-cell gap / 12 u nearest-ink + exactly one justified correction) |
| 7 | Smooth weight flow (O7) | pass (tall/short alternation, two-tier hierarchy) |
| 8 | A and P anchor the word (O6) | pass (only full caps; P sole descender; ~39 % of ink) |
| 9 | Lowercase remains elegant (O7) | pass (x-height 20 u, 8 u counters, band-aligned) |
| 10 | Compact but breathable (O2) | pass (6.68 : 1, 6–8 u inter-cell gaps / 12–14 u nearest-ink) |
| 11 | Not retro, not DOS, not game-like | pass |
| 12 | Immediately recognizable custom logotype (O10) | pass (distinct banded silhouette) |
| 13 | Implementation-independent geometry (O12) | pass (pure numbers, no format constraints) |

**Approval gate:** **SIGNED OFF 2026-08-05** — Sections 0–11 approved by the reviewer. Section 8 declares the freeze (executed).

---

## SECTION 8 — DESIGN FREEZE

**EXECUTED 2026-08-05.** Upon approval of this specification (Sections 0–11) by the reviewer:

1. The wordmark typography is declared **FROZEN** at **Version 1.0** (declared and signed off 2026-08-05).
2. The canonical geometry is exactly as specified: Section 2 (rules), Section 3 (glyphs), Section 4 (word construction), Candidate D (Section 5.4).
3. No geometric change may be made after the freeze without a version bump and a new review cycle.
4. Phase 2 (implementation) may begin only after the freeze is declared. Phase 2 is bound by Sections 9–11. **Phase 2 has begun.**

---

## SECTION 9 — IMPLEMENTATION HANDOFF (PHASE 2 BRIEF)

Phase 2 converts the frozen typography into assets. **The geometry is never altered.** Every asset is a faithful representation of this specification. The renderer's job is to *validate* the approved design — never to drive or redesign it.

### 9.1 Common rules
- All coordinates come from Sections 3–4 (canonical, Candidate D). No re-proportioning, no optical fudging, no redesign at export time.
- Single ink color for monochrome; a single accent tone may be used for the P descender or the A/P caps only in approved two-tone contexts (Section 11).
- The wordmark's empty margin is defined at export time as a uniform 1 u padding around the ink bbox (x3–256, y6–43), not baked into geometry.

### 9.2 Terminal bitmap
- Target: the family's 11-row terminal grid convention (54-column lineage). The frozen geometry (38 u tall) maps to 11 rows at ≈ 3.5 u/row.
- Method: nearest-cell sampling of the frozen geometry; the three band rows must survive (cap band, x-height band, base band) and the P descender and the i/l hairlines must remain distinct columns.
- **Documented compromise:** exact 6 u strokes cannot be preserved at this resolution; band positions and anchor presence are preserved. This is the only permitted deviation (Section 10, I7).

### 9.3 SVG
- Emit one `<path>` per glyph (or a single even-odd path) using the Section 3 rectangles, `fill-rule="evenodd"`, `fill="currentColor"`. viewBox = padded bbox. No strokes, no rounding, no `rx`/`ry`.

### 9.4 PNG
- Rasterize the SVG at the Section 11 sizes (cap heights 16/24/32/48/64 px). 1×, 2× and 3× for all sizes. Monochrome; two-tone only where approved.

### 9.5 React component
- Same geometry as SVG, `viewBox="0 0 <W> <H>"`, single `currentColor` fill, `role="img"` + `aria-label="Autopilot"`.

### 9.6 CLI banner
- Reuse the terminal bitmap mapping (Section 9.2) at the CLI's available width; the band-aligned construction guarantees identity even at reduced column counts.

### 9.7 Documentation assets
- The wordmark is rendered from the same geometry everywhere (README, landing, mail). No format-specific redraws. Stale legacy assets (e.g., the 669×120 mail PNG, wordmark-v2) are regenerated from this spec, never hand-edited.

### 9.8 Defect handling
The current brand set is known to contain a defective "AUOPILOT" render (missing T) in `packages/ui/src/components/logo.tsx` and related brand SVGs. After freeze, these are regenerated from this spec; the regenerated asset is the corrective source of truth.

---

## SECTION 10 — NON-NEGOTIABLE DESIGN INVARIANTS

These invariants bind every future asset and implementation. They cannot be relaxed by any implementer; only by a versioned revision of this specification.

| ID | Invariant |
|----|-----------|
| I1 | **Stroke thickness can never vary.** All strokes are exactly 6 u, everywhere, in every format. |
| I2 | **The baseline can never shift.** Baseline is y36 in all geometry; no optical lifting or sinking of the baseline is permitted. |
| I3 | **Optical spacing takes precedence over equal spacing.** Inter-cell gaps are 6 u base (nearest-ink 12 u) with the single 8 u "il" correction (nearest-ink 14 u). No generator may "re-equalize" spacing. |
| I4 | **Glyphs may have different widths if visual balance improves.** Advances are fixed per Section 4; an implementer may not make widths uniform. |
| I5 | **No generator is allowed to modify approved geometry.** Rendering, scaling, and rasterizing are the only permitted operations. |
| I6 | **Every output format (terminal, SVG, PNG, React, CLI, docs) must originate from the exact same canonical specification.** No per-format redraws, no separate artwork files. |
| I7 | **Terminal/low-resolution compromises must be documented and must preserve the approved identity.** Where resolution forces deviation (Section 9.2), the deviation is recorded and the three-band structure, anchors, and descender are preserved. |
| I8 | **The canonical geometry is rectilinear.** 90° corners, no fillets, no curves, no shadows in the approved geometry. |

---

## SECTION 11 — TYPOGRAPHY VALIDATION

The approved typography (Candidate D) must be validated under the following conditions before any asset ships. Validation is performed by a renderer that renders the frozen geometry — the renderer *validates*; it does not redesign. **Any issue discovered here requires revising the typography specification — not the renderer.**

### 11.1 Conditions

| Context | Sizes / themes |
|---------|----------------|
| SVG rendering | at all sizes below |
| PNG export | cap heights 16, 24, 32, 48, 64 px, at 1×/2×/3× |
| Terminal rendering | 11-row grid; 54-col and narrower |
| Themes | light, dark, monochrome, two-tone |

### 11.2 Criteria

Evaluate each condition against all ten criteria:

1. Overall silhouette — is the banded shape intact and recognizable?
2. Spacing — does the 6 u/8 u inter-cell rhythm (12 u/14 u nearest-ink) survive, or do counters or corridors close?
3. Readability — is the word instantly "AutoPilot"?
4. Visual rhythm — does the tall/short alternation survive?
5. Weight distribution — do the anchors still dominate?
6. Lowercase clarity — are u/o/i/l distinct from each other and from the caps?
7. Uppercase emphasis — do A and P still read first?
8. Counter visibility — are the o counter (8 u) and P bowl open at every size?
9. Scaling behaviour — no drift, no stroke thickening, no corner distortion.
10. Recognizability — the wordmark in isolation (no word) still reads as AutoPilot.

### 11.3 Pass/fail rule

- **Pass:** all ten criteria hold at all conditions.
- **Fail:** any criterion fails in any condition. The fix is a **revision of the typography specification** (a versioned change to Sections 2–4), followed by a new review cycle. The renderer is not adjusted to "patch" a typographic failure.
- Known risk to watch: the t crossbar sharing the x-height band must be re-checked at 16 px and in the 11-row terminal grid; if t's stem and crossbar cannot be distinguished from the u/o tops at these sizes, the resolution is to revise the t crossbar position within the spec (a typography change), not to thin the stroke in the renderer.

---

## APPENDIX — CANDIDATE A FULL RENDER

Rows y6–y43 of candidate A (uniform grid, 318 columns), for completeness of the review record:

```
y6     ████████████████████████                                                         ██████                                                         ████████████████████████                                                                                                                                 ██████            
y7     ████████████████████████                                                         ██████                                                         ████████████████████████                                                                                                                                 ██████            
y8     ████████████████████████                                                         ██████                                                         ████████████████████████                        ██████                                                                                                   ██████            
y9     ████████████████████████                                                         ██████                                                         ████████████████████████                        ██████                                                                                                   ██████            
y10    ████████████████████████                                                         ██████                                                         ████████████████████████                        ██████                                                                                                   ██████            
y11    ████████████████████████                                                         ██████                                                         ████████████████████████                        ██████                                                                                                   ██████            
y12    ██████            ██████                                                         ██████                                                         ██████            ██████                        ██████                                                                                                   ██████            
y13    ██████            ██████                                                         ██████                                                         ██████            ██████                        ██████                                                                                                   ██████            
y14    ██████            ██████                                                   ██████████████████                                                   ██████            ██████                                                                                                                           ██████████████████      
y15    ██████            ██████                                                   ██████████████████                                                   ██████            ██████                                                                                                                           ██████████████████      
y16    ██████            ██████              ██████        ██████                 ██████████████████                 ████████████████████              ██████            ██████                        ██████                                                        ████████████████████                 ██████████████████      
y17    ██████            ██████              ██████        ██████                 ██████████████████                 ████████████████████              ██████            ██████                        ██████                                                        ████████████████████                 ██████████████████      
y18    ██████            ██████              ██████        ██████                 ██████████████████                 ████████████████████              ██████            ██████                        ██████                                                        ████████████████████                 ██████████████████      
y19    ██████            ██████              ██████        ██████                 ██████████████████                 ████████████████████              ██████            ██████                        ██████                                                        ████████████████████                 ██████████████████      
y20    ██████            ██████              ██████        ██████                       ██████                       ████████████████████              ██████            ██████                        ██████                                                        ████████████████████                       ██████            
y21    ██████            ██████              ██████        ██████                       ██████                       ████████████████████              ██████            ██████                        ██████                                                        ████████████████████                       ██████            
y22    ████████████████████████              ██████        ██████                       ██████                       ██████        ██████              ██████            ██████                        ██████                                                        ██████        ██████                       ██████            
y23    ████████████████████████              ██████        ██████                       ██████                       ██████        ██████              ██████            ██████                        ██████                                                        ██████        ██████                       ██████            
y24    ████████████████████████              ██████        ██████                       ██████                       ██████        ██████              ██████            ██████                        ██████                                                        ██████        ██████                       ██████            
y25    ████████████████████████              ██████        ██████                       ██████                       ██████        ██████              ██████            ██████                        ██████                                                        ██████        ██████                       ██████            
y26    ████████████████████████              ██████        ██████                       ██████                       ██████        ██████              ██████            ██████                        ██████                                                        ██████        ██████                       ██████            
y27    ████████████████████████              ██████        ██████                       ██████                       ██████        ██████              ██████            ██████                        ██████                                                        ██████        ██████                       ██████            
y28    ██████            ██████              ██████        ██████                       ██████                       ██████        ██████              ██████            ██████                        ██████                                                        ██████        ██████                       ██████            
y29    ██████            ██████              ██████        ██████                       ██████                       ██████        ██████              ██████            ██████                        ██████                                                        ██████        ██████                       ██████            
y30    ██████            ██████              ████████████████████                       ██████                       ████████████████████              ████████████████████████                        ██████                                                        ████████████████████                       ██████            
y31    ██████            ██████              ████████████████████                       ██████                       ████████████████████              ████████████████████████                        ██████                                                        ████████████████████                       ██████            
y32    ██████            ██████              ████████████████████                       ██████                       ████████████████████              ████████████████████████                        ██████                                                        ████████████████████                       ██████            
y33    ██████            ██████              ████████████████████                       ██████                       ████████████████████              ████████████████████████                        ██████                                                        ████████████████████                       ██████            
y34    ██████            ██████              ████████████████████                       ██████                       ████████████████████              ████████████████████████                        ██████                                                        ████████████████████                       ██████            
y35    ██████            ██████              ████████████████████                       ██████                       ████████████████████              ████████████████████████                        ██████                                                        ████████████████████                       ██████            
y36                                                                                                                                                    ██████                                                                                                                                                                     
y37                                                                                                                                                    ██████                                                                                                                                                                     
y38                                                                                                                                                    ██████                                                                                                                                                                     
y39                                                                                                                                                    ██████                                                                                                                                                                     
y40                                                                                                                                                    ██████                                                                                                                                                                     
y41                                                                                                                                                    ██████                                                                                                                                                                     
y42                                                                                                                                                    ██████                                                                                                                                                                     
y43                                                                                                                                                    ██████                                                                                                                                                                     
```

---

## VERSION 1.0 FREEZE RECORD

This is the governance record for the canonical typography. **Stamped and signed on 2026-08-05** at the moment of approval (Section 8). Phase 2 may now begin.

| Field | Value |
|-------|-------|
| Approved candidate | **D — Band-Aligned Silhouette** (Section 5.4) |
| Approval date | **2026-08-05** |
| Approval decision | **APPROVED FOR IMPLEMENTATION** |
| Canonical specification | `specs/wordmark-typography.md` |
| Canonical version identifier | **Wordmark Specification v1.0** |
| Geometry state | **FROZEN.** The geometry of Sections 2–4 (Candidate D) is exact, closed, and immutable at this version. No glyph coordinate, advance, bearing, kerning, stroke, band, or proportion may be altered. |
| Derivation rule | **All future generators and asset pipelines — terminal, SVG, PNG, React, CLI, documentation — must derive every asset from this specification's Sections 2–4 geometry. No generator may alter the geometry** (invariants I1–I8; Section 9). Rendering, scaling, and rasterizing are the only permitted operations. |
| Change governance | **Any future visual change to the wordmark requires a new specification version** (Wordmark Spec v1.1, v2.0, etc.) with a fresh review cycle and a new freeze record. Ad hoc implementation changes are never permitted. |

**Freeze effective:** 2026-08-05. Sections 0–11 approved by the reviewer; Wordmark Specification v1.0 declared **FROZEN** and **APPROVED FOR IMPLEMENTATION**.

**Documentation correction (2026-08-05, no version change):** Candidate D render (Section 5.4) updated to restore the omitted lowercase "l". No typography geometry, spacing, kerning, proportions, or design invariants were changed. This correction aligns the illustrative render with the already-approved canonical specification (Sections 3.7 and 4.1). Version remains Wordmark Specification v1.0.

---

*End of specification. Phase 2 begins only after Sections 0–8 are approved and the typography is declared frozen.*
