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
  // ==================== 技术类 ====================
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
    id: 'security',
    name: '网络安全',
    icon: 'Shield',
    description: '网络安全、数据安全、隐私保护、安全攻防',
    departments: ['腾讯安全', '科恩实验室', '玄武实验室', '反诈骗实验室'],
    color: '#0891B2',
  },
  // ==================== 产品与运营类 ====================
  {
    id: 'social',
    name: '社交平台',
    icon: 'Users',
    description: '社交产品、内容平台、音视频通信、即时通讯',
    departments: ['微信事业群', 'QQ', '腾讯视频', '腾讯音乐'],
    color: '#059669',
  },
  {
    id: 'ecommerce',
    name: '电商与零售',
    icon: 'ShoppingBag',
    description: '电商平台、智慧零售、供应链管理、直播电商',
    departments: ['腾讯智慧零售', '微信小店', '腾讯荟聚', '广告电商团队'],
    color: '#E11D48',
  },
  {
    id: 'advertising',
    name: '广告与营销',
    icon: 'Megaphone',
    description: '数字广告、程序化投放、营销科技、商业数据',
    departments: ['腾讯广告', 'AMS商业管理部', '微信广告', '联盟广告'],
    color: '#F97316',
  },
  // ==================== 金融与企业服务 ====================
  {
    id: 'fintech',
    name: '金融科技',
    icon: 'Landmark',
    description: '支付、区块链、金融风控、数字货币等金融技术',
    departments: ['微信支付', 'FiT金融科技', '腾讯区块链'],
    color: '#D97706',
  },
  {
    id: 'enterprise',
    name: '企业服务',
    icon: 'Building2',
    description: '企业微信、腾讯会议、企业SaaS、协同办公',
    departments: ['企业微信', '腾讯会议', '腾讯文档', 'CSIG企业服务部'],
    color: '#4F46E5',
  },
  // ==================== 内容与媒体 ====================
  {
    id: 'media',
    name: '数字内容',
    icon: 'Film',
    description: '视频、音乐、网文、动漫、新闻等数字内容生态',
    departments: ['腾讯视频', '腾讯音乐', '阅文集团', '腾讯动漫', '腾讯新闻'],
    color: '#EC4899',
  },
  {
    id: 'education',
    name: '在线教育',
    icon: 'GraduationCap',
    description: '在线教育、知识付费、教育科技、智慧校园',
    departments: ['腾讯课堂', '腾讯教育', '企鹅辅导', '腾讯开心鼠'],
    color: '#8B5CF6',
  },
  // ==================== 硬件与前沿科技 ====================
  {
    id: 'iot',
    name: '物联网与智能硬件',
    icon: 'Radio',
    description: 'IoT平台、智能家居、车联网、边缘计算',
    departments: ['腾讯云IoT', '微信硬件平台', 'TEG网络平台部'],
    color: '#14B8A6',
  },
  {
    id: 'health',
    name: '医疗健康',
    icon: 'Heart',
    description: '医疗AI、健康管理、智慧医疗、医药数字化',
    departments: ['腾讯健康', '腾讯觅影', '腾讯医典', '智慧医疗事业部'],
    color: '#EF4444',
  },
  {
    id: 'auto',
    name: '智慧出行',
    icon: 'Car',
    description: '自动驾驶、车联网、智慧交通、位置服务',
    departments: ['腾讯自动驾驶', '腾讯地图', '微信出行服务', 'CSIG出行事业部'],
    color: '#6366F1',
  },
  // ==================== 设计与其他 ====================
  {
    id: 'design',
    name: '设计',
    icon: 'Palette',
    description: '交互设计、视觉设计、用户研究、品牌设计',
    departments: ['CDC用户研究与体验设计中心', '各大BG设计团队'],
    color: '#DB2777',
  },
  {
    id: 'hr_admin',
    name: '职能管理',
    icon: 'Briefcase',
    description: '人力资源、财务管理、法务合规、行政管理',
    departments: ['人力资源部', '财务部', '法务部', '行政部', '公共事务部'],
    color: '#78716C',
  },
];

export const jobPositions: JobPosition[] = [
  // ==================== 人工智能 (ai) ====================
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
    id: 'ai-engineer',
    title: 'AI算法工程师',
    industry: 'ai',
    description: '从事大模型训练/微调、推荐算法、搜索算法、CV/NLP算法研究与落地',
    requirements: ['硕士及以上学历，计算机/数学/统计相关专业', '扎实的机器学习/深度学习基础', '有顶会论文或竞赛获奖优先'],
    growth: '算法工程师→高级算法→算法专家→首席科学家',
    icon: 'Cpu',
  },
  {
    id: 'nlp-engineer',
    title: 'NLP算法工程师',
    industry: 'ai',
    description: '专注自然语言处理方向，从事对话系统、文本理解、信息抽取、机器翻译等研究',
    requirements: ['精通NLP/LLM相关技术（Transformer、BERT、GPT等）', '熟悉PyTorch/TensorFlow框架', '有大模型训练或微调经验优先'],
    growth: 'NLP工程师→高级NLP→AI研究员→研究科学家',
    icon: 'MessageSquare',
  },
  {
    id: 'cv-engineer',
    title: '计算机视觉工程师',
    industry: 'ai',
    description: '从事图像识别、目标检测、图像生成、视频理解等CV方向算法研发与落地',
    requirements: ['扎实的CV基础（CNN、GAN、Diffusion等）', '熟悉OpenCV、PyTorch等工具', '有目标检测/图像分割等方向项目经验'],
    growth: 'CV工程师→高级CV→视觉算法专家→AI研究总监',
    icon: 'Camera',
  },
  {
    id: 'mlops',
    title: 'MLOps工程师',
    industry: 'ai',
    description: '负责AI模型的部署、监控、迭代优化，搭建ML Pipeline和模型服务平台',
    requirements: ['熟悉Kubernetes/Docker容器化技术', '了解CI/CD和模型版本管理', '有分布式训练平台搭建经验'],
    growth: 'MLOps工程师→AI平台架构师→AI基础设施负责人',
    icon: 'Workflow',
  },

  // ==================== 云计算 (cloud) ====================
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
    id: 'backend-dev',
    title: '后端开发工程师',
    industry: 'cloud',
    description: '负责云服务后端系统设计与开发，涉及分布式架构、微服务、高并发处理',
    requirements: ['精通Go/Java/C++中至少一门', '深入理解分布式系统原理', '熟悉MySQL/Redis/Kafka等中间件'],
    growth: '后端开发→高级后端→架构师→技术总监',
    icon: 'Server',
  },
  {
    id: 'devops',
    title: '运维开发工程师',
    industry: 'cloud',
    description: '负责云平台稳定性保障、自动化运维工具开发、监控告警体系建设',
    requirements: ['熟悉Linux系统和Shell脚本', '掌握Python/Go至少一门语言', '了解Prometheus/Grafana等监控工具'],
    growth: '运维开发→SRE专家→稳定性架构师→技术运营总监',
    icon: 'Monitor',
  },
  {
    id: 'cloud-architect',
    title: '云解决方案架构师',
    industry: 'cloud',
    description: '为企业客户设计云上技术方案，进行技术选型、架构设计和迁移规划',
    requirements: ['深入了解云计算IaaS/PaaS/SaaS体系', '有大型系统架构设计经验', '良好的客户沟通和技术方案撰写能力'],
    growth: '解决方案架构师→高级架构师→首席架构师→技术VP',
    icon: 'Cloud',
  },
  {
    id: 'db-engineer',
    title: '数据库工程师',
    industry: 'cloud',
    description: '负责数据库内核开发、性能优化、分布式存储引擎研发',
    requirements: ['深入理解数据库原理（存储引擎、查询优化、事务）', '精通C/C++编程', '有MySQL/PostgreSQL内核经验优先'],
    growth: '数据库工程师→高级数据库→数据库架构师→存储技术专家',
    icon: 'Database',
  },

  // ==================== 游戏 (game) ====================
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
    id: 'game-planner',
    title: '游戏策划',
    industry: 'game',
    description: '负责游戏玩法设计、数值平衡、关卡设计、剧情撰写等创意工作',
    requirements: ['热爱游戏，有丰富的游戏体验', '逻辑清晰，有数据分析思维', '有游戏策划实习或个人作品优先'],
    growth: '游戏策划→主策划→制作人→工作室负责人',
    icon: 'Puzzle',
  },
  {
    id: 'game-art',
    title: '游戏美术设计师',
    industry: 'game',
    description: '负责游戏角色/场景/UI设计，涉及原画、3D建模、动画、特效等',
    requirements: ['美术基础扎实，有良好的审美能力', '熟练使用PS/Blender/Maya等工具', '有完整作品集，了解游戏美术风格'],
    growth: '游戏美术→主美→美术总监→视觉总监',
    icon: 'Brush',
  },
  {
    id: 'ta-engineer',
    title: '技术美术（TA）',
    industry: 'game',
    description: '连接美术与程序的桥梁，负责Shader开发、渲染效果实现、美术工具开发',
    requirements: ['熟悉图形学原理和Shader编程', '了解Unity/Unreal渲染管线', '有Houdini或程序化生成经验加分'],
    growth: 'TA→高级TA→渲染专家→图形技术总监',
    icon: 'Wand',
  },

  // ==================== 社交平台 (social) ====================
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
    id: 'frontend-dev',
    title: '前端开发工程师',
    industry: 'social',
    description: '负责Web/小程序/H5前端开发，打造极致用户体验和高性能页面',
    requirements: ['精通JavaScript/TypeScript', '熟悉React/Vue等主流框架', '了解前端性能优化和工程化'],
    growth: '前端开发→高级前端→前端架构师→前端技术专家',
    icon: 'Layout',
  },
  {
    id: 'mobile-dev',
    title: '移动端开发工程师',
    industry: 'social',
    description: '负责iOS/Android客户端开发，涉及性能优化、架构设计和新技术探索',
    requirements: ['精通Swift/Kotlin/Objective-C', '理解移动端架构设计（MVVM/MVI）', '有App性能优化经验'],
    growth: '移动开发→高级移动端→客户端架构师→大前端负责人',
    icon: 'Smartphone',
  },
  {
    id: 'product-ops',
    title: '产品运营',
    industry: 'social',
    description: '负责产品用户增长、活动策划、内容运营、社区管理，提升产品活跃度',
    requirements: ['对用户行为有敏锐洞察力', '擅长数据分析和活动策划', '有新媒体或社区运营经验优先'],
    growth: '产品运营→高级运营→运营经理→运营总监',
    icon: 'TrendingUp',
  },

  // ==================== 金融科技 (fintech) ====================
  {
    id: 'fin-backend',
    title: '金融后端开发工程师',
    industry: 'fintech',
    description: '负责支付、理财、信贷等金融系统后端开发，保障资金安全和高可用',
    requirements: ['精通Java/C++，有高并发系统经验', '理解分布式事务和资金安全设计', '了解金融业务优先'],
    growth: '金融后端→高级工程师→金融系统架构师→技术总监',
    icon: 'Shield',
  },
  {
    id: 'risk-engineer',
    title: '风控算法工程师',
    industry: 'fintech',
    description: '构建反欺诈、信用评估、异常检测等风控模型，保障金融业务安全',
    requirements: ['扎实的机器学习/深度学习基础', '熟悉图神经网络/异常检测算法', '有风控建模经验优先'],
    growth: '风控工程师→高级风控→风控策略专家→首席风控官',
    icon: 'ShieldAlert',
  },
  {
    id: 'blockchain',
    title: '区块链开发工程师',
    industry: 'fintech',
    description: '从事区块链底层技术研发，包括共识算法、智能合约、隐私计算等',
    requirements: ['深入理解区块链原理和共识机制', '精通Go/Rust/Solidity', '有分布式系统开发经验'],
    growth: '区块链工程师→高级区块链→区块链架构师→Web3技术负责人',
    icon: 'Link',
  },
  {
    id: 'fin-product',
    title: '金融产品经理',
    industry: 'fintech',
    description: '负责金融产品的规划与设计，包括支付、理财、信贷等产品方向',
    requirements: ['了解金融业务和监管合规要求', '有较强的数据分析能力', '有金融科技行业经验优先'],
    growth: '金融PM→高级金融PM→金融产品总监→业务线负责人',
    icon: 'Wallet',
  },

  // ==================== 设计 (design) ====================
  {
    id: 'ux',
    title: '交互设计师',
    industry: 'design',
    description: '负责产品交互体验设计，从用户研究到原型设计再到设计规范制定',
    requirements: ['设计/人机交互/心理学相关专业', '熟练使用Figma/Sketch等设计工具', '有作品集，理解设计系统'],
    growth: '交互设计师→高级设计师→设计专家→设计总监',
    icon: 'PencilRuler',
  },
  {
    id: 'visual-design',
    title: '视觉设计师',
    industry: 'design',
    description: '负责产品视觉风格定义、品牌设计、运营活动视觉创意',
    requirements: ['扎实的平面设计和排版功底', '精通PS/AI/Figma等设计工具', '有品牌设计或插画能力优先'],
    growth: '视觉设计师→高级视觉→视觉专家→创意总监',
    icon: 'Palette',
  },
  {
    id: 'user-research',
    title: '用户研究员',
    industry: 'design',
    description: '通过定性/定量研究方法洞察用户需求，为产品决策提供数据支撑',
    requirements: ['心理学/社会学/人类学相关专业', '掌握用研方法（访谈、问卷、可用性测试）', '有数据分析能力，会SPSS/R'],
    growth: '用户研究员→高级用研→用研专家→用户洞察负责人',
    icon: 'Search',
  },
  {
    id: 'motion-design',
    title: '动效设计师',
    industry: 'design',
    description: '负责产品交互动效、品牌动画、短视频动效等创意设计',
    requirements: ['精通After Effects/Principle等动效工具', '有良好的动画节奏感和创意能力', '了解Lottie等工程化动效方案'],
    growth: '动效设计师→高级动效→动效专家→创意指导',
    icon: 'Sparkles',
  },

  // ==================== 网络安全 (security) ====================
  {
    id: 'sec-engineer',
    title: '安全工程师',
    industry: 'security',
    description: '负责网络安全防护、漏洞挖掘与修复、安全架构设计与审计',
    requirements: ['深入理解网络协议和操作系统安全', '熟悉渗透测试/漏洞挖掘技术', '掌握Python/C/C++编程'],
    growth: '安全工程师→高级安全工程师→安全架构师→首席安全官(CSO)',
    icon: 'Shield',
  },
  {
    id: 'sec-researcher',
    title: '安全研究员',
    industry: 'security',
    description: '从事前沿安全技术研究，包括漏洞分析、威胁情报、APT追踪等',
    requirements: ['有CTF竞赛或漏洞挖掘经验', '熟悉逆向工程和二进制分析', '了解APT攻击手法和防御策略'],
    growth: '安全研究员→高级研究员→安全科学家→安全实验室负责人',
    icon: 'Microscope',
  },
  {
    id: 'data-privacy',
    title: '数据隐私工程师',
    industry: 'security',
    description: '负责数据安全合规、隐私保护方案设计、加密技术应用',
    requirements: ['了解GDPR/个人信息保护法等法规', '熟悉加密算法和隐私计算技术', '有数据安全治理经验'],
    growth: '隐私工程师→高级隐私工程师→隐私架构师→数据保护官(DPO)',
    icon: 'Lock',
  },
  {
    id: 'sec-devops',
    title: '安全开发工程师',
    industry: 'security',
    description: '将安全能力融入DevOps流程，开发安全工具和自动化检测平台',
    requirements: ['熟悉DevSecOps理念和CI/CD安全', '掌握Python/Go开发', '了解SAST/DAST等安全测试工具'],
    growth: '安全开发→高级安全开发→安全平台架构师→安全工程总监',
    icon: 'Terminal',
  },

  // ==================== 电商与零售 (ecommerce) ====================
  {
    id: 'ecom-pm',
    title: '电商产品经理',
    industry: 'ecommerce',
    description: '负责电商平台产品规划，包括交易链路、营销工具、商家后台等',
    requirements: ['了解电商交易全链路', '有数据驱动决策能力', '有电商/零售行业实习经验优先'],
    growth: '电商PM→高级电商PM→电商产品总监→电商业务负责人',
    icon: 'ShoppingCart',
  },
  {
    id: 'supply-chain',
    title: '供应链产品经理',
    industry: 'ecommerce',
    description: '负责供应链、仓储物流、库存管理等后台产品设计与优化',
    requirements: ['了解供应链和物流业务流程', '擅长复杂系统设计', '有ERP/WMS系统经验优先'],
    growth: '供应链PM→高级供应链PM→供应链产品总监→供应链VP',
    icon: 'Truck',
  },
  {
    id: 'ecom-ops',
    title: '电商运营',
    industry: 'ecommerce',
    description: '负责电商平台日常运营、活动策划、商家管理和用户增长',
    requirements: ['熟悉电商平台运营逻辑', '有活动策划和数据分析能力', '了解直播电商/社交电商玩法'],
    growth: '电商运营→高级运营→运营经理→电商运营总监',
    icon: 'Store',
  },
  {
    id: 'live-commerce',
    title: '直播电商运营',
    industry: 'ecommerce',
    description: '负责直播带货运营、达人管理、直播间策划和流量投放',
    requirements: ['了解直播电商生态和流量玩法', '有内容策划和数据分析能力', '了解抖音/视频号等平台规则'],
    growth: '直播运营→高级直播运营→直播运营经理→直播业务负责人',
    icon: 'Video',
  },

  // ==================== 广告与营销 (advertising) ====================
  {
    id: 'ad-engineer',
    title: '广告算法工程师',
    industry: 'advertising',
    description: '从事广告推荐、CTR预估、出价优化、用户定向等算法研发',
    requirements: ['扎实的ML/DL基础', '了解计算广告学原理', '有推荐系统或广告系统经验优先'],
    growth: '广告算法工程师→高级算法→广告算法专家→广告技术负责人',
    icon: 'Target',
  },
  {
    id: 'ad-backend',
    title: '广告后台开发工程师',
    industry: 'advertising',
    description: '负责广告投放系统、DSP/DMP平台、实时竞价引擎等高并发系统开发',
    requirements: ['精通C++/Go/Java', '有高并发低延迟系统经验', '了解广告RTB协议'],
    growth: '广告后台开发→高级工程师→广告系统架构师→技术总监',
    icon: 'Server',
  },
  {
    id: 'ad-ops',
    title: '广告运营',
    industry: 'advertising',
    description: '负责广告投放策略、客户管理、效果优化和行业解决方案',
    requirements: ['了解数字广告生态', '有数据分析能力', '熟悉信息流/搜索广告产品'],
    growth: '广告运营→高级运营→广告运营经理→商业运营总监',
    icon: 'BarChart3',
  },
  {
    id: 'ad-product',
    title: '商业产品经理',
    industry: 'advertising',
    description: '负责广告产品设计，包括投放平台、创意工具、数据产品等',
    requirements: ['了解广告变现模式', '有B端产品设计经验', '数据敏感度高'],
    growth: '商业PM→高级商业PM→商业产品总监→商业化VP',
    icon: 'Lightbulb',
  },

  // ==================== 企业服务 (enterprise) ====================
  {
    id: 'enterprise-pm',
    title: '企业服务产品经理',
    industry: 'enterprise',
    description: '负责企业微信/腾讯会议/腾讯文档等SaaS产品规划与设计',
    requirements: ['了解SaaS产品模式和企业客户需求', '有B端产品设计经验', '良好的客户沟通能力'],
    growth: 'B端PM→高级B端PM→企业产品总监→企业服务VP',
    icon: 'Building2',
  },
  {
    id: 'enterprise-sales',
    title: '企业服务销售',
    industry: 'enterprise',
    description: '负责企业级产品销售、客户关系管理、商务谈判和合同管理',
    requirements: ['了解云计算和企业服务市场', '有B端销售或商务经验', '优秀的沟通和谈判能力'],
    growth: '企业销售→大客户销售→区域销售经理→销售总监',
    icon: 'Handshake',
  },
  {
    id: 'solution-architect',
    title: '解决方案架构师',
    industry: 'enterprise',
    description: '为客户提供技术咨询，设计企业级解决方案，推动产品落地',
    requirements: ['深入了解企业IT架构', '有系统集成和方案设计经验', '良好的技术方案撰写和演讲能力'],
    growth: '解决方案架构师→高级架构师→首席解决方案专家→技术VP',
    icon: 'Workflow',
  },
  {
    id: 'customer-success',
    title: '客户成功经理',
    industry: 'enterprise',
    description: '负责企业客户的售后运营、产品使用辅导、续费和增购',
    requirements: ['有客户服务和项目管理经验', '了解SaaS产品运营', '出色的沟通和问题解决能力'],
    growth: '客户成功经理→高级CSM→客户成功总监→客户体验VP',
    icon: 'Smile',
  },

  // ==================== 数字内容 (media) ====================
  {
    id: 'media-pm',
    title: '内容产品经理',
    industry: 'media',
    description: '负责视频/音乐/阅读等内容产品的功能规划和用户体验设计',
    requirements: ['对内容产品有深刻理解', '有用户增长和留存优化经验', '了解推荐算法和内容分发机制'],
    growth: '内容PM→高级内容PM→内容产品总监→内容平台VP',
    icon: 'Clapperboard',
  },
  {
    id: 'content-ops',
    title: '内容运营',
    industry: 'media',
    description: '负责内容策划、热点运营、创作者管理和社区氛围建设',
    requirements: ['有内容敏感度和选题策划能力', '熟悉新媒体运营和传播规律', '了解创作者生态'],
    growth: '内容运营→高级内容运营→内容运营经理→内容总监',
    icon: 'PenTool',
  },
  {
    id: 'media-algorithm',
    title: '推荐算法工程师',
    industry: 'media',
    description: '从事内容推荐算法、用户兴趣建模、冷启动策略等算法研发',
    requirements: ['扎实的ML/DL基础', '有推荐系统实战经验', '了解NLP和多模态技术'],
    growth: '推荐算法工程师→高级推荐算法→推荐系统专家→算法总监',
    icon: 'Cpu',
  },
  {
    id: 'copyright',
    title: '版权运营',
    industry: 'media',
    description: '负责内容版权采购、IP运营、版权管理和商业化变现',
    requirements: ['了解知识产权和版权法律', '有内容评估和商务谈判能力', '熟悉文娱行业'],
    growth: '版权运营→高级版权运营→版权运营经理→IP运营总监',
    icon: 'Copyright',
  },

  // ==================== 在线教育 (education) ====================
  {
    id: 'edu-pm',
    title: '教育产品经理',
    industry: 'education',
    description: '负责在线教育产品规划、课程体系设计和学习体验优化',
    requirements: ['了解在线教育行业和用户需求', '有教学设计或课程研发经验', '数据分析能力强'],
    growth: '教育PM→高级教育PM→教育产品总监→教育业务负责人',
    icon: 'BookOpen',
  },
  {
    id: 'edu-ops',
    title: '教育运营',
    industry: 'education',
    description: '负责课程推广、学员运营、社群管理和转化率优化',
    requirements: ['有教育行业运营经验', '擅长社群运营和用户转化', '了解知识付费和在线教育模式'],
    growth: '教育运营→高级教育运营→运营经理→教育运营总监',
    icon: 'Users',
  },
  {
    id: 'edu-tech',
    title: '教育科技工程师',
    industry: 'education',
    description: '负责在线教育平台开发、AI教学工具、直播课堂等技术研发',
    requirements: ['熟悉WebRTC/直播技术', '有前端或后端开发经验', '了解AI+教育应用场景'],
    growth: '教育科技工程师→高级工程师→教育技术架构师→技术总监',
    icon: 'Monitor',
  },
  {
    id: 'instructional-design',
    title: '教学设计专家',
    industry: 'education',
    description: '负责课程内容设计、学习路径规划、教学效果评估与优化',
    requirements: ['教育学/心理学相关专业', '有课程设计和教学方法论基础', '了解在线教育学习科学'],
    growth: '教学设计→高级教学设计→教研负责人→教学总监',
    icon: 'Lightbulb',
  },

  // ==================== 物联网与智能硬件 (iot) ====================
  {
    id: 'iot-engineer',
    title: 'IoT嵌入式工程师',
    industry: 'iot',
    description: '负责IoT设备固件开发、传感器接入、低功耗优化和硬件调试',
    requirements: ['精通C/C++嵌入式开发', '熟悉RTOS/Linux嵌入式系统', '了解蓝牙/WiFi/Zigbee等协议'],
    growth: '嵌入式工程师→高级嵌入式→IoT系统架构师→硬件技术总监',
    icon: 'Cpu',
  },
  {
    id: 'iot-platform',
    title: 'IoT平台开发工程师',
    industry: 'iot',
    description: '负责IoT云平台开发，包括设备管理、数据采集、规则引擎等',
    requirements: ['精通Go/Java后端开发', '了解MQTT/CoAP等IoT协议', '有大规模设备接入经验优先'],
    growth: 'IoT后端→高级IoT后端→IoT平台架构师→IoT技术负责人',
    icon: 'Cloud',
  },
  {
    id: 'iot-pm',
    title: '智能硬件产品经理',
    industry: 'iot',
    description: '负责智能硬件产品定义、需求分析、供应链管理和产品上市',
    requirements: ['了解硬件产品开发全流程', '有供应链管理经验', '熟悉消费电子市场'],
    growth: '硬件PM→高级硬件PM→硬件产品总监→硬件事业部负责人',
    icon: 'Radio',
  },
  {
    id: 'edge-computing',
    title: '边缘计算工程师',
    industry: 'iot',
    description: '从事边缘计算平台开发，包括边缘推理、离线计算、端云协同',
    requirements: ['了解边缘计算架构和场景', '有分布式系统开发经验', '熟悉容器化和边缘部署'],
    growth: '边缘计算工程师→高级边缘计算→边缘架构师→边缘计算负责人',
    icon: 'Network',
  },

  // ==================== 医疗健康 (health) ====================
  {
    id: 'health-ai',
    title: '医疗AI算法工程师',
    industry: 'health',
    description: '从事医学影像分析、疾病预测、药物发现等医疗AI算法研发',
    requirements: ['有CV/NLP/生信相关背景', '了解医学影像和临床知识', '有医疗AI项目经验优先'],
    growth: '医疗AI工程师→高级医疗AI→医疗AI专家→医疗AI总监',
    icon: 'Heart',
  },
  {
    id: 'health-pm',
    title: '医疗健康产品经理',
    industry: 'health',
    description: '负责互联网医疗产品规划，包括在线问诊、健康管理、医药电商',
    requirements: ['了解医疗健康行业和监管政策', '有医疗信息化或互联网医疗经验', '数据分析能力强'],
    growth: '医疗PM→高级医疗PM→医疗产品总监→医疗业务负责人',
    icon: 'Stethoscope',
  },
  {
    id: 'health-data',
    title: '医疗数据分析师',
    industry: 'health',
    description: '负责医疗数据分析、临床研究统计、健康数据挖掘和可视化',
    requirements: ['统计学/生物统计/流行病学背景', '熟练使用R/Python/SAS', '了解医疗数据标准和隐私保护'],
    growth: '医疗数据分析师→高级数据分析师→数据科学家→健康数据总监',
    icon: 'Activity',
  },
  {
    id: 'health-dev',
    title: '医疗系统开发工程师',
    industry: 'health',
    description: '负责医疗信息化系统开发，包括HIS、电子病历、远程医疗平台',
    requirements: ['精通Java/Go后端开发', '了解HL7/FHIR等医疗数据标准', '有医疗系统开发经验优先'],
    growth: '医疗系统开发→高级工程师→医疗系统架构师→医疗技术总监',
    icon: 'Code2',
  },

  // ==================== 智慧出行 (auto) ====================
  {
    id: 'auto-algorithm',
    title: '自动驾驶算法工程师',
    industry: 'auto',
    description: '从事感知、定位、规划、控制等自动驾驶核心算法研发',
    requirements: ['精通CV/SLAM/路径规划等方向', '熟悉ROS和自动驾驶仿真', '有自动驾驶项目经验优先'],
    growth: '自动驾驶算法工程师→高级算法→算法专家→自动驾驶技术负责人',
    icon: 'Car',
  },
  {
    id: 'map-engineer',
    title: '地图数据工程师',
    industry: 'auto',
    description: '负责高精地图制作、地图数据引擎开发、POI数据挖掘',
    requirements: ['了解GIS和地图数据标准', '有大规模数据处理经验', '熟悉空间数据库和地图渲染'],
    growth: '地图工程师→高级地图工程师→地图架构师→地图技术总监',
    icon: 'Map',
  },
  {
    id: 'auto-pm',
    title: '出行产品经理',
    industry: 'auto',
    description: '负责地图/导航/出行服务产品规划，包括路线规划、实时路况等',
    requirements: ['了解出行行业和用户需求', '有LBS产品设计经验', '数据分析能力强'],
    growth: '出行PM→高级出行PM→出行产品总监→出行事业部负责人',
    icon: 'Navigation',
  },
  {
    id: 'auto-data',
    title: '车联网数据工程师',
    industry: 'auto',
    description: '负责车联网数据平台建设，包括数据采集、清洗、分析和应用',
    requirements: ['有大数据平台开发经验(Hadoop/Spark)', '熟悉时序数据处理', '了解车联网数据协议'],
    growth: '车联网数据工程师→高级数据工程师→数据架构师→数据总监',
    icon: 'Database',
  },

  // ==================== 职能管理 (hr_admin) ====================
  {
    id: 'hr',
    title: '人力资源',
    industry: 'hr_admin',
    description: '负责招聘、培训、绩效、薪酬、员工关系等人力资源管理工作',
    requirements: ['人力资源/心理学/管理学相关专业', '良好的沟通和组织能力', '了解HR六大模块'],
    growth: 'HR专员→HR主管→HR经理→HR总监→CHO',
    icon: 'UserPlus',
  },
  {
    id: 'finance',
    title: '财务管理',
    industry: 'hr_admin',
    description: '负责财务核算、预算管理、财务分析、税务筹划等财务工作',
    requirements: ['财务/会计/审计相关专业', '熟练使用财务软件和Excel', '了解会计准则和税务法规'],
    growth: '财务专员→财务主管→财务经理→财务总监→CFO',
    icon: 'DollarSign',
  },
  {
    id: 'legal',
    title: '法务',
    industry: 'hr_admin',
    description: '负责合同审核、知识产权保护、合规管理、诉讼仲裁等法律事务',
    requirements: ['法学专业，通过司法考试优先', '了解互联网和知识产权法律', '有律所或企业法务实习经验'],
    growth: '法务专员→法务主管→法务经理→法务总监→GC',
    icon: 'Scale',
  },
  {
    id: 'pr',
    title: '公共事务',
    industry: 'hr_admin',
    description: '负责政府关系、公共政策研究、企业社会责任、品牌公关',
    requirements: ['公共管理/新闻传播/政治学相关专业', '优秀的文字表达和沟通能力', '了解互联网政策环境'],
    growth: '公共事务专员→公共事务主管→公共事务经理→公共事务总监',
    icon: 'Building',
  },
];

export const growthRoutes: RouteNode[] = [
  // =====================================================
  // 通用路线（各行业基础）
  // =====================================================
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
  // 大四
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

  // =====================================================
  // AI 方向专属路线
  // =====================================================
  { id: 'ai-f1', grade: 'freshman', phase: 'Phase 1', title: 'AI入门认知', description: '了解AI行业发展史、核心概念和应用场景', icon: 'Brain', industry: 'ai', actions: ['观看AI科普视频', '了解大模型/GPT原理', '阅读AI行业报告'] },
  { id: 'ai-f2', grade: 'freshman', phase: 'Phase 2', title: '数学基础强化', description: '打好线性代数、概率论、微积分基础', icon: 'Sigma', industry: 'ai', actions: ['复习线性代数核心概念', '学习概率论与数理统计', '完成MIT线性代数公开课'] },
  { id: 'ai-f3', grade: 'freshman', phase: 'Phase 3', title: '编程语言入门', description: '学习Python，掌握NumPy/Pandas等数据科学库', icon: 'Code2', industry: 'ai', actions: ['完成Python基础教程', '学习NumPy/Pandas/Matplotlib', '完成Kaggle入门竞赛'] },
  { id: 'ai-s1', grade: 'sophomore', phase: 'Phase 1', title: '机器学习基础', description: '系统学习机器学习经典算法和深度学习入门', icon: 'Cpu', industry: 'ai', actions: ['完成吴恩达机器学习课程', '学习Scikit-learn', '完成Andrew Ng深度学习课程'] },
  { id: 'ai-s2', grade: 'sophomore', phase: 'Phase 2', title: '深度学习实战', description: '掌握PyTorch/TensorFlow，完成CV或NLP项目', icon: 'Network', industry: 'ai', actions: ['学习PyTorch框架', '完成图像分类/目标检测项目', '尝试NLP文本分类任务'] },
  { id: 'ai-s3', grade: 'sophomore', phase: 'Phase 3', title: '论文阅读与复现', description: '阅读顶会论文，尝试复现经典模型', icon: 'FileSearch', industry: 'ai', actions: ['阅读5篇CV/NLP顶会论文', '复现一篇论文的核心方法', '撰写技术博客总结'] },
  { id: 'ai-j1', grade: 'junior', phase: 'Phase 1', title: '大模型/LLM方向深耕', description: '学习Transformer架构、LLM训练与微调技术', icon: 'BrainCircuit', industry: 'ai', actions: ['学习Transformer原理与实现', '了解LoRA/QLoRA微调方法', '尝试用开源模型做fine-tune'] },
  { id: 'ai-j2', grade: 'junior', phase: 'Phase 2', title: '顶会论文冲刺', description: '确定研究方向，撰写并投稿顶会论文', icon: 'Award', industry: 'ai', actions: ['确定细分研究方向', '完成实验和论文撰写', '投递CVPR/ICLR/ACL等顶会'] },
  { id: 'ai-j3', grade: 'junior', phase: 'Phase 3', title: 'AI实习准备', description: '准备算法岗面试，积累项目经验', icon: 'Briefcase', industry: 'ai', actions: ['刷LeetCode高频算法题', '复习ML/DL面试高频考点', '投递AI方向实习'] },
  { id: 'ai-se1', grade: 'senior', phase: 'Phase 1', title: '算法岗秋招冲刺', description: '系统准备AI算法岗面试，包括手撕代码和项目深挖', icon: 'Target', industry: 'ai', actions: ['刷完LeetCode Top 200', '准备项目深挖话术', '模拟AI算法岗面试'] },
  { id: 'ai-se2', grade: 'senior', phase: 'Phase 2', title: '研究方向与团队选择', description: '评估不同AI团队的研究方向和成长空间', icon: 'GitCompare', industry: 'ai', actions: ['对比AI Lab/混元等团队', '了解各方向研究前景', '与师兄师姐交流经验'] },
  { id: 'ai-se3', grade: 'senior', phase: 'Phase 3', title: 'AI职业生涯规划', description: '制定AI方向3-5年发展规划，持续跟进前沿', icon: 'TrendingUp', industry: 'ai', actions: ['制定研究路线图', '关注ArXiv每日论文', '建立学术社交网络'] },

  // =====================================================
  // 云计算方向专属路线
  // =====================================================
  { id: 'cloud-f1', grade: 'freshman', phase: 'Phase 1', title: '云计算认知', description: '了解云计算基础概念(IaaS/PaaS/SaaS)和行业格局', icon: 'Cloud', industry: 'cloud', actions: ['了解AWS/腾讯云/阿里云', '学习云计算基本概念', '注册云服务账号体验'] },
  { id: 'cloud-f2', grade: 'freshman', phase: 'Phase 2', title: 'Linux基础', description: '掌握Linux系统操作、Shell脚本、命令行工具', icon: 'Terminal', industry: 'cloud', actions: ['安装Linux虚拟机', '学习常用Linux命令', '完成Shell脚本练习'] },
  { id: 'cloud-f3', grade: 'freshman', phase: 'Phase 3', title: '网络基础', description: '学习TCP/IP协议、HTTP/HTTPS、DNS等网络基础', icon: 'Network', industry: 'cloud', actions: ['学习计算机网络课程', '理解HTTP协议细节', '用Wireshark抓包分析'] },
  { id: 'cloud-s1', grade: 'sophomore', phase: 'Phase 1', title: '数据库深入', description: '掌握MySQL/Redis/MongoDB等数据库原理与使用', icon: 'Database', industry: 'cloud', actions: ['学习MySQL索引与优化', '了解Redis数据结构', '学习MongoDB文档模型'] },
  { id: 'cloud-s2', grade: 'sophomore', phase: 'Phase 2', title: '容器与K8s', description: '学习Docker容器化和Kubernetes编排', icon: 'Container', industry: 'cloud', actions: ['学习Docker镜像构建', '搭建K8s集群', '部署微服务到K8s'] },
  { id: 'cloud-s3', grade: 'sophomore', phase: 'Phase 3', title: '分布式系统入门', description: '学习分布式基础理论(CAP/BASE/一致性算法)', icon: 'GitFork', industry: 'cloud', actions: ['学习分布式一致性协议', '了解Raft/Paxos算法', '实现简易分布式KV存储'] },
  { id: 'cloud-j1', grade: 'junior', phase: 'Phase 1', title: 'Go语言深入', description: '深入学习Go语言并发编程、GC机制和性能优化', icon: 'Code2', industry: 'cloud', actions: ['学习Go并发模式', '了解Go GC原理', '完成Go高性能项目'] },
  { id: 'cloud-j2', grade: 'junior', phase: 'Phase 2', title: '云原生项目实战', description: '完成完整的云原生项目，包括CI/CD、监控、日志', icon: 'Rocket', industry: 'cloud', actions: ['搭建Prometheus+Grafana监控', '配置ELK日志系统', '实现CI/CD流水线'] },
  { id: 'cloud-j3', grade: 'junior', phase: 'Phase 3', title: '后端开发实习', description: '投递后端/SRE/云平台方向实习', icon: 'Server', industry: 'cloud', actions: ['刷后端面试高频题', '复习操作系统/网络八股文', '投递云方向实习'] },
  { id: 'cloud-se1', grade: 'senior', phase: 'Phase 1', title: '系统设计能力提升', description: '学习大规模系统设计方法论，准备系统设计面试', icon: 'Puzzle', industry: 'cloud', actions: ['学习系统设计面试框架', '练习10+系统设计题', '阅读DDIA等经典书籍'] },
  { id: 'cloud-se2', grade: 'senior', phase: 'Phase 2', title: '技术深度与广度平衡', description: '选择一个细分方向深耕，同时拓展技术广度', icon: 'Compass', industry: 'cloud', actions: ['选择存储/网络/调度等方向', '阅读领域经典论文', '参与开源项目贡献'] },
  { id: 'cloud-se3', grade: 'senior', phase: 'Phase 3', title: '架构师成长规划', description: '制定从工程师到架构师的成长路径', icon: 'Pyramid', industry: 'cloud', actions: ['学习架构设计原则', '培养技术决策能力', '建立技术影响力'] },

  // =====================================================
  // 游戏方向专属路线
  // =====================================================
  { id: 'game-f1', grade: 'freshman', phase: 'Phase 1', title: '游戏行业认知', description: '了解游戏产业、主流引擎和开发流程', icon: 'Gamepad2', industry: 'game', actions: ['了解游戏开发全流程', '体验不同类型游戏并分析', '关注GDC等游戏大会'] },
  { id: 'game-f2', grade: 'freshman', phase: 'Phase 2', title: 'C++/C#基础', description: '打好C++编程基础，了解面向对象编程', icon: 'Code2', industry: 'game', actions: ['学习C++核心语法', '掌握OOP设计模式', '完成C++小项目'] },
  { id: 'game-f3', grade: 'freshman', phase: 'Phase 3', title: '引擎入门', description: '选择Unity或Unreal，完成第一个游戏Demo', icon: 'Box', industry: 'game', actions: ['安装Unity/Unreal引擎', '完成官方新手教程', '制作一个简单小游戏'] },
  { id: 'game-s1', grade: 'sophomore', phase: 'Phase 1', title: '图形学基础', description: '学习渲染管线、Shader编程和图形API', icon: 'Eye', industry: 'game', actions: ['学习OpenGL/DirectX基础', '完成LearnOpenGL教程', '编写第一个Shader'] },
  { id: 'game-s2', grade: 'sophomore', phase: 'Phase 2', title: '游戏物理与AI', description: '学习游戏物理引擎、寻路算法和行为树', icon: 'BrainCircuit', industry: 'game', actions: ['实现基本碰撞检测', '学习A*/NavMesh寻路', '实现简单AI行为树'] },
  { id: 'game-s3', grade: 'sophomore', phase: 'Phase 3', title: '完整游戏项目', description: '独立完成一款可玩的小游戏，参加Game Jam', icon: 'Trophy', industry: 'game', actions: ['参加Game Jam比赛', '完成完整游戏项目', '发布到itch.io等平台'] },
  { id: 'game-j1', grade: 'junior', phase: 'Phase 1', title: '引擎深入', description: '深入学习引擎底层(渲染/物理/网络/脚本)', icon: 'Settings2', industry: 'game', actions: ['阅读引擎源码关键模块', '理解渲染管线细节', '学习游戏网络同步'] },
  { id: 'game-j2', grade: 'junior', phase: 'Phase 2', title: '技术美术方向', description: '探索TA方向：Houdini程序化生成、Shader特效', icon: 'Wand', industry: 'game', actions: ['学习Houdini程序化建模', '练习高级Shader效果', '了解PBR渲染流程'] },
  { id: 'game-j3', grade: 'junior', phase: 'Phase 3', title: '游戏公司实习', description: '投递游戏公司实习，体验商业级游戏开发', icon: 'Briefcase', industry: 'game', actions: ['准备游戏开发面试', '完善作品集', '投递天美/光子等工作室'] },
  { id: 'game-se1', grade: 'senior', phase: 'Phase 1', title: '渲染专项提升', description: '深入学习实时渲染技术(光线追踪/GI/后处理)', icon: 'Sun', industry: 'game', actions: ['学习实时全局光照', '了解光线追踪技术', '研究UE5 Nanite/Lumen'] },
  { id: 'game-se2', grade: 'senior', phase: 'Phase 2', title: '技术方向选择', description: '在引擎/渲染/TA/服务器等方向中确定主攻', icon: 'Crosshair', industry: 'game', actions: ['评估各方向前景', '与业界前辈交流', '选择技术主攻方向'] },
  { id: 'game-se3', grade: 'senior', phase: 'Phase 3', title: '游戏行业入职', description: '准备入职游戏公司，了解游戏行业工作节奏', icon: 'Rocket', industry: 'game', actions: ['了解游戏开发流程', '学习敏捷开发', '熟悉版本管理(Git/Perforce)'] },

  // =====================================================
  // 网络安全方向专属路线
  // =====================================================
  { id: 'sec-f1', grade: 'freshman', phase: 'Phase 1', title: '安全行业认知', description: '了解网络安全领域全景：Web安全、二进制、密码学等', icon: 'Shield', industry: 'security', actions: ['了解安全行业细分方向', '关注安全资讯和漏洞披露', '了解OWASP Top 10'] },
  { id: 'sec-f2', grade: 'freshman', phase: 'Phase 2', title: '编程与网络基础', description: '掌握Python/C语言，深入理解网络协议', icon: 'Network', industry: 'security', actions: ['学习Python自动化脚本', '掌握TCP/IP协议栈', '用Python写网络工具'] },
  { id: 'sec-f3', grade: 'freshman', phase: 'Phase 3', title: 'CTF入门', description: '参与CTF竞赛，学习基础攻防技术', icon: 'Flag', industry: 'security', actions: ['注册CTF平台账号', '完成Web入门题目', '学习基础逆向技术'] },
  { id: 'sec-s1', grade: 'sophomore', phase: 'Phase 1', title: 'Web安全深入', description: '系统学习Web漏洞原理与利用(XSS/SQL注入/CSRF等)', icon: 'Globe', industry: 'security', actions: ['搭建Web安全实验环境', '学习SQL注入进阶', '掌握XSS攻防技术'] },
  { id: 'sec-s2', grade: 'sophomore', phase: 'Phase 2', title: '二进制安全', description: '学习逆向工程、漏洞利用和二进制分析', icon: 'Binary', industry: 'security', actions: ['学习IDA Pro/Ghidra使用', '完成栈溢出利用练习', '了解ROP技术'] },
  { id: 'sec-s3', grade: 'sophomore', phase: 'Phase 3', title: 'CTF竞赛进阶', description: '参加国内CTF比赛，提升实战能力', icon: 'Swords', industry: 'security', actions: ['组队参加TCTF等比赛', '专攻一个方向(PWN/RE/Web)', '积累比赛经验'] },
  { id: 'sec-j1', grade: 'junior', phase: 'Phase 1', title: '漏洞挖掘实战', description: '学习Fuzzing技术和漏洞挖掘方法论', icon: 'Search', industry: 'security', actions: ['学习AFL/LibFuzzer', '尝试真实软件漏洞挖掘', '提交CVE漏洞'] },
  { id: 'sec-j2', grade: 'junior', phase: 'Phase 2', title: '安全开发能力', description: '开发安全工具，掌握安全自动化', icon: 'Tool', industry: 'security', actions: ['开发漏洞扫描工具', '学习SAST/DAST原理', '参与开源安全项目'] },
  { id: 'sec-j3', grade: 'junior', phase: 'Phase 3', title: '安全实习', description: '投递安全岗实习，接触企业安全体系', icon: 'Lock', industry: 'security', actions: ['投递腾讯安全实验室', '准备安全岗面试', '了解企业安全架构'] },
  { id: 'sec-se1', grade: 'senior', phase: 'Phase 1', title: '安全研究深耕', description: '确定安全研究方向，发表研究成果', icon: 'Microscope', industry: 'security', actions: ['选择研究细分方向', '撰写安全研究论文', '在安全会议上演讲'] },
  { id: 'sec-se2', grade: 'senior', phase: 'Phase 2', title: '攻防实战提升', description: '参加攻防演练，提升红蓝对抗能力', icon: 'Sword', industry: 'security', actions: ['参加护网行动', '学习红队攻击链', '掌握蓝队检测响应'] },
  { id: 'sec-se3', grade: 'senior', phase: 'Phase 3', title: '安全职业规划', description: '制定安全方向职业路径(研究/工程/管理)', icon: 'Compass', industry: 'security', actions: ['选择安全研究/安全工程路线', '考取CISSP/OSCP等认证', '建立安全圈人脉'] },

  // =====================================================
  // 产品经理方向专属路线
  // =====================================================
  { id: 'pm-f1', grade: 'freshman', phase: 'Phase 1', title: '产品sense培养', description: '养成分析产品的习惯，建立产品思维框架', icon: 'Lightbulb', industry: 'social', actions: ['每天分析一个App的功能', '写产品体验报告', '阅读《人人都是产品经理》'] },
  { id: 'pm-f2', grade: 'freshman', phase: 'Phase 2', title: '数据分析入门', description: '学习基础数据分析，用数据理解产品', icon: 'BarChart3', industry: 'social', actions: ['学习Excel/Google Sheets', '了解基础统计概念', '完成数据分析小练习'] },
  { id: 'pm-f3', grade: 'freshman', phase: 'Phase 3', title: '用户体验基础', description: '学习UX设计基础，理解用户研究方法', icon: 'Users', industry: 'social', actions: ['阅读《Don\'t Make Me Think》', '了解用户研究方法', '完成一个UX改进方案'] },
  { id: 'pm-s1', grade: 'sophomore', phase: 'Phase 1', title: '产品设计工具', description: '掌握Figma/Axure等原型设计工具', icon: 'Figma', industry: 'social', actions: ['学习Figma基础操作', '设计一个App高保真原型', '学习交互设计原则'] },
  { id: 'pm-s2', grade: 'sophomore', phase: 'Phase 2', title: 'SQL与数据驱动', description: '学习SQL查询，用数据驱动产品决策', icon: 'Database', industry: 'social', actions: ['学习SQL基础查询', '完成数据分析项目', '学习AB实验设计'] },
  { id: 'pm-s3', grade: 'sophomore', phase: 'Phase 3', title: '产品实践项目', description: '独立策划一个产品方案，完整走通产品流程', icon: 'ClipboardList', industry: 'social', actions: ['完成产品MRD/PRD文档', '设计产品原型和路线图', '进行用户调研和竞品分析'] },
  { id: 'pm-j1', grade: 'junior', phase: 'Phase 1', title: '商业化思维', description: '学习产品商业化、定价策略和商业模式设计', icon: 'DollarSign', industry: 'social', actions: ['学习商业模式画布', '分析主流产品变现模式', '了解广告/订阅/内购模式'] },
  { id: 'pm-j2', grade: 'junior', phase: 'Phase 2', title: '产品策略能力', description: '学习产品战略、Roadmap规划、需求优先级排序', icon: 'Map', industry: 'social', actions: ['学习RICE/KANO优先级模型', '制定产品季度路线图', '学习OKR制定方法'] },
  { id: 'pm-j3', grade: 'junior', phase: 'Phase 3', title: '产品实习', description: '投递产品经理实习，积累真实产品经验', icon: 'Briefcase', industry: 'social', actions: ['准备产品面试(Case/估算)', '投递腾讯产品实习', '积累面试经验'] },
  { id: 'pm-se1', grade: 'senior', phase: 'Phase 1', title: '产品面试冲刺', description: '系统准备产品岗面试：Case分析、产品设计、估算题', icon: 'Target', industry: 'social', actions: ['练习30+产品Case题', '准备产品设计面试话术', '模拟群面和单面'] },
  { id: 'pm-se2', grade: 'senior', phase: 'Phase 2', title: '行业赛道选择', description: '在社交/电商/金融/教育等赛道中做出选择', icon: 'GitBranch', industry: 'social', actions: ['对比不同赛道特点', '评估个人兴趣匹配度', '了解各赛道头部公司'] },
  { id: 'pm-se3', grade: 'senior', phase: 'Phase 3', title: '产品经理成长规划', description: '制定产品经理1-3-5年职业发展路线', icon: 'TrendingUp', industry: 'social', actions: ['制定产品能力成长计划', '建立产品经理人脉圈', '持续学习行业前沿'] },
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

  岗位: `腾讯的岗位主要分为以下几大类（已收录25+个岗位）：

**🤖 人工智能方向**
- AI算法工程师（大模型、推荐、CV、NLP）
- NLP算法工程师（对话系统、文本理解）
- 计算机视觉工程师（图像识别、视频理解）
- MLOps工程师（模型部署、AI平台）
- 软件开发工程师（后端/前端/全栈）

**☁️ 云计算方向**
- 后端开发工程师（分布式、微服务）
- 数据分析师（BI、AB实验、用户画像）
- 运维开发工程师（SRE、自动化运维）
- 云解决方案架构师（企业技术方案）
- 数据库工程师（内核开发、存储引擎）

**🎮 游戏方向**
- 游戏开发工程师（Unity/Unreal）
- 游戏策划（玩法设计、数值平衡）
- 游戏美术设计师（角色/场景/UI）
- 技术美术TA（Shader、渲染管线）

**💬 社交平台方向**
- 产品经理（C端/B端/策略）
- 前端开发工程师（React/TS/小程序）
- 移动端开发工程师（iOS/Android）
- 产品运营（用户增长、活动策划）

**💰 金融科技方向**
- 金融后端开发工程师（支付/信贷系统）
- 风控算法工程师（反欺诈、信用评估）
- 区块链开发工程师（共识算法、智能合约）
- 金融产品经理（支付/理财/信贷产品）

**🎨 设计方向**
- 交互设计师（用户体验、原型设计）
- 视觉设计师（品牌设计、运营创意）
- 用户研究员（定性/定量研究）
- 动效设计师（交互动效、品牌动画）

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

// ============================================================
// 旧的简单匹配已升级为智能AI引擎 (lib/aiEngine.ts)
// 包含: 多关键词加权匹配、上下文理解、年级定制、流式输出
// ============================================================
// 保留此注释以标记旧代码已迁移
// 如需引用旧的5条回复模板，请使用 aiResponses 对象
