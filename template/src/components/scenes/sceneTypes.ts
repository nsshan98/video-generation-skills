import { CharacterPose } from "../characters/characterPresets";
import { StickyHookBannerConfig } from "../overlays/StickyHookBanner";
import { TornPaperQuoteConfig } from "../overlays/TornPaperQuoteBanner";

export type BackgroundTheme =
  | "village_sunset"
  | "village_bazaar"
  | "village_bazaar_night"
  | "corporate_office"
  | "clothing_store"
  | "electronics_store"
  | "hospital_clinic"
  | "pharmacy"
  | "grocery_store"
  | "living_room"
  | "tea_stall"
  | "police_station"
  | "restaurant_dining"
  | "factory_warehouse"
  | "street_outdoor"
  | "home_study"
  | "dark_conflict"
  | "blue_melancholy"
  | "warm_study"
  | "deep_library"
  | "dramatic_red"
  | "golden_sunrise"
  | "classroom"
  | "cafe"
  | "bus_interior"
  | "wedding_hall"
  | (string & {});

export interface ComparisonRow {
  label: string;
  col2: boolean | string; // Matobbor / Wrong approach
  col3: boolean | string; // Hasan / Power Law approach
}

export interface ComparisonTableConfig {
  title?: string;
  col1Header?: string;
  col2Header: string;
  col3Header: string;
  col2Color?: string; // e.g. "#b91c1c" (Red)
  col3Color?: string; // e.g. "#15803d" (Green)
  rows: ComparisonRow[];
}

export interface TieredBenefitItem {
  icon: string;
  text: string;
}

export interface TieredBenefitConfig {
  badge: string; // e.g. "নিয়ম ৯" or "নিয়ম ২২"
  lawHeader?: string; // e.g. "রবার্ট গ্রিনের ৪৮ লজ অফ পাওয়ার"
  thesisStatement: string; // e.g. "কাজে জিতে দেখানো আপনাকে দেয়"
  items: TieredBenefitItem[];
  citation?: string; // e.g. "ভাবার্থ • The 48 Laws of Power • Law 9"
}

export interface WisdomCardItem {
  number: string; // e.g. "০১" or "Rule 1"
  title: string; // e.g. "ধনী হওয়া বনাম ধনী থাকা"
  description: string; // e.g. "টাকা কামানো ঝুঁকি নেওয়া, ধরে রাখা বিনম্রতা।"
  icon?: string; // e.g. "💎", "🛡️", "🌱", "🕊️"
  tag?: string;
}

export interface WisdomTakeawayConfig {
  heading: string; // e.g. "৩টি আর্থিক শিক্ষা যা সবাই মিস করে"
  subheading?: string; // e.g. "The Psychology of Money • তাপসের জীবনের শিক্ষা"
  sourceBook?: string; // e.g. "The Psychology of Money"
  cards: WisdomCardItem[];
}

export interface ScenePropConfig {
  type:
    | "none"
    | "chart"
    | "book"
    | "scale"
    | "shield"
    | "dialogue"
    | "question_marks"
    | "presentation_board"
    | "lightbulb"
    | "wedding_feast"
    | "sweets_bowl"
    | "comparison_table"
    | "tiered_benefit"
    | "price_board"
    | "tea_stall_chula"
    | "smartphone"
    | "video_call"
    | "office_desk_computer"
    | "executive_desk"
    | "ceo_office_desk"
    | "resignation_letters"
    | "tea_stall_bench"
    | "courtroom_desk"
    | "hospital_bed"
    | "classroom_desk"
    | "dining_table"
    | "cash_counter"
    | "software_mockup"
    | "calendar"
    | "bill_receipt"
    | "leaky_bucket"
    | "credit_card_swipe"
    | "empty_pocket"
    | "biscuit_tin_notes"
    | "xerox_machine"
    | "vintage_ledger"
    | "certificate_frame"
    | "money_stack"
    | "wisdom_takeaway";
  imageSrc?: string;
  width?: number;
  height?: number;
  top?: number;
  title?: string;
  deskName?: string;
  screenContent?: string;
  bookAuthor?: string;
  bookTitle?: string;
  lawNumber?: string;
  lawTitle?: string;
  lawTakeaway?: string;
  chartTitle?: string;
  chartDirection?: "up" | "down";
  chartMetric?: string;
  scaleLeftLabel?: string;
  scaleRightLabel?: string;
  shieldLabel?: string;
  dialogueLeft?: string;
  dialogueRight?: string;
  comparisonTable?: ComparisonTableConfig;
  tieredBenefit?: TieredBenefitConfig;
  priceBoardItems?: Array<{ item: string; price?: string }>;
  callerName?: string;
  callStatus?: string;
  chatGroupName?: string;
  chatMessages?: Array<{ sender?: string; text: string; isMe?: boolean; status?: string }>;
  billAmount?: string;
  deskPosition?: "left" | "right" | "center";
  fileLabel?: string;
  hudCard?: {
    title?: string;
    items?: string[];
    footer?: string;
  };
  // Universal Storytelling Props (Sus Lessons style)
  month?: string;
  startDay?: number;
  endDay?: number;
  markerCircle?: boolean;
  calendarTitle?: string;
  billTitle?: string;
  totalAmount?: string;
  billNumber?: string;
  billItems?: Array<{ label: string; amount: string }>;
  stampText?: string;
  stampColor?: string;
  waterInflowLabel?: string;
  leaksLabel?: string;
  leaksCount?: number;
  cardStatus?: "DECLINED" | "APPROVED";
  cardStatusText?: string;
  cardName?: string;
  // SobEUlto & Emotional Narrative Props
  biscuitTinText?: string;
  noteCount?: number | string;
  featuredNoteText?: string;
  xeroxText?: string;
  certificateTitle?: string;
  certificateName?: string;
  moneyAmountText?: string;
  wisdomTakeaway?: WisdomTakeawayConfig;
}

export interface PinNoteConfig {
  category: string;
  headline: string;
  subtext: string;
  top?: number;
  position?: "top-left" | "top-right";
  rotation?: number;
  delayFrames?: number;
  start?: number;
  duration?: number;
  durationFrames?: number;
}

export interface StickerConfig {
  text: string;
  angle?: number;
  bottom?: number;
  delayFrames?: number;
  start?: number;
  duration?: number;
  durationFrames?: number;
}

export interface HookCardConfig {
  line1?: string;
  line2?: string;
  text?: string;
  subtext?: string;
  badge?: string;
  top?: number;
  start?: number;
  duration?: number;
  delayFrames?: number;
  durationFrames?: number;
}

export interface MetaphorConfig {
  type: "inner_rage" | "inner_power" | "none";
  intensity?: number;
}

export type CameraMotion =
  | "none"
  | "slow_push"
  | "slow_pull"
  | "pan_left"
  | "pan_right"
  | "dramatic_zoom";

export type CameraShot = "wide" | "medium" | "close_up";
export type EmotionEffect = "none" | "tears" | "sweat" | "sigh" | "shock_lines";
export type LightingMood = "normal" | "harsh_sun" | "melancholy_night" | "warm_golden" | "tense_red";

export interface PoseTransition {
  pose: CharacterPose;
  atSecond?: number;
  atFrame?: number;
}

export interface AnimatedSceneConfig {
  sceneIndex: number;
  subtitle: string;
  highlightWords?: string[];
  character?: string;
  characterPose?: CharacterPose;
  characterPosition?: "center" | "left" | "right";
  poseSequence?: PoseTransition[];
  secondaryCharacter?: string;
  secondaryPose?: CharacterPose;
  secondaryPosition?: "center" | "left" | "right";
  secondaryPoseSequence?: PoseTransition[];
  tertiaryCharacter?: string;
  tertiaryPose?: CharacterPose;
  tertiaryPosition?: "center" | "left" | "right";
  tertiaryPoses?: Array<{ start: number; duration: number; pose: CharacterPose }>;
  crowd?: "shoppers" | "office_team" | "village_crowd" | "classroom_students" | "none";
  backgroundTheme?: BackgroundTheme;
  pinNote?: PinNoteConfig;
  sticker?: StickerConfig;
  prop?: ScenePropConfig;
  hookCard?: HookCardConfig;
  metaphor?: MetaphorConfig;
  rackFocus?: boolean; // Foreground blur depth-of-field
  cameraMotion?: CameraMotion;
  cameraShot?: CameraShot;
  emotionEffect?: EmotionEffect;
  secondaryEmotionEffect?: EmotionEffect;
  walkIn?: "none" | "left" | "right";
  lightingMood?: LightingMood;
  stickyHook?: StickyHookBannerConfig;
  tornPaperQuote?: TornPaperQuoteConfig;
  dialogueStyle?: "speech_bubble" | "torn_paper" | "quote_banner";
}
