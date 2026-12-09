export type MotionPreset =
  | "zoom-in"
  | "zoom-out"
  | "pan-left"
  | "pan-right"
  | "drift"
  | "punch_115"
  | "handheld"
  | "static";
export type VideoColorGrade =
  | "none"
  | "teal_orange"
  | "apple_clean"
  | "moody_gym"
  | "warm_film"
  | "cyber_neon"
  | "bw_noir"
  | "kodak_2383"
  | "fuji_eterna"
  | "vintage_matte";
export type VideoSplitMode =
  | "none"
  | "split_horizontal"
  | "split_vertical"
  | "pip_bottom_right"
  | "pip_top_right"
  | "pip_bottom_left"
  | "pip_top_left";
export type CaptionStyle = "tiktok" | "cinema" | "minimal";

export type CameraAngle =
  | "normal"
  | "dutch_left"
  | "dutch_right"
  | "low_hero"
  | "high_tension";

export interface SpeechBubbleConfig {
  text: string;
  speakerPosition?: "left" | "right" | "center";
  type?: "speech" | "thought" | "shout";
  speakerName?: string;
  top?: number;
  highlightText?: string;
  start?: number; // relative start in seconds within scene
  duration?: number; // relative duration in seconds within scene
  startFrame?: number;
  durationFrames?: number;
}

export interface InteractiveCursorConfig {
  startX?: number;
  startY?: number;
  targetX?: number;
  targetY?: number;
  clickFrame?: number;
  label?: string;
}

export interface CountUpConfig {
  from: number;
  to: number;
  prefix?: string;
  suffix?: string;
  durationFrames?: number;
  label?: string;
  position?: { x?: number; y?: number };
}

export interface ParticleBurstConfig {
  type: "confetti" | "cash_rain" | "sparkles" | "fire";
  triggerFrame?: number;
  count?: number;
}

export interface MarkerHighlightConfig {
  text: string;
  color?: string;
  start?: number;
  duration?: number;
  startFrame?: number;
  durationFrames?: number;
  position?: { top?: number; bottom?: number };
}

export interface TornPaperCardConfig {
  title?: string;
  text?: string;
  points?: string[];
  pinColor?: string;
  rotation?: number;
  badge?: string;
  position?: { top?: number; left?: number };
}

export interface OneTakeTransitionConfig {
  enabled?: boolean;
  target?: "phone" | "center" | "face" | "prop";
  zoomLevel?: number;
  durationFrames?: number;
}

export interface TopProgressBarConfig {
  enabled?: boolean;
  color?: string;
  height?: number;
  glow?: boolean;
}

export interface CyberHudConfig {
  enabled?: boolean;
  title?: string;
  subtitle?: string;
  color?: string;
  showTimecode?: boolean;
  showWaveform?: boolean;
  showCrosshair?: boolean;
  showRecBadge?: boolean;
  timecodeFps?: number;
}

export interface KineticTextConfig {
  text: string;
  animation?: "3d_flip" | "stagger_wave" | "blur_snap" | "neon_pulse";
  color?: string;
  highlightColor?: string;
  fontSize?: number;
  bpm?: number;
  staggerDelayFrames?: number;
  perspective?: number;
  position?: { top?: number; bottom?: number; left?: number; right?: number };
}

export interface TravelerWaypoint {
  frame: number;
  x: number;
  y: number;
  label?: string;
  scale?: number;
}

export interface TravelerConfig {
  waypoints: TravelerWaypoint[];
  color?: string;
  size?: number;
  showLine?: boolean;
  pulseSpeed?: number;
  bpm?: number;
}

export interface ContinuousMorphStage {
  frame: number;
  shape: "pill" | "card" | "panel";
  title?: string;
  subtitle?: string;
  icon?: string;
  badge?: string;
  accentColor?: string;
  metric?: string;
}

export interface ContinuousMorphConfig {
  stages: ContinuousMorphStage[];
  color?: string;
  bpm?: number;
}

export interface DeviceMockupConfig {
  type: "iphone" | "browser" | "pos_terminal";
  title?: string;
  url?: string;
  color?: string;
  scale?: number;
  position?: { x?: number; y?: number };
  screenshotSrc?: string;
}

export type TransitionPresetType =
  | "none"
  | "fade"
  | "slide"
  | "wipe"
  | "flip"
  | "clockWipe"
  | "crossZoom"
  | "dreamyZoom"
  | "filmBurn"
  | "pushCut"
  | "blurSlide";

export interface SceneTransitionConfig {
  type: TransitionPresetType;
  direction?: "from-left" | "from-right" | "from-top" | "from-bottom";
  durationFrames?: number;
  timing?: "linear" | "spring";
}

export interface ShotcraftCameraConfig {
  preset:
    | "none"
    | "2.5d_tilt"
    | "3d_orbit"
    | "dolly_zoom"
    | "hero_reveal"
    | "card_flip"
    | "float_perspective";
  intensity?: number;
  perspective?: number;
  startFrame?: number;
  durationFrames?: number;
}

export interface AudioVisualizerConfig {
  audioSrc: string;
  style?: "bars" | "wave" | "pulse_ring" | "orb";
  color?: string;
  accentColor?: string;
  barCount?: number;
  position?: "bottom" | "top" | "center";
  height?: number;
  opacity?: number;
  bottom?: number;
  top?: number;
}

export interface LottieOverlayConfig {
  src?: string;
  animationData?: Record<string, unknown>;
  loop?: boolean;
  playbackRate?: number;
  direction?: "forward" | "backward";
  width?: number;
  height?: number;
  scale?: number;
  position?: { top?: number; bottom?: number; left?: number; right?: number };
}

export interface InteractivePollConfig {
  question: string;
  badge?: string;
  options: Array<{
    label: string;
    percent: number;
    votes?: string;
    isWinner?: boolean;
  }>;
  selectFrame?: number;
  accentColor?: string;
  position?: { top?: number; left?: number; width?: number };
}

export interface BentoShowcaseConfig {
  title?: string;
  badge?: string;
  cards: Array<{
    title: string;
    value?: string;
    delta?: string;
    badge?: string;
    icon?: string;
    accentColor?: string;
    chartPoints?: number[];
    span?: 1 | 2;
  }>;
  position?: { top?: number; width?: number };
}

export interface CodeShowcaseConfig {
  title?: string;
  language?: string;
  code: string | string[];
  highlightLines?: number[];
  addedLines?: number[];
  removedLines?: number[];
  typewriter?: boolean;
  position?: { top?: number; width?: number };
}

export interface InteractiveMapPinConfig {
  title?: string;
  fromLabel: string;
  toLabel: string;
  distanceLabel?: string;
  etaLabel?: string;
  accentColor?: string;
  routeStyle?: "curved" | "straight";
  position?: { top?: number; width?: number };
}

export interface WhiteboardSketchConfig {
  title: string;
  subtitle?: string;
  theme?: "paper" | "chalkboard" | "dark_blueprint";
  underlineColor?: string;
  blocks: Array<{
    title: string;
    subtitle?: string;
    badge?: string;
    color?: string;
    highlight?: boolean;
  }>;
  showArrows?: boolean;
  position?: { top?: number; width?: number };
}

export interface AnimatedDiagramConfig {
  title?: string;
  badge?: string;
  direction?: "horizontal" | "vertical";
  nodes: Array<{
    id: string;
    label: string;
    sublabel?: string;
    icon?: string;
    color?: string;
  }>;
  edges?: Array<{
    from: string;
    to: string;
    label?: string;
    dashed?: boolean;
  }>;
  accentColor?: string;
  position?: { top?: number; width?: number };
}

export interface AudiogramCardConfig {
  showTitle?: string;
  episodeBadge?: string;
  quote: string;
  speakerName?: string;
  speakerCharacter?: string;
  audioSrc?: string;
  accentColor?: string;
  position?: { top?: number; width?: number };
}

export interface ContextIconConfig {
  icon:
  | "money"
  | "clock"
  | "food"
  | "book"
  | "key"
  | "phone"
  | "question"
  | "idea_bulb"
  | "heart"
  | "alert"
  | "tea_cup"
  | "handshake"
  | "trophy";
  position?: { x: number; y: number };
  size?: number;
  animation?: "pop" | "float" | "pulse";
  label?: string;
}

export interface AnimatedSceneItem {
  type: "animated-scene";
  sceneIndex: number;
  start: number;
  duration: number;
  subtitle: string;
  narration?: string;
  words?: Array<{ word: string; start: number; end: number }>;
  highlightWords?: string[];
  character?: string;
  characterOverrides?: Record<string, any>;
  characterPose?: any;
  characterPoses?: Array<{
    pose: string;
    start?: number;
    duration?: number;
    startFrame?: number;
    durationFrames?: number;
  }>;
  characterPosition?: "center" | "left" | "right";
  secondaryCharacter?: string;
  secondaryOverrides?: Record<string, any>;
  secondaryPose?: any;
  secondaryPoses?: Array<{
    pose: string;
    start?: number;
    duration?: number;
    startFrame?: number;
    durationFrames?: number;
  }>;
  secondaryPosition?: "center" | "left" | "right";
  tertiaryCharacter?: string;
  tertiaryOverrides?: Record<string, any>;
  tertiaryPose?: any;
  tertiaryPoses?: Array<{
    pose: string;
    start?: number;
    duration?: number;
    startFrame?: number;
    durationFrames?: number;
  }>;
  tertiaryPosition?: "center" | "left" | "right";
  crowd?: "shoppers" | "office_team" | "village_crowd" | "classroom_students" | "none";
  backgroundTheme?: string;
  pinNote?: any;
  sticker?: any;
  prop?: any;
  hookCard?: any;
  metaphor?: any;
  rackFocus?: boolean;
  speechBubble?: SpeechBubbleConfig;
  speechBubbles?: SpeechBubbleConfig[];
  contextIcon?: ContextIconConfig;
  screenShake?: boolean;
  interactiveCursor?: InteractiveCursorConfig;
  countUp?: CountUpConfig;
  particleBurst?: ParticleBurstConfig;
  markerHighlight?: MarkerHighlightConfig;
  tornPaperCard?: TornPaperCardConfig;
  tornPaperQuote?: any;
  stickyHook?: any;
  oneTakeTransition?: OneTakeTransitionConfig;
  cameraAngle?: CameraAngle;
  parallax?: boolean;
  cameraMotion?: "none" | "slow_push" | "slow_pull" | "pan_left" | "pan_right" | "dramatic_zoom" | "organic_handheld";
  cameraShot?: "wide" | "medium" | "close_up";
  poseSequence?: any[];
  secondaryPoseSequence?: any[];
  emotionEffect?: "none" | "tears" | "sweat" | "sigh" | "shock_lines";
  secondaryEmotionEffect?: "none" | "tears" | "sweat" | "sigh" | "shock_lines";
  walkIn?: "none" | "left" | "right";
  lightingMood?: "normal" | "harsh_sun" | "melancholy_night" | "warm_golden" | "tense_red";
  cyberHud?: CyberHudConfig | boolean;
  kineticText?: KineticTextConfig;
  traveler?: TravelerConfig;
  continuousMorph?: ContinuousMorphConfig;
  deviceMockup?: DeviceMockupConfig;
  bpm?: number;
  transition?: SceneTransitionConfig;
  shotcraftCamera?: ShotcraftCameraConfig;
  audioVisualizer?: AudioVisualizerConfig;
  lottie?: LottieOverlayConfig;
  pollCard?: InteractivePollConfig;
  bentoShowcase?: BentoShowcaseConfig;
  codeShowcase?: CodeShowcaseConfig;
  mapPin?: InteractiveMapPinConfig;
  whiteboard?: WhiteboardSketchConfig;
  diagram?: AnimatedDiagramConfig;
  audiogram?: AudiogramCardConfig;
}

export interface MotionGraphicsSceneItem {
  type: "motion-graphics-scene";
  start: number;
  duration: number;
  mgType:
    | "comparison"
    | "checklist"
    | "flow"
    | "time"
    | "quote_cta"
    | "app_demo"
    | "apple_hero"
    | "interactive_phone"
    | "play_store_morph"
    | "interactive_bento"
    | "web_browser_demo";
  interactivePhone?: any;
  appScreen?: any;
  playStoreMorph?: any;
  interactiveBento?: any;
  webBrowserDemo?: any;
  title: string;
  subtitle?: string;
  badge?: string;
  imageSrc?: string;
  logoSrc?: string;
  ctaLabel?: string;
  accentColor?: string;
  narration?: string;
  words?: Array<{ word: string; start: number; end: number }>;
  highlightWords?: string[];
  comparisonLeft?: { title: string; points: string[]; color?: string; badge?: string };
  comparisonRight?: { title: string; points: string[]; color?: string; badge?: string };
  checklistItems?: Array<{ text: string; icon?: string; active?: boolean }>;
  flowSteps?: Array<{ step: number; title: string; desc?: string }>;
  timeLabel?: string;
  timeDetail?: string;
  timeIcon?: "clock" | "calendar";
  quoteText?: string;
  quoteAuthor?: string;
  optionsCTA?: string[] | { header?: string; optionA?: string; optionB?: string; prompt?: string };
  backgroundGradient?: string;
  interactiveCursor?: InteractiveCursorConfig;
  countUp?: CountUpConfig;
  particleBurst?: ParticleBurstConfig;
  markerHighlight?: MarkerHighlightConfig;
  tornPaperCard?: TornPaperCardConfig;
  cyberHud?: CyberHudConfig | boolean;
  kineticText?: KineticTextConfig;
  traveler?: TravelerConfig;
  continuousMorph?: ContinuousMorphConfig;
  deviceMockup?: DeviceMockupConfig;
  bpm?: number;
  transition?: SceneTransitionConfig;
  shotcraftCamera?: ShotcraftCameraConfig;
  audioVisualizer?: AudioVisualizerConfig;
  lottie?: LottieOverlayConfig;
  pollCard?: InteractivePollConfig;
  bentoShowcase?: BentoShowcaseConfig;
  codeShowcase?: CodeShowcaseConfig;
  mapPin?: InteractiveMapPinConfig;
  whiteboard?: WhiteboardSketchConfig;
  diagram?: AnimatedDiagramConfig;
  audiogram?: AudiogramCardConfig;
}

export interface ImageClipItem {
  type: "image";
  src: string;
  start: number;
  duration: number;
  fit?: "cover" | "contain";
  motion?: MotionPreset;
  zoomFrom?: number;
  zoomTo?: number;
  panXFrom?: number;
  panXTo?: number;
  panYFrom?: number;
  panYTo?: number;
  fadeIn?: number;
  fadeOut?: number;
  vignette?: boolean;
}

export interface VideoClipItem {
  type: "video";
  src: string;
  start: number;
  duration: number;
  startFrom?: number;
  volume?: number;
  muted?: boolean;
  fit?: "cover" | "contain";
  fadeIn?: number;
  fadeOut?: number;
  playbackRate?: number;
  speedRamp?: {
    from: number;
    to: number;
    segments?: number;
  };
  colorGrade?: VideoColorGrade;
  motion?: MotionPreset;
  zoomFrom?: number;
  zoomTo?: number;
  panXFrom?: number;
  panXTo?: number;
  panYFrom?: number;
  panYTo?: number;
  letterbox?: boolean | { ratio?: number; color?: string; animate?: boolean };
  vignette?: boolean;
  splitMode?: VideoSplitMode;
  secondaryVideoSrc?: string;
  secondaryImageSrc?: string;
  secondaryStartFrom?: number;
  secondaryPlaybackRate?: number;
  secondaryLabel?: string;
  badge?: string;
  topPillBadge?: string | { text: string; color?: string; accentColor?: string };
  accentColor?: string;
  narration?: string;
  subtitle?: string;
  words?: Array<{ word: string; start: number; end: number }>;
  highlightWords?: string[];
  kineticText?: KineticTextConfig;
  posterHeadline?: {
    topLabel?: string;
    mainText: string;
    ghostText?: string;
    accentColor?: string;
    top?: number;
  };
  whipZoom?: "in" | "out" | "bounce";
  flashIn?: boolean | { color?: string; frames?: number; peakOpacity?: number };
  impactShake?: boolean | { intensity?: number; decayFrames?: number };
  glitchBurst?: boolean | { frames?: number; intensity?: number };
  lightLeak?: boolean | { color?: string; intensity?: number };
  anamorphicFlare?: boolean | { color?: string };
  viewfinderHud?: boolean | { tag?: string; fpsLabel?: string; resolution?: string; bpm?: number };
  filmGrain?: boolean;
  motionBlur?: boolean | { samples?: number; shutterAngle?: number };
  bassPulse?: boolean | { audioSrc?: string; intensity?: number };
  rotoOverlaySrc?: string;
  halation?: boolean | { color?: string; intensity?: number };
  crtScanlines?: boolean | { opacity?: number };
  beforeAfterWipe?: {
    beforeLabel?: string;
    afterLabel?: string;
    accentColor?: string;
  };
  workoutHud?: {
    exercise: string;
    weight?: string;
    reps?: string;
    bpm?: number;
    accentColor?: string;
  };
  textMaskIntro?: {
    text: string;
    zoomThrough?: boolean;
    holdSec?: number;
    zoomSec?: number;
  };
  poeticCaption?: {
    text: string;
    top?: number;
  };
  blurTransition?: boolean | { frames?: number; maxBlur?: number; zoom?: number };
  whipPan?: "left" | "right" | "up" | "down";
  spinBlur?: boolean | { degrees?: number; frames?: number };
  chromaticSplit?: boolean | { px?: number; frames?: number };
  keyframes?: Array<{
    t: number; // seconds from start of clip
    scale?: number;
    x?: number; // px offset
    y?: number; // px offset
    rotate?: number; // deg
    blur?: number; // px
    opacity?: number; // 0..1
  }>;
  shapeMask?: {
    shape: "circle" | "ellipse" | "rect" | "linear_top" | "linear_bottom";
    size?: number; // percentage 10..100
    feather?: number; // percentage 0..45
  };
  sfxCue?: string;
  shotcraftCamera?: ShotcraftCameraConfig;
  interactiveCursor?: InteractiveCursorConfig;
  countUp?: CountUpConfig;
  particleBurst?: ParticleBurstConfig;
  markerHighlight?: MarkerHighlightConfig;
  audioVisualizer?: AudioVisualizerConfig;
  transition?: SceneTransitionConfig;
}

export type ShotDirectorPreset =
  | "establishing"
  | "orbit"
  | "dolly_in"
  | "low_angle"
  | "over_shoulder";

export interface ThreeDSceneItem {
  type: "three-d-scene";
  start: number;
  duration: number;
  style3d?: "stickman" | "blocky" | "globe" | "studio";
  cameraPreset?: ShotDirectorPreset;
  coStar?: boolean;
  accentColor?: string;
  backgroundColor?: string;
  badge?: string;
  title?: string;
  narration?: string;
  subtitle?: string;
  words?: Array<{ word: string; start: number; end: number }>;
  highlightWords?: string[];
  transition?: SceneTransitionConfig;
}

export interface AudioItem {
  type: "audio" | "voiceover" | "bgm" | "sfx";
  src: string;
  start: number;
  duration: number;
  volume?: number;
}

export interface CaptionItem {
  type: "caption" | "text";
  text: string;
  start: number;
  duration: number;
  preset?: CaptionStyle;
  highlightWord?: string;
  y?: number;
  fontSize?: number;
  color?: string;
  highlightColor?: string;
  backgroundColor?: string;
}

export interface SoundEffectCue {
  src: string;
  frame?: number;
  start?: number;
  durationInFrames?: number;
  duration?: number;
  volume?: number;
}

// Kinetic Promo & Explainer Types
export type PromoTheme = "dark_emerald" | "mint_cream" | "vivid_green" | "dark_navy";

export type PromoPrimitiveType =
  | "search_avatar"
  | "storefront"
  | "wallet_cycle"
  | "thought_customer"
  | "phone_mockup"
  | "customer_growth"
  | "trust_flow"
  | "brand_outro"
  | "unanswered_call"
  | "cod_fake_order"
  | "delivery_failed"
  | "financial_loss"
  | "verification_system"
  | "return_reduction"
  | "healthy_business_ratio"
  | string;

export interface PromoSceneItem {
  id?: string;
  type?: "promo" | "promo-scene";
  theme?: PromoTheme;
  primitive?: PromoPrimitiveType;
  brandName?: string;
  audio?: string;
  durationInFrames: number;
  caption?: {
    text: string;
    highlightWords?: string[];
  };
  props?: Record<string, any>;
  // For backwards compatibility with track-based timeline
  start?: number;
  duration?: number;
  promoType?: PromoPrimitiveType;
  captionText?: string;
  captionHighlight?: string;
  backgroundColor?: string;
  brandLogoIcon?: "shopping_cart" | "rocket" | "sparkle" | "globe";
  brandColor?: string;
  watermarkIcon?: boolean;
  currencySymbol?: string;
}

export interface PromoTimeline {
  composition: {
    width: number;
    height: number;
    fps: number;
    brandName?: string;
    brandColor?: string;
    accentColor?: string;
    durationInFrames?: number;
  };
  scenes: PromoSceneItem[];
}

export type TimelineItem =
  | AnimatedSceneItem
  | MotionGraphicsSceneItem
  | PromoSceneItem
  | ThreeDSceneItem
  | ImageClipItem
  | VideoClipItem
  | AudioItem
  | CaptionItem;

export interface UniversalTimeline {
  width?: number;
  height?: number;
  fps?: number;
  durationInFrames?: number;
  mode?: "story" | "promo" | "multitrack";
  composition?: {
    width: number;
    height: number;
    fps: number;
    durationInFrames?: number;
    brandName?: string;
    brandColor?: string;
    accentColor?: string;
  };
  items?: TimelineItem[];
  scenes?: PromoSceneItem[];
  soundEffects?: SoundEffectCue[];
  progressBar?: boolean | TopProgressBarConfig;
  autoSfx?: boolean;
  bgm?: {
    src: string;
    volume?: number;
    duckedVolume?: number;
    autoDucking?: boolean;
  };
  voiceIntervals?: Array<{ startFrame: number; endFrame: number }>;
  cinematicOverlay?: boolean;
  cyberHud?: CyberHudConfig | boolean;
  bpm?: number;
  isTransparent?: boolean;
  defaultTransition?: SceneTransitionConfig;
  audioVisualizer?: AudioVisualizerConfig;
}
