export type MotionPreset = "zoom-in" | "zoom-out" | "pan-left" | "pan-right" | "drift" | "static";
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
  cameraMotion?: "none" | "slow_push" | "slow_pull" | "pan_left" | "pan_right" | "dramatic_zoom";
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
}

export interface MotionGraphicsSceneItem {
  type: "motion-graphics-scene";
  start: number;
  duration: number;
  mgType: "comparison" | "checklist" | "flow" | "time" | "quote_cta" | "app_demo";
  title: string;
  subtitle?: string;
  badge?: string;
  imageSrc?: string;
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
  fit?: "cover" | "contain";
  fadeIn?: number;
  fadeOut?: number;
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
}
