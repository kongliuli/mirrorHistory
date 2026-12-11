import type { DimensionDefinition, DimensionKey } from '../types';

export const DIMENSION_KEYS: DimensionKey[] = [
  'reason',
  'order',
  'social',
  'drive',
  'empathy',
  'risk',
];

export const DIMENSIONS: DimensionDefinition[] = [
  {
    key: 'reason',
    label: '思考方式',
    shortLabel: '直觉判断',
    lowLabel: '事实分析',
    highLabel: '直觉判断',
    description: '做判断时，更依靠事实与分析，还是直觉与整体感受。',
    lowSummary: '习惯先确认事实，再比较证据和不同解释。',
    highSummary: '常从整体感受和直觉中找到方向。',
  },
  {
    key: 'order',
    label: '处事习惯',
    shortLabel: '尝试改变',
    lowLabel: '遵循规则',
    highLabel: '尝试改变',
    description: '面对已有做法，更喜欢沿用和完善，还是尝试新的方式。',
    lowSummary: '重视清晰的规则和经过检验的做法。',
    highSummary: '愿意调整惯例，为目标寻找新的办法。',
  },
  {
    key: 'social',
    label: '社交倾向',
    shortLabel: '交流协作',
    lowLabel: '独立专注',
    highLabel: '交流协作',
    description: '做事与恢复精力时，更需要独处，还是与人交流。',
    lowSummary: '独处和专注的时间，往往能帮助你恢复精力。',
    highSummary: '与人交流和一起行动，往往能带给你动力。',
  },
  {
    key: 'drive',
    label: '行动动力',
    shortLabel: '理想驱动',
    lowLabel: '现实考量',
    highLabel: '理想驱动',
    description: '做长期选择时，更看重实际回报，还是自己认定的价值。',
    lowSummary: '习惯考虑现实条件、投入和实际收获。',
    highSummary: '愿意为自己认定有意义的事情持续投入。',
  },
  {
    key: 'empathy',
    label: '情绪回应',
    shortLabel: '感受优先',
    lowLabel: '问题优先',
    highLabel: '感受优先',
    description: '回应他人的困扰时，更先关注事情本身，还是当事人的感受。',
    lowSummary: '面对情绪和压力，倾向先厘清问题、寻找办法。',
    highSummary: '容易注意到他人的情绪，倾向先理解他们的处境。',
  },
  {
    key: 'risk',
    label: '冒险倾向',
    shortLabel: '探索尝试',
    lowLabel: '谨慎稳妥',
    highLabel: '探索尝试',
    description: '面对未知，更需要充分准备，还是愿意在尝试中摸索。',
    lowSummary: '希望先了解风险、留出余地，再做决定。',
    highSummary: '愿意接受不确定性，在行动中了解新的可能。',
  },
];

export const DIMENSION_MAP: Record<DimensionKey, DimensionDefinition> = DIMENSIONS.reduce(
  (acc, item) => {
    acc[item.key] = item;
    return acc;
  },
  {} as Record<DimensionKey, DimensionDefinition>
);
