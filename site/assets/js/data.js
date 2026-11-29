/* =========================================================================
   data.js — 结构化内容（工序、题目、时间轴、来源）
   段落文案直接写在 index.html 里；这里放会被 JS 循环渲染的数据。
   口径以《网站内容_动效适配版.md》为准；改这里不用碰动画代码。
   ========================================================================= */
window.SITE = {

  /* 章节：顺序 = 页面顺序。short ≤5 字，用于药丸 / 进度轨 / 目录 */
  chapters: [
    { id: 's0',  no: '00', short: '先是树皮' },
    { id: 's1',  no: '01', short: '先猜一猜' },
    { id: 's2',  no: '02', short: '三十多道' },
    { id: 's3',  no: '03', short: '树皮变纸' },
    { id: 's4',  no: '04', short: '最难一捞', action: null },
    { id: 's5',  no: '05', short: '手上经验' },
    { id: 's6',  no: '06', short: '不是宣纸' },
    { id: 's7',  no: '07', short: '能做什么' },
    { id: 's8',  no: '08', short: '谁在做' },
    { id: 's9',  no: '09', short: '值得看见' },
    { id: 's10', no: '10', short: '小测' },
    { id: 'src', no: '··', short: '资料来源' }
  ],

  /* 药丸上的上下文动作按钮 */
  pillActions: {
    s3: { label: '去捞一张 ↓', target: '#s4' },
    s6: { label: '翻牌看答案', target: '#s6 .sort-cards' },
    s9: { label: '做个小测 ↓', target: '#s10' }
  },

  /* 第 1 屏：先猜一猜 */
  guess: {
    answer: 'A',
    options: [
      { key: 'A', label: '山桠皮', icon: 'q-bark',
        back: '对。龙游皮纸以山桠皮等树皮纤维为核心原料。', src: 'A-01 · B-01 · B-02' },
      { key: 'B', label: '竹子', icon: 'q-bamboo',
        back: '竹子做的是竹纸。', src: '' },
      { key: 'C', label: '麻', icon: 'q-hemp',
        back: '麻做的是麻纸。', src: '' },
      { key: 'D', label: '棉花', icon: 'q-cotton',
        /* 待核实：野棉皮是否树皮；确认不了就只保留第一句 */
        back: '棉花不是答案。资料里提到的“野棉皮”也是一种树皮原料，名字带“棉”，但不是棉花。', src: 'A-01' }
    ]
  },

  /* 第 2 屏：官方工序（A-01，一字不改） + 归并到 6 步 */
  officialFlow: {
    pi:    ['砍条','蒸料','剥皮','蒸皮','踏洗','摊晾','制皮坯','撕选','蒸煮','揉洗','挤压','摊晒','洗涤','打料','选皮','洗涤','晾干','袋料'],
    cheng: ['榨料','皮料下槽','划槽','加汁','搅拌','捞纸','榨纸','焙纸','检纸','切纸','包装'],
    /* 值 = 节点序号 0–5；按 pi(0–17) 再 cheng(18–28) 的顺序 */
    fold: [0,0,0,0,0,0,0,0, 1,1,1,1,1, 2,2,2,2,2,  2, 3,3,3,3,3, 4, 5,5,5,5]
  },
  tools: ['烍山刀','刮皮刀','铡刀','蒸锅','纸帘','帘床','槽角'],

  /* 第 3 屏：6 步 */
  steps: [
    { word: '选料', line: '选用树龄两三年的山桠皮。',                         from: '树皮', to: null,   src: 'B-01' },
    { word: '蒸煮', line: '沤浸、蒸煮，再浸入碱液，把树皮处理到纤维状态。',     from: '树皮', to: '纤维', src: 'B-01' },
    { word: '打料', line: '在石臼中反复捶打，让纤维进一步分离。',               from: '纤维', to: '浆料', src: 'B-01' },
    { word: '捞纸', line: '用纸帘从纸浆槽里，捞出一层湿纸。',                   from: '浆料', to: '湿纸', src: 'A-01 · B-01', link: { label: '下一屏亲手试 ↓', target: '#s4' } },
    { word: '榨纸', line: '压出湿纸里的水分。',                                 from: '湿纸', to: '纸坯', src: 'A-01' },
    { word: '焙纸', line: '把纸贴在涂了米汤的铁铸火墙上，烘干。',               from: '纸坯', to: '成纸', src: 'B-01' }
  ],

  /* 第 4 屏：捞纸模拟参数（简化模拟，不是工艺参数）
     三段在轨道上的区间（u 0–1）与“合拍”时长区间（秒） */
  lao: {
    phases: [
      { name: '先慢', tip: '让纸浆均匀落到篾席上', u: [0, .42],  ideal: [1.0, 2.8] },
      { name: '再快', tip: '迅速拎起，控制浆水回流', u: [.42, .7], ideal: [0.15, 0.75] },
      { name: '后缓', tip: '抬出，反腕扣下湿纸',     u: [.7, 1],   ideal: [0.7, 2.6] }
    ],
    /* 按钮模式：每档对应的时长倍率（相对 ideal 中值） */
    tempo: { slow: 2.2, ok: 1, fast: .3 },
    results: {
      fast: '太急了——纸浆还没铺开，纸太薄，还破了洞。',
      slow: '太慢了——浆积得太多，纸又厚又不匀。',
      even: '这一张，匀了。'
    }
  },

  /* 第 6 屏：不是宣纸 */
  sort: {
    cards: [
      { id: 'lyp', name: '龙游皮纸', mat: 'm1', place: 'p1',
        back: [['核心原料', '山桠皮等树皮纤维（部分配方辅以草料）'], ['代表产地', '浙江龙游']], src: 'A-01 · B-01 · B-02' },
      { id: 'xz',  name: '宣纸',     mat: 'm2', place: 'p2',
        back: [['核心原料', '青檀皮为主，配沙田稻草'], ['代表产地', '安徽泾县']], src: 'B-03' },
      { id: 'zz',  name: '竹纸',     mat: 'm3', place: 'p3',
        back: [['核心原料', '竹类纤维'], ['产地', '多地都有']], src: '' }
    ],
    chips: [
      { id: 'm1', kind: 'mat',   label: '山桠皮等树皮纤维' },
      { id: 'p2', kind: 'place', label: '安徽泾县' },
      { id: 'm3', kind: 'mat',   label: '竹类纤维' },
      { id: 'p1', kind: 'place', label: '浙江龙游' },
      { id: 'm2', kind: 'mat',   label: '青檀皮 · 沙田稻草' },
      { id: 'p3', kind: 'place', label: '多地都有' }
    ]
  },

  /* 第 7 屏：用途（P1-D1：A-01、B-01、B-02） */
  uses: [
    { no: '01', title: '书画',     line: '可用于书画创作', icon: 'u1' },
    { no: '02', title: '书籍装帧', line: '可用于书籍装帧', icon: 'u2' },
    { no: '03', title: '包装',     line: '可用于包装',     icon: 'u3' },
    { no: '04', title: '古籍修复', line: '可用于古籍修复', icon: 'u4' }
  ],

  /* 第 8 屏：时间轴。fray: 这个节点之后纤维起毛分叉；knot: 在这个节点打结接住 */
  timeline: [
    { when: '明万历', text: '《龙游县志》记载：“多烧纸，纸胜于别县。”', src: 'A-01' },
    { when: '1929', text: '历史上的龙游造纸，规模不小。', src: 'B-02', fray: true,
      more: '纸槽 317 条、槽工 1802 人；1940 年增至 350 条。' },
    { when: '2000 年前后', text: '造纸社改制，面临倒闭；万爱珠筹资接手。', src: 'A-05', knot: true },
    { when: '2001', text: '建设新厂。', src: 'A-05' },
    { when: '2011', text: '列入第三批国家级非遗名录：「皮纸制作技艺」扩展项目，编号 Ⅷ-67。', src: 'A-01 · A-02' },
    { when: '传承人', text: '万爱珠｜国家级代表性传承人（第四批）\n徐晓静｜浙江省级代表性传承人（第五批）', src: 'A-03 · A-04' },
    { when: '今天', text: '保护单位：浙江龙游辰港宣纸有限公司', src: 'A-01' }
  ],

  /* 第 10 屏：小测 */
  quiz: [
    { q: '龙游皮纸的“皮”指什么？', options: ['树皮纤维', '竹子的外皮', '动物的皮'], answer: 0 },
    { q: '一张龙游皮纸大约要经过多少道工序？', options: ['十几道', '三十多道', '一百多道'], answer: 1 },
    { q: '所有传统手工纸都叫宣纸吗？', options: ['是', '不是，宣纸只是其中一种'], answer: 1 }
  ],
  /* 问卷链接：填上后结尾才会出现问卷入口 */
  surveyUrl: '',
  credit: '一张纸的未来 · AI 驱动的浙江纸文化传播实验',

  /* 资料来源（知识库 V1.0，检索截至 2026-11-28） */
  sourcesAsOf: '2026-11-28',
  sources: [
    { group: 'A · 官方名录与主流媒体（龙游皮纸）', items: [
      { code: 'A-01', type: '官方名录', title: '中国非物质文化遗产网：皮纸制作技艺（龙游皮纸制作技艺）', url: 'https://www.ihchina.cn/art/detail/id/14381.html' },
      { code: 'A-02', type: '官方名录', title: '文化和旅游部：国务院关于公布第三批国家级非物质文化遗产名录的通知', url: 'https://zwgk.mct.gov.cn/zfxxgkml/fwzwhyc/202012/t20201206_916812.html' },
      { code: 'A-03', type: '官方名录', title: '中国非物质文化遗产网：万爱珠', url: 'https://www.ihchina.cn/art/detail/id/3220.html' },
      { code: 'A-04', type: '主流媒体', title: '潮新闻：经典焕新 浙里有方｜龙游皮纸', url: 'https://tidenews.com.cn/news.html?id=3220615' },
      { code: 'A-05', type: '主流媒体', title: '国务院侨办转载浙江新闻', url: 'https://www.gqb.gov.cn/news/2022/1103/55462.shtml' }
    ]},
    { group: 'B · 工艺与对照', items: [
      { code: 'B-01', type: '主流媒体', title: '《光明日报》：中国好手艺 103｜龙游皮纸', url: 'https://news.gmw.cn/2024-07/07/content_37425463.htm' },
      { code: 'B-02', type: '主流媒体', title: '浙江省社科联：非遗匠造：龙游皮纸', url: 'https://www.zjskw.gov.cn/art/2024/9/2/art_1229516293_60482.html' },
      { code: 'B-03', type: '官方名录', title: '中国非物质文化遗产网：宣纸制作技艺', url: 'https://www.ihchina.cn/art/detail/id/19637.html' }
    ]},
    { group: 'C · 宣纸的可见度', items: [
      { code: 'C-01', type: '官方名录', title: '中国非物质文化遗产网：宣纸传统制作技艺专题', url: 'https://www.ihchina.cn/xuanzhi.html' },
      { code: 'C-02', type: '官方名录', title: 'UNESCO：Traditional handicrafts of making Xuan paper', url: 'https://ich.unesco.org/en/RL/traditional-handicrafts-of-making-xuan-paper-00201' }
    ]},
    { group: 'D · 用途、产业与传承', items: [
      { code: 'D-01', type: '主流媒体', title: '光明日报 / 国务院侨办 / 潮新闻（用途、修复、产业与传承）', url: 'https://news.gmw.cn/2024-07/07/content_37425463.htm' }
    ]},
    { group: 'E · 传播案例', items: [
      { code: 'E-01', type: '自媒体',   title: 'B 站“归乡人山白”手工造纸系列', url: 'https://www.bilibili.com/video/BV19u4y1S78x/' },
      { code: 'E-02', type: '官方名录', title: '中国数字科技馆：手工造纸技艺专题', url: 'https://www.cdstm.cn/subjects/sgzzjy/' },
      { code: 'E-03', type: '主流媒体', title: '清华大学美术学院：“中国手工造纸的技·艺”展', url: 'https://www.ad.tsinghua.edu.cn/info/1061/7615.htm' },
      { code: 'E-04', type: '主流媒体', title: '国际在线：《流溪纸》', url: 'https://gd.cri.cn/2025-05-08/bb834bb5-ccf5-4dd5-ba00-6b3eea8b70ba.html' },
      { code: 'E-05', type: '主流媒体', title: '新华网：小红书春节非遗生活指南', url: 'https://www3.xinhuanet.com/tech/20240219/300736f30f504359b6f47c797ec7ea83/c.html' },
      { code: 'E-06', type: '主流媒体', title: '劳动观察：转述《2025 抖音非遗数据报告》', url: 'https://www.51ldb.com/shsldb/cj/content/01971034b8fdc0010000d7c90f012edc.html' },
      { code: 'E-07', type: '学术文献', title: '汤书昆、马孜彦：新媒体场景下中国手工造纸的文化记忆建构：以抖音平台官方、民间影像为例（CNKI 可检索）', url: '' }
    ]}
  ]
};
