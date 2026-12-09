# Mode 6: HTML Scene Engine (Recommended)

## Template: `app-demo`

| Field | Type | Default | Required |
| :--- | :--- | :--- | :--- |
| `template` | `string` | - | yes |
| `brand` | `string` | `"BikroyPlus"` | yes |
| `accentColor` | `string` | `"#22C55E"` | no |
| `sampleLabel` | `string` | `"নমুনা"` | no |
| `duration` | `number` | `10` | yes |
| `title` | `string` | - | no |
| `subtitle` | `string` | - | no |
| `payButtonText` | `string` | `"পেমেন্ট নিন"` | no |
| `items` | `array` | - | yes |
| `taps` | `array` | - | no |
| `payTap` | `number` | `7` | no |
| `captions` | `array` | - | yes |
| `voice` | `object` | - | no |

## Template: `explainer`

| Field | Type | Default | Required |
| :--- | :--- | :--- | :--- |
| `template` | `string` | - | yes |
| `accentColor` | `string` | `"#22C55E"` | no |
| `duration` | `number` | `18` | yes |
| `question` | `string` | - | yes |
| `bigNumber` | `object` | - | yes |
| `steps` | `array` | - | yes |
| `ask` | `object` | - | yes |
| `verdict` | `string` | - | yes |
| `cta` | `string` | `"[আপনার CTA]"` | yes |
| `captions` | `array` | - | no |
| `voice` | `object` | - | no |

## Template: `story`

| Field | Type | Default | Required |
| :--- | :--- | :--- | :--- |
| `template` | `string` | - | yes |
| `duration` | `number` | `20` | yes |
| `lighting` | `enum(day, night)` | `"night"` | no |
| `characters` | `array` | - | yes |
| `dialogue` | `array` | - | yes |
| `cta` | `string` | `"[আপনার CTA]"` | no |
| `voice` | `object` | - | no |
