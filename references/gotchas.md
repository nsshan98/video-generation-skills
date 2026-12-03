# Common Gotchas
1. Always run `node scripts/motion-check.mjs` before rendering a full MP4.
2. Never use `Date.now()`, `setTimeout()`, or CSS `@keyframes`—use `useCurrentFrame()` and `interpolate()`/`spring()`.
3. Never leave unknown `prop.type` values—`build-story-timeline.mjs` validates against `template/src/knownTypes.json`.
4. Keep on-screen text to max 2 lines; let visuals illustrate the idea.
