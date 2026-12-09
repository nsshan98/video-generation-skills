# Mode 2: Kinetic Motion Graphics & Promo Engine

## Quick start
```json
{
  "type": "animated-scene",
  "duration": 3.5,
  "narration": "Track every sale in seconds.",
  "backgroundTheme": "tech_dot_grid",
  "ambient": true,
  "kineticText": {
    "text": "TRACK EVERY SALE",
    "style": "pop",
    "color": "#FFFFFF"
  },
  "prop": {
    "type": "animated_data_chart",
    "chartTitle": "Monthly Growth",
    "chartBars": [
      { "label": "Jan", "value": 40 },
      { "label": "Feb", "value": 85 }
    ],
    "chartMaxVal": 100
  }
}
```

## Rules & Components
- **No cartoon characters** in Promo mode (`character` omitted, `mascot: false`).
- **Scene-level overlays:** `kineticText`, `countUp`, `tornPaperCard`, `particleBurst`, `interactiveCursor`, `bentoShowcase`, `cyberHud`, `cinematicOverlay`, `progressBar`, `subtitlePill`.
- **Promo props (`ScenePropRenderer.tsx` / `ActionPropsRenderer.tsx`):**
  - `animated_data_chart`: reads `chartBars`, `chartTitle`, `chartMaxVal`
  - `price_board`: reads `title`, `priceBoardItems`, `screenContent`
  - `phone_mockup`: reads `screenContent`, `title`, `appNotificationTitle`, `appNotificationBody`
  - `comparison_split`: reads `leftTitle`, `rightTitle`, `leftItems`, `rightItems`
- Keep on-screen text to max 2 lines and sync cuts to 120 BPM.

## Best Practices
- Use `BentoShowcase` for multi-metric comparisons, `CountUpNumber` for single hero numbers, and `DeviceMockup` for app/product showcases.
- Pair every cut with a subtle `whoosh` or `pop` SFX and keep subtitles crisp (`SubtitlePill`) so viewers can watch muted.
- Never repeat the same `mgType` or `prop.type` more than twice in a row.
