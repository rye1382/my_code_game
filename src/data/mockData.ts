import type { GradeInfo, Industry, JobPosition, RouteNode, CampusNews } from '../types';

export const gradeData: GradeInfo[] = [
  {
    id: 'freshman',
    label: '大一 · 探索期',
    subtitle: 'Freshman Explorer',
    description: '对互联网充满好奇，想了解行业全貌，寻找兴趣方向',
    icon: 'Compass',
    color: '#0D9488',
    bgColor: 'from-teal-500/10 to-teal-600/5',
  },
  {
    id: 'sophomore',
    label: '大二 · 成长期',
    subtitle: 'Sophomore Grower',
    description: '开始思考专业与职业的关联，规划技能成长路径',
    icon: 'Sprout',
    color: '#4F46E5',
    bgColor: 'from-indigo-500/10 to-indigo-600/5',
  },
  {
    id: 'junior',
    label: '大三 · 实践期',
    subtitle: 'Junior Practitioner',
    description: '进入实习探索，了解岗位要求、公司文化和培养体系',
    icon: 'Rocket',
    color: '#F97316',
    bgColor: 'from-orange-500/10 to-orange-600/5',
  },
  {
    id: 'senior',
    label: '大四/研究生 · 冲刺期',
    subtitle: 'Senior Challenger',
    description: '正式求职阶段，需要面试辅导、简历优化和精准信息',
    icon: 'Target',
    color: '#DC2626',
    bgColor: 'from-red-500/10 to-red-600/5',
  },
];

export const industries: Industry[] = [
  {
    id: 'ai',
    name: '人工智能',
    icon: 'Brain',
    description: 'AI大模型、机器学习、计算机视觉、NLP等前沿技术方向',
    departments: ['混元大模型团队', 'AI Lab', '优图实验室', '微信AI'],
    color: '#7C3AED',
  },
  {
    id: 'cloud',
    name: '云计算',
    icon: 'Cloud',
    description: '云原生、分布式存储、计算平台、Serverless等基础架构',
    departments: ['腾讯云', 'TEG技术工程事业群', '云架构平台部'],
    color: '#2563EB',
  },
  {
    id: 'game',
    name: '游戏',
    icon: 'Gamepad2',
    description: '游戏引擎、游戏AI、3D渲染、游戏策划与运营',
    departments: ['天美工作室', '光子工作室', '魔方工作室', '北极光工作室'],
    color: '#DC2626',
  },
  {
    id: 'social',
    name: '社交平台',
    icon: 'Users',
    description: '社交产品、内容平台、音视频通信、即时通讯',
    departments: ['微信事业群', 'QQ', '腾讯视频', '腾讯音乐'],
    color: '#059669',
  },
  {
    id: 'fintech',
    name: '金融科技',
    icon: 'Landmark',
    description: '支付、区块链、金融风控、数字货币等金融技术',
    departments: ['微信支付', 'FiT金融科技', '腾讯区块链'],
    color: '#D97706',
  },
  {
    id: 'design',
    name: '设计',
    icon: 'Palette',
    description: '交互设计、视觉设计、用户研究、品牌设计',
    departments: ['CDC用户研究与体验设计中心', '各大BG设计团队'],
    color: '#DB2777',
  },
];

export const jobPositions: JobPosition[] = [
  {
    id: 'swe',
    title: '软件开发工程师',
    industry: 'ai',
    description: '负责核心产品的后端/前端/全栈开发，参与架构设计、性能优化和技术选型',
    requirements: ['扎实的计算机基础（数据结构、算法、操作系统）', '熟悉至少一门编程语言（C++/Java/Go/Python）', '有项目经验或开源贡献优先'],
    growth: '技术专家路线：初级→高级→专家→架构师；管理路线：Tech Lead→技术总监',
    icon: 'Code2',
  },
  {
    id: 'pm',
    title: '产品经理',
    industry: 'social',
    description: '负责产品规划、需求分析、功能设计，驱动产品从0到1并持续迭代',
    requirements: ['优秀的逻辑分析和用户洞察能力', '良好的沟通协作和项目管理能力', '有产品实习或创业经历加分'],
    growth: '产品助理→产品经理→高级PM→产品总监→CPO',
    icon: 'Lightbulb',
  },
  {
    id: 'ai-engineer',
    title: 'AI算法工程师',
    industry: 'ai',
    description: '从事大模型训练/微调、推荐算法、搜索算法、CV/NLP算法研究与落地',
    requirements: ['硕士及以上学历，计算机/数学/统计相关专业', '扎实的机器学习/深度学习基础', '有顶会论文或竞赛获奖优先'],
    growth: '算法工程师→高级算法→算法专家→首席科学家',
    icon: 'Cpu',
  },
  {
    id: 'game-dev',
    title: '游戏开发工程师',
    industry: 'game',
    description: '参与游戏客户端/服务器开发，涉及引擎、渲染、物理、网络同步等技术',
    requirements: ['熟悉Unity/Unreal等游戏引擎', 'C++/C#编程基础扎实', '对游戏有热情，有个人作品优先'],
    growth: '游戏开发→主程→技术总监→工作室技术负责人',
    icon: 'Gamepad2',
  },
  {
    id: 'data',
    title: '数据分析师',
    industry: 'cloud',
    description: '通过数据分析驱动业务决策，搭建数据指标体系，进行AB实验和用户画像',
    requirements: ['熟练使用SQL/Python', '掌握统计学和实验设计方法', '有数据可视化能力'],
    growth: '数据分析师→高级分析师→数据科学家→数据总监',
    icon: 'BarChart3',
  },
  {
    id: 'ux',
    title: '交互设计师',
    industry: 'design',
    description: '负责产品交互体验设计，从用户研究到原型设计再到设计规范制定',
    requirements: ['设计/人机交互/心理学相关专业', '熟练使用Figma/Sketch等设计工具', '有作品集，理解设计系统'],
    growth: '交互设计师→高级设计师→设计专家→设计总监',
    icon: 'PencilRuler',
  },
];

export const growthRoutes: RouteNode[] = [
  // 大一
  {
    id: 'r1',
    grade: 'freshman',
    phase: 'Phase 1',
    title: '行业认知启蒙',
    description: '了解互联网行业全景，建立对腾讯各事业群的初步认知',
    icon: 'Compass',
    actions: ['浏览行业百科', '关注腾讯招聘公众号', '参与校园公开课'],
  },
  {
    id: 'r2',
    grade: 'freshman',
    phase: 'Phase 2',
    title: '兴趣方向探索',
    description: '通过AI对话了解不同岗位，发现自己的兴趣所在',
    icon: 'Search',
    actions: ['和AI聊聊你的兴趣', '做职业兴趣测评', '参加技术社团'],
  },
  {
    id: 'r3',
    grade: 'freshman',
    phase: 'Phase 3',
    title: '基础能力建设',
    description: '打好编程/设计/产品基础，培养学习习惯和思维方式',
    icon: 'BookOpen',
    actions: ['学习一门编程语言', '参加LeetCode刷题', '阅读产品/设计书籍'],
  },
  // 大二
  {
    id: 'r4',
    grade: 'sophomore',
    phase: 'Phase 1',
    title: '专业方向选择',
    description: '结合专业和兴趣，确定1-2个重点发展方向',
    icon: 'GitBranch',
    actions: ['深入了解目标岗位', '选修相关专业课程', '参加技术讲座'],
  },
  {
    id: 'r5',
    grade: 'sophomore',
    phase: 'Phase 2',
    title: '项目实战积累',
    description: '通过课程项目/开源/比赛积累实战经验',
    icon: 'FolderGit2',
    actions: ['完成2-3个个人项目', '参与开源社区', '参加编程/设计比赛'],
  },
  {
    id: 'r6',
    grade: 'sophomore',
    phase: 'Phase 3',
    title: '软技能培养',
    description: '提升沟通表达、团队协作、项目管理等软实力',
    icon: 'MessageSquare',
    actions: ['担任项目负责人', '参加演讲/辩论', '学习写作与表达'],
  },
  // 大三
  {
    id: 'r7',
    grade: 'junior',
    phase: 'Phase 1',
    title: '简历打磨',
    description: '制作专业简历，突出项目经验和技术亮点',
    icon: 'FileText',
    actions: ['撰写简历初稿', '找学长学姐修改', 'AI简历优化'],
  },
  {
    id: 'r8',
    grade: 'junior',
    phase: 'Phase 2',
    title: '实习申请',
    description: '投递暑期实习，积累面试经验，了解招聘流程',
    icon: 'Send',
    actions: ['投递腾讯暑期实习', '参加模拟面试', '了解各部门业务'],
  },
  {
    id: 'r9',
    grade: 'junior',
    phase: 'Phase 3',
    title: '深度实习体验',
    description: '在实习中快速成长，建立人脉，争取转正机会',
    icon: 'Zap',
    actions: ['制定实习目标', '主动承担挑战任务', '与导师保持沟通'],
  },
  // 大四/研究生
  {
    id: 'r10',
    grade: 'senior',
    phase: 'Phase 1',
    title: '秋招冲刺',
    description: '系统准备笔试面试，把握秋招黄金窗口',
    icon: 'Target',
    actions: ['刷面试高频题', '模拟面试训练', '关注校招时间线'],
  },
  {
    id: 'r11',
    grade: 'senior',
    phase: 'Phase 2',
    title: 'Offer选择',
    description: '综合评估offer，选择最适合自己的方向和团队',
    icon: 'Scale',
    actions: ['对比岗位发展空间', '了解团队文化', '咨询前辈建议'],
  },
  {
    id: 'r12',
    grade: 'senior',
    phase: 'Phase 3',
    title: '职场启航',
    description: '做好入职准备，建立职业发展规划，开启职场生涯',
    icon: 'Rocket',
    actions: ['学习职场礼仪', '制定1-3年规划', '建立行业人脉'],
  },
];

export const campusNewsList: CampusNews[] = [
  {
    id: 'n1',
    title: '2026腾讯暑期实习生招聘正式启动',
    type: 'intern',
    date: '2026-03-01',
    description: '技术、产品、设计、市场等100+岗位开放，覆盖北上广深等城市',
    tags: ['暑期实习', '大三', '研究生'],
  },
  {
    id: 'n2',
    title: '腾讯犀牛鸟计划 · 精英人才专项',
    type: 'fulltime',
    date: '2026-06-01',
    description: '面向顶尖技术人才的校园招聘专项，提供优厚待遇和快速成长通道',
    tags: ['校招', '技术', '大四'],
  },
  {
    id: 'n3',
    title: '腾讯高校公开课 · AI大模型技术前沿',
    type: 'course',
    date: '2026-04-15',
    description: '混元大模型团队技术专家分享，了解AI最新技术和应用场景',
    tags: ['公开课', 'AI', '全年级'],
  },
  {
    id: 'n4',
    title: '腾讯Open Day · 走进鹅厂',
    type: 'event',
    date: '2026-05-20',
    description: '线下参访腾讯总部，与在职员工面对面交流，感受真实工作氛围',
    tags: ['OpenDay', '参访', '全年级'],
  },
];

// AI 对话系统提示词模板（按年级定制）
export const aiGreetings: Record<string, string> = {
  freshman: `你好呀！👋 欢迎来到鹅厂成长伙伴！

我是你的专属AI成长伙伴，很高兴能在大一这个充满可能性的阶段遇见你。

在这个阶段，你可以：
🌱 **探索互联网行业** - 了解不同业务方向，看看哪个最吸引你
🌱 **发现兴趣所在** - 聊聊你喜欢什么，我帮你找到匹配的方向
🌱 **了解大学生活规划** - 如何平衡学业、社团和个人成长

你可以随便问我任何问题，比如：
- "腾讯都有哪些业务？"
- "程序员是做什么的？"
- "我学xx专业，适合什么岗位？"

放轻松，这里没有傻问题，只有成长的开始~ 你想先聊什么？`,

  sophomore: `你好呀！✌️ 欢迎回来，大二的成长者！

到了大二，是时候开始从"了解"走向"准备"了。作为你的AI成长伙伴，我可以帮你：

🌿 **专业与职业匹配** - 你的专业可以对应哪些岗位？需要补充什么技能？
🌿 **技能路线规划** - 不同岗位需要学什么？从哪开始？
🌿 **项目经验积累** - 做什么项目能提升简历含金量？

比如你可以问：
- "想做产品经理，大二应该准备什么？"
- "技术岗需要掌握哪些技能栈？"
- "有什么推荐的开源项目可以参与？"

让我们一起为未来做好准备！你想先聊哪个话题？`,

  junior: `你好呀！🔥 大三的关键时刻，实习在向你招手！

作为你的AI成长伙伴，这个阶段我会全力支持你：

🌳 **岗位深度解析** - 每个岗位具体做什么？需要什么能力？
🌳 **简历与面试辅导** - 如何写一份亮眼的简历？面试怎么准备？
🌳 **实习选择建议** - 什么样的实习经历最有价值？如何选团队？
🌳 **鹅厂文化了解** - 工作节奏、培养体系、成长空间

比如你可以问：
- "腾讯技术岗面试流程是怎样的？"
- "产品经理日常做什么？"
- "怎么在实习中脱颖而出？"

时间宝贵，让我们高效行动！你想先了解什么？`,

  senior: `你好呀！🎯 最后的冲刺阶段，我陪你走完这段路！

作为你的AI成长伙伴，在求职的关键时刻，我会提供最精准的帮助：

🎯 **秋招/春招攻略** - 时间线、投递策略、笔试面试全流程
🎯 **Offer对比分析** - 不同部门、岗位、城市的优劣
🎯 **面试深度辅导** - 常见问题、case分析、技术面准备
🎯 **入职准备** - 从校园到职场的过渡指南

你可以问我：
- "腾讯校招笔试考什么？"
- "如何准备技术终面？"
- "微信和QQ团队怎么选？"

你不是一个人在战斗！让我们拿下心仪的offer！你现在最关心什么？`,
};

// AI 快捷问题（按年级）
export const quickQuestions: Record<string, string[]> = {
  freshman: [
    '腾讯是做什么的？有哪些产品？',
    '互联网行业有哪些岗位？',
    '我该如何规划大学四年？',
    '程序员、产品经理、设计师都是做什么的？',
  ],
  sophomore: [
    '计算机专业适合哪些岗位？',
    '想做产品经理需要学什么？',
    '如何找到第一个实习机会？',
    '推荐哪些学习资源？',
  ],
  junior: [
    '腾讯技术岗面试流程？',
    '简历应该怎么写？',
    '哪些部门在招实习生？',
    '面试常见问题有哪些？',
  ],
  senior: [
    '秋招时间线和准备策略？',
    '技术面如何准备？',
    'Offer怎么选？',
    '从校园到职场如何过渡？',
  ],
};

// AI 模拟回复（基于关键词匹配）
export const aiResponses: Record<string, string> = {
  default: `这是个很好的问题！让我来为你详细解答。

作为AI成长伙伴，我建议你可以从以下几个方面来思考：

1. **先了解全局** - 在行业百科中看看不同方向的全貌
2. **找到兴趣点** - 结合自己的专业和兴趣，找到最匹配的方向
3. **制定计划** - 在成长路线图中设定阶段性目标

你可以继续问我更具体的问题，我会尽力为你提供帮助！`,

  腾讯: `关于腾讯，让我为你介绍一下 🐧

**腾讯是一家世界领先的互联网科技公司**，使命是"用户为本，科技向善"。

**核心业务板块**：
- 🌐 **社交平台** - 微信、QQ，连接亿万用户
- 🎮 **游戏** - 全球最大的游戏公司之一，天美、光子等工作室
- ☁️ **云计算** - 腾讯云，为企业提供数字化基础设施
- 💰 **金融科技** - 微信支付、理财通等
- 🎬 **数字内容** - 腾讯视频、腾讯音乐、阅文集团
- 🤖 **AI与企业服务** - 混元大模型、腾讯会议、企业微信

**技术实力**：在AI、大数据、云计算、安全等领域有深厚积累，研发投入持续增长。

你想深入了解哪个业务板块？`,

  岗位: `腾讯的岗位主要分为以下几大类：

**💻 技术类**（占比最大）
- 后端开发、前端开发、移动端开发
- AI/算法工程师（大模型、推荐、CV、NLP）
- 游戏开发、测试开发、运维/DevOps
- 数据工程师、安全工程师

**📱 产品类**
- 产品经理（用户产品/策略产品/商业化产品）
- 产品运营
- 游戏策划

**🎨 设计类**
- 交互设计、视觉设计
- 用户研究
- 动效设计、品牌设计

**📊 市场/职能类**
- 市场/品牌、商务拓展
- 人力资源、财务、法务

你对哪类岗位感兴趣？我可以展开聊聊具体做什么、需要什么能力。`,

  面试: `关于腾讯面试，这里是一些实用信息：

**一般流程**：
1. 📝 **简历筛选** - HR初筛，关注学校、项目、实习经历
2. 💻 **笔试** - 技术岗考算法+基础，产品岗考逻辑+案例分析
3. 🎙️ **技术面（2-3轮）** - 深挖项目+算法题+基础知识
4. 👔 **HR面** - 综合素质、职业规划、文化匹配

**技术岗准备重点**：
- 算法：LeetCode高频题，中等难度为主
- 基础：操作系统、网络、数据库
- 项目：能清晰讲述项目背景、方案、难点、成果

**产品岗准备重点**：
- 产品sense：常用APP的优缺点分析
- 逻辑思维：估算题、case分析
- 数据分析：SQL、指标拆解

需要我帮你模拟面试吗？`,

  简历: `关于简历，几个关键建议：

**📄 结构建议**：
1. 基本信息（姓名、学校、专业、联系方式）
2. 教育背景（GPA、相关课程、奖学金）
3. 实习/项目经历（最重要！STAR法则描述）
4. 技能（编程语言、工具、框架）
5. 获奖/证书

**✨ 加分项**：
- 用数据量化成果（"提升了30%性能"而不是"优化了性能"）
- 突出技术亮点（用了什么技术，解决了什么问题）
- 有GitHub/博客/作品集链接
- 针对岗位调整内容侧重

**❌ 避免**：
- 空洞的自我评价
- 与岗位无关的经历堆砌
- 排版混乱、错别字

我可以帮你优化简历！你想让我看看你的简历内容吗？`,
};

export function getAIResponse(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes('腾讯') || lower.includes('鹅厂') || lower.includes('tencent')) return aiResponses['腾讯'];
  if (lower.includes('岗位') || lower.includes('职位') || lower.includes('做什么')) return aiResponses['岗位'];
  if (lower.includes('面试') || lower.includes('面经')) return aiResponses['面试'];
  if (lower.includes('简历') || lower.includes('resume') || lower.includes('cv')) return aiResponses['简历'];
  return aiResponses['default'];
}
