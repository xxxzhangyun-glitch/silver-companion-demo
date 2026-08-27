# Design QA

## Evidence

- Source visual truth:
  - `public/assets/home.png`
  - `public/assets/health.png`
  - `public/assets/family.png`
  - `public/assets/companion-screen.png` (Figma `Pl9Ticj7GKQTm68jd8A9XB`, node `124:332`)
- Rendered implementation:
  - `qa-home.png`
  - `qa-companion.png`
  - `qa-companion-replaced.png`
  - `qa-chat.png`
- Combined comparison evidence: `qa-comparison.png`
- Call-flow comparison evidence: `qa-call-comparison.png`
- Call-flow implementation evidence:
  - `qa-call-confirm.png`
  - `qa-call-waiting.png`
  - `qa-phone-active.png`
  - `qa-video-active.png`
- Album implementation evidence:
  - `qa-album.png`
  - `qa-photo-detail.png`
  - `qa-album-comparison.png`
- Viewport: 1440 × 1008 CSS px
- Source dimensions: 2048 × 1434 px
- Implementation dimensions: 1440 × 1008 px
- Density normalization: device scale factor 1; both source and implementation use the same 2048:1434 landscape aspect ratio and are compared with `object-fit: contain`.
- State: signed-in daytime state, companion tab selected.

## Full-view comparison

The supplied health first-level screen and the new companion first-level screen were placed in one combined comparison image. The new screen preserves the original pale cyan canvas, centered pill navigation, filled active tab, large dark-gray typography, white rounded cards, restrained cyan/coral accents, soft elevation, generous whitespace, and right-side digital companion composition.

## Focused-region comparison

The top navigation and digital companion card were inspected at full resolution because they carry most of the design-system identity. Navigation icon weight, active-state color, card radii, text hierarchy, portrait crop, and action placement are consistent with the source. No additional crop was required because these details remain legible in the 1800 px combined comparison.

## Required fidelity surfaces

- Fonts and typography: Microsoft YaHei/PingFang SC fallbacks, bold display hierarchy, large tap-readable labels, and relaxed line height match the Chinese tablet UI direction.
- Spacing and layout rhythm: landscape proportions, 50 px outer margins, pill navigation, large rounded cards, and 18–28 px component gaps are consistent.
- Colors and visual tokens: pale cyan background, white surfaces, cyan active state, teal secondary accent, and coral care accent match the supplied screens.
- Image quality and asset fidelity: the three supplied first-level screens are preserved directly; the new companion portrait is a project-local high-resolution asset with matching uniform, palette, lighting, and crop.
- Copy and content: all visible content is written for an elderly user, uses plain Chinese, and supports health, family, reminder, and companionship tasks.
- Call flow: confirmation, cancellation, waiting, connected phone/video states, and hang-up return use large touch targets and preserve the first-level screen beneath the modal.

## Findings

- No actionable P0/P1/P2 visual or interaction issues remain.
- The companion first-level screen now matches the supplied Figma node directly, including the applications, video, games, music, radio, assistant portrait, prompt card, quick actions, and bottom composer.
- Interaction hotspots were verified for `继续五子棋`, `说说心里话`, `回忆往事`, `今日提醒`, and the bottom companion input.
- The album flow follows the fixed tablet canvas: Apple Photos-inspired library grid, large elderly-friendly targets, and a photo detail view with the requested left-image/right-description structure.

## Interaction verification

- 一级页导航：首页 → 陪伴。
- 陪伴 → 聊天 → 发送消息 → 收到助手回复。
- 健康 → 血压详情 → 记录血压。
- 家庭 → 家庭留言。
- 首页 → 给老伴打电话 → 确认弹窗 → 取消 → 留在首页。
- 首页 → 给老伴打电话 → 呼叫等待 → 电话通话 → 挂断返回首页。
- 首页 → 给老伴打视频 → 呼叫等待 → 视频通话 → 挂断返回首页。
- Browser console errors: none.
- Production build: passed.
- Sites packaging tests: 4/4 passed.

## Comparison history

1. Initial comparison found that native secondary screens omitted navigation icons.
2. Added filled icon-library assets matching the original navigation weight and spacing.
3. Rebuilt and reran visual/interaction QA; post-fix evidence is in `qa-companion.png` and `qa-comparison.png`.
4. The first call-waiting capture exposed an overly broad image selector that expanded the partner portrait to the full frame.
5. Scoped the first-level screenshot selector to its direct child, rebuilt, and reran the full phone/video flow.
6. Post-fix waiting and active call evidence is in `qa-call-waiting.png`, `qa-phone-active.png`, and `qa-video-active.png`; no P0/P1/P2 issues remain.
7. Replaced the original native companion dashboard with Figma node `124:332` and reran focused visual/interaction QA.
8. Post-replacement evidence is in `qa-companion-replaced.png`; browser console errors: none.
9. Added and verified `首页相册 → 图库 → 照片详情 → 返回相册`; comparison evidence is in `qa-album-comparison.png`.

final result: passed
