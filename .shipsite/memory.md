# Site memory

<!-- site-memory/1 -->

What this site's agents (the engineer, its repairs, the designer and the maker) decided and learned, so a mistake fixed once stays fixed.
Every build, repair and design run reads it first. It is your file: edit, add or delete any line, and add sections of your own.
One line per entry: `- date · what — why: reason (from where)`.
An owner decision that relays your words reads `- date · intent — owner's words: "…" — examples, not rules: … — why: …`: your words kept verbatim, the intent in one sentence, and what you named only as an example.

## Owner decisions
_(none yet)_

## Never do
_(none yet)_

## Product decisions
- 2026-12-27 · 独立数据附录 Music-Remover-SEO-Traffic.md 与原调研配套，优先复用关键词分组、美国桌面排名及竞品流量估算，只补缺口。主词全球月搜估算36000，美国22200；副词美国1900，难度9，合并首页。纯音频去配乐优先扩展，歌曲分轨另行验证。搜索量不可叠加为访客，全站访问不代表单页流量或收入。 — why: 这是独立的SEO及市场调研数据文件，可以减少你的调研时间和任务。 (from dijiang:turn_82743bcf60984dc78074)
- 2026-12-27 · 采用用户提供的 Music-Remover-ShipSite.md 作为调研与规划参考：美国英文首页聚焦 remove background music from video，同义需求合并。美国月搜估算22200、难度24及竞品数据均为用户资料，非独立实测。首版优先验证浏览器本地对白分离（Bandit V2 Speech ONNX 对照 HTDemucs，核查许可和无显卡路径），媒体不上传，同步切换原音与对白试听，保留画面并验证音画同步 — why: 这是chatgpt调研内容，请使用 (from dijiang:turn_cbb96d9da7064f6f85da)

## Open issues
_(none yet)_

## Lessons
- 2026-12-31 · 390×844 首页需延迟 Barlow Condensed 加载检查标题、品牌与上传区；保留按字宽匹配的粗体回退。 — why: 普通冷启动三次 CLS 均为 0，但延迟字体复现标题三行变两行、CLS 0.070858；匹配后上传区稳定在 y191.56。 (from run_b3dcfd97-9e6)
- 2026-12-31 · 窄屏上传区内选片操作靠上排列，不能随高框垂直居中。 — why: 390×844设计稿中按钮从461像素才开始，落在屏幕下半部。 (from run_56db00f5-357-design)
- 2026-12-29 · Keep ONNX worker glue as an explicitly addressed .js module and test a cold static MP4 run through Adjusted mix and download. — why: Original alone does not prove inference succeeded; static runtime loading failed before the module path fix. (from run_027eabe7-9d4)
- 2026-12-27 · QA dialogue/clip supplies playable video; keep verified MRX parts in static build output. — why: The two-second clip reached export after replacing the runtime model proxy with same-origin static assets. (from run_73423502-dc5)
- 2026-12-27 · 手机页头要在长站名与账户操作相撞前收起导航，保留标志和账户。 — why: 首页绘制时390像素宽度出现页头溢出。 (from run_66bcb7b2-824-design)
