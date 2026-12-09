# Mode 4: Cinematic Raw-Clip NLE Editor

## Quick start
```json
{
  "type": "animated-scene",
  "duration": 4.0,
  "narration": "Cinematic raw clip with color grade and motion.",
  "backgroundTheme": "street_outdoor",
  "colorGrade": "teal_orange",
  "motion": "zoom-in",
  "splitMode": "none"
}
```

## Enumerations (`timelineTypes.ts`)
- **Clip type:** `"video"` (with `src`, `start`, `duration`)
- **`colorGrade` (`ColorGradePreset`):** `none`, `teal_orange`, `moody_gym`, `apple_clean`, `warm_film`, `cyber_neon`, `bw_noir`, `kodak_2383`, `fuji_eterna`, `vintage_matte`
- **`motion` (`CameraMotionPreset`):** `static`, `zoom-in`, `zoom-out`, `pan-left`, `pan-right`, `drift`, `punch_115`, `handheld`
- **`splitMode` (`SplitScreenMode`):** `none`, `split_horizontal`, `split_vertical`, `pip_bottom_right`, `pip_top_right`, `pip_bottom_left`, `pip_top_left`
- **`speedRamp`:** `{ "from": number, "to": number, "segments"?: [...] }`
- **`shapeMask`:** `{ "shape": "circle" | "ellipse" | "rect" | "linear_top" | "linear_bottom", "size"?: number, "feather"?: number }`
- **`keyframes`:** Array of `{ "t": number, "scale"?: number, "x"?: number, "y"?: number, "rotate"?: number, "blur"?: number, "opacity"?: number }`
- **VFX Options (`CinemaVfxLayer.tsx`):** `whipZoom`, `whipPan`, `spinBlur`, `chromaticSplit`, `flashIn`, `impactShake`, `glitchBurst`, `lightLeak`, `anamorphicFlare`, `halation`, `crtScanlines`, `blurTransition`, `motionBlur`, `bassPulse`, `textMaskIntro`, `poeticCaption`, `workoutHud`, `viewfinderHud`, `filmGrain`, `posterHeadline`, `rotoOverlaySrc`, `sfxCue`, `letterbox`, `vignette`, `beforeAfterWipe`.
