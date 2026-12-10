import type { AssessmentQuestion, DimensionKey } from '../types';

const DIMENSION_COPY: Record<DimensionKey, [string, string, string, string]> = {
  reason: ['拆解事实与证据，再决定下一步', '相信第一直觉，边走边校正', '让经验和直觉共同判断', '先看问题背后的规律与隐喻'],
  order: ['先建立清晰流程与边界', '允许旧规则为新目标让路', '保留骨架，渐进调整', '从零设计一套更适合当下的秩序'],
  social: ['独自完成关键部分，再同步结果', '召集伙伴共同承担不确定性', '寻找关键盟友一起推进', '让所有相关者都参与决定'],
  drive: ['先保存体力与长期选择权', '立即投入行动，把结果做出来', '找到值得坚持的目标再出发', '用长期作品证明自己的判断'],
  empathy: ['优先考虑事实与可执行性', '先理解每个人的处境和代价', '兼顾原则与具体的人', '把最弱势者的感受放在决策中心'],
  risk: ['等信息充分后再迈步', '接受未知，先占据行动位置', '控制底线后尝试新路径', '选择最少有人走过的方向'],
};

const SCENARIOS = [
  ['危机抉择', '熟悉的计划突然失效，你会先做什么？'],
  ['精神栖息', '一段无人打扰的时间里，什么最能让你恢复能量？'],
  ['价值冲突', '回报很高的机会触碰了你的原则，你如何选择？'],
  ['理解世界', '面对一件复杂的事物，什么最先吸引你的注意？'],
  ['争议时刻', '你的观点受到权威公开质疑，你会如何回应？'],
  ['协作角色', '加入一支前往未知之地的团队，你自然会承担什么？'],
  ['低谷自处', '经历持续挫败后，什么最能把你拉回行动？'],
  ['留世印记', '百年后人们用一句话记住你，你希望那句话是什么？'],
  ['规则态度', '一套老制度低效又根深蒂固，你会怎样改变它？'],
  ['信息决策', '机会窗口即将关闭，但目前只有六成把握，你怎么办？'],
  ['人际边界', '重要关系反复触碰你的边界，你会怎样处理？'],
  ['创造时刻', '面对一张白纸，你最先想留下什么？'],
  ['权力位置', '你获得改变现实的席位，第一件事会是什么？'],
  ['历史回声', '哪一种人生姿态最容易让你久久难忘？'],
  ['公共责任', '个人理想与群体需要同时出现时，你怎样排序？'],
  ['未知旅程', '一条没有地图的路出现在眼前，你会怎样开始？'],
  ['传承选择', '你只能把一种能力交给后来者，会选择什么？'],
  ['最后一问', '回望已经走过的路，你最认可哪一种坚持？'],
] as const;

const OPTIONS = ['A', 'B', 'C', 'D'];
const DELTAS = [-18, -6, 6, 18];
const KEYS: DimensionKey[] = ['reason', 'order', 'social', 'drive', 'empathy', 'risk'];

export const ASSESSMENT_QUESTIONS: AssessmentQuestion[] = SCENARIOS.map(
  ([category, prompt], index) => {
    const key = KEYS[index % KEYS.length];
    const copy = DIMENSION_COPY[key];
    return {
      id: `q${index + 1}`,
      index: index + 1,
      category,
      quickIncluded: index < 8,
      scenario: prompt,
      prompt: `哪一种选择最接近你在这个场景中的本能？`,
      options: OPTIONS.map((letter, optionIndex) => ({
        id: `q${index + 1}_${letter.toLowerCase()}`,
        label: copy[optionIndex],
        subtext: `在「${key}」维度上选择第 ${optionIndex + 1} 档倾向`,
        deltas: { [key]: DELTAS[optionIndex] },
      })),
    };
  }
);

export function getQuestionsByMode(mode: 'quick' | 'deep'): AssessmentQuestion[] {
  return mode === 'quick'
    ? ASSESSMENT_QUESTIONS.filter((question) => question.quickIncluded)
    : ASSESSMENT_QUESTIONS;
}
