# Mode 1: Character Storytelling Engine

## Quick start
```json
{
  "type": "animated-scene",
  "duration": 4.0,
  "narration": "Every great invention starts with a simple question.",
  "character": "rafi",
  "characterPose": "thinking",
  "characterPosition": "left",
  "characterBadge": "Rafi",
  "backgroundTheme": "corporate_office",
  "ambient": true,
  "prop": {
    "type": "price_board",
    "priceBoardItems": ["Question", "Prototype", "Launch"]
  }
}
```

## Characters
<!-- ENUM:characterIds -->
`rashed`, `jamal`, `friend`, `employee`, `customer`, `rakib`, `rakib_manager`, `sumon`, `owner`, `rafi`, `nabil`, `kamal`, `boss`, `father`, `elder`, `anika`, `fatima`, `tanvir`, `tariq`, `professor`, `businessman`, `passenger`, `seat_owner`, `chacha`, `waiter`, `hasan`, `matobbor`, `villager_female`
<!-- /ENUM -->

## Poses, Positions & Moods
- **`characterPose`:** <!-- ENUM:characterPoses -->
`standing`, `presenting`, `sad`, `concerned`, `thinking`, `talking`, `box`, `explaining`, `tremble`, `shouting`, `holding_prop`, `checking_khata`, `searching_inventory`, `arms_crossed`, `holding_shirt`, `using_computer`, `sitting_desk`, `pointing`, `reading_document`, `celebrating`, `holding_phone`, `sitting_stool`, `counting_money`, `drinking_tea`, `shocked`, `nervous`, `walking`, `walking_phone`, `head_in_hands`, `writing_pen`
<!-- /ENUM -->
- **`characterPosition`:** <!-- ENUM:characterPositions -->
`center`, `left`, `right`
<!-- /ENUM -->
- **`lightingMood`:** <!-- ENUM:lightingMoods -->
`normal`, `harsh_sun`, `melancholy_night`, `warm_golden`, `tense_red`
<!-- /ENUM -->
- **`cameraMotion`:** <!-- ENUM:cameraMotions -->
`none`, `slow_push`, `slow_pull`, `pan_left`, `pan_right`, `dramatic_zoom`, `organic_handheld`
<!-- /ENUM -->

## Background Themes
<!-- ENUM:backgroundThemes -->
`tech_dot_grid`, `bus_interior`, `village_sunset`, `home_study`, `dark_conflict`, `blue_melancholy`, `warm_study`, `deep_library`, `dramatic_red`, `golden_sunrise`, `classroom`, `cafe`, `wedding_hall`, `village_bazaar`, `village_bazaar_night`, `clothing_store`, `electronics_store`, `employee_cubicle`, `manager_cabin`, `ceo_boardroom`, `corporate_office`, `hospital_clinic`, `doctor_chamber`, `pharmacy`, `medicine_shop`, `grocery_store`, `departmental_store`, `living_room`, `drawing_room`, `tea_stall`, `tong_dokan`, `police_station`, `government_office`, `restaurant_dining`, `factory_warehouse`, `street_outdoor`
<!-- /ENUM -->

## Props
See `references/catalog.md` for all 54 `prop.type` values and `template/src/propFields.json` for exact fields.
