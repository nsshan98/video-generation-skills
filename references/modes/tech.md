# Mode 3: Micro-Beat Tech & Explainer Engine

## Quick start
```json
{
  "type": "animated-scene",
  "duration": 4.0,
  "narration": "First the customer pays, then the warehouse packs it.",
  "backgroundTheme": "tech_dot_grid",
  "ambient": true,
  "prop": {
    "type": "progressive_flow_diagram",
    "flowNodes": [
      { "label": "Customer Pays", "status": "done" },
      { "label": "Warehouse Packs", "status": "active" },
      { "label": "Courier Delivers", "status": "pending" }
    ]
  }
}
```

## Rules & Tech Props
- **Pacing:** 2.5s–5.0s micro-beats, one idea per scene.
- **Tech Props & Exact Fields (`propFields.json`):**
  - `progressive_flow_diagram`: reads `flowNodes`, `top`, `width`
  - `animated_data_chart`: reads `chartBars`, `chartTitle`, `chartMaxVal`
  - `code_terminal`: reads `codeLines`, `title`, `language`
  - `swagger_api_doc`: reads `endpoint`, `method`, `responseJson`
  - `system_architecture`: reads `archNodes`, `title`
- **Scene-level overlays:** `cyberHud`, `countUp`, `bentoShowcase`, `kineticText`, `interactiveCursor`, `particleBurst`.
- Never invent numbers or labels; extract them from the script.

## Best Practices
- Use `progressive_flow_diagram` for multi-step pipelines, `animated_data_chart` for benchmarks, and `CodeShowcase` for SDK/API snippets.
- Highlight only 1–2 key lines per code block and pair with `AnimatedCursor` to direct viewer attention.
- Keep technical jargon minimal and let the visual diagram explain the architecture.
- Always verify `prop.type` and `mgType` against `template/src/knownTypes.json` before rendering.
