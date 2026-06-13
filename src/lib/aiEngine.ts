import type {
  GradeLevel, ChatMessage, IntentCategory, IntentResult, SemanticLayer,
  InterviewSession, ResumeReviewResult, ThinkingProcess, ThinkingStep,
  ImageAttachment, FileAttachment, VideoAttachment, VideoCallMessage,
} from '../types';

// ============================================================
// 智能意图识别引擎 V3 — 多层次语义理解
// ============================================================

// ─── 第一层：输入预处理 ───────────────────────────────
// 规范化用户输入，去除噪音

function preprocessMessage(message: string): {
  clean: string;
  lower: string;
  length: number;
  isShort: boolean;
  isPureEmoji: boolean;
  hasPunctuation: boolean;
  dominantLang: 'zh' | 'en' | 'mixed';
} {
  const trimmed = message.trim();
  const clean = trimmed.replace(/\s+/g, ' ').replace(/[！!]+/g, '!').replace(/[？?]+/g, '?');
  const lower = clean.toLowerCase();
  const isPureEmoji = /^[\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\s]+$/u.test(trimmed);
  const hasPunctuation = /[。，！？、；：""''（）《》【】…～\-,.!?;:'"()]/.test(clean);
  const zhCount = (clean.match(/[\u4e00-\u9fff]/g) || []).length;
  const enCount = (clean.match(/[a-zA-Z]/g) || []).length;
  let dominantLang: 'zh' | 'en' | 'mixed' = 'zh';
  if (zhCount > enCount * 2) dominantLang = 'zh';
  else if (enCount > zhCount * 2) dominantLang = 'en';
  else dominantLang = 'mixed';

  return { clean, lower, length: clean.length, isShort: clean.length < 10, isPureEmoji, hasPunctuation, dominantLang };
}

// ─── 第二层：消息类型分类 ───────────────────────────────

type MessageType = 'greeting' | 'question' | 'statement' | 'command' | 'emotion';

function classifyMessageType(clean: string, lower: string): MessageType {
  // 命令式：祈使句、请求
  if (/^(帮|请|给|来|开始|打开|关闭|显示|隐藏|切换|设置|修改)/.test(clean)) return 'command';
  if (/^(帮我|给我|帮我做|帮我查|帮我看|帮我分析|请帮|请给|请做)/.test(clean)) return 'command';

  // 疑问式：疑问词或问号结尾
  if (/[？?]$/.test(clean)) return 'question';
  if (/^(什么|怎么|为什么|如何|哪|谁|多少|几时|何时|能不能|可以|有没有|是不是|是吗)/.test(clean)) return 'question';
  if (/(吗|呢|吧|啊|呀|哦|喔)$/.test(clean) && lower.length < 15) return 'question';

  // 情绪式：感叹、情绪表达
  if (/(好|太|真|很|非常|特别|超级|简直)(开心|难过|焦虑|烦|累|迷茫|紧张|激动|感动|崩溃|绝望)/.test(clean)) return 'emotion';
  if (/^(好|太|真|哎|唉|哇|啊|哈|嗯|哦|呜)/.test(clean) && clean.length < 8) return 'emotion';
  if (/[！!]{2,}$/.test(clean)) return 'emotion';

  // 问候式：打招呼、寒暄
  const greetingPatterns = [
    /^(你好|嗨|hi|hello|hey|哈喽|在吗|在不在|有人在吗|早上好|下午好|晚上好|早|晚安|再见|拜拜|bye|回见|回头聊)/i,
    /^(你好呀|你好啊|你好哇|嗨喽|hola|hi there|what's up|sup)/i,
  ];
  if (greetingPatterns.some(p => p.test(clean))) return 'greeting';

  // 默认陈述式
  return 'statement';
}

// ─── 第三层：情感极性分析 ───────────────────────────────

type Sentiment = 'positive' | 'negative' | 'neutral';

function analyzeSentiment(lower: string): Sentiment {
  const positiveWords = [
    '开心', '高兴', '快乐', '喜欢', '爱', '棒', '厉害', '优秀', '赞', '好', '太棒了',
    'nice', 'great', 'awesome', 'amazing', 'good', 'love', 'excellent', 'wonderful',
    '感谢', '谢谢', '多谢', '感恩', 'thanks', 'thank',
    '加油', '冲', '努力', '期待', '希望', '有信心',
  ];
  const negativeWords = [
    '难过', '伤心', '焦虑', '烦躁', '迷茫', '困惑', '担心', '害怕', '紧张', '压力',
    'sad', 'anxious', 'worried', 'confused', 'scared', 'stressed', 'depressed',
    '累', '烦', '崩溃', '绝望', '无助', '失败', '不行', '做不到', '太难了',
    '无聊', '没意思', '不知道', '不清楚', '不确定',
  ];

  let posCount = 0, negCount = 0;
  for (const w of positiveWords) { if (lower.includes(w)) posCount++; }
  for (const w of negativeWords) { if (lower.includes(w)) negCount++; }

  if (posCount > negCount + 1) return 'positive';
  if (negCount > posCount + 1) return 'negative';
  return 'neutral';
}

// ─── 第四层：语义层级映射 ───────────────────────────────

function mapToSemanticLayer(category: IntentCategory): SemanticLayer {
  const socialCategories: IntentCategory[] = ['greeting', 'thanks', 'emotion', 'small_talk'];
  const identityCategories: IntentCategory[] = ['self_intro'];
  const actionCategories: IntentCategory[] = ['mock_interview', 'resume_review', 'daily_checkin'];

  if (socialCategories.includes(category)) return 'social';
  if (identityCategories.includes(category)) return 'identity';
  if (actionCategories.includes(category)) return 'action';
  return 'knowledge';
}

// ─── 第五层：关键词规则（扩展版）──────────────────────────────

interface KeywordRule {
  keywords: string[];
  weight: number;
  category: IntentCategory;
}

const keywordRules: KeywordRule[] = [
  // ── 高权重（特殊模式）──
  { keywords: ['模拟面试', 'mock interview', '来面试', '面试模拟', '练习面试', '面试练习'], weight: 2, category: 'mock_interview' },
  { keywords: ['简历诊断', '简历评估', '分析简历', '改简历', '简历打分', '简历评分', 'review resume'], weight: 2, category: 'resume_review' },
  { keywords: ['每日打卡', '今日打卡', '打卡', 'checkin', 'check in', '每日一问'], weight: 2, category: 'daily_checkin' },

  // ── 社交/情感类（新增）──
  { keywords: ['你好', '嗨', 'hi', 'hello', 'hey', '哈喽', '在吗', '在不在', '早上好', '下午好', '晚上好', '早啊', '早!', '大家好'], weight: 2, category: 'greeting' },
  { keywords: ['谢谢', '感谢', '多谢', '感恩', 'thanks', 'thank you', 'thx', '3q', '辛苦了'], weight: 2, category: 'thanks' },
  { keywords: ['再见', '拜拜', 'bye', '回头见', '下次聊', '先这样', '下了', '晚安', '88', 'see you'], weight: 2, category: 'thanks' },
  { keywords: ['开心', '高兴', '快乐', '难过', '伤心', '焦虑', '烦躁', '迷茫', '困惑', '紧张', '压力大', '好累', '好烦', '崩溃'], weight: 1.5, category: 'emotion' },
  { keywords: ['天气', '吃饭', '睡觉', '周末', '放假', '游戏', '电影', '音乐', '运动', '旅游', '宠物', '猫', '狗', '追剧'], weight: 1.5, category: 'small_talk' },
  { keywords: ['你是谁', '你是什么', '你能做什么', '你会什么', '你的功能', '介绍一下自己', '你是AI', '你是机器人', '你是真人', '你有什么能力', '你是谁开发的', '你怎么用'], weight: 2, category: 'self_intro' },

  // ── 职业知识类（原有）──
  { keywords: ['腾讯', '鹅厂', 'tencent', '公司', '企业', '大厂', 'bat', '互联网公司'], weight: 1, category: 'company_intro' },
  { keywords: ['岗位', '职位', '做什么', '工作内容', '职责', '日常工作', '角色', '具体做', '招什么人', '有哪些岗', 'NLP', 'CV', '视觉', '算法工程师', '开发工程师', '设计师', '产品经理', '策划', '运营', '数据分析', '运维', '架构师', '风控', '区块链', '动效', '用研', '用户研究', 'MLOps'], weight: 1, category: 'job_info' },
  { keywords: ['面试', '面经', '面了', '几轮', '技术面', 'hr面', '群面', '终面', '笔试', '面试官', '面试题', '考什么', '怎么面', '流程'], weight: 1, category: 'interview_prep' },
  { keywords: ['简历', 'resume', 'cv', '履历', '求职材料'], weight: 1, category: 'resume_help' },
  { keywords: ['规划', '计划', '方向', '路线', '发展', '未来', '出路', '前景', '路径', '怎么走', '职业发展', 'career'], weight: 1, category: 'career_plan' },
  { keywords: ['实习', 'intern', '暑期', '日常实习', '实习机会', '找实习', '实习经历', '转正'], weight: 1, category: 'internship' },
  { keywords: ['学什么', '技能', '技术栈', '需要会', '编程语言', '框架', '工具', '能力', '知识', '课程', '书', '资源', '推荐', '自学', '怎么学', '学习路径', '开源'], weight: 1, category: 'skill_dev' },
  { keywords: ['行业', '互联网', '业务', '板块', '部门', '事业群', '产品', '有哪些', '做什么的', '电商', '零售', '广告', '营销', '网络安全', '安全', '企业服务', 'SaaS', '内容', '媒体', '教育', '在线教育', '物联网', '智能硬件', 'IoT', '医疗', '健康', '出行', '自动驾驶', '车联网', '地图', '人力资源', 'HR', '财务', '法务', '职能'], weight: 1, category: 'industry_overview' },
  { keywords: ['offer', '选择', '对比', '选哪个', '怎么选', '薪资', '待遇', '福利', '团队', '部门对比'], weight: 1, category: 'offer_choice' },
  { keywords: ['入职', '职场', '新人', '应届', '过渡', '适应', '第一天', '试用期', '工作节奏'], weight: 1, category: 'workplace_transition' },
];

// ─── 年级上下文关键词 ───────────────────────────────

const gradeContextKeywords: Record<GradeLevel, string[]> = {
  freshman: ['大一', '新生', '刚入学', '入门', '基础', '了解', '认识', '是什么', '科普'],
  sophomore: ['大二', '专业', '课程', '项目', '社团', '比赛', '竞赛', '基础', '入门'],
  junior: ['大三', '实习', '暑期', '简历', '面试', '准备', '申请', '投递'],
  senior: ['大四', '秋招', '春招', 'offer', '签约', '入职', '薪资', '答辩', '毕业'],
};

// ─── 主检测函数 ───────────────────────────────

export function detectIntent(message: string, history: ChatMessage[] = [], grade: GradeLevel): IntentResult {
  const pp = preprocessMessage(message);

  // 初始化所有意图的分数
  const scores: Record<IntentCategory, number> = {
    company_intro: 0, job_info: 0, interview_prep: 0, resume_help: 0,
    career_plan: 0, internship: 0, skill_dev: 0, industry_overview: 0,
    offer_choice: 0, workplace_transition: 0, mock_interview: 0,
    resume_review: 0, daily_checkin: 0, greeting: 0, thanks: 0,
    emotion: 0, small_talk: 0, self_intro: 0, general: 0,
  };
  const matchedKeywords: string[] = [];

  // 步骤1：关键词匹配
  for (const rule of keywordRules) {
    for (const kw of rule.keywords) {
      if (pp.lower.includes(kw)) {
        scores[rule.category] += rule.weight;
        matchedKeywords.push(kw);
      }
    }
  }

  // 步骤2：消息类型分类 + 意图增强
  const msgType = classifyMessageType(pp.clean, pp.lower);

  // 纯表情 → 情绪
  if (pp.isPureEmoji) {
    scores.emotion += 2.0;
    scores.greeting += 1.5;
  }

  // 问候模式增强
  if (msgType === 'greeting') {
    scores.greeting += 1.5;
    // 简短问候也匹配 small_talk
    if (pp.length < 6) scores.small_talk += 0.5;
  }

  // 问题模式增强
  if (msgType === 'question') {
    scores.general -= 0.3; // 问句不太可能是 general
    // 带「你」的问句可能是 self_intro
    if (/(你是谁|你是什么|你能|你会|你的|你怎么)/.test(pp.clean)) {
      scores.self_intro += 0.8;
    }
  }

  // 情绪模式增强
  if (msgType === 'emotion') {
    scores.emotion += 1.0;
    scores.small_talk += 0.5;
  }

  // 命令模式增强
  if (msgType === 'command') {
    scores.general -= 0.5;
    // 命令式 + 职业关键词 → 提升相关意图
    for (const cat of ['mock_interview', 'resume_review', 'daily_checkin'] as IntentCategory[]) {
      if (scores[cat] > 0) scores[cat] += 0.5;
    }
  }

  // 步骤3：情感分析
  const sentiment = analyzeSentiment(pp.lower);

  // 步骤4：上下文增强
  if (history.length >= 2) {
    // 检测追问模式
    const followUpPatterns = ['还有', '然后', '继续', '具体', '展开', '深入', '比如', '举例', '能再', '多说', '细说'];
    const isFollowUp = followUpPatterns.some(p => pp.lower.includes(p));

    // 检测话题延续（短消息且无新关键词）
    const hasNoNewKeywords = matchedKeywords.length === 0 && pp.length < 15;

    if (isFollowUp || hasNoNewKeywords) {
      const lastUserMsg = [...history].reverse().find(m => m.role === 'user');
      if (lastUserMsg) {
        const lastIntent = detectIntent(lastUserMsg.content, [], grade);
        if (lastIntent.category !== 'general') {
          scores[lastIntent.category] += isFollowUp ? 2.0 : 1.2;
        }
      }
    }

    // 分析最近对话的主题聚类
    const recentTopics = history.slice(-4).filter(m => m.role === 'user').map(m => m.content);
    const recentIntents = recentTopics.map(t => detectIntent(t, [], grade).category);

    // 如果最近3轮都在同一话题，增强该话题权重
    const dominantCategory = recentIntents.slice(-3).reduce(
      (acc, cat) => {
        if (cat !== 'general') acc[cat] = (acc[cat] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>
    );
    for (const [cat, count] of Object.entries(dominantCategory)) {
      if (count >= 2) scores[cat as IntentCategory] += count * 0.5;
    }
  }

  // 步骤5：年级增强
  for (const kw of gradeContextKeywords[grade] || []) {
    if (pp.lower.includes(kw)) {
      if (grade === 'freshman') { scores.company_intro += 0.4; scores.industry_overview += 0.4; scores.skill_dev += 0.2; }
      else if (grade === 'sophomore') { scores.skill_dev += 0.4; scores.career_plan += 0.4; scores.internship += 0.2; }
      else if (grade === 'junior') { scores.internship += 0.5; scores.resume_help += 0.4; scores.interview_prep += 0.4; }
      else if (grade === 'senior') { scores.interview_prep += 0.5; scores.offer_choice += 0.5; scores.workplace_transition += 0.4; }
    }
  }

  // 步骤6：智能边界处理
  // 短消息+无匹配 → 优先社交意图
  if (pp.isShort && matchedKeywords.length === 0) {
    scores.greeting += 1.0;
    scores.small_talk += 0.8;
    scores.emotion += 0.6;
    scores.self_intro += 0.4;
  }

  // 消息长度感知
  if (pp.length > 30) {
    scores.general -= 0.5;
    scores.greeting -= 1.0;  // 长消息不太可能是简单问候
    scores.thanks -= 1.0;
  }

  // 步骤7：确定最佳意图
  let bestCategory: IntentCategory = 'general';
  let bestScore = 0;
  const allScores: Array<{ category: IntentCategory; confidence: number }> = [];

  for (const [cat, score] of Object.entries(scores)) {
    allScores.push({ category: cat as IntentCategory, confidence: score });
    if (score > bestScore) { bestScore = score; bestCategory = cat as IntentCategory; }
  }

  // 排序备选意图（top 3）
  const alternativeCategories = allScores
    .filter(s => s.category !== bestCategory && s.confidence > 0)
    .sort((a, b) => b.confidence - a.confidence)
    .slice(0, 3)
    .map(s => ({ category: s.category, confidence: Math.min(s.confidence / 3, 1) }));

  // 步骤8：构建完整的意图结果
  return {
    category: bestCategory,
    confidence: Math.min(bestScore / 3, 1),
    keywords: matchedKeywords,
    semanticLayer: mapToSemanticLayer(bestCategory),
    sentiment,
    messageType: msgType,
    needsEmpathy: sentiment === 'negative' || bestCategory === 'emotion',
    isShortMessage: pp.isShort,
    alternativeCategories,
  };
}

// ============================================================
// 模拟面试引擎
// ============================================================

const interviewQuestions: Record<string, string[]> = {
  technical: [
    '请介绍一下你最熟悉的一个项目，包括技术选型、架构设计和遇到的挑战。',
    '请解释一下 TCP 三次握手和四次挥手的过程，为什么需要这些步骤？',
    '假设你设计一个短链接系统（如 t.cn），请描述你的设计方案，包括如何生成短码、如何扩展。',
    '请实现一个 LRU Cache，并分析时间复杂度。',
    '什么是 CAP 定理？在分布式系统中如何权衡？请结合腾讯的实际场景举例。',
  ],
  product: [
    '请分析微信"朋友圈"功能的设计逻辑，它解决了用户的什么需求？如果让你改进一个点，你会改什么？',
    '假设腾讯要做一个面向大学生的 AI 学习助手 App，你会如何设计？请从目标用户、核心功能、商业模式三方面回答。',
    '估算一下深圳市每天的外卖订单量。请展示你的推算过程。',
    '如果你发现微信支付的日活跃用户突然下降了 15%，你会如何排查原因？',
    '你怎么看待抖音和视频号的竞争？视频号的优势和劣势分别是什么？',
  ],
  hr: [
    '请做一个简单的自我介绍。',
    '你为什么想来腾讯？你对我们公司有什么了解？',
    '请分享一个你在团队合作中遇到冲突的例子，你是如何处理的？',
    '你未来 3-5 年的职业规划是什么？',
    '如果你拿到了多个 Offer，你会如何选择？腾讯在你的选项中排第几？',
  ],
  general: [
    '请简单介绍一下你自己，包括你的专业背景和兴趣方向。',
    '你为什么对这个岗位感兴趣？你觉得自己最大的优势是什么？',
    '请分享一次你克服困难的经历，你从中学到了什么？',
    '你对加班怎么看？你如何平衡工作和生活？',
    '你有什么问题想问我们的吗？',
  ],
};

const interviewFeedbacks: Record<string, Record<number, string>> = {
  technical: {
    5: '🌟 非常出色！你的技术基础非常扎实，项目经验丰富，分析问题思路清晰。以你目前的表现，通过腾讯技术面问题不大！建议继续保持对前沿技术的关注。',
    4: '👍 不错的表现！技术基础比较扎实，能回答大部分问题。建议在系统设计方面再加强练习，多思考分布式场景下的 trade-off。',
    3: '📚 基础尚可但还有提升空间。部分概念理解不够深入，建议系统复习操作系统和网络基础，多刷 LeetCode 中等难度题目。',
    2: '💪 需要更多准备。建议从基础开始系统学习：先巩固数据结构与算法，再做 2-3 个完整的项目，把项目中的技术点吃透。',
    1: '🌱 还有很长的路要走，但没关系！建议从最基础的编程开始，先把一门语言学扎实，再逐步深入计算机基础知识。每个人都是这样起步的！',
  },
  product: {
    5: '🌟 非常优秀！产品思维敏锐，逻辑分析能力强，对用户需求有深刻洞察。你展现了一个优秀产品经理的潜质！',
    4: '👍 不错的产品 sense！分析框架清晰，有一定的用户视角。建议多做一些竞品分析练习，提升数据驱动决策的能力。',
    3: '📚 有基本的逻辑思维，但产品分析深度不够。建议多拆解热门产品，练习用「用户-场景-需求-方案」框架分析问题。',
    2: '💪 产品思维还在形成中。建议多看一些产品经理的分享文章，每天深度使用并分析一个产品，坚持三个月会有质的飞跃。',
    1: '🌱 刚开始接触产品领域很正常！建议从阅读《启示录》《用户体验要素》开始，同时多体验不同类型的 App 并记录思考。',
  },
  hr: {
    5: '🌟 非常棒的面试表现！你自信、真诚、有清晰的职业规划，对腾讯有深入的了解。综合素质非常出色！',
    4: '👍 表现不错！沟通能力好，有自己想法。建议在职业规划方面再具体化一些，展现出更强的目标感。',
    3: '📚 中规中矩的表现。建议准备更充分一些：深入了解腾讯的业务和文化，准备 2-3 个有亮点的个人故事。',
    2: '💪 还需要更多准备。建议提前准备好自我介绍、项目介绍、职业规划等常见问题的回答，多加练习直到自然流畅。',
    1: '🌱 不用灰心！HR 面试最重要的是真诚和态度。好好梳理自己的经历，找到 2-3 个能体现你特质的真实故事。',
  },
  general: {
    5: '🌟 整体表现非常优秀！综合素质突出，对自己有清晰的认知和规划。你给面试官留下了很好的印象！',
    4: '👍 表现良好，有一定的准备和思考。建议在回答问题时更加结构化和具体化，用 STAR 法则组织你的答案。',
    3: '📚 中规中矩。建议更加深入地了解目标公司和岗位，准备更有针对性的回答。',
    2: '💪 还需要加强准备。建议多进行模拟练习，提升表达的逻辑性和流畅度。',
    1: '🌱 面试是一个积累的过程！每一次练习都会让你变得更好。加油！',
  },
};

export function startInterview(role: string, grade: GradeLevel): { session: InterviewSession; greeting: string } {
  const questions = interviewQuestions[role] || interviewQuestions.general;
  const session: InterviewSession = {
    active: true,
    role: role as InterviewSession['role'],
    questionIndex: 0,
    totalQuestions: Math.min(questions.length, grade === 'freshman' || grade === 'sophomore' ? 3 : 5),
    answers: [],
    scores: [],
    currentQuestion: questions[0],
  };

  const roleLabels: Record<string, string> = {
    technical: '技术面', product: '产品面', hr: 'HR面', general: '综合面',
  };

  const greeting = `🎯 **模拟面试开始！— ${roleLabels[role] || '综合面'}**

我会问你 ${session.totalQuestions} 个问题，你认真回答就好~ 全部答完后我会给你详细的反馈和建议。

准备好了吗？开始吧！

---

**第 1 题：** ${questions[0]}

*（直接输入你的回答，然后发送就行~）*`;

  return { session, greeting };
}

export function processInterviewAnswer(
  session: InterviewSession,
  answer: string
): { session: InterviewSession; response: string; isComplete: boolean; feedback?: string } {
  const questions = interviewQuestions[session.role] || interviewQuestions.general;
  const newAnswers = [...session.answers, answer];

  // 简单评分（基于答案长度和关键词）
  let score = 3;
  if (answer.length > 300) score = 5;
  else if (answer.length > 150) score = 4;
  else if (answer.length > 50) score = 3;
  else if (answer.length > 20) score = 2;
  else score = 1;

  const newScores = [...session.scores, score];
  const nextIndex = session.questionIndex + 1;
  const isComplete = nextIndex >= session.totalQuestions;

  const newSession: InterviewSession = {
    ...session,
    questionIndex: nextIndex,
    answers: newAnswers,
    scores: newScores,
    currentQuestion: isComplete ? '' : questions[nextIndex],
  };

  if (isComplete) {
    const avgScore = Math.round(newScores.reduce((a, b) => a + b, 0) / newScores.length);
    const feedbacks = interviewFeedbacks[session.role] || interviewFeedbacks.general;
    const feedback = feedbacks[avgScore] || feedbacks[3];

    const totalScore = Math.min(100, Math.round((avgScore / 5) * 100));
    const starStr = '⭐'.repeat(avgScore) + '☆'.repeat(5 - avgScore);

    const response = `🎉 **面试结束啦！辛苦啦~**

---

**📊 你的成绩单**

| 维度 | 评分 |
|------|------|
| 综合得分 | **${totalScore}/100** |
| 星级评价 | ${starStr} |
| 回答题数 | ${session.totalQuestions} 题 |
| 平均分 | ${avgScore}/5 |

---

**📝 详细反馈：**

${feedback}

---

**💡 接下来你可以：**
- 针对薄弱的地方再练练
- 重新来一轮模拟面试，刷个高分
- 试试其他类型的面试（技术面/产品面/HR面）

需要我再带你练一轮吗？还是想聊点别的？`;

    return { session: newSession, response, isComplete: true, feedback };
  }

  const response = `💬 收到你的回答！

---

**第 ${nextIndex + 1} 题：** ${questions[nextIndex]}

*（继续答吧，加油~）*`;

  return { session: newSession, response, isComplete: false };
}

// ============================================================
// 简历诊断引擎
// ============================================================

export function analyzeResume(resumeText: string): ResumeReviewResult {
  const hasContact = /(电话|手机|邮箱|email|微信)/i.test(resumeText);
  const hasEducation = /(大学|学院|本科|硕士|博士|GPA|专业|毕业)/i.test(resumeText);
  const hasExperience = /(实习|项目|工作|经历|经验)/i.test(resumeText);
  const hasSkills = /(技能|掌握|熟练|精通|语言|工具|框架)/i.test(resumeText);
  const hasData = /\d+%|\d+万|\d+倍|\d+\s*(用户|人|次|条|元)/.test(resumeText);
  const hasSTAR = /(背景|任务|行动|结果|负责|参与|主导|设计|实现|优化|提升|降低)/i.test(resumeText);
  const wordCount = resumeText.length;

  const structureScore = [hasContact, hasEducation, hasExperience, hasSkills].filter(Boolean).length;
  const contentScore = [hasSTAR, hasData, wordCount > 200, wordCount > 500].filter(Boolean).length;
  const wordingScore = hasData ? 4 : 2;
  const highlightsScore = (hasSTAR && hasData) ? 5 : hasSTAR ? 3 : 1;

  const result: ResumeReviewResult = {
    overallScore: Math.round(((structureScore + contentScore + wordingScore + highlightsScore) / 17) * 100),
    sections: {
      structure: {
        score: structureScore,
        feedback: structureScore >= 3
          ? '✅ 简历结构比较完整，包含了基本信息、教育背景、经历和技能模块。'
          : '⚠️ 简历结构不完整，建议补充：' + [
            !hasContact && '联系方式',
            !hasEducation && '教育背景',
            !hasExperience && '实习/项目经历',
            !hasSkills && '技能清单',
          ].filter(Boolean).join('、'),
      },
      content: {
        score: contentScore,
        feedback: contentScore >= 3
          ? '✅ 内容充实，有具体的项目描述和数据支撑。'
          : '⚠️ 内容还可以更丰富。建议：用 STAR 法则描述经历，用数据量化成果，增加项目细节。',
      },
      wording: {
        score: wordingScore,
        feedback: hasData
          ? '✅ 用词专业，有数据支撑，能让 HR 快速理解你的贡献。'
          : '⚠️ 缺少量化数据。用数字说话更有说服力，如「提升了30%性能」「支撑了100万用户」。',
      },
      highlights: {
        score: highlightsScore,
        feedback: (hasSTAR && hasData)
          ? '✅ 经历描述很有亮点，既有方法论又有数据支撑，容易在筛选中脱颖而出！'
          : '⚠️ 亮点不够突出。建议每段经历都用 STAR 法则组织，并突出 1-2 个核心数据。',
      },
    },
    suggestions: [
      !hasContact && '📋 补充完整的联系方式（手机、邮箱）',
      !hasEducation && '🎓 添加教育背景板块（学校、专业、GPA、相关课程）',
      !hasData && '📊 为项目经历添加量化数据（如用户量、性能提升百分比）',
      !hasSTAR && '✍️ 用 STAR 法则重写项目经历（情境→任务→行动→结果）',
      wordCount < 300 && '📝 简历内容偏少，建议补充更多项目细节和技能描述',
      '🔗 添加 GitHub / 博客 / 作品集链接',
      '🎯 根据目标岗位调整经历描述的侧重点',
    ].filter(Boolean) as string[],
    strengths: [
      hasContact && '有完整的联系方式',
      hasEducation && '教育背景清晰',
      hasExperience && '包含实习/项目经历',
      hasSkills && '技能清单明确',
      hasData && '经历有数据量化',
      hasSTAR && '经历描述有方法论',
      wordCount > 400 && '内容详实丰富',
    ].filter(Boolean) as string[],
  };

  return result;
}

// ============================================================
// 每日打卡内容
// ============================================================

const dailyTopics: Record<GradeLevel, string[]> = {
  freshman: [
    '今天你了解到的一个互联网产品是什么？它解决了什么问题？',
    '你对哪个技术方向最感兴趣？为什么？',
    '今天学到的编程知识中，哪个概念让你印象最深？',
    '如果你现在要做一个 App，你会做什么？简单描述一下。',
    '今天你浏览了哪个腾讯的产品？有什么体验感受？',
  ],
  sophomore: [
    '今天你在项目中学到了什么新技术？解决了什么问题？',
    '你目前确定的职业方向是什么？今天做了什么相关的准备？',
    '今天刷了几道 LeetCode？有没有遇到有意思的题目？',
    '你最近在看什么技术/产品相关的书或文章？有什么收获？',
    '今天在团队合作中遇到了什么挑战？你是如何应对的？',
  ],
  junior: [
    '今天投递了哪些实习岗位？进度如何？',
    '简历修改了哪些部分？今天有什么新的想法？',
    '今天准备了什么面试内容？（算法/项目/基础）',
    '你了解的鹅厂部门中，哪个最吸引你？为什么？',
    '今天有没有和学长学姐交流求职经验？有什么收获？',
  ],
  senior: [
    '今天投递了几家公司？笔试/面试进展如何？',
    '面试中遇到的最难问题是什么？你是如何回答的？',
    '今天在 Offer 选择上有什么新的思考？',
    '离入职还有多久？今天做了什么准备？',
    '今天有没有反思过求职过程中的得失？',
  ],
};

const encouragementMessages: Record<GradeLevel, string[]> = {
  freshman: [
    '🌱 大一就是用来探索的！每一个「不知道」都是成长的开始。',
    '💪 不着急确定方向，现在的好奇心是最宝贵的财富。',
    '🎯 保持这份探索的热情，你会找到真正热爱的事情！',
  ],
  sophomore: [
    '🌿 从了解到准备，你已经迈出了重要的一步！',
    '🚀 现在的每一分积累，都会在大三开花结果。',
    '💡 方向比努力更重要，你很棒，已经在正确的路上了！',
  ],
  junior: [
    '🔥 关键时刻，你的努力一定会被看见！',
    '💪 每一个投出去的简历，都是一次成长的机会。',
    '🌟 鹅厂的大门为有准备的人敞开，继续加油！',
  ],
  senior: [
    '🎯 最后一公里，坚持住！好 Offer 在向你招手。',
    '🏆 你已经走了这么远，最后这段路一定可以走好！',
    '🚀 不管结果如何，这段求职经历本身就是最宝贵的财富。',
  ],
};

export function getDailyTopic(grade: GradeLevel): string {
  const topics = dailyTopics[grade] || dailyTopics.freshman;
  const today = new Date();
  const dayOfYear = Math.floor((today.getTime() - new Date(today.getFullYear(), 0, 0).getTime()) / 86400000);
  return topics[dayOfYear % topics.length];
}

export function getEncouragement(grade: GradeLevel): string {
  const msgs = encouragementMessages[grade] || encouragementMessages.freshman;
  return msgs[Math.floor(Math.random() * msgs.length)];
}

// ============================================================
// 通用回复生成器
// ============================================================

const responseTemplates: Record<string, (grade: GradeLevel, message: string) => string> = {
  company_intro: (grade) => {
    if (grade === 'freshman') {
      return `🐧 **来，跟你聊聊腾讯！**

腾讯是一家超厉害的互联网科技公司，业务覆盖了你生活的方方面面~

**🏢 他们都做些什么？（16大业务板块）**

| 板块 | 你肯定用过/听过的产品 |
|------|---------------------|
| 🌐 社交 | 微信、QQ |
| 🎮 游戏 | 王者荣耀、和平精英 |
| ☁️ 云计算 | 腾讯云 |
| 💰 金融科技 | 微信支付、理财通 |
| 🎬 数字内容 | 腾讯视频、QQ音乐、阅文 |
| 🤖 AI | 混元大模型、腾讯元宝 |
| 🔒 网络安全 | 腾讯手机管家、电脑管家 |
| 🛒 电商零售 | 微信小店、智慧零售 |
| 📢 广告营销 | 朋友圈广告、公众号广告 |
| 🏢 企业服务 | 企业微信、腾讯会议、腾讯文档 |
| 📚 在线教育 | 腾讯课堂、腾讯教育 |
| 📡 物联网 | 微信硬件平台、腾讯云IoT |
| ❤️ 医疗健康 | 腾讯健康、腾讯医典、觅影 |
| 🚗 智慧出行 | 腾讯地图、自动驾驶 |
| 🎨 设计 | CDC用户研究与体验设计 |
| 👔 职能管理 | 人力资源、财务、法务 |

**💡 给你个小建议：**

你才大一，不着急定方向~ 现在最重要的是：
- 多玩玩腾讯的各种产品，感受一下不同业务
- 关注「腾讯招聘」公众号，提前了解动态
- 有机会参加校园公开课或者 Open Day

对哪个板块比较好奇？跟我说，我帮你细聊！`;
    }
    return `🐧 **腾讯到底是个什么样的公司？**

简单说，腾讯是中国最大的互联网科技公司之一，业务覆盖16大赛道。

**核心事业群一览：**

- **WXG（微信）**：微信、企业微信、微信支付，团队小而精
- **IEG（游戏）**：天美、光子工作室群，全球最大游戏公司之一
- **CSIG（云与智慧产业）**：腾讯云、企业服务、医疗、教育、出行
- **CDG（企业发展）**：微信支付、理财通、腾讯广告
- **TEG（技术工程）**：AI Lab、大模型、基础架构、安全
- **PCG（平台与内容）**：QQ、腾讯视频、腾讯新闻、QQ音乐

每个事业群下都有丰富的岗位方向，覆盖技术、产品、设计、运营、市场、职能等。

想了解哪个部门或行业的岗位？我帮你细说~`;
  },

  job_info: (grade) => {
    if (grade === 'freshman' || grade === 'sophomore') {
      return `💼 **腾讯都招什么人？给你分类讲讲**（目前收录65+个岗位，覆盖16大行业）

**🤖 人工智能方向**
- 软件开发工程师：后端/前端/全栈开发，核心产品的主力军
- AI算法工程师：大模型训练/微调、推荐算法、CV/NLP研究
- NLP算法工程师：对话系统、文本理解、信息抽取
- 计算机视觉工程师：图像识别、目标检测、视频理解
- MLOps工程师：AI模型部署、监控、模型服务平台搭建

**☁️ 云计算方向**
- 后端开发工程师：分布式架构、微服务、高并发处理
- 数据分析师：数据驱动决策、AB实验、用户画像
- 运维开发工程师：云平台稳定性保障、自动化运维
- 云解决方案架构师：企业级技术方案设计与架构规划
- 数据库工程师：数据库内核开发、存储引擎研发

**🎮 游戏方向**
- 游戏开发工程师：Unity/Unreal引擎、渲染、网络同步
- 游戏策划：玩法设计、数值平衡、关卡设计
- 游戏美术设计师：角色/场景/UI设计、原画与3D建模
- 技术美术（TA）：Shader开发、渲染管线、程序化生成

**💬 社交平台方向**
- 产品经理：产品规划、需求分析、从0到1迭代
- 前端开发工程师：Web/小程序/H5开发
- 移动端开发工程师：iOS/Android客户端
- 产品运营：用户增长、活动策划、社区管理

**💰 金融科技方向**
- 金融后端开发工程师：支付/理财/信贷系统
- 风控算法工程师：反欺诈、信用评估、异常检测
- 区块链开发工程师：共识算法、智能合约、隐私计算
- 金融产品经理：支付/理财/信贷产品设计

**🎨 设计方向**
- 交互设计师：用户研究→原型设计→设计规范
- 视觉设计师：视觉风格定义、品牌设计、运营创意
- 用户研究员：定性与定量研究、需求洞察
- 动效设计师：交互动效、品牌动画、创意动效

你现在对哪个方向比较有感觉？我可以跟你展开讲讲具体干啥、需要什么能力！`;
    }
    return `💼 **不同岗位到底需要什么能力？给你拆开说说**

**🤖 AI/算法岗要什么：**
- 数学基础扎实（线性代数、概率论、最优化）
- 精通PyTorch/TensorFlow，熟悉Transformer/BERT/GPT架构
- 有大模型训练/微调经验或顶会论文是巨大加分
- CV方向要懂CNN/GAN/Diffusion，NLP方向要懂LLM/RLHF

**💻 开发岗要什么：**
- 计算机基础扎实：数据结构、算法、操作系统、网络，面试必考
- 至少精通一门语言：C++/Go/Java/Python 选一个吃透
- 有项目经验很重要：光会理论不够，得真做过东西
- 后端：分布式/微服务/数据库；前端：React/TS/工程化；移动端：Swift/Kotlin

**📱 产品岗要什么：**
- 能理解用户：站在用户角度想问题，不是你觉得好就是好
- 会看数据：用数据说话，不是拍脑袋决策
- 沟通能力强：要跟开发、设计、运营各种人打交道

**🎨 设计岗要什么：**
- Figma/Sketch 要熟练，有完整作品集
- 交互设计：理解用户体验原则和设计系统
- 视觉设计：排版/色彩/品牌体系
- 用户研究：掌握访谈、问卷、可用性测试等方法

**💰 金融科技岗要什么：**
- 技术岗基础上还要了解金融业务逻辑
- 风控岗需要ML基础+金融风控知识
- 区块链方向需要密码学+分布式系统知识

告诉我你想了解的具体岗位，我给你分析得更细！`;
  },

  interview_prep: (grade) => {
    if (grade === 'junior' || grade === 'senior') {
      return `🎯 **腾讯面试到底怎么面？给你讲清楚**

**整个流程是这样的：**

\`\`\`
投简历 → 笔试 → 技术面(2-3轮) → HR面 → 拿Offer
\`\`\`

**📝 笔试是啥样？**
- 技术岗：3-5道算法题，LeetCode 中等难度为主
- 也会考基础：操作系统、网络、数据库
- 一般90-120分钟，时间还是有点紧的

**💻 技术面最关键的几轮：**

**一面** — 聊基础
- 上来先手撕一道算法题
- 然后追问计算机基础，问到你不会为止...

**二面** — 聊项目
- 会深挖你做过的项目，问得很细
- 为什么选这个技术？遇到什么坑？怎么解决的？
- 所以项目一定要准备透，别一问三不知

**三面** — 聊大局
- 可能考系统设计
- 也可能聊技术视野，看看你的学习能力和潜力

**👔 HR面** — 最后一道关
- 聊职业规划、为什么选腾讯、你的价值观
- 不用紧张，真诚就好

**🎯 现在该干嘛：**
- 刷题：LeetCode Hot 100 + 剑指 Offer，每天一两道就行
- 梳理项目：用 STAR 法则把每个项目讲清楚，别到时候卡壳
- 补基础：操作系统、网络、数据库的核心概念要能讲出来
- 心态：面试时真诚最重要，不会就诚实说，但要展示你愿意学

要不要我帮你模拟面试一把？说「模拟面试」我就带你练！`;
    }
    return `📚 **虽然面试还早，但提前了解一下没坏处！**

**腾讯面试一般是这样的：**
1. 先筛简历
2. 技术岗有笔试（考算法和基础）
3. 2-3轮技术面试
4. 最后HR面

**现在你就可以做的：**
- 把专业课学好，尤其是数据结构、算法、操作系统
- 有空刷刷 LeetCode，从简单开始
- 多积累项目经验，哪怕是课程作业也能包装

等你到大三的时候，这些积累就全用上了！有什么想细聊的吗？`;
  },

  resume_help: (grade) => {
    if (grade === 'freshman' || grade === 'sophomore') {
      return `📝 **简历这件事，越早了解越好！**

虽然你还不急着投简历，但提前知道一份好简历长什么样，你就可以**有针对性地积累经历了**。

**一份好简历就这五个部分：**
1. 📋 基本信息：名字、电话、邮箱就够了
2. 🎓 教育背景：学校、专业、GPA（不错就写上）、相关课程
3. 💼 经历：实习/项目/比赛，这是简历的「灵魂」
4. 🛠️ 技能：会什么语言、工具、框架，诚实写
5. 🏆 获奖/证书：有就写，没有也不影响

**现在就能做的事：**
- 好好做课程项目，做完认真记录你做了什么、怎么做的
- 去 GitHub 上找开源项目，哪怕修个小 bug 也是经历
- 参加比赛，不管名次，过程就是素材
- 写技术博客，记录你学的东西

**💡 记住一个黄金法则：** 描述经历用「做了什么事 + 取得了什么成果」，用数据说话！比如「优化了页面加载速度，从3秒降到0.5秒」比「优化了性能」强一百倍。

需要我帮你规划怎么积累经历吗？`;
    }
    return `📄 **简历怎么写才能让人眼前一亮？**

**✍️ 最重要的技巧：STAR 法则**

> **S** — 什么背景下做的？
> **T** — 要解决什么问题？
> **A** — 你具体做了什么？（重点！）
> **R** — 取得了什么结果？（用数据！）

**举个栗子：**
- ❌ "负责了用户系统的开发" — 太模糊了
- ✅ "设计并实现了用户系统微服务架构，支撑日均100万+活跃用户，接口响应时间从500ms优化到50ms" — 有场景、有动作、有数据！

**📋 简历自检清单：**
- 一页纸就好（应届生别超过一页）
- 经历按时间倒序，最近的在最前面
- 和岗位最相关的经历放最显眼的位置
- 每段经历都有数据量化
- 放上 GitHub / 博客 / 作品集链接
- 没有错别字，排版一致

**🚫 新人常踩的坑：**
- "吃苦耐劳、性格开朗" 这种自我评价基本没人看
- 堆一堆跟岗位无关的经历
- "参与""协助"这种词太多 → 你到底做了什么？说清楚！

需要我帮你诊断一下简历吗？直接发内容给我，我给你打分+改进建议！`;
  },

  career_plan: (grade) => {
    const plans: Record<GradeLevel, string> = {
      freshman: `🌱 **大一的你，最重要的就是「探索」**

别着急定方向，大一就是用来试错的~

| 学期 | 重点 | 具体干点啥 |
|------|------|-----------|
| 大一上 | 适应节奏 | 好好上基础课，高数、编程入门别落下 |
| 大一下 | 到处看看 | 参加技术社团、了解互联网行业、多跟学长学姐聊 |
| 暑假 | 小试牛刀 | 做个小项目、学一门编程语言 |

**💡 小建议：**
- 不用急着决定以后做什么，多尝试多体验
- 培养自学习惯，大学没人逼你学了
- 关注一下行业动态，有个基本认知就行

想聊聊你对什么方向感兴趣吗？`,

      sophomore: `🌿 **大二了，该开始收一收方向了**

这一年关键是「选定方向 + 积累项目」

| 学期 | 重点 | 具体干点啥 |
|------|------|-----------|
| 大二上 | 锁定方向 | 确定1-2个目标岗位，别太分散 |
| 大二下 | 做项目 | 完成2-3个有质量的项目，不能只是课程作业 |
| 暑假 | 提升技能 | 参与开源、刷题、学框架 |

**💡 小建议：**
- 至少做完2个完整项目（前后端/App/数据分析都行）
- 开始系统刷算法题，别等到大三再突击
- 尝试找日常实习或参加企业比赛

你对哪个方向感兴趣？我帮你细化学习路线！`,

      junior: `🌳 **大三了，这是最关键的一年！**

这一年的核心：**实习冲刺 + 全面准备**

| 时间节点 | 重点 | 具体干点啥 |
|----------|------|-----------|
| 大三上 | 能力储备 | 打磨简历、刷题、把项目经历梳理清楚 |
| 寒假 | 投递准备 | 关注招聘信息、找人模拟面试 |
| 3-5月 | 暑期实习 | 投递腾讯等大厂，这是最重要的窗口 |
| 暑假 | 全力以赴 | 好好实习，争取转正！ |

**💡 小建议：**
- 简历9月份就该开始准备了，别拖
- 多跟学长学姐聊，了解真实面试情况
- 腾讯暑期实习转正率很高，一定要重视！

需要我帮你模拟面试吗？`,

      senior: `🎯 **大四/研究生，最后一战！**

这一年的核心：**求职决胜 + 职场启航**

| 时间节点 | 重点 | 具体干点啥 |
|----------|------|-----------|
| 7-8月 | 秋招准备 | 完善简历、系统刷题、模拟面试 |
| 9-10月 | 秋招冲刺 | 密集投递、参加笔试面试 |
| 11-12月 | 选Offer | 综合评估、签约 |
| 次年3-4月 | 春招补录 | 如果还没上岸，这是最后的机会 |

**💡 小建议：**
- 秋招是规模最大、机会最多的时候，千万别错过
- 尽量多拿几个Offer做对比
- 提前打听各团队的实际情况

需要我帮你分析Offer选择吗？`,
    };
    return plans[grade] || plans.freshman;
  },

  internship: (grade) => {
    if (grade === 'freshman' || grade === 'sophomore') {
      return `🔍 **实习是什么？提前了解一下~**

虽然实习对你来说还有点早，但知道个大概没坏处：

**腾讯的实习分几种：**
- **暑期实习**（每年3-5月申请）：针对大三/研二的同学，转正率很高！实习完直接答辩转正，不用再走秋招
- **日常实习**（全年都有）：时间比较灵活，竞争也小一点
- **犀牛鸟专项**：给技术大牛准备的，要求比较高

**现在能做什么准备：**
- 好好做项目，课程项目、个人项目、开源贡献都算
- 把专业课基础打牢，后面会轻松很多
- 有机会参加比赛（ACM、Kaggle 这种），经历就是简历素材

等你有了一些积累，找实习就是水到渠成的事！`;
    }
    return `🔥 **找实习，看这一篇就够了**

**腾讯暑期实习关键时间线：**
\`\`\`
3月初 → 网申开始（早点投！）
3-4月 → 笔试+面试（最忙的两个月）
5月 → 发Offer
7-9月 → 暑期实习（表现好直接转正！）
9月 → 答辩/转正
\`\`\`

**📋 申请前要准备好的事：**
- 简历至少要改个3版，别第一版就投出去
- LeetCode Hot 100 要刷完，这是基本功
- 每个项目经历都要能讲清楚，用 STAR 法则
- 了解你要投的部门是做什么的
- 准备1-2个反问面试官的问题

**💡 提高通过率的几个小技巧：**
- 尽早投！第一批面试名额最多，越往后越卷
- 找个内推码，能避免简历石沉大海
- 面试时别装，真诚+好学最加分
- 实习期间主动揽活，转正机会大很多

需要我帮你梳理具体的投递策略吗？`;
  },

  skill_dev: (_grade, message) => {
    const skillMap: Record<string, string> = {
      '后端': `🖥️ **后端开发怎么学？一条靠谱的路线**

1. **先选一门语言吃透**：Go（腾讯主流）/ C++ / Java，选一个深入
2. **数据结构与算法**：LeetCode 系统刷题，面试必考
3. **计算机网络**：TCP/IP、HTTP/HTTPS、DNS 这些都要懂
4. **操作系统**：进程线程、内存管理、文件系统
5. **数据库**：MySQL + Redis，工作中天天用
6. **系统设计**：分布式基础、微服务
7. **做个完整的后端项目**：把学的串起来

**推荐资源：**
- 书：《TCP/IP详解》《高性能MySQL》《设计数据密集型应用》
- 课程：MIT 6.824 分布式系统，有点难但值得啃`,
      '前端': `🎨 **前端开发学习路线**

1. **基础三件套**：HTML5、CSS3、JavaScript(ES6+)，这仨必须熟
2. **框架**：React（腾讯主流）+ TypeScript，现在前端标配
3. **状态管理**：Redux / Zustand
4. **构建工具**：Webpack / Vite，至少会用
5. **Node.js**：Express / NestJS，做全栈更吃香
6. **工程化**：CI/CD、Docker、监控，加分项

**推荐资源：**
- React 官方文档写得很棒，直接看
- 做一个完整的前后端项目，实战出真知`,
      'AI/算法': `🤖 **AI/算法方向怎么入行？**

1. **数学基础**：线性代数、概率论、最优化，绕不过去
2. **机器学习**：吴恩达 Coursera 课程，入门首选
3. **深度学习**：CNN、RNN、Transformer，一个一个啃
4. **选个方向专精**：NLP/CV/推荐/大模型，别啥都学
5. **工程能力**：Python、PyTorch、分布式训练

**推荐资源：**
- 课程：CS229、CS231n、CS224n
- 论文：精读经典论文 + 关注顶会最新
- Kaggle 拿牌是重要加分项`,
      '产品': `📱 **产品经理怎么入门？**

1. **产品思维**：用户研究、需求分析、竞品分析
2. **数据分析**：SQL 要会写，Excel 数据透视表是基本功
3. **原型设计**：Figma / Axure
4. **项目管理**：敏捷开发、OKR
5. **行业认知**：每天深度用一个产品，养成拆解习惯

**推荐资源：**
- 书：《启示录》《用户体验要素》必读
- 实践：写产品分析报告，拆解热门产品
- 比赛：腾讯产品大赛等，拿奖很加分`,
      '设计': `🎨 **设计师成长路线**

1. **设计基础**：色彩、排版、构图，审美要在线
2. **工具**：Figma、Sketch、Adobe系列，熟能生巧
3. **交互设计**：信息架构、交互原型
4. **用户研究**：用户访谈、可用性测试
5. **设计系统**：组件化、设计规范

**推荐资源：**
- 平台：Dribbble、Behance 找灵感
- 书：《About Face》《设计心理学》
- 实践：做 Redesign 项目积累作品集`,
      '安全': `🔒 **网络安全学习路线**

1. **编程基础**：Python（脚本自动化）+ C语言（理解底层），两者都要会
2. **网络协议**：TCP/IP协议栈必须吃透，HTTP/DNS/DHCP 细节要清楚
3. **操作系统**：Linux必须熟练，进程/内存/文件系统原理
4. **Web安全**：OWASP Top 10、SQL注入、XSS、CSRF、SSRF
5. **二进制安全**：汇编、逆向工程(IDA/Ghidra)、漏洞利用
6. **密码学**：对称/非对称加密、哈希、数字签名
7. **CTF竞赛**：从新手题开始，逐步打PWN/RE/Web方向

**推荐资源：**
- 平台：CTFtime、Bugcrowd、HackerOne
- 书：《白帽子讲Web安全》《0day安全》
- 认证：OSCP（渗透）、CISSP（管理）`,
      '游戏开发': `🎮 **游戏开发学习路线**

1. **编程语言**：C++是游戏行业标配，C#如果走Unity路线
2. **数学基础**：线性代数（3D变换）、物理（碰撞检测）
3. **图形学**：渲染管线、Shader编程(HLSL/GLSL)、PBR
4. **引擎选择**：Unreal(C++) 偏3A / Unity(C#) 偏手游和独立
5. **游戏架构**：ECS模式、游戏循环、资源管理
6. **网络同步**：帧同步 vs 状态同步、延迟补偿
7. **完整项目**：参加Game Jam，48小时做一款游戏

**推荐资源：**
- 书：《Game Engine Architecture》《Real-Time Rendering》
- 教程：LearnOpenGL、GDC Vault
- 社区：indienova、知乎游戏开发话题`,
      '电商': `🛒 **电商方向学习路线**

1. **电商基础认知**：了解电商交易全链路(商品→订单→支付→物流→售后)
2. **数据分析**：SQL必会，GMV/转化率/客单价等指标要懂
3. **产品思维**：用户增长、漏斗分析、AB实验
4. **运营能力**：活动策划、商家管理、直播电商玩法
5. **供应链基础**：库存管理、WMS/TMS系统、需求预测

**推荐资源：**
- 书：《电商产品经理》《计算广告》
- 实践：开个微信小店体验全流程
- 关注：阿里/京东/拼多多财报和行业分析`,
    };
    let bestMatch = '';
    for (const key of Object.keys(skillMap)) {
      if (message.includes(key)) { bestMatch = key; break; }
    }
    if (bestMatch) return skillMap[bestMatch];
    return `📚 **技能提升，从哪儿开始？**

根据你现在的情况，我建议重点搞这几块：

**硬技能：**
- 编程语言（根据你想去的岗位选）
- 数据结构与算法（刷题刷起来）
- 项目实战经验（最重要！）

**软技能：**
- 沟通表达能力（面试很关键）
- 团队协作能力
- 解决问题的能力

现在我们有16大行业方向、65+细分岗位供你探索！
你可以告诉我你想发展的具体方向（后端/前端/AI/安全/游戏/产品/设计/电商），我给你定制一条学习路线！`;
  },

  industry_overview: () => `🌐 **互联网行业全景图——腾讯16大赛道一览**

**🔧 技术类赛道：**

| 赛道 | 核心业务 | 适合专业 | 热度 |
|------|---------|---------|------|
| 🤖 人工智能 | 混元大模型/AI Lab | 计算机/数学/统计 | 🔥🔥🔥 |
| ☁️ 云计算 | 腾讯云/TEG | 计算机/软件/网络 | 📈📈 |
| 🎮 游戏 | 天美/光子工作室 | 计算机/美术/数学 | 🌍🌍 |
| 🔒 网络安全 | 腾讯安全/科恩实验室 | 信息安全/计算机 | 📈 |

**📱 产品与运营类：**

| 赛道 | 核心业务 | 适合专业 | 热度 |
|------|---------|---------|------|
| 💬 社交平台 | 微信/QQ | 不限专业 | 🏗️🏗️ |
| 🛒 电商与零售 | 智慧零售/微信小店 | 电商/市场营销 | 🔥📈 |
| 📢 广告与营销 | 腾讯广告/AMS | 市场营销/数据 | 📊 |

**💼 金融与企业服务：**

| 赛道 | 核心业务 | 适合专业 | 热度 |
|------|---------|---------|------|
| 💰 金融科技 | 微信支付/FiT | 金融/计算机/数学 | 📊📊 |
| 🏢 企业服务 | 企业微信/腾讯会议 | 计算机/管理 | 📈📈 |

**🎬 内容与教育：**

| 赛道 | 核心业务 | 适合专业 | 热度 |
|------|---------|---------|------|
| 🎬 数字内容 | 腾讯视频/音乐/阅文 | 传媒/文学/设计 | 🎯 |
| 📚 在线教育 | 腾讯课堂/腾讯教育 | 教育/计算机 | 📈 |

**🔬 前沿科技：**

| 赛道 | 核心业务 | 适合专业 | 热度 |
|------|---------|---------|------|
| 📡 物联网 | 腾讯云IoT/微信硬件 | 电子/通信/计算机 | 📈 |
| ❤️ 医疗健康 | 腾讯健康/觅影 | 医学/生物/计算机 | 🔥 |
| 🚗 智慧出行 | 自动驾驶/腾讯地图 | 车辆/计算机/GIS | 🔥 |

**🎨 设计与其他：**

| 赛道 | 核心业务 | 适合专业 | 热度 |
|------|---------|---------|------|
| 🎨 设计 | CDC设计中心 | 设计/心理学/HCI | 🎯 |
| 👔 职能管理 | HR/财务/法务 | 管理/财务/法学 | 📊 |

**💡 选赛道建议：**
- **计算机/软件** → AI、云计算、游戏、安全、企业服务都可以
- **数学/统计** → AI算法、金融科技风控、广告算法
- **设计/艺术** → 游戏美术、交互设计、动效设计
- **经管/市场** → 产品经理、电商运营、广告运营
- **医学/生物** → 医疗AI、健康数据分析
- **法学** → 法务、版权运营、隐私合规
- **文史哲/不限专业** → 产品经理、内容运营、人力资源

告诉我对哪个赛道感兴趣？我把里面的具体岗位和成长路线拆给你看！`,

  offer_choice: () => `⚖️ **多个Offer怎么选？教你一套方法**

别凭感觉选，从这四个维度系统评估：

**🏢 业务维度：**
- 核心业务 vs 边缘业务（核心业务成长快很多）
- 业务早期 vs 成熟期（早期风险大但机会多）

**📈 成长维度：**
- 技术栈主流吗？前沿吗？
- Mentor靠谱吗？团队氛围怎么样？
- 晋升通道清晰不清晰？

**💰 待遇维度：**
- 现金部分：base + 年终 + 签字费
- 股票/期权：长期价值
- 福利：房补、餐补这些也别忽略

**📍 城市/生活：**
- 生活成本（深圳 vs 北京 vs 上海差很多）
- 离家的距离
- 城市本身的发展前景

**💡 一个简单的决策方法：**
1. 先列出你最看重的3个因素，排个序
2. 给每个Offer在这几个因素上打分
3. 找前辈/朋友讨论，避免自己钻牛角尖

需要我帮你具体分析某个选择吗？`,

  workplace_transition: () => `🚀 **从学校到职场，怎么平稳过渡？**

**入职前1个月：**
- 提前了解一下团队用啥技术栈，有针对性补一补
- 准备好入职材料（证件、银行卡这些）
- 安排好住宿（深圳租房的话提前了解行情）

**入职第1周：**
- 熟悉开发环境和流程
- 主动认识团队成员，别害羞
- 阅读团队文档和代码库

**入职第1个月：**
- 完成新人培训
- 接手第一个小任务
- 跟Mentor建立定期沟通的习惯

**💡 新人最容易踩的坑：**
- ❌ 不敢问问题 → ✅ 先自己搜一下，带着思考去问
- ❌ 想证明自己，活揽太多 → ✅ 先保证质量，再提升数量
- ❌ 只顾埋头写代码 → ✅ 多沟通、多对齐、多同步

**🌟 快速成长的关键：**
- 主动承担有挑战的任务
- 把每件小事做好，建立信任
- 保持学习心态，职场是一个全新的开始！

祝你职场顺利！还有什么担心的吗？`,



  general: (grade) => {
    const tips: Record<GradeLevel, string> = {
      freshman: `💬 嘿，很高兴你对这个话题感兴趣！

作为大一新生，**多探索、多尝试**就是最好的状态~ 我建议你：

1. **多了解** — 去行业百科里看看不同方向都在干嘛
2. **多提问** — 任何问题都可以丢给我，不用不好意思
3. **多体验** — 参加社团、听讲座、做小项目，找到你喜欢的方向

你可以告诉我你目前对什么最感兴趣，或者直接问更具体的问题，比如：
- "腾讯都有哪些业务？"
- "互联网行业有哪些岗位？"
- "大学四年该怎么规划？"`,
      sophomore: `💬 好问题！大二的你已经到了需要**开始聚焦**的阶段了。

我建议你：
1. **确定方向** — 结合专业和兴趣，锁定1-2个目标岗位
2. **做项目** — 开始做有质量的项目，别光上课
3. **储备技能** — 系统学习目标岗位需要的技能栈

你可以问我更具体的问题，比如：
- "想做产品经理需要学什么？"
- "技术岗的技能栈有哪些？"
- "怎么找到第一个实习？"`,
      junior: `💬 大三了，时间确实紧，但机会也多！

现在的核心任务就是**实习 + 准备**：
1. **打磨简历** — 用 STAR 法则包装项目经历
2. **准备面试** — 算法、项目、基础，三手都要抓
3. **了解鹅厂** — 研究目标部门和岗位

你可以问我：
- "腾讯面试流程是怎样的？"
- "简历应该怎么写？"
- "暑期实习怎么准备？"`,
      senior: `💬 最后冲刺阶段，每一步都很关键！

**当下最重要的事：**
1. **把握秋招** — 这是规模最大、机会最多的窗口
2. **系统准备** — 笔试面试全面覆盖
3. **信息对齐** — 了解各团队真实情况

你可以问我：
- "秋招时间线和策略？"
- "技术面如何准备？"
- "多个Offer怎么选？"`,
    };
    return tips[grade] || tips.freshman;
  },

  // ── 社交互动模板 ──

  greeting: (grade) => {
    const gradeGreeting: Record<GradeLevel, string> = {
      freshman: `👋 **你好呀！大一的小伙伴~**

欢迎来到职业探索的世界！我是你的专属职业规划助手，专门帮你了解互联网行业、规划大学成长路线。

现在这个阶段，最重要的是**多看看、多了解**，不用急着定方向。你可以随时问我：
- 🏢 腾讯是一家什么样的公司？
- 💼 互联网行业有哪些岗位？
- 📚 大一开始要怎么准备？

有什么想聊的，尽管开口！😊`,
      sophomore: `👋 **你好！大二正是关键时期~**

我是你的职业规划助手，帮你在这个阶段**找准方向、积累实力**。大二开始，你已经有了一些基础，可以更有针对性地准备了。

我可以帮你：
- 🎯 分析不同岗位需要什么能力
- 📝 规划技能学习路线
- 🔍 了解实习是怎么回事

想从哪儿开始聊？`,
      junior: `👋 **嗨！大三的朋友~**

你现在应该处于最忙碌也最关键的一年。我是你的职业规划助手，专门帮你搞定**实习申请、面试准备、简历优化**这些事。

时间很宝贵，直接告诉我你最关心什么：
- 🔥 暑期实习怎么准备？
- 📄 简历怎么写才出彩？
- 🎤 面试流程是怎样的？

我随时在线，陪你一起冲刺！💪`,
      senior: `👋 **你好！最后冲刺阶段，加油！**

我是你的职业规划助手，陪你走完**秋招/春招**这段路。Offer选择、薪资谈判、职场过渡…这些我都熟。

直接告诉我你需要什么帮助：
- ⚖️ 多个Offer怎么选？
- 🚀 入职前要准备什么？
- 💰 薪资怎么谈？

别担心，一起搞定！🎯`,
    };
    return gradeGreeting[grade] || gradeGreeting.freshman;
  },

  thanks: () => `😊 **不客气！很高兴能帮到你~**

如果你还有其他问题，随时来找我。不管是职业规划、面试准备、还是想了解一下行业动态，我都在这里。

加油，你一定可以的！💪`,

  emotion: (_grade: GradeLevel, message: string) => {
    const lower = message.toLowerCase();

    // 负面情绪 → 共情 + 引导
    if (/(难过|伤心|焦虑|烦躁|迷茫|困惑|紧张|压力|崩溃|累|烦|绝望|无助)/.test(lower)) {
      if (/焦虑|紧张|压力/.test(lower)) {
        return `😌 **我理解你的感受，焦虑和压力是每个人都会经历的。**

面对不确定性时感到焦虑是很正常的。但你知道吗？适度的焦虑其实是最好的成长催化剂——它说明你在乎这件事。

**试试这几个方法：**
1. 🧩 **把大问题拆小** — 别想着"我要搞定整个秋招"，先想"今天刷3道题"
2. 📋 **写下来** — 把担心的事情列出来，一个一个看，很多其实没那么可怕
3. 💬 **说出来** — 跟朋友、学长学姐聊聊，你会发现大家都差不多
4. 🏃 **动起来** — 运动、散步，让身体帮你释放压力

**换个角度想：** 你现在焦虑，说明你已经开始认真准备了，这已经比很多人强了！

有什么具体让你担心的吗？我帮你分析分析~`;
      }
      if (/迷茫|困惑|不知道/.test(lower)) {
        return `🤔 **迷茫是很正常的，每个人都会经历这个阶段。**

你不知道方向在哪里，恰恰说明你在认真思考自己的未来。那些从不迷茫的人，可能根本没想过这个问题。

**不如这样：**
1. 🔍 **先排除不喜欢的** — 有时候知道自己不要什么，比知道自己要什么更容易
2. 🎯 **从兴趣出发** — 你平时喜欢做什么？喜欢琢磨技术还是喜欢跟人打交道？
3. 📊 **了解一下各方向** — 我可以给你介绍技术/产品/设计/运营各个方向都在干嘛
4. 🧪 **小步试错** — 不用一下子决定一辈子，先做一个项目、参加一个比赛试试水

你想了解哪个方向？我帮你详细拆解~`;
      }
      if (/难过|伤心|崩溃/.test(lower)) {
        return `🤗 **抱抱你~ 有时候就是会莫名其妙地难过，这完全没关系。**

每个人都会有情绪低落的时候，这是非常正常的。给自己一点时间，不用强迫自己马上好起来。

**想聊聊的话：**
- 可以跟我说说发生了什么，我会认真听
- 或者我们换个话题，聊点轻松的？
- 也可以就安静待一会儿，我在这里陪着你

记住：难过的时候你并不孤单。💙`;
      }
      return `💙 **我听到了你的感受。**

不管是什么让你感到不舒服，都请记住：这种感觉是暂时的，它不会永远持续下去。

如果你愿意，可以跟我多聊聊。或者我们可以换个话题，看看怎么让你的职业发展更顺利一些，有时候专注在一件有意义的事情上，心情也会好起来。

我在这里陪着你~`;
    }

    // 正面情绪 → 共鸣 + 鼓励
    if (/(开心|高兴|快乐|激动|太棒|好开心)/.test(lower)) {
      return `🎉 **看到你开心我也跟着高兴！**

好心情是最好的生产力~ 趁状态好，要不要聊聊职业规划？有时候在心情好的时候做决定、定目标，效果特别好！

当然，也可以就随便聊聊，分享一下为什么这么开心？我很愿意听~`;
    }

    // 默认情绪回应
    return `💬 **感受到了你的心情~**

不管现在是什么状态，我都在这儿。如果你想聊聊职业发展、行业动态，或者只是想找个人说说话，我随时都在。

有什么想聊的吗？`;
  },

  small_talk: () => {
    const responses = [
      `😄 **哈哈，闲聊时间~**

虽然我的专长是职业规划和互联网行业，但随便聊聊也很开心！

不过要是你想聊聊正事，我随时可以切换模式：
- 🏢 想了解腾讯的业务和岗位？
- 📝 需要简历和面试方面的建议？
- 🗺️ 想规划一下大学四年的成长路线？

你想聊什么都可以~`,

      `💬 **聊天模式开启！**

放松聊聊天挺好的~ 不过说真的，如果你对互联网行业、职业发展有什么好奇的，我正好是这方面的"专家"哦！

比如你可以问我：
- "腾讯有哪些好玩的业务？"
- "怎么找到第一份实习？"
- "面试一般问什么问题？"

当然，继续闲聊也完全OK！`,

      `☕ **来，聊五块钱的~**

大学生活除了学习，偶尔放松一下也很重要。不过如果你在放松之余想了解一下未来的职业方向，我也很乐意帮你梳理梳理。

最近有在想以后做什么吗？或者有什么特别感兴趣的领域？`,
    ];
    return responses[Math.floor(Math.random() * responses.length)];
  },

  self_intro: () => `🤖 **让我正式介绍一下自己！**

我是你的 **专属职业规划助手**，专注于帮你搞定互联网行业的求职和成长。

**🌟 我能帮你做什么：**

| 能力 | 说明 |
|------|------|
| 🏢 企业解读 | 深入了解腾讯等大厂的业务、部门、文化 |
| 💼 岗位分析 | 技术/产品/设计/运营…各岗位做什么、需要什么 |
| 📝 简历优化 | 从结构到用词，帮你打造亮眼的简历 |
| 🎤 面试备战 | 模拟面试、流程解析、高频题目 |
| 🗺️ 成长规划 | 大学四年/研究生的完整时间线和行动指南 |
| 📊 行业洞察 | AI、云计算、游戏…各赛道的前景分析 |
| ⚖️ Offer选择 | 多维度评估帮你做出最优决策 |
| 🚀 职场过渡 | 从学生到职场人的平滑过渡指南 |

**💡 使用方式很简单：** 直接跟我说你想了解什么就行！

比如试试这些：
- "腾讯有哪些部门？"
- "帮我模拟面试"
- "简历怎么写？"
- "大二应该怎么规划？"`,
};

// ============================================================
// 主回复生成函数 - 增强推理链
// ============================================================

export function generateResponse(
  message: string,
  intent: IntentResult,
  grade: GradeLevel,
  history: ChatMessage[]
): string {
  // 构建推理链前缀
  const buildReasoningHeader = (steps: string[]): string => {
    if (steps.length === 0) return '';
    return `<div class="ai-reasoning-chain"><span class="ai-reasoning-label">🧠 推理链：</span>${steps.join(' → ')}</div>\n\n`;
  };

  // ── 智能回复路由：按语义层级优先处理 ──

  // 1. 社交层：问候、感谢、情绪、闲聊
  if (intent.semanticLayer === 'social') {
    // 共情增强：负面情绪优先给予情感支持
    if (intent.needsEmpathy && intent.category === 'emotion') {
      const chain = ['识别情绪信号', '分析情感极性', '匹配共情策略', '构建支持性回应', '温和引导职业话题'];
      return `${buildReasoningHeader(chain)}${responseTemplates.emotion(grade, message)}`;
    }

    // 社交回复简洁模式：短消息 + 高置信度 → 简洁回复
    if (intent.isShortMessage && intent.confidence > 0.5) {
      const generator = responseTemplates[intent.category] || responseTemplates.general;
      const chain = ['识别社交意图', '匹配交互模式', '构建友好回应', '预留话题引导'];
      return `${buildReasoningHeader(chain)}${generator(grade, message)}`;
    }

    const generator = responseTemplates[intent.category] || responseTemplates.general;
    const socialChains: Record<string, string[]> = {
      greeting: ['识别问候模式', '感知用户年级', '个性化问候生成', '话题引导'],
      thanks: ['确认感谢场景', '构建感谢回应', '开放后续话题'],
      small_talk: ['识别闲聊主题', '匹配轻松语调', '自然过渡职业话题'],
    };
    const chain = socialChains[intent.category] || ['理解社交信号', '匹配回应策略', '生成友好回复'];
    return `${buildReasoningHeader(chain)}${generator(grade, message)}`;
  }

  // 2. 身份层：询问AI能力
  if (intent.category === 'self_intro') {
    const chain = ['识别身份询问', '整理能力清单', '构建介绍框架', '引导使用场景'];
    return `${buildReasoningHeader(chain)}${responseTemplates.self_intro(grade, message)}`;
  }

  // 3. 行动层：模拟面试、简历诊断、每日打卡
  if (intent.category === 'mock_interview') {
    const chain = ['识别面试需求', '匹配题库', '设定难度梯度', '准备评分框架'];
    return `${buildReasoningHeader(chain)}🎯 **来模拟面试吧！**

我可以带你练这几种面试：

| 面试类型 | 适合岗位 | 题目数 | 难度 |
|----------|---------|--------|------|
| 💻 技术面 | 技术岗 | 5题 | ⭐⭐⭐ |
| 📱 产品面 | 产品岗 | 5题 | ⭐⭐ |
| 👔 HR面 | 所有岗位 | 5题 | ⭐⭐ |
| 🎲 综合面 | 通用 | 5题 | ⭐⭐⭐ |

你想练哪种？直接回复「技术面」「产品面」「HR面」或「综合面」就行！`;
  }

  if (intent.category === 'resume_review') {
    const chain = ['扫描简历结构', '内容深度分析', '用词专业度评估', '亮点与差距分析', '生成诊断报告'];
    return `${buildReasoningHeader(chain)}📋 **简历诊断来啦~**

把你的简历内容直接粘贴发给我就行（纯文本就好），我会从这几个方面帮你看看：

1. 📐 **结构完整不完整** — 必要板块齐不齐
2. 📝 **内容够不够丰富** — 经历描述到位吗
3. ✍️ **用词专不专业** — 有没有用数据说话
4. ⭐ **亮点突不突出** — STAR 法则用得好不好

准备好了就发简历吧！`;
  }

  if (intent.category === 'daily_checkin') {
    const topic = getDailyTopic(grade);
    const encouragement = getEncouragement(grade);
    const chain = ['确认打卡场景', '筛选思考题目', '预设引导方向', '准备鼓励策略'];
    return `${buildReasoningHeader(chain)}📅 **每日成长打卡**

---

**今日思考题：**

${topic}

---

💬 *说说你的想法吧，我会认真听然后给你反馈~*

${encouragement}`;
  }

  // 4. 智能追问处理 — 增强版
  if (history.length >= 2 && intent.confidence < 0.35) {
    const isShortFollowUp = message.length < 25;
    const followUpIndicators = ['为什么', '怎么', '还有', '然后', '比如', '举例', '具体', '详细', '展开', '继续说', '能再', '多说', '深入'];
    if (isShortFollowUp && followUpIndicators.some(i => message.includes(i))) {
      const lastUserMsg = [...history].reverse().find(m => m.role === 'user');
      if (lastUserMsg) {
        const lastIntent = detectIntent(lastUserMsg.content, [], grade);
        if (lastIntent.category !== 'general' && lastIntent.semanticLayer !== 'social') {
          const generator = responseTemplates[lastIntent.category] || responseTemplates.general;
          const chain = ['理解追问意图', '关联上轮对话', '检索补充信息', '组织深化回复'];
          return `${buildReasoningHeader(chain)}${generator(grade, message)}\n\n---\n💡 *还有其他想了解的吗？尽管问我！*`;
        }
      }
    }
  }

  // 5. 低置信度回退 — 智能兜底
  if (intent.confidence < 0.15 && intent.category === 'general') {
    // 检查备选意图是否有更合理的
    if (intent.alternativeCategories && intent.alternativeCategories.length > 0) {
      const bestAlt = intent.alternativeCategories[0];
      if (bestAlt.confidence > 0.2) {
        const generator = responseTemplates[bestAlt.category] || responseTemplates.general;
        const chain = ['置信度校准', '备选意图激活', '生成最优回复'];
        return `${buildReasoningHeader(chain)}${generator(grade, message)}`;
      }
    }
    // 真的无法识别 → 友好引导
    const chain = ['语义分析未果', '激活通用引导', '提供话题建议'];
    return `${buildReasoningHeader(chain)}💬 **我还在学习中，这个问题我需要再琢磨一下~**

不过别担心，你可以试试问我这些我比较擅长的话题：

- 🏢 "腾讯有哪些部门？"
- 💼 "互联网行业有哪些岗位？"
- 🎤 "帮我模拟面试"
- 📝 "简历应该怎么写？"
- 🗺️ "大学四年怎么规划？"

也可以直接告诉我你目前在读大几，我会给你更精准的建议！`;
  }

  // 6. 知识层：职业相关回复
  const generator = responseTemplates[intent.category] || responseTemplates.general;
  const baseResponse = generator(grade, message);

  // 为有深度意图的回复添加推理链
  const chains: Record<string, string[]> = {
    company_intro: ['调取企业数据', '分析用户阶段', '建立关联匹配', '评估竞争力', '输出定制建议'],
    job_info: ['解析岗位关键词', '梳理岗位画像', '能力匹配分析', '发展前景推演', '生成岗位报告'],
    interview_prep: ['梳理面试流程', '分析考察重点', '自我评估定位', '制定备考策略', '输出备考方案'],
    resume_help: ['了解简历结构', '分析用户现状', 'STAR法则应用', '数据包装技巧', '输出简历指南'],
    career_plan: ['定位当前阶段', '目标岗位画像', '差距分析', '时间线规划', '输出规划报告'],
    internship: ['实习市场分析', '目标匹配', '申请准备清单', '内推策略', '输出实习攻略'],
    skill_dev: ['方向确认', '技能树拆解', '难度梯度设计', '资源筛选', '输出学习路线'],
    industry_overview: ['绘制行业版图', '趋势分析', '机会识别', '风险评估', '输出行业洞察'],
    offer_choice: ['建立评估框架', '多维度数据收集', '加权打分', '长期推演', '输出决策报告'],
    workplace_transition: ['身份转换分析', '入职准备清单', '人际关系策略', '避坑指南', '输出入职手册'],
  };

  if (chains[intent.category]) {
    return `${buildReasoningHeader(chains[intent.category])}${baseResponse}`;
  }

  return baseResponse;
}

// ============================================================
// 流式输出
// ============================================================

export async function* streamResponse(fullText: string, chunkSize = 4, delayMs = 25) {
  let displayed = '';
  for (let i = 0; i < fullText.length; i += chunkSize) {
    const chunk = fullText.slice(i, i + chunkSize);
    displayed += chunk;
    yield displayed;
    await new Promise(resolve => setTimeout(resolve, delayMs + Math.random() * 20));
  }
  return displayed;
}

// ============================================================
// 智能快捷问题
// ============================================================

const followUpSuggestions: Record<string, string[]> = {
  company_intro: ['腾讯的AI业务有哪些？', '哪个事业群最适合新人成长？', '腾讯的工作文化是怎样的？'],
  job_info: ['技术岗需要学什么编程语言？', '产品经理的日常工作是什么？', 'AI算法工程师需要什么背景？', '游戏策划和产品经理有什么区别？', '这些岗位对专业有要求吗？'],
  interview_prep: ['能帮我模拟面试吗？', 'HR面一般问什么？', '面试中有哪些雷区要避开？'],
  resume_help: ['帮我诊断一下简历？', '没有实习经历简历怎么写？', '项目经历怎么包装？'],
  career_plan: ['推荐哪些学习资源？', '如何平衡学习和项目？', '什么时候开始找实习合适？'],
  internship: ['暑期实习转正率高吗？', '如何写实习申请？', '实习期间要注意什么？'],
  skill_dev: ['推荐哪些学习资源？', '需要学到什么程度才够？', '如何高效刷题？'],
  industry_overview: ['AI行业现在发展如何？', '游戏行业需要什么技能？', '云计算方向有前景吗？', '电商和金融科技哪个更适合新人？'],
  offer_choice: ['核心部门和边缘部门怎么选？', '薪资怎么谈？', '要不要考虑工作地点？'],
  workplace_transition: ['入职第一天要注意什么？', '新人如何快速融入团队？', '试用期考核标准是什么？'],
  mock_interview: ['开始技术面', '开始产品面', '开始HR面'],
  resume_review: ['好的，我来发简历', '简历诊断的标准是什么？'],
  daily_checkin: ['我来打卡', '看看今天的思考题'],
  greeting: ['腾讯有哪些业务板块？', '校招时间线是怎样的？', '帮我模拟面试'],
  thanks: ['腾讯有哪些部门？', '如何准备面试？', '大学四年怎么规划？'],
  emotion: ['聊聊职业规划？', '帮我分析一下我的方向', '有没有什么建议？'],
  small_talk: ['腾讯有哪些业务？', '校招一般什么时候？', '帮我模拟面试'],
  self_intro: ['腾讯有哪些部门？', '帮我模拟面试', '简历怎么写？'],
  general: ['腾讯有哪些业务板块？', '校招时间线是怎样的？', '帮我模拟面试'],
};

export function getSmartSuggestions(intent: IntentCategory, grade: GradeLevel): string[] {
  const base = followUpSuggestions[intent] || followUpSuggestions.general;
  if (grade === 'freshman' || grade === 'sophomore') {
    return base.filter(s => !s.includes('薪资') && !s.includes('Offer') && !s.includes('入职')).slice(0, 4);
  }
  return base.slice(0, 4);
}

// ============================================================
// 思考过程生成 - 深度推理链
// ============================================================

interface ThinkingStepTemplate {
  label: string;
  detail: string;
  category: ThinkingStep['category'];
  subSteps?: string[];
}

const thinkingTemplates: Record<string, ThinkingStepTemplate[]> = {
  mock_interview: [
    { label: '🎯 识别面试需求', detail: '分析你提到的面试类型和目标岗位，确认考察维度...', category: 'understand',
      subSteps: ['提取面试类型关键词', '匹配对应题库', '确定评分标准'] },
    { label: '📊 分析你的准备水平', detail: '根据你的年级和背景，评估当前阶段最需要强化的能力点...', category: 'analyze',
      subSteps: ['年级匹配度分析', '技能缺口识别', '难度自适应调整'] },
    { label: '🧠 构建面试策略', detail: '设计多轮问答节奏，平衡基础题和深度追问，确保全面评估...', category: 'reason',
      subSteps: ['题目难度梯度设计', '追问策略规划', '时间分配方案'] },
    { label: '📋 准备评分体系', detail: '建立多维度评分框架：逻辑清晰度、专业深度、沟通表达、临场应变...', category: 'plan',
      subSteps: ['评分维度定义', '权重分配', '反馈模板准备'] },
    { label: '✨ 生成开场引导', detail: '组织友好的开场语，让你放松心态，进入面试状态...', category: 'output' },
  ],
  resume_review: [
    { label: '🔍 扫描简历结构', detail: '检查基本信息、教育背景、经历、技能四大板块的完整度...', category: 'understand',
      subSteps: ['板块识别', '完整性检查', '格式规范性评估'] },
    { label: '📝 深度内容分析', detail: '评估经历描述的详细程度，检测STAR法则使用情况和数据量化程度...', category: 'analyze',
      subSteps: ['经历描述质量评分', '数据量化度检测', '关键信息密度分析'] },
    { label: '✍️ 用词专业度评估', detail: '分析动词使用、行业术语准确度、表达精准度...', category: 'analyze',
      subSteps: ['动词力度评估', '术语准确度检查', '冗余表达检测'] },
    { label: '⭐ 亮点提取与差距分析', detail: '识别核心竞争力，对比目标岗位要求找出差距...', category: 'evaluate',
      subSteps: ['核心竞争力识别', '岗位匹配度计算', '提升空间评估'] },
    { label: '📊 综合诊断评分', detail: '四维度加权打分，生成可视化诊断报告...', category: 'evaluate',
      subSteps: ['维度权重计算', '总分合成', '等级评定'] },
    { label: '💡 生成改进方案', detail: '针对薄弱环节给出具体可操作的优化建议，按优先级排序...', category: 'plan',
      subSteps: ['改进点优先级排序', '具体行动建议', '参考范例准备'] },
    { label: '📋 输出诊断报告', detail: '组织完整的诊断报告，包含评分、分析、建议三大部分...', category: 'output' },
  ],
  daily_checkin: [
    { label: '📅 确认打卡场景', detail: '根据你的年级和当前时间节点，匹配最合适的思考主题...', category: 'understand',
      subSteps: ['年级阶段识别', '时间节点分析', '主题相关性匹配'] },
    { label: '🎯 筛选思考题目', detail: '从题库中挑选能引发深度思考的题目，平衡挑战性和可行性...', category: 'analyze',
      subSteps: ['题目难度评估', '与用户背景匹配', '思考价值预判'] },
    { label: '🧠 预设引导方向', detail: '构思可能的回答角度，准备引导性追问...', category: 'reason',
      subSteps: ['多角度思考框架', '引导问题设计', '反馈要点准备'] },
    { label: '💪 准备鼓励策略', detail: '根据你的状态选择恰到好处的鼓励方式...', category: 'plan',
      subSteps: ['鼓励强度匹配', '个性化语句选择', '正向反馈设计'] },
    { label: '✨ 输出打卡内容', detail: '生成完整的每日打卡内容，包含题目、引导和鼓励...', category: 'output' },
  ],
  company_intro: [
    { label: '🏢 调取企业数据', detail: '检索腾讯最新的组织架构、业务板块和战略方向信息...', category: 'understand',
      subSteps: ['组织架构获取', '核心业务梳理', '最新动态更新'] },
    { label: '👤 分析你的阶段', detail: '根据年级确定信息深度和侧重点，大一和大四关注点完全不同...', category: 'analyze',
      subSteps: ['年级信息需求分析', '职业发展阶段匹配', '信息颗粒度调整'] },
    { label: '🔗 建立关联分析', detail: '将你的专业/兴趣方向与腾讯的业务板块做关联匹配...', category: 'reason',
      subSteps: ['专业-业务匹配', '兴趣方向定位', '发展路径推演'] },
    { label: '📊 竞争力评估', detail: '分析进入各事业群的大致门槛和准备方向...', category: 'evaluate',
      subSteps: ['各BG要求分析', '竞争激烈度评估', '准备周期估算'] },
    { label: '💡 给定制化建议', detail: '基于分析结果，给出针对性的了解和准备方向...', category: 'plan',
      subSteps: ['近期行动建议', '中长期规划方向', '信息获取渠道推荐'] },
    { label: '📝 组织输出内容', detail: '将复杂信息结构化呈现，让你一目了然...', category: 'output' },
  ],
  job_info: [
    { label: '🔍 解析岗位关键词', detail: '从你的描述中提取目标岗位的核心要素，确认分析维度...', category: 'understand',
      subSteps: ['岗位关键词提取', '行业分类确认', '分析框架选择'] },
    { label: '📋 梳理岗位画像', detail: '详细分析岗位职责、日常工作、所需能力和成长路径...', category: 'analyze',
      subSteps: ['职责清单分析', '日常工作还原', '能力模型构建'] },
    { label: '🎯 能力匹配分析', detail: '对比你的年级和背景，评估当前能力与岗位要求的差距...', category: 'evaluate',
      subSteps: ['硬技能差距分析', '软实力评估', '经验积累度判断'] },
    { label: '📈 发展前景推演', detail: '分析该岗位的行业趋势、薪资水平和晋升路径...', category: 'reason',
      subSteps: ['行业发展判断', '薪资成长曲线', '职业晋升路径'] },
    { label: '🗺️ 制定准备路线', detail: '根据差距分析，设计分阶段的能力提升计划...', category: 'plan',
      subSteps: ['短期学习计划', '中期项目积累', '长期职业规划'] },
    { label: '✨ 生成岗位报告', detail: '输出结构化的岗位分析报告，含行动建议...', category: 'output' },
  ],
  interview_prep: [
    { label: '📋 梳理面试流程', detail: '回顾从投递到拿Offer的完整流程，确认当前所处阶段...', category: 'understand',
      subSteps: ['流程节点梳理', '当前阶段定位', '时间线预估'] },
    { label: '🎯 分析考察重点', detail: '根据目标岗位类型，拆解各轮面试的考察维度和高频考点...', category: 'analyze',
      subSteps: ['技术面考点分析', '行为面高频题', '系统设计重点'] },
    { label: '📊 自我评估定位', detail: '对照考察标准，评估当前准备水平，找出薄弱环节...', category: 'evaluate',
      subSteps: ['知识储备评估', '项目准备度检查', '沟通表达自评'] },
    { label: '🧠 策略制定', detail: '针对薄弱点设计提升策略，制定面试应答框架...', category: 'reason',
      subSteps: ['薄弱点攻克方案', '答题框架设计', '追问应对策略'] },
    { label: '📅 制定备考计划', detail: '分阶段规划备考节奏，设定里程碑和时间节点...', category: 'plan',
      subSteps: ['每日任务安排', '每周里程碑', '模拟面试排期'] },
    { label: '💪 心态建设', detail: '准备面试心态调整方法，建立自信心态...', category: 'plan',
      subSteps: ['压力管理技巧', '自信建立方法', '面试礼仪提醒'] },
    { label: '✨ 输出备考方案', detail: '生成完整的面试备考指南，可直接执行...', category: 'output' },
  ],
  resume_help: [
    { label: '📄 了解简历结构', detail: '分析优秀简历的标准结构，确定各板块的内容要求...', category: 'understand',
      subSteps: ['标准结构解析', '板块权重分析', '篇幅分配建议'] },
    { label: '🔍 分析你的现状', detail: '评估你当前的经历储备，找出可写入简历的素材...', category: 'analyze',
      subSteps: ['经历盘点', '素材质量评估', '缺失项识别'] },
    { label: '✍️ STAR法则拆解', detail: '教你用STAR法则把普通经历写出亮点...', category: 'reason',
      subSteps: ['情境重构技巧', '任务描述方法', '行动动词库', '结果量化公式'] },
    { label: '📊 数据包装技巧', detail: '如何用数据让你的经历更有说服力，即使没有直接数据也能合理估算...', category: 'reason',
      subSteps: ['数据量化方法', '合理估算技巧', '对比突出法'] },
    { label: '🎨 排版与视觉优化', detail: '简历的视觉呈现也很重要，排版、字体、间距都有讲究...', category: 'plan',
      subSteps: ['排版原则', '字体选择', '视觉层次设计'] },
    { label: '💡 定制改进方案', detail: '基于你的具体情况，给出优先级排序的改进清单...', category: 'plan',
      subSteps: ['改进优先级排序', '具体修改建议', '范例对比展示'] },
    { label: '✨ 输出简历指南', detail: '生成完整的简历优化指南...', category: 'output' },
  ],
  career_plan: [
    { label: '📍 定位当前阶段', detail: '分析你的年级、专业、兴趣，确定职业发展所处的阶段...', category: 'understand',
      subSteps: ['年级阶段识别', '专业方向确认', '兴趣偏好分析'] },
    { label: '🎯 目标岗位画像', detail: '结合你的特点，推荐匹配的岗位方向并建立画像...', category: 'analyze',
      subSteps: ['岗位匹配度计算', '行业前景分析', '个人适配度评估'] },
    { label: '📊 差距分析', detail: '对比目标岗位要求和当前能力水平，量化差距...', category: 'evaluate',
      subSteps: ['硬技能差距', '项目经验差距', '软实力差距'] },
    { label: '🗺️ 时间线规划', detail: '从现在到拿Offer，绘制详细的时间节点路线图...', category: 'plan',
      subSteps: ['学期计划制定', '寒暑假安排', '关键节点标注'] },
    { label: '📋 行动计划拆解', detail: '把大目标拆成每月、每周可执行的小任务...', category: 'plan',
      subSteps: ['月度目标设定', '周任务分解', '每日行动清单'] },
    { label: '⚠️ 风险预判', detail: '识别可能的障碍和风险，提前准备应对方案...', category: 'evaluate',
      subSteps: ['常见障碍识别', '备选方案设计', '弹性调整策略'] },
    { label: '✨ 输出规划报告', detail: '生成完整的职业规划报告，含时间线和行动清单...', category: 'output' },
  ],
  internship: [
    { label: '🔍 实习市场分析', detail: '了解当前实习市场的供需情况，不同时间段的竞争程度...', category: 'understand',
      subSteps: ['实习类型梳理', '时间窗口分析', '竞争态势评估'] },
    { label: '🎯 目标匹配', detail: '根据你的方向和年级，匹配最合适的实习类型和部门...', category: 'analyze',
      subSteps: ['方向-部门匹配', '难度梯度评估', '成功率预估'] },
    { label: '📋 申请准备清单', detail: '从简历到面试，拆解完整的申请准备事项...', category: 'plan',
      subSteps: ['简历优化要点', '作品集准备', '面试模拟安排'] },
    { label: '🔗 内推策略', detail: '如何有效利用内推渠道，提高简历通过率...', category: 'reason',
      subSteps: ['内推渠道分析', '校友网络利用', 'LinkedIn策略'] },
    { label: '⏰ 时间规划', detail: '制定详细的申请时间表，不错过任何关键节点...', category: 'plan',
      subSteps: ['申请日历制定', '笔试准备排期', '面试时间协调'] },
    { label: '✨ 输出实习攻略', detail: '生成完整的实习申请攻略...', category: 'output' },
  ],
  skill_dev: [
    { label: '🎯 方向确认', detail: '分析你感兴趣的技术方向，确认学习路径的起点和终点...', category: 'understand',
      subSteps: ['兴趣方向识别', '市场需求验证', '学习路径选择'] },
    { label: '🧩 技能树拆解', detail: '把大目标拆解成具体的技术点和知识点，建立学习地图...', category: 'analyze',
      subSteps: ['核心技能识别', '前置知识梳理', '学习依赖关系'] },
    { label: '📊 难度梯度设计', detail: '将技能点按难度排序，设计循序渐进的学习路径...', category: 'plan',
      subSteps: ['入门→进阶→精通分级', '学习曲线设计', '里程碑设定'] },
    { label: '📚 资源筛选', detail: '从海量资源中筛选真正高质量的学习材料...', category: 'analyze',
      subSteps: ['书籍推荐评估', '课程质量对比', '实践项目选择'] },
    { label: '💻 实践项目设计', detail: '设计由浅入深的实践项目，巩固理论知识...', category: 'plan',
      subSteps: ['入门项目设计', '进阶挑战项目', '综合实战项目'] },
    { label: '📈 进度追踪方案', detail: '建立学习进度追踪机制，保持学习动力...', category: 'plan',
      subSteps: ['进度可视化方法', '阶段自测设计', '反馈循环建立'] },
    { label: '✨ 输出学习路线', detail: '生成完整的学习路线图...', category: 'output' },
  ],
  industry_overview: [
    { label: '🗺️ 绘制行业版图', detail: '梳理互联网行业的主要赛道和玩家格局...', category: 'understand',
      subSteps: ['赛道分类', '主要玩家分析', '市场份额概览'] },
    { label: '📊 趋势分析', detail: '分析各赛道的增长趋势、技术变革和人才需求变化...', category: 'analyze',
      subSteps: ['增长率对比', '技术变革影响', '人才需求预测'] },
    { label: '🎯 机会识别', detail: '结合你的背景，识别最有潜力的方向和切入点...', category: 'reason',
      subSteps: ['个人匹配度分析', '蓝海方向识别', '进入时机判断'] },
    { label: '⚠️ 风险评估', detail: '分析各方向的风险和不确定性...', category: 'evaluate',
      subSteps: ['行业风险因素', '竞争激烈程度', '技术迭代风险'] },
    { label: '💡 方向建议', detail: '基于综合分析给出2-3个推荐方向和理由...', category: 'plan',
      subSteps: ['首选方向推荐', '备选方向建议', '观望方向提醒'] },
    { label: '✨ 输出行业洞察', detail: '生成结构化的行业分析报告...', category: 'output' },
  ],
  offer_choice: [
    { label: '📋 建立评估框架', detail: '从业务前景、个人成长、薪酬待遇、工作生活四个维度建立评估模型...', category: 'understand',
      subSteps: ['维度定义', '权重设定', '评分标准建立'] },
    { label: '📊 各Offer数据收集', detail: '整理每个Offer在各维度的具体信息...', category: 'analyze',
      subSteps: ['业务数据对比', '成长空间分析', '薪酬包拆解', '城市生活成本'] },
    { label: '⚖️ 多维度打分', detail: '按评估框架对每个Offer进行系统打分...', category: 'evaluate',
      subSteps: ['逐维度评分', '加权总分计算', '敏感度分析'] },
    { label: '🔮 长期推演', detail: '模拟3-5年后的职业发展路径，看哪个选择长期更优...', category: 'reason',
      subSteps: ['3年发展模拟', '5年路径对比', '跳槽价值评估'] },
    { label: '💡 决策建议', detail: '综合短期和长期分析，给出决策建议和谈判策略...', category: 'plan',
      subSteps: ['首选推荐', '谈判要点', '决策时间建议'] },
    { label: '✨ 输出决策报告', detail: '生成完整的Offer对比分析报告...', category: 'output' },
  ],
  workplace_transition: [
    { label: '🎓 身份转换分析', detail: '分析从学生到职场人的关键变化点：思维模式、工作方式、评价标准...', category: 'understand',
      subSteps: ['思维模式差异', '工作节奏变化', '评价体系转换'] },
    { label: '📋 入职准备清单', detail: '从入职前一周到入职第一个月，分阶段梳理准备事项...', category: 'plan',
      subSteps: ['入职前准备', '第一周适应', '第一个月目标'] },
    { label: '🤝 人际关系策略', detail: '如何快速融入团队，建立有效的职场人际关系...', category: 'reason',
      subSteps: ['导师关系建立', '同事协作技巧', '向上沟通方法'] },
    { label: '📈 成长加速方案', detail: '如何在新人期快速建立专业形象和信任...', category: 'plan',
      subSteps: ['快速上手策略', '专业形象建立', '早期成果产出'] },
    { label: '⚠️ 避坑指南', detail: '新人最容易犯的错误和应对方法...', category: 'evaluate',
      subSteps: ['常见错误预警', '沟通陷阱规避', '工作习惯养成'] },
    { label: '✨ 输出入职指南', detail: '生成完整的职场新人入职手册...', category: 'output' },
  ],
  greeting: [
    { label: '👋 识别问候模式', detail: '分析问候类型（正式/随意/初次），判断用户状态...', category: 'understand',
      subSteps: ['问候语类型识别', '用户状态判断', '对话阶段分析'] },
    { label: '👤 用户画像匹配', detail: '根据年级和对话历史，匹配最合适的回应风格...', category: 'analyze',
      subSteps: ['年级特征提取', '历史互动回顾', '个性化语调选择'] },
    { label: '🎯 话题引导设计', detail: '根据用户阶段设计自然的话题引导，降低交流门槛...', category: 'plan',
      subSteps: ['兴趣方向推测', '引导问题设计', '开放度评估'] },
    { label: '💬 生成友好回应', detail: '生成温暖、个性化且有引导性的问候回复...', category: 'output',
      subSteps: ['语气调整', '内容组织', '引导语添加'] },
  ],
  thanks: [
    { label: '✅ 确认感谢场景', detail: '识别感谢的上下文，确认之前帮助的内容...', category: 'understand',
      subSteps: ['感谢类型识别', '上下文回顾', '情绪确认'] },
    { label: '💬 生成温暖回应', detail: '用温暖真诚的语气回应，保持对话开放性...', category: 'output',
      subSteps: ['感谢回应生成', '话题延续设计', '鼓励语添加'] },
  ],
  emotion: [
    { label: '🔍 情绪信号检测', detail: '识别语言中的情绪关键词，判断情感极性和强度...', category: 'understand',
      subSteps: ['情绪关键词提取', '极性判断', '强度评估'] },
    { label: '📊 情绪归因分析', detail: '分析情绪来源：学业压力？求职焦虑？还是日常波动...', category: 'analyze',
      subSteps: ['压力源识别', '年级相关性分析', '情绪模式匹配'] },
    { label: '🤗 共情策略选择', detail: '根据情绪类型选择最适合的支持策略：倾听/鼓励/建议...', category: 'plan',
      subSteps: ['支持策略选择', '语言风格调整', '专业建议比重控制'] },
    { label: '🧭 正向引导设计', detail: '在情感支持的基础上，温和地引导到有建设性的方向...', category: 'reason',
      subSteps: ['建设性角度挖掘', '小目标设定', '行动暗示设计'] },
    { label: '💙 生成支持性回应', detail: '整合共情与引导，生成温暖而有帮助的回复...', category: 'output',
      subSteps: ['共情表达', '建议包装', '开放性结尾'] },
  ],
  small_talk: [
    { label: '💬 闲聊主题识别', detail: '识别闲聊话题类型：日常生活/兴趣爱好/随机话题...', category: 'understand',
      subSteps: ['话题分类', '兴趣点提取', '轻松度评估'] },
    { label: '🎭 互动风格匹配', detail: '根据用户语气选择回应风格：幽默/轻松/温暖...', category: 'plan',
      subSteps: ['语气匹配', '互动深度控制', '节奏把握'] },
    { label: '🔀 自然话题过渡', detail: '在保持轻松氛围的同时，设计自然的职业话题切入点...', category: 'reason',
      subSteps: ['关联点寻找', '过渡语设计', '引导力度控制'] },
    { label: '✨ 生成轻松回复', detail: '生成既轻松又有潜在引导价值的回复...', category: 'output',
      subSteps: ['轻松内容生成', '话题钩子埋入', '开放性结尾'] },
  ],
  self_intro: [
    { label: '🤖 身份询问识别', detail: '确认用户想了解AI的身份、能力和使用方式...', category: 'understand',
      subSteps: ['问题意图确认', '用户期待分析', '了解程度评估'] },
    { label: '📋 能力清单整理', detail: '梳理AI的全部功能模块，按重要性排列...', category: 'plan',
      subSteps: ['功能模块列举', '优先级排序', '亮点功能突出'] },
    { label: '🎯 场景引导设计', detail: '设计典型使用场景，帮助用户快速上手...', category: 'plan',
      subSteps: ['高频场景筛选', '示例问题设计', '引导路径规划'] },
    { label: '✨ 生成介绍回复', detail: '输出结构化、易读的自我介绍...', category: 'output',
      subSteps: ['结构化排版', '图标装饰', '引导语添加'] },
  ],
  general: [
    { label: '🔍 语义消歧与理解', detail: '仔细分析问题，消解歧义，提取关键信息和真实需求...', category: 'understand',
      subSteps: ['歧义检测与消解', '关键信息提取', '隐含需求推断', '问题类型归类'] },
    { label: '🧠 知识检索与匹配', detail: '从知识库中检索相关概念、数据和案例，多源交叉验证...', category: 'analyze',
      subSteps: ['概念匹配', '数据调取', '案例筛选', '多源交叉验证'] },
    { label: '🔗 逻辑推理与关联', detail: '将零散信息串联成逻辑链条，建立因果和对比关系...', category: 'reason',
      subSteps: ['逻辑关系建立', '因果链分析', '对比分析', '归纳推理'] },
    { label: '✅ 质量自检与校准', detail: '检查回复的准确性、相关性和实用性，确保答即所问...', category: 'evaluate',
      subSteps: ['回复相关性检查', '信息准确性验证', '答非所问检测', '适用性评估'] },
    { label: '📝 结构化输出', detail: '将分析结果组织成清晰易懂的回答，确保用户能快速理解...', category: 'output',
      subSteps: ['逻辑结构设计', '语言优化', '关键信息突出', '后续引导'] },
  ],
};

export function generateThinkingProcess(
  intent: IntentResult,
  message: string,
  grade: GradeLevel,
  history: ChatMessage[]
): ThinkingProcess {
  const templates = thinkingTemplates[intent.category] || thinkingTemplates.general;

  // 根据对话历史和意图类型调整思考深度
  const hasContext = history.length >= 2;

  // 社交意图思考更快、更轻量
  const isSocial = intent.semanticLayer === 'social' || intent.category === 'self_intro';
  const baseDuration = isSocial ? 250 : (hasContext ? 400 : 650);
  const durationVariation = isSocial ? 200 : (hasContext ? 400 : 600);

  // 置信度越低，思考越谨慎（耗时更长）
  const confidenceFactor = 1 + (1 - intent.confidence) * 0.5;

  const steps: ThinkingStep[] = templates.map((t, i) => {
    // 最后一步（输出）置信度最高
    const isLastStep = i === templates.length - 1;
    const baseConf = isLastStep ? 0.90 : (0.70 + (i / templates.length) * 0.15);
    const confJitter = Math.random() * 0.1;

    return {
      id: `think-${Date.now()}-${i}`,
      label: t.label,
      detail: t.detail,
      status: 'pending' as const,
      duration: (baseDuration + Math.random() * durationVariation) * confidenceFactor,
      category: t.category,
      confidence: Math.min(baseConf + confJitter, 0.99),
      subSteps: t.subSteps,
    };
  });

  // 生成上下文摘要 — 增强版
  let contextSummary = '';
  if (hasContext) {
    const lastUserMsgs = history.filter(m => m.role === 'user').slice(-3);
    const topics = lastUserMsgs.map(m => m.content.slice(0, 30)).join(' → ');

    // 检测话题是否在切换
    const lastCategory = detectIntent(lastUserMsgs[lastUserMsgs.length - 1]?.content || '', [], grade);
    const topicChanged = lastCategory.category !== intent.category &&
      lastCategory.semanticLayer !== intent.semanticLayer;

    if (topicChanged) {
      contextSummary = `话题切换检测：从「${lastCategory.category}」切换至「${intent.category}」。历史参考：${topics}...`;
    } else {
      contextSummary = `话题延续中：基于对话历史（${topics}...），上下文关联已建立`;
    }
  } else {
    contextSummary = '新会话开始，无历史上下文，进行全面分析';
  }

  // 情感感知增强
  if (intent.sentiment === 'negative') {
    contextSummary = (contextSummary ? contextSummary + '。' : '') + '⚠️ 检测到负面情绪，激活共情模式';
  }

  // 生成推理链
  const categoryNames: Record<string, string> = {
    understand: '理解', analyze: '分析', reason: '推理', evaluate: '评估', plan: '规划', output: '输出',
  };
  const intentChain = steps.map(s =>
    `${categoryNames[s.category || 'analyze'] || '处理'}: ${s.label}`
  );

  return {
    steps,
    totalDuration: steps.reduce((sum, s) => sum + (s.duration || 0), 0),
    contextSummary: contextSummary || undefined,
    intentChain,
  };
}

export async function* streamThinkingProcess(
  thinking: ThinkingProcess,
  onStepChange: (stepIndex: number, status: 'pending' | 'active' | 'completed') => void
): AsyncGenerator<ThinkingProcess> {
  for (let i = 0; i < thinking.steps.length; i++) {
    // Mark current step as active
    thinking.steps[i].status = 'active';
    onStepChange(i, 'active');
    yield { ...thinking, steps: [...thinking.steps] };

    // Wait for step duration
    await new Promise(resolve => setTimeout(resolve, thinking.steps[i].duration || 600));

    // Mark step as completed
    thinking.steps[i].status = 'completed';
    onStepChange(i, 'completed');
    yield { ...thinking, steps: [...thinking.steps] };
  }
}

// ============================================================
// 图片分析引擎
// ============================================================

const imageThinkingTemplates: ThinkingStepTemplate[] = [
  { label: '📷 接收图片数据', detail: '读取图片元数据，验证格式和清晰度，做好分析准备...', category: 'understand',
    subSteps: ['格式验证', '清晰度检测', '元数据提取'] },
  { label: '🔍 内容识别与分类', detail: '识别图片类型：简历截图？面经？JD？数据图表？确认分析方向...', category: 'analyze',
    subSteps: ['图像分类', '关键区域定位', '内容类型判断'] },
  { label: '🧠 语义理解', detail: '提取图片中的文字信息，理解核心内容和逻辑结构...', category: 'reason',
    subSteps: ['文字提取', '结构分析', '关键信息标注'] },
  { label: '🔗 关联用户问题', detail: '将图片内容和你的问题建立关联，确保回答精准匹配你的需求...', category: 'reason',
    subSteps: ['问题意图匹配', '内容相关性评分', '回答角度确定'] },
  { label: '✅ 质量验证', detail: '检查分析结果的完整性和准确性，补充遗漏信息...', category: 'evaluate',
    subSteps: ['完整性检查', '准确性复核', '补充信息提取'] },
  { label: '📝 生成分析报告', detail: '组织分析结果，生成结构化的反馈和建议...', category: 'output' },
];

export function generateImageThinkingProcess(): ThinkingProcess {
  const steps: ThinkingStep[] = imageThinkingTemplates.map((t, i) => ({
    id: `img-think-${Date.now()}-${i}`,
    label: t.label,
    detail: t.detail,
    status: 'pending' as const,
    duration: 350 + Math.random() * 450,
    category: t.category,
    confidence: 0.78 + Math.random() * 0.18,
    subSteps: t.subSteps,
  }));

  return {
    steps,
    totalDuration: steps.reduce((sum, s) => sum + (s.duration || 0), 0),
    intentChain: steps.map(s => `${s.label}`),
  };
}

/**
 * 根据图片信息 + 用户问题生成模拟分析回复
 */
export function generateImageResponse(
  images: ImageAttachment[],
  message: string,
  grade: GradeLevel,
  _history: ChatMessage[]
): string {
  const imageCount = images.length;
  const imageInfo = images.map((img, i) => {
    const sizeKB = (img.fileSize / 1024).toFixed(1);
    const dims = img.width && img.height ? ` (${img.width}×${img.height})` : '';
    return `图片${i + 1}：${img.fileName}，大小 ${sizeKB} KB${dims}`;
  }).join('\n');

  const hasQuestion = message.trim().length > 0;
  const gradeHint = grade === 'freshman' || grade === 'sophomore'
    ? '你现在处于探索阶段，多了解行业和岗位会很有帮助'
    : '你已进入求职准备关键期，这些信息对你很重要';

  // 根据用户问题关键词生成不同回复
  const lower = message.toLowerCase();

  if (lower.includes('简历') || lower.includes('resume')) {
    return `📋 **帮你看看简历~**

你发了 ${imageCount} 张图片过来：

${imageInfo}

---

**🔍 一眼看过去：**

从截图来看，我注意到这几点：

1. **排版第一印象** — 简历好不好看很重要！保持简洁清晰，字体统一、留白适中就好
2. **信息顺序** — 一般是 教育背景 → 经历 → 技能 → 其他，这个顺序最标准
3. **细节别漏** — 联系方式齐不齐？毕业时间写对了吗？这些小地方很容易忽略

---

**💡 几个优化方向：**

- 📐 最好用 A4 比例，方便 HR 在电脑上看
- 📝 每段经历用 STAR 法则（情境→任务→行动→结果），别只写「做了什么」
- ✍️ 用数字说话！"提升效率 30%"比"提升了效率"有说服力多了
- ⭐ 和目标岗位最相关的经历放在最前面

---

需要我针对某一部分细聊吗？或者你把简历文字直接粘贴给我，我帮你做深度诊断~`;
  }

  if (lower.includes('面试') || lower.includes('面经')) {
    return `🎯 **分析你发的面试相关图片~**

你发了 ${imageCount} 张图片：

${imageInfo}

---

**📊 看起来像是：**

根据图片内容，我猜这可能是面试相关的截图或资料。${gradeHint}。

**🔍 怎么看这些资料：**

- 图片里可能是面试流程、题目或者别人的经验分享
- 如果你能文字描述一下图片内容，我能分析得更准

**💡 几个小建议：**

1. 如果是面试题截图，一道一道拆开来练
2. 如果是面经分享，注意看作者提到的关键考察点
3. 整理成你自己的答题框架，千万别死记硬背

---

有什么具体想深入聊的吗？`;
  }

  if (lower.includes('实习') || lower.includes('intern')) {
    return `💼 **分析你发的实习相关图片~**

收到 ${imageCount} 张图片：

${imageInfo}

---

看起来跟实习招聘信息或相关材料有关。

**📋 实习准备 checklist：**

- 🗓️ **时间线**：腾讯暑期实习一般 3-4 月启动，日常实习全年都有
- 📝 **简历**：项目经历和技能是重点，记得用数据说话
- 🎯 **投递**：优先找内推，同时关注官网和牛客网
- 📚 **面试**：技术岗刷题+复盘项目，非技术岗准备作品集

${gradeHint}，抓住关键时间节点，提前准备肯定没错！`;
  }

  if (hasQuestion) {
    return `🖼️ **分析你发的图片~**

你发了 ${imageCount} 张图片：

${imageInfo}

---

**关于你问的「${message.length > 100 ? message.slice(0, 100) + '...' : message}」：**

结合图片内容，我理解你想了解跟图片相关的信息。虽然我没办法像真正的多模态 AI 那样精确识别图片里的每一个细节，但我可以根据你描述的场景给你针对性建议。

**🔍 我是这么看图片的：**

1. **先判断场景** — 从整体色调和构图推断大概是什么
2. **抓关键信息** — 如果图片里有文字，你在问题里描述一下我能分析得更准
3. **关联你的需求** — 把图片内容和你的求职准备串起来

---

${gradeHint}。有什么具体想深入聊的吗？`;
  }

  // 无问题纯图片
  return `🖼️ **看到你的图片了~**

你发了 ${imageCount} 张图片：

${imageInfo}

---

我注意到你发了图片但没有说是什么。为了帮到你，可以告诉我：

- 📸 这张图片是关于什么的？
- 🎯 你想了解哪方面？
- ❓ 有什么具体问题吗？

比如你可以这样问：
- 「帮我看看这张简历截图有什么改进空间」
- 「分析一下这个面试流程图」
- 「这张岗位 JD 截图适合大几投递？」

我会结合图片给你最针对性的建议！`;
}

// ============================================================
// 大文件分析引擎
// ============================================================

const fileThinkingTemplates: ThinkingStepTemplate[] = [
  { label: '📄 接收文件数据', detail: '读取文件内容，验证格式和编码，建立解析上下文...', category: 'understand',
    subSteps: ['格式检测', '编码识别', '内容长度评估'] },
  { label: '🔍 结构解析', detail: '解析文件的整体结构，识别章节、段落和关键信息块...', category: 'analyze',
    subSteps: ['章节划分', '关键段落定位', '信息密度评估'] },
  { label: '🧠 语义提取', detail: '提取核心观点、关键数据和重要结论...', category: 'reason',
    subSteps: ['观点提取', '数据标注', '逻辑关系识别'] },
  { label: '🔗 关联用户问题', detail: '将文件内容和你的问题建立映射，聚焦最相关的部分...', category: 'reason',
    subSteps: ['问题-内容匹配', '相关性排序', '回答焦点确定'] },
  { label: '✅ 质量验证', detail: '检查分析完整性，确保没有遗漏重要信息...', category: 'evaluate',
    subSteps: ['完整性复核', '关键信息确认', '建议可行性验证'] },
  { label: '📝 生成分析报告', detail: '组织分析结果，输出结构化的反馈和建议...', category: 'output' },
];

export function generateFileThinkingProcess(): ThinkingProcess {
  const steps: ThinkingStep[] = fileThinkingTemplates.map((t, i) => ({
    id: `file-think-${Date.now()}-${i}`,
    label: t.label,
    detail: t.detail,
    status: 'pending' as const,
    duration: 350 + Math.random() * 450,
    category: t.category,
    confidence: 0.78 + Math.random() * 0.18,
    subSteps: t.subSteps,
  }));

  return {
    steps,
    totalDuration: steps.reduce((sum, s) => sum + (s.duration || 0), 0),
    intentChain: steps.map(s => `${s.label}`),
  };
}

/**
 * 根据文件信息 + 用户问题生成模拟分析回复
 */
export function generateFileResponse(
  files: FileAttachment[],
  message: string,
  grade: GradeLevel,
  _history: ChatMessage[]
): string {
  const fileCount = files.length;
  const fileInfo = files.map((f, i) => {
    const sizeStr = f.fileSize > 1024 * 1024
      ? `${(f.fileSize / 1024 / 1024).toFixed(1)} MB`
      : `${(f.fileSize / 1024).toFixed(1)} KB`;
    const typeLabel = getFileTypeLabel(f.fileName);
    const extra = f.wordCount ? `，约 ${f.wordCount} 字` : f.pageCount ? `，约 ${f.pageCount} 页` : '';
    return `文件${i + 1}：${f.fileName}（${typeLabel}，${sizeStr}${extra}）`;
  }).join('\n');

  const hasQuestion = message.trim().length > 0;
  const lower = message.toLowerCase();
  const gradeHint = grade === 'freshman' || grade === 'sophomore'
    ? '你现在处于探索阶段，多了解行业和岗位会很有帮助'
    : '你已进入求职准备关键期，这些信息对你很重要';

  // 检测是否为简历文件
  const isResume = lower.includes('简历') || lower.includes('resume') || lower.includes('cv')
    || files.some(f => {
      const name = f.fileName.toLowerCase();
      return name.includes('简历') || name.includes('resume') || name.includes('cv');
    });

  if (isResume) {
    const resumeAnalysis = files.some(f => f.textContent)
      ? analyzeResumeContent(files.find(f => f.textContent)!.textContent!, grade)
      : '';

    return `📋 **帮你分析简历文件~**

收到了 ${fileCount} 个文件：

${fileInfo}

---

**🔍 简历分析：**

${resumeAnalysis || `从你的简历文件来看，我注意到这几点：

1. **格式和排版** — 简历好不好看是第一印象，建议保持简洁清晰，字体统一、留白适中
2. **信息齐不齐** — 联系方式、教育背景、经历、技能，这四大板块一个都不能少
3. **经历怎么写** — 用 STAR 法则（情境→任务→行动→结果），用数据说话

**💡 几个优化方向：**

- 📐 应届生简历保持一页纸就好
- 📝 每段经历突出 1-2 个核心数据
- ✍️ 别写"吃苦耐劳"这种空话，用具体事例展示能力
- ⭐ 和目标岗位最相关的经历放最前面
- 🔗 加上 GitHub / 博客 / 作品集链接`}

---

${gradeHint}。需要我针对某个部分细聊吗？`;
  }

  // 检测是否为面试相关文件
  if (lower.includes('面试') || lower.includes('面经') || lower.includes('题目')) {
    return `🎯 **面试资料分析**

收到 ${fileCount} 个文件：

${fileInfo}

---

**📊 帮你梳理一下：**

根据你发的面试相关资料，我帮你提炼了关键要点：

**🔍 面试官主要看什么：**
- 基础扎不扎实（数据结构、算法、网络、操作系统）
- 项目经验有没有深度
- 沟通表达和逻辑思维能力
- 对目标公司和岗位的了解程度

**💡 备考节奏建议：**

1. **打基础** — 先把核心概念吃透
2. **专项突破** — 针对文件里出现的薄弱环节加强
3. **模拟实战** — 建议至少做 3 次完整模拟面试
4. **复盘总结** — 每次练完记下问题和改进点

---

需要我带你模拟面试吗？说「模拟面试」就开始！`;
  }

  // 检测是否为JD/岗位描述
  if (lower.includes('jd') || lower.includes('岗位') || lower.includes('职位') || lower.includes('招聘')) {
    return `💼 **帮你分析这个岗位JD~**

收到 ${fileCount} 个文件：

${fileInfo}

---

**📋 从JD里拆出来的关键信息：**

**🎯 硬性要求（这些必须满足）：**
- 学历和专业要求
- 技术栈/技能要求
- 经验/项目要求

**📝 加分项（有的话更稳）：**
- 特定领域的经验
- 开源贡献/GitHub
- 竞赛获奖

**💡 怎么让你的简历更匹配：**

1. JD里出现的关键词，你的简历里也要有
2. 把和岗位要求最匹配的项目经历放在最前面
3. 准备 2-3 个能展示相关能力的案例
4. JD里提到的技能如果还不会，抓紧补

---

${gradeHint}。需要我帮你进一步分析这个岗位的面试怎么准备吗？`;
  }

  if (hasQuestion) {
    // 如果文件有提取的文本内容，进行更深入的分析
    const hasTextContent = files.some(f => f.textContent && f.textContent.length > 0);
    const textFile = files.find(f => f.textContent && f.textContent.length > 0);

    if (hasTextContent && textFile) {
      const contentPreview = textFile.textContent!.length > 300
        ? textFile.textContent!.slice(0, 300) + '...'
        : textFile.textContent!;

      const keyTopics = extractKeyTopics(textFile.textContent!);

      return `📄 **深度分析你的文件~**

收到 ${fileCount} 个文件：

${fileInfo}

---

**关于你问的「${message.length > 100 ? message.slice(0, 100) + '...' : message}」：**

**📝 文件内容大概是这样：**
> ${contentPreview.split('\n').slice(0, 3).join('\n> ')}

**🔑 我识别到这些关键主题：**
${keyTopics.map(t => `- ${t}`).join('\n')}

**💡 分析建议：**

1. **内容梳理** — 文件里涉及了 ${keyTopics.length} 个方向，建议先聚焦你最关心的 1-2 个深入看
2. **关联建议** — 结合${grade === 'freshman' || grade === 'sophomore' ? '你现在的探索阶段' : '你的求职准备阶段'}，优先关注和目标岗位直接相关的内容
3. **行动方案** — 针对每个关键主题制定具体的学习或准备计划

---

需要我针对某个主题展开细聊吗？`;
    }

    return `📄 **分析你发的文件~**

收到 ${fileCount} 个文件：

${fileInfo}

---

**关于你问的「${message.length > 100 ? message.slice(0, 100) + '...' : message}」：**

结合你发的文件内容，我理解你想了解相关的信息。文件类型是 ${files.map(f => getFileTypeLabel(f.fileName)).join('、')}，我可以根据文件信息给你针对性建议。

**🔍 我的分析思路：**

1. **先判断文件类型** — 搞清楚里面大概是什么内容
2. **抓关键信息** — 识别核心主题和关键词
3. **关联你的需求** — 把文件内容和你的求职准备串起来

---

${gradeHint}。有什么具体想深入聊的吗？`;
  }

  // 无问题纯文件
  return `📄 **收到你的文件了~**

你发了 ${fileCount} 个文件：

${fileInfo}

---

我注意到你发了文件但没有说什么。为了帮到你，可以告诉我：

- 📄 这个文件是关于什么的？
- 🎯 你想了解哪方面？
- ❓ 有什么具体问题吗？

比如你可以这样问：
- 「帮我分析一下这份简历」
- 「这份JD适合什么背景的人投递？」
- 「这个面试题库难度怎么样？」
- 「帮我总结一下这份文档的核心内容」

我会结合文件内容给你最针对性的建议！`;
}

/** 获取文件类型的可读标签 */
function getFileTypeLabel(fileName: string): string {
  const ext = fileName.split('.').pop()?.toLowerCase() || '';
  const labels: Record<string, string> = {
    pdf: 'PDF文档',
    doc: 'Word文档',
    docx: 'Word文档',
    txt: '纯文本',
    md: 'Markdown',
    markdown: 'Markdown',
    csv: 'CSV表格',
    xlsx: 'Excel表格',
    xls: 'Excel表格',
    pptx: 'PPT演示',
    ppt: 'PPT演示',
    json: 'JSON数据',
    xml: 'XML文件',
    html: 'HTML文件',
    htm: 'HTML文件',
    log: '日志文件',
  };
  return labels[ext] || `${ext.toUpperCase()}文件`;
}

/** 从文本内容中提取关键主题 */
function extractKeyTopics(text: string): string[] {
  const topics: string[] = [];
  const patterns: [RegExp, string][] = [
    [/(?:技术|编程|开发|算法|数据结构|设计模式)/g, '技术开发'],
    [/(?:产品|需求|用户|体验|设计|交互)/g, '产品设计'],
    [/(?:项目|管理|团队|协作|沟通)/g, '项目管理'],
    [/(?:实习|工作|经历|经验)/g, '实习/工作经历'],
    [/(?:教育|学历|专业|课程|学校|大学)/g, '教育背景'],
    [/(?:技能|掌握|熟练|精通)/g, '技能清单'],
    [/(?:面试|笔试|面经|考题)/g, '面试准备'],
    [/(?:数据|分析|统计|报表)/g, '数据分析'],
    [/(?:AI|人工智能|机器学习|深度学习|大模型)/g, 'AI/机器学习'],
    [/(?:前端|后端|全栈|移动端|客户端)/g, '技术方向'],
  ];

  for (const [regex, label] of patterns) {
    if (regex.test(text) && !topics.includes(label)) {
      topics.push(label);
      if (topics.length >= 6) break;
    }
  }

  if (topics.length === 0) {
    topics.push('通用内容', '职业发展');
  }

  return topics;
}

/** 分析简历文本内容 */
function analyzeResumeContent(text: string, _grade: GradeLevel): string {
  const hasContact = /(电话|手机|邮箱|email|微信)/i.test(text);
  const hasEducation = /(大学|学院|本科|硕士|博士|GPA|专业|毕业)/i.test(text);
  const hasExperience = /(实习|项目|工作|经历|经验)/i.test(text);
  const hasSkills = /(技能|掌握|熟练|精通|语言|工具|框架)/i.test(text);
  const hasData = /\d+%|\d+万|\d+倍|\d+\s*(用户|人|次|条|元)/.test(text);
  const wordCount = text.length;

  const structureItems = [hasContact, hasEducation, hasExperience, hasSkills].filter(Boolean).length;
  let analysis = '';

  analysis += `**📐 结构完整性** (${structureItems}/4)\n`;
  if (structureItems >= 3) {
    analysis += '- ✅ 简历结构比较完整\n';
  } else {
    analysis += '- ⚠️ 建议补充：';
    const missing = [];
    if (!hasContact) missing.push('联系方式');
    if (!hasEducation) missing.push('教育背景');
    if (!hasExperience) missing.push('实习/项目经历');
    if (!hasSkills) missing.push('技能清单');
    analysis += missing.join('、') + '\n';
  }

  analysis += `\n**📝 内容丰富度**\n`;
  if (wordCount > 400) {
    analysis += '- ✅ 内容详实丰富\n';
  } else if (wordCount > 200) {
    analysis += '- 📝 内容基本充实，可以进一步补充细节\n';
  } else {
    analysis += '- ⚠️ 内容偏少，建议补充更多项目细节和技能描述\n';
  }

  analysis += `\n**✍️ 用词专业度**\n`;
  if (hasData) {
    analysis += '- ✅ 有数据量化，说服力强\n';
  } else {
    analysis += '- ⚠️ 缺少量化数据，建议用数字说话\n';
  }

  analysis += `\n**⭐ 亮点突出度**\n`;
  const hasSTAR = /(背景|任务|行动|结果|负责|参与|主导|设计|实现|优化|提升|降低)/i.test(text);
  if (hasSTAR && hasData) {
    analysis += '- ✅ 经历描述有方法论支撑，亮点突出\n';
  } else {
    analysis += '- ⚠️ 建议用 STAR 法则组织经历描述\n';
  }

  return analysis;
}

// ============================================================
// 摄像头拍照分析引擎
// ============================================================

export function generateCameraPhotoThinkingProcess(): ThinkingProcess {
  const steps: ThinkingStep[] = [
    { id: 'cp-1', label: '📷 接收拍摄数据', detail: '加载摄像头拍摄的图片，验证画质和内容可读性...', status: 'pending', category: 'understand',
      subSteps: ['图像加载', '画质检测', '内容可读性验证'], confidence: 0.9, duration: 350 },
    { id: 'cp-2', label: '🔍 画面内容识别', detail: '识别照片中的主体内容，提取关键视觉信息...', status: 'pending', category: 'analyze',
      subSteps: ['主体识别', '文字检测', '场景分类'], confidence: 0.85, duration: 450 },
    { id: 'cp-3', label: '🧠 语义理解', detail: '理解照片的上下文含义，推断拍摄意图...', status: 'pending', category: 'reason',
      subSteps: ['意图推断', '内容关联', '场景理解'], confidence: 0.82, duration: 400 },
    { id: 'cp-4', label: '🎯 匹配求职场景', detail: '结合你的年级和求职阶段，分析照片内容的相关性...', status: 'pending', category: 'evaluate',
      subSteps: ['年级匹配', '求职阶段适配', '建议方向确定'], confidence: 0.8, duration: 380 },
    { id: 'cp-5', label: '📝 生成分析结果', detail: '组织分析内容，准备结构化的反馈...', status: 'pending', category: 'output',
      subSteps: ['要点整理', '建议生成', '格式优化'], confidence: 0.95, duration: 300 },
  ];
  return {
    steps,
    totalDuration: steps.reduce((sum, s) => sum + (s.duration || 0), 0),
    intentChain: ['接收照片 → 识别内容 → 语义理解 → 场景匹配 → 生成反馈'],
  };
}

export function generateCameraPhotoResponse(
  images: ImageAttachment[],
  userText: string,
  grade: GradeLevel,
  _history: ChatMessage[] = []
): string {
  const gradeLabels: Record<GradeLevel, string> = {
    freshman: '大一的萌新',
    sophomore: '大二的进阶选手',
    junior: '大三的准求职者',
    senior: '大四的准职场人',
  };

  if (images.length === 0) {
    return `嗯？好像没有收到图片呢~ 再试试拍照或者从相册选一张吧！`;
  }

  const imageCount = images.length;
  const hasDescription = userText.trim().length > 0;

  let response = `📸 **摄像头拍照分析**

`;
  response += `收到${gradeLabels[grade]}拍的 ${imageCount} 张照片啦~ `;

  if (hasDescription) {
    response += `你说的是"${userText.trim()}"，让我结合起来看看！`;
  } else {
    response += `让我看看你拍了什么~`;
  }

  response += `

---`;

  // 根据描述智能分析
  const lowerText = userText.toLowerCase();

  if (/(简历|resume|履历)/i.test(lowerText)) {
    response += `

**📋 简历相关照片分析：**

一眼看过去，你拍了跟简历相关的内容~ 如果你拍的是简历：

1. **格式检查**：看看排版是不是整齐、有没有错别字
2. **内容密度**：一页简历最好控制在 600-800 字，重点突出
3. **照片质量**：如果是证件照，记得要正式一点哦

需要我帮你详细分析的话，可以把简历内容粘贴过来，我帮你做个完整诊断！`;
  } else if (/(面试|面经|题|笔试题)/i.test(lowerText)) {
    response += `

**🎯 面试相关照片分析：**

看到你拍了面试相关的内容！可能是一道面试题、一张面经截图、或者面试现场的照片~

- 如果是**面试题**：建议先独立思考，理清思路后再看答案
- 如果是**面经**：每个人的面试体验不同，参考就好，关键是准备自己的故事
- 如果是**面试环境**：保持整洁、安静，第一印象很重要！

有什么具体问题想深入了解吗？`;
  } else if (/(实习|工位|公司|办公室|大楼)/i.test(lowerText)) {
    response += `

**🏢 实习/公司相关照片分析：**

看起来你拍了跟实习或者公司环境相关的照片！是在参观公司还是已经在实习了呀？

- 如果是在**参观/面试**：提前感受公司氛围是好事，留意观察团队文化
- 如果已经**入职实习**：恭喜呀！记得多观察、多学习、多记录

有具体想了解的公司或岗位吗？`;
  } else if (/(笔记|书|学习|课程|代码|电脑|屏幕)/i.test(lowerText)) {
    response += `

**📚 学习相关照片分析：**

看到你在认真学习呢！不管是笔记、代码还是学习资料，坚持积累一定会有收获~

- **笔记整理**：建议用思维导图或结构化笔记，方便复习
- **代码练习**：多写多练，理论和实践结合起来
- **学习计划**：大二大三的同学建议尽早确定方向哦

加油，继续坚持！💪`;
  } else {
    response += `

**📸 照片分析：**

我看到了你拍的照片~ 虽然具体细节需要通过视觉识别才能完全分析，不过从你拍的内容来看：

- 照片会帮助我更好地理解你想表达的内容
- 结合文字描述，可以给出更精准的建议
- 如果是学习/求职相关的素材，尽管发过来！

有什么需要我帮你深入分析的吗？`;
  }

  response += `

---
💡 **小提示**：你也可以试试直接打开摄像头跟我视频通话哦~ 点击输入框旁边的📹按钮就能开启！`;

  return response;
}

// ============================================================
// 摄像头录制视频分析引擎
// ============================================================

export function generateVideoThinkingProcess(): ThinkingProcess {
  const steps: ThinkingStep[] = [
    { id: 'vp-1', label: '🎬 加载视频数据', detail: '读取录制的视频文件，检测时长、分辨率和音轨...', status: 'pending', category: 'understand',
      subSteps: ['视频加载', '参数检测', '音轨识别'], confidence: 0.9, duration: 400 },
    { id: 'vp-2', label: '👁️ 逐帧画面分析', detail: '分析视频中的视觉内容，识别场景、人物和关键动作...', status: 'pending', category: 'analyze',
      subSteps: ['关键帧提取', '场景识别', '动作分析'], confidence: 0.83, duration: 500 },
    { id: 'vp-3', label: '🎙️ 语音内容提取', detail: '分析视频中的语音信息，提取关键语句和表达要点...', status: 'pending', category: 'analyze',
      subSteps: ['语音转写', '关键词提取', '表达流畅度分析'], confidence: 0.8, duration: 450 },
    { id: 'vp-4', label: '🧠 综合理解', detail: '结合画面和语音内容，理解你想表达的核心信息...', status: 'pending', category: 'reason',
      subSteps: ['视听融合', '核心信息提取', '意图理解'], confidence: 0.78, duration: 400 },
    { id: 'vp-5', label: '🎯 关联求职场景', detail: '将视频内容映射到求职场景，评估表达能力...', status: 'pending', category: 'evaluate',
      subSteps: ['表达能力评估', '内容相关性判断', '改进方向识别'], confidence: 0.75, duration: 380 },
    { id: 'vp-6', label: '📝 生成反馈', detail: '组织分析结果，给出改进建议...', status: 'pending', category: 'output',
      subSteps: ['亮点总结', '改进建议', '行动指南'], confidence: 0.92, duration: 300 },
  ];
  return {
    steps,
    totalDuration: steps.reduce((sum, s) => sum + (s.duration || 0), 0),
    intentChain: ['加载视频 → 画面分析 → 语音提取 → 综合理解 → 场景匹配 → 生成反馈'],
  };
}

export function generateVideoResponse(
  videos: VideoAttachment[],
  userText: string,
  grade: GradeLevel,
  _history: ChatMessage[] = []
): string {
  const gradeLabels: Record<GradeLevel, string> = {
    freshman: '大一萌新',
    sophomore: '大二同学',
    junior: '大三同学',
    senior: '大四同学',
  };

  const totalDuration = videos.reduce((sum, v) => sum + v.duration, 0);

  let response = `🎬 **视频分析结果**

`;

  if (videos.length === 1) {
    response += `看了你录的这段 ${totalDuration.toFixed(0)} 秒的视频~ `;
  } else {
    response += `看了你录的 ${videos.length} 段视频，总共 ${totalDuration.toFixed(0)} 秒~ `;
  }

  response += `${gradeLabels[grade]}，`;

  const lowerText = userText.toLowerCase();

  if (/(面试|自我介绍|模拟)/i.test(lowerText)) {
    response += `这段自我介绍/面试练习视频我仔细看了！

**👀 几个观察：**

1. **表达流畅度**：多练几次会越来越自然，别紧张~
2. **内容结构**：建议用"我是谁 → 我做过什么 → 我为什么适合"三段式
3. **时间控制**：自我介绍控制在 1-2 分钟最佳
4. **肢体语言**：保持眼神交流（看镜头），坐姿端正

**💡 练习建议：**
- 每天对着镜子/摄像头练一遍
- 录下来回看，找到自己的口头禅和小动作
- 找朋友模拟面试，获取真实反馈

熟能生巧，继续加油！`;
  } else if (/(简历|介绍|经历|项目)/i.test(lowerText)) {
    response += `你的项目/经历介绍我听到了~

**📋 几个建议：**

1. **STAR法则**：情境(Situation) → 任务(Task) → 行动(Action) → 结果(Result)，这样讲更有说服力
2. **量化成果**：尽量用数字说话，"提升了30%效率"比"提升了很多"更有力
3. **突出亮点**：重点讲你做了什么、解决了什么问题，而不是团队做了什么
4. **控制节奏**：每个项目经历讲 2-3 分钟就行

再录一段试试？熟能生巧嘛~`;
  } else if (/(提问|问题|想问|请教)/i.test(lowerText)) {
    response += `看了你的视频提问~ 你通过视频来提问的方式很棒，表达得很清楚！

针对你提到的内容，我的建议是：
- 提前准备好 2-3 个有深度的问题（关于团队、技术栈、发展空间等）
- 避免问官网上能查到的基础信息
- 面试结尾的提问环节也是展示你思考深度的机会

还有什么具体想了解的吗？`;
  } else {
    response += `收到你录的视频了！虽然我的视频分析能力还在成长中，但从你录的内容来看：

- 📹 视频质量不错，画面清晰
- 🎙️ 表达清楚，能听清你在说什么
- ⏱️ 时长 ${totalDuration.toFixed(0)} 秒，信息量适中

如果你是在做面试练习、项目展示或者其他求职相关的练习，可以告诉我具体场景，我能给出更有针对性的建议哦！

---
💡 想更直接地跟我互动吗？试试**视频通话**功能——点击输入框旁边的 📹 按钮就能开启！`;
  }

  response += `

---
💡 **小提示**：视频分析仅供参考，具体建议还需要结合你的实际情况。需要我帮你深入分析某个方面吗？`;

  return response;
}

// ============================================================
// 视频通话引擎
// ============================================================

/** 视频通话开场白 */
export function generateVideoCallGreeting(grade: GradeLevel): string {
  const greetings: Record<GradeLevel, string> = {
    freshman: '嗨！欢迎来到鹅厂成长伙伴视频通话~ 我是你的AI成长伙伴，很高兴见到你！大一正是探索的好时候，有什么想聊的尽管说~',
    sophomore: '哈喽！视频通话连接成功~ 大二正是打基础的关键期，今天想聊什么？学习规划、技能提升还是行业了解？',
    junior: '你好呀！视频已接通~ 大三的你肯定在准备实习或者秋招吧？别担心，我在这里陪你一起准备！',
    senior: '哈喽！视频通话中~ 大四的你一定很忙吧，秋招/春招/毕业设计... 来，跟我聊聊，帮你梳理一下思路！',
  };
  return greetings[grade] || greetings.freshman;
}

/** 视频通话AI结束语 */
export function generateVideoCallEnding(grade: GradeLevel, duration: number): string {
  const minutes = Math.floor(duration / 60);
  const seconds = Math.floor(duration % 60);
  const timeStr = minutes > 0 ? `${minutes}分${seconds}秒` : `${seconds}秒`;

  const endings: Record<GradeLevel, string> = {
    freshman: `通话结束啦~ 聊了 ${timeStr}，很开心能跟你交流！大一多探索、多尝试，找到自己真正感兴趣的方向最重要。下次想聊随时来找我哦~`,
    sophomore: `通话结束！${timeStr} 的交流很充实~ 大二是积累的关键期，保持学习节奏，有问题随时来找我聊。加油！`,
    junior: `通话结束啦~ ${timeStr} 聊了不少干货！大三确实是最忙碌但也最重要的阶段，别给自己太大压力，按节奏来就好。需要模拟面试或者简历诊断的话，我随时在线！`,
    senior: `通话结束！${timeStr} 的交流很愉快~ 大四虽然压力大，但也意味着你离梦想越来越近了。祝一切顺利，有问题随时找我！`,
  };
  return endings[grade] || endings.freshman;
}

/** 视频通话AI对话生成（模拟） */
export function generateVideoCallResponse(
  userMessage: string,
  grade: GradeLevel,
  conversationHistory: VideoCallMessage[]
): string {
  const lower = userMessage.toLowerCase();
  const msgCount = conversationHistory.length;

  // 根据用户消息内容智能回复
  if (/(你好|嗨|hello|hi)/i.test(lower) && msgCount <= 2) {
    const replies = [
      '你好呀！很高兴通过视频见到你~ 今天状态看起来不错哦！有什么想跟我聊的吗？',
      '嗨！视频通话的感觉怎么样？有什么求职、学习或者成长方面的问题，尽管问我！',
    ];
    return replies[Math.floor(Math.random() * replies.length)];
  }

  if (/(面试|面经|面了|面试题|怎么面)/i.test(lower)) {
    const replies = [
      '面试这个话题我熟！首先要了解你面的岗位类型——技术面、产品面还是HR面，准备方向差别挺大的。你想了解哪种面试？或者直接开启模拟面试模式，我陪你练！',
      '面试最重要的是准备充分 + 心态放松。提前准备好自我介绍、项目经历、常见问题，面试时保持自信和真诚。需要我帮你模拟一下吗？',
    ];
    return replies[Math.floor(Math.random() * replies.length)];
  }

  if (/(简历|resume|cv|履历)/i.test(lower)) {
    return '简历确实是求职的第一关！一份好的简历要做到：结构清晰、内容量化、亮点突出。你可以把简历内容发给我，我帮你做一次完整的诊断，从格式到内容逐项分析~';
  }

  if (/(实习|intern|暑期|日常实习|找实习)/i.test(lower)) {
    const gradeReplies: Record<GradeLevel, string> = {
      freshman: '大一就开始关注实习，很有前瞻性！不过大一主要以探索和打基础为主，可以关注一些体验性质的实习或者校园项目，积累经验。',
      sophomore: '大二找实习正当时！建议先确定想做的方向，然后针对性地准备简历和面试。日常实习竞争相对小一些，是很好的起步机会。',
      junior: '大三的暑期实习非常关键！很多公司暑期实习有转正机会。建议现在就开始投递，多投几家，拿到offer后再做选择。',
      senior: '大四的话，如果是找全职工作前的补充实习也不错。不过如果已经有确定的offer了，也可以好好享受毕业前的时光~',
    };
    return gradeReplies[grade] || gradeReplies.junior;
  }

  if (/(规划|方向|未来|出路|怎么走|career|职业)/i.test(lower)) {
    return '职业规划这件事，越早思考越好，但也不用太焦虑。先了解自己的兴趣和优势，再看看市场需要什么样的人才，找到交集就是你的方向。你现在有比较感兴趣的领域吗？';
  }

  if (/(腾讯|鹅厂|大厂|bat|字节|阿里)/i.test(lower)) {
    return '你对大厂感兴趣呀！腾讯（鹅厂）确实是一个很好的平台，技术氛围浓厚，产品线丰富，对校招生的培养体系也很完善。想了解腾讯的哪个方面？部门、岗位、面试流程还是工作体验？';
  }

  if (/(谢谢|感谢|thanks|thank)/i.test(lower)) {
    return '不客气！能帮到你就好~ 视频通话就是让你感觉更真实、更亲近嘛。还有什么想聊的继续问哦！';
  }

  if (/(再见|拜拜|bye|结束|挂断)/i.test(lower)) {
    return '好的，那我们下次再聊！祝你一切顺利，有问题随时来找我~ 拜拜！👋';
  }

  // 默认回复
  const defaultReplies = [
    '嗯，你说得很有道理！从我的角度看，你可以多关注一下行业动态和岗位要求，提前做好准备总是好的。',
    '这个问题很有意思~ 我觉得关键是要找到适合自己的节奏。每个人的成长路径都不一样，不用太着急。',
    '明白了！结合你的情况，建议分几步走：先了解、再准备、后行动。需要我帮你梳理一个具体的计划吗？',
    '好的，我理解了。其实求职这件事，信息差很重要。多跟学长学姐交流、多看面经、多投递，慢慢就有感觉了。',
    '说得对！除了硬技能，软实力也很重要——沟通能力、团队协作、学习能力，这些都是面试官会考察的点。',
  ];

  return defaultReplies[Math.floor(Math.random() * defaultReplies.length)];
}
