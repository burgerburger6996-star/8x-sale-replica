# 8x.sale replica, honest differences

Audit 2026-12-23: 28 systems original, previously 14 present, 3 correct,
11 wrong, 14 missing. Rebuild status by system:

| # | System | Status |
|---|--------|--------|
| 1 | Fluted glass ribs refraction shimmer | Present, pitch 32, subtle refraction, upper centre bloom, parameters estimated |
| 2 | Beam core bloom travelling head particles | Present, WebGL additive canvas, x at 1020/1920 |
| 3 | Beam dwell pauses at factory nodes | Present, 140px dwell per gate, estimated |
| 4 | Impact lens flares 500x40 | Present, proximity scaled |
| 5 | Hero geometry x64 cap125 font150 | Present |
| 6 | Walker pose cycle 90x230 | Present photographic lit figure on ring, sway bob flip, still one pose not true cycle |
| 7 | Status card dark glass 360x95 timer 02:45 | Present, avatar green pulse timer waveform always visible |
| 8 | Factory unboxed nodes ignite stagger | Present |
| 9 | White calendar 1270x580, 9 coloured events | Present |
| 10 | Campaign manual crossfade, no auto advance | Present, 500ms |
| 11 | Campaign glass panel 640x480 | Present |
| 12 | Checked full bleed, beam head | Present, generated portrait |
| 13 | Score glass 330 bottom centre | Present |
| 14 | White dashboard 1045, beam mound | Present |
| 15 | Counters entry count settle | Present, scrubbed entry, exact values |
| 16 | Orbit arc 1100 nodes 75, step 19deg 7s, 900ms cubic | Present |
| 17 | Orbit glass plates, cutout 340 | Present, portrait crop not full cutout |
| 18 | Earth globe WebGL dotted sphere fresnel | Present, procedural land, not real coastlines |
| 19 | Globe pinned zoom 790 to 1700 over 150vh | Present, 250vh section 150vh scrub |
| 20 | Arc pulses on globe | Present, 5 arcs, point pulse heads, labels anchored surface backside hidden |
| 21 | Starfield twinkle fog fbm | Present, WebGL |
| 22 | Pricing glass 400x480 team cyan glow over rim | Present |
| 23 | FAQ rows wide, answer 350 | Present |
| 24 | CTA beam return, giant halftone footer | Present |
| 25 | Reps sky light, headline 140 x312, demo 755 pause | Present |
| 26 | Reps dotted globe 640 Karachi arcs pause | Present, procedural land |
| 27 | Dialer sky light, headline 140, email form, 6 demos pause | Present |
| 28 | Pricing doc H1, grey italic bar, login signup | Present |

Count after rebuild and correction: 28 present, 0 missing. Wrong or
approximate, honestly: walker single pose not a walk cycle, fluted rib and
bloom parameters estimated, globe labels anchored but continent shapes
procedural so a label can sit off its real coastline, arc pulse timing
estimated,
globe coastlines procedural, orbit cutout crop, all timings and shader
parameters are visual estimates, campaign and orbit statements 2+ reconstructed
from labels, dashboard meeting rows generic, fonts Anton/Inter visual matches,
mobile adaptation not measured, forms present not submitted, no prices.
Frame sequences verified at matched scroll progress in screenshots/frame-*.

## Full scroll frame audit 2026-12-23
1920x959, every 0.5vh, all routes, before/after contact sheets in screenshots/audit-before and audit-after. Before: home 26 frames with 4 dead textless globe frames (7.5-9vh), dialer headings white on light, reps bubbles washed, reveal toggling off mid scroll. Fixes: reveal once-only with sweep failsafe, globe pin 250vh to 175vh with pricing heading inside sticky, light page heading ink, bubble/mock opacity raised, calendar events spread full height, tier cards filled with markets and CTA, checked list left, section padding cut. After: home 24 frames min 102 visible text chars, no dead frame, no empty card except orbit portrait wrapper detector false positive, overflowX 0 at 1920/1440/390 all routes, build passes. Remaining: orbit transition frame sparse, calendar still sparser than original, globe dots procedural.
