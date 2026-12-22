# 8x.sale animation inventory

All motion transform and opacity only. Timings from analysis estimates, verified
behaviour in verify.mjs screenshots.

## Signature: the beam
- Single unbroken vertical beam, page centre, 2px core #DFF7FF to cyan, soft bloom
  (two box shadows), faint track full page height.
- Scroll linked: fill scaleY from top, tip at scrollY + 55 percent of viewport.
  Draws downward scrolling down, reverses scrolling up (verified scaleY 0.048 at
  top, 0.961 at bottom, back to 0.048).
- Flares: radial bloom 340px at each landing (calendar, campaign panel, portrait,
  orbit apex, pricing globe, FAQ panel, CTA), lights when tip within 260px,
  450ms ease scale 0.55 to 1 and fade. Reverses with scroll. Dashboard flare is
  a 620x150 elliptical glow at low opacity on the shell top edge, spreading
  sideways so the counters stay readable.
- Orbit dwell: the tip strikes the apex node and holds there for 430px of
  scroll while the orbit is on screen, then catches up over the next 760px.
  Monotonic mapping, so scroll-up reversal is unchanged.
- Hero ring is baked into the generated plate with its own beam landing; the DOM
  beam continues from page top through every section to the footer.

## Hero
- Walking rep: dark SVG silhouette with cyan rim and headset mic, 130px wide,
  crosses the glowing ring centre bottom left to right and back on a shallow
  arc (feet follow the ring), 7s ease-in-out alternate starting near centre,
  leg and arm swing and bob 0.9s. Behind the headline layer, in front of the
  ring glow. Mobile range and size reduced, feet on the ring arc.
- Status card: 4 states (On a call with counting timer and waveform, Meeting
  booked, Confirmed, On your calendar), 3.2s cycle, 450ms rise crossfade.
- Header over hero only, scrolls away, not sticky.

## Factory
- Gate nodes light sequentially as beam tip passes each row (scroll scrubbed,
  reverses). Lit gate border and background brighten, node glows.
- Calendar rises 60px and fades in on entry, meeting blocks pop stagger 120ms
  with overshoot easing. Reverses off screen.

## Campaign
- Five tabs auto advance 5.5s with progress bar on active tab. Click jumps and
  resets the cycle. Panel content swaps 500ms rise, beam flare at panel top.

## Checked
- Three pills swap glass card beside portrait, 450ms rise. Score bars animate
  width on swap. No auto advance observed.

## Dashboard
- Counters scrub with scroll: progress from section entry over 95 percent of
  viewport height, ease-out cubic, direct DOM text updates in rAF. Reverse on
  scroll up (verified 1,180 up, 0 back at top). Funnel bars scrub with counters.
- Mock pans sideways up to 60px with the same progress.
- Overview / Qualification / Meetings buttons slide track 650ms.

## Orbit
- Nine nodes on 560px radius arc, 16 degree spacing. Auto advance 5s only while
  section is on screen (IntersectionObserver, keeps page light). Arc rotates
  1.1s cubic so active node reaches apex where beam strikes, node glows with cyan
  ring, icons counter-rotate upright, statement crossfades 500ms.
- Click node or tab jumps and resets the 5s cycle.
- Floating labels bob 3s sine alternate. Medallion sits on the earth horizon under the apex. Earth horizon and starfield static
  (transform-only budget), petal cards tilted at shoulders.

## Pricing globe
- Globe scales 0.92 to 1.04 on entry over 1.2s, three call arcs draw via
  stroke-dashoffset 2.2s, flag chips bob. Tier cards rise stagger, hover lift
  6px and top rule brightens 250ms.

## FAQ, reveals, hover
- FAQ tab click swaps answer 400ms fade rise, selected white pill. Ask form
  present, submit prevented, nothing sent.
- Section reveals rise 26px fade 700ms, stagger 100ms, reversible (not once).
- Hover: pills scale 1.03, nav brightens, tabs brighten, 150 to 250ms.
  No custom cursor, magnetic buttons, marquee or sliders.
- prefers-reduced-motion collapses animation durations.

## Audit rebuild 2026-12-23
- Fluted glass WebGL ribs 28-36 pitch refraction shimmer scroll.
- Beam WebGL additive x1020/1920 core3 bloom60-140 head particles lens flare500x40 dwell140 factory nodes.
- Globe WebGL dotted sphere fresnel city lights arc pulses pinned zoom790-1700 150vh scrub.
- Starfield fbm fog twinkle. Reps dotted globe640 Karachi arcs pause.
- Campaign manual crossfade500 no auto. Orbit step19deg 7s rotation900 cubic label sync.
- Reveals 500ms translate16 guaranteed. Frame sequences screenshots/frame-*.

## Correction round 2026-12-23 (supersedes hero notes above)
- Status card: dark glass 360x95 at x1475 y375, avatar with green pulse dot,
  title and sub cycle 3.2s with soft fade (never opacity 0), timer seeded
  02:45 and waveform persistent at all times. Verified populated in
  screenshots/corr-hero.png and corr-hero-later.png across state changes.
- Walker: photographic lit figure (generated walker-lit.webp, screen blend
  on black), 90x230 on the ring right of the headline, behind headline only
  at the overlap edge, 7s walk sway with flip, 0.45s step bob. Still one
  pose, not a true multi-frame walk cycle.
- Fluted glass: pitch 32px at 1920, refraction offset cut to 0.10 pitch,
  rib shading 0.97 plus 0.05 cos, seam 0.03, chromatic split 0.025 pitch,
  cyan-white bloom upper centre. Scene readable, ribs subtle.
- Globe labels US UK BR IN anchored to lat/lon surface points, projected
  each frame with the globe rotation, fade and hide on backside. Arcs base
  alpha 0.42 with round point pulse heads. Verified corr-globe.png:
  UK and IN visible anchored, US and BR hidden backside.
- Overflow 0 at 1920, 1440, 390 on /, /reps, /dialer, /pricing.
