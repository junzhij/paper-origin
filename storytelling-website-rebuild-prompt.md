# 重建 Prompt：叙事型品牌落地页（墨水 × 塔罗卡隐喻）

> 用法：在装有 `storytelling-website` skill 的 Claude Code 中，把下面「PROMPT」整段发给 Claude。
> 先替换 `【品牌参数】` 里的值为你自己的品牌；不要使用任何现有品牌的名称、文案、插画或照片。素材缺省时一律用占位（内联 SVG / CSS 绘制），页面零图片也能完整运行。

---

## PROMPT

请先加载 `storytelling-website` skill，并通读它的 `references/motion-recipes.md` 和 `references/engineering.md`，然后严格按下面的规格搭建一个**单页叙事型落地页**。所有动效参数以 skill 的配方为准，下面只写编排与差异。

### 【品牌参数】（全部可替换：行业、配色、隐喻都是参数；动效编排与参数保持不变）
- BRAND = `HALCYON`（字标，全大写衬线）
- TAGLINE = `Tattoo studio · Your City`
- 行业 = 定制纹身工作室（可换成任何手艺型品牌，隐喻随之替换）
- 品牌隐喻 = **墨水（落笔、晕染、针点）+ 塔罗 / flash 卡（洗牌、发牌、翻牌）**
- 主色 `--p-500: #1f3a5f`（深墨蓝），辅色 `--s-500: #e0b25c`（赭金），背景 = 辅色 +85% 白（暖纸色），开场色 `#14233a`（午夜蓝）
- 4 位人物（占位名 Artist One…Four），身份色：墨蓝 `#2b4c7e`、铁锈 `#a4492f`、橄榄 `#5c6b2e`、梅紫 `#6a3d6e`
- 字体：展示衬线用 Google Fonts 的 `Fraunces` 或 `Playfair Display`（Regular + Italic，不用粗体）；标签/正文用 `Inter Tight` 或 `Manrope`
- 文案全部原创，口吻：温暖、克制、手艺人

### 交付物
- Vite + 原生 JS（无框架），多页：在 `vite.config.js` 的 `build.rollupOptions.input` 中列出 `index.html`、`artists.html`、`styles.html`，保证构建产物里转场目标页存在。结构：`index.html`、`src/styles/{tokens,base,sections}.css`、`src/js/core/{lenis,eases,refresh,matchmedia}.js`、`src/js/modules/*.js`（每个交互一个模块，`data-*` 属性配置）
- 依赖：`gsap@^3.13`（ScrollTrigger、SplitText、CustomEase、DrawSVGPlugin、Observer）、`lenis@^1.3`。先确认这些插件能从 npm 正常导入
- 占位素材：用内联 SVG 生成 8 张"flash 卡"线稿（简单几何：心、匕首、花、蛇、月亮、眼睛、钥匙、骷髅轮廓即可），卡片背面用 CSS 重复图案 + 圆形字母徽记；人物照片用带人形剪影的渐变块；所有 `<img>` 位都留好可替换的 `src`

### 设计 Token
- 色阶用 `color-mix(in srgb, base, white|black N%)` 生成 100–900；背景 = 辅色 +80% 白；正文 = 主色 +40% 黑
- 流式字号 `clamp()`：display 5→11.25rem、h1 3.5→6.4rem、h2 2→4.5rem、正文 1→1.125rem
- 12 栏栅格；圆角 1rem；section 间距 clamp(4rem, …, 7rem)
- 深色 section 一律做"内嵌面板"：`clip-path: inset(18px round 1rem)`
- 框线语言：双线框主按钮（两侧各一个小圆点）、`[ LABEL ]` 方括号标签、发丝分隔线
- 三条缓动：`enter (.625,.05,0,1)`、`ui (.22,.85,.3,1)`、`exit (.5,0,.75,0)`，GSAP 与 CSS 同名同值

### 全局系统（先做）
1. Lenis + ScrollTrigger 接线（手机原生滚动、reduced-motion 立即滚动）
2. `fonts.ready` / `load` 后防抖 refresh
3. 导航：桌面三链接 | 字标 | 三链接；随背后底色自动明暗（WCAG 对比度）；手机为底部可展开药丸菜单（配方 C9）
4. 底部居中 Sticky CTA「Reserve a Chair」：浅底实心、深底描边；经过人物卡时字符滚轮切换为「See {name}'s Pieces」（配方 A4 + B9）
5. 墨线页面转场（配方 A2）：做 2 个占位子页 `/artists.html`、`/styles.html` 用于验证离开与到达
6. 自定义 stencil 光标 + 点击墨点涟漪（配方 C7）
7. 通用模块：`data-reveal`（B2）、`data-parallax`（B3）、`data-highlight-text`（B1）、`data-fit-width`（巨型字撑满宽度）

### Section 编排（从上到下）
0. **Loader**：开场色底，底部小字标；5 张 flash 卡叠牌 → 逐张甩出 → 幕布下落，hero 标题从 `yPercent -25, scale 1.1` 归位（配方 A1）
1. **Hero 100vh**：撑满宽度的 BRAND 字标（主色）叠在淡色线稿花卉底纹上；上方 TAGLINE 两侧小涡卷装饰；指针图像拖尾，loader 结束后自动沿弧线演示一次（配方 C6 + A5）
2. **Ethos（深墨蓝内嵌面板）**：眉标「OUR ETHOS」；一句 25–35 词的原创宣言，逐字从 .2 透明到亮（B1），最后一个短语斜体；四角 4 张照片（主色深阶 multiply 33%），scrub reveal（y 54、scale .86、反向 stagger）+ 视差幅度 30/15/45/24
3. **Values 滚筒（pin）**：5 个价值词（自拟，如 Craft / Care / Trust / Detail / Belonging）；左侧固定标签「OUR COMPASS」，右侧每词一句说明；四角插画旋入旋出；字符墨色从中间扩散；手机改 1.8s 自动轮播 + 暂停按钮（B4）
4. **People**：巨型斜体大写跑马灯「MEET THE ARTISTS」（方向感知，B6）→ 4 张全宽身份色堆叠面板：斜体风格标签（• 分隔）、巨型名字（第一个词半透明）、人像剪影站在名字前、左简介右引言（悬挂开引号）；后卡盖前卡（B5）
5. **人物牌阵**：4 张扇形卡（罗马数字、黑白占位照），首次可见从中心发牌；hover 上墨（身份色铺满 + 描线 + 「Open Portfolio」），触屏自动轮流上墨（C3）
6. **Styles 列表**：眉标「SIX WAYS WE WORK」；6 行巨型大写风格名（发丝分隔、左侧标签胶囊、右侧头像），深墨蓝色带滑动到当前行、色带内字变斜体浅色、两侧作品弹出/甩落、指针视差（C1）；手机为普通列表
7. **Ritual 剧场（pin）**：上行斜体「Draw a card,」下行「find your mark」，中间 5 张卡：飞入 → 理牌 → 发牌成扇形 → 由中向外翻面露出牌名（The Anchor / The Rose / The Moth / The Key / The Serpent 等自拟）；滚回则倒放；播完可点击翻牌（B7）
8. **Testimonials**：竖排巨型字「Kind / Words」撑满宽度（fit-width，背景可见栅格竖线），6 张纸质评价卡（大引号、姓名、五星）左右错位漂浮倾斜，各自 scrub 1.0–1.6；大字 scrub 6 缓慢反向（B3）
9. **FAQ**：左侧巨型斜体大写「QUESTIONS?」，右侧 5 条手风琴（C8）
10. **Work**：一段原创宣言（末句斜体）+ 「SELECTED WORK」眉标 + 7 张竖卡横向手风琴（灰度+墨蓝罩 → 彩色、编号 001–007、标题升起、玻璃胶囊）（C2）
11. **CTA 横幅**：双线框内斜体大写「LEAVE YOUR MARK」，聚光灯遮罩揭示两层 flash 插画，指针跟随 / 无指针漫游（C5）
12. **Footer（抽屉）**：深墨蓝，100svh − 导航高；`[ PAGES ] [ STYLES ] [ CONTACT ]` 三栏；大号衬线链接（hover 随机手绘下划线，C4）；实时营业状态（本地时区、营业时间可配置、可见时呼吸点）；底部图案填充的巨型字标逐字上升（A3）；整体从 -25% 视差滑出（B8）

### 响应式与降级（必须）
- `gsap.matchMedia`：≥992 全功能；768–991 简化（两列漂移、无 pin 滚筒）；≤767 无 pin、无 hover、自动轮播/中线激活、底部药丸菜单
- `prefers-reduced-motion`：Lenis 立即滚动；所有 scrub/pin 设为终态静态排版；无自动播放；转场不拦截
- 所有离屏 rAF 停止；触屏上持续动画隔帧且滚动时暂停

### 验收（完成后自检并汇报结果）
- [ ] 375 / 768 / 1440 三个宽度截图检查，无溢出、无横向滚动条
- [ ] 每个 scrub 和 pin 区域向下、向上滚动都平滑可逆，pin 前后无跳动
- [ ] 字体加载后无布局跳动；refresh 已在 fonts.ready 后执行
- [ ] 墨线转场：离开、到达、浏览器后退（bfcache）三种情况都正常
- [ ] Sticky CTA 文案在每张人物卡处正确切换并能切回
- [ ] reduced-motion 下所有内容可读、可操作
- [ ] 键盘：菜单 Esc、手风琴、翻牌、作品卡方向键都可用，焦点环可见
- [ ] Lighthouse 性能 ≥ 85（占位素材下）；控制台无报错
- [ ] 能用一句话解释每个签名动效对应的隐喻动作（墨 / 牌）
