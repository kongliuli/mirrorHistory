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
    label: '思维坐标',
    shortLabel: '诗性直觉',
    lowLabel: '理性推演',
    highLabel: '直觉诗性',
    description: '面对未知与复杂局势时，你更倚重严密的逻辑拆解与实证，还是审美的顿悟、象征与直觉跳跃。',
    lowSummary: '习惯抽丝剥茧、用结构与因果校准世界，追求经得起验证的清晰答案。',
    highSummary: '擅长在碎片与意象中捕捉整体神韵，通过感受力与跨界联想抵达真相。',
  },
  {
    key: 'order',
    label: '处世结构',
    shortLabel: '破界革新',
    lowLabel: '秩序建构',
    highLabel: '破界革新',
    description: '衡量你在既有规则、经典范式与全新可能之间的站位——倾向守护并完善体系，还是打破边界另起炉灶。',
    lowSummary: '尊重制度、章法与长期积累，擅长把混乱收拢为稳固可延续的秩序。',
    highSummary: '对陈规天然保持警觉，更愿意质疑共识、重塑游戏规则并开辟新径。',
  },
  {
    key: 'social',
    label: '场域能量',
    shortLabel: '聚众感召',
    lowLabel: '独行深潜',
    highLabel: '聚众感召',
    description: '观察你汲取力量与施加影响力的方式：是在静谧独处中沉淀锋芒，还是在人群舞台中凝聚共识。',
    lowSummary: '在独自思考与专注创作中能量最满，宁愿以作品和思想穿越人群而非频繁寒暄。',
    highSummary: '天生懂得调动场域气氛，擅长联结盟友、鼓舞士气并借由众人成事。',
  },
  {
    key: 'drive',
    label: '行动底色',
    shortLabel: '理想信念',
    lowLabel: '务实谋略',
    highLabel: '理想信念',
    description: '驱动你做重大人生抉择的内核：更看重现实可行性、利弊权衡与阶段战果，还是价值原则与精神纯粹。',
    lowSummary: '脚踏实地看清局势筹码，懂得迂回与借势，重视把蓝图真正落地。',
    highSummary: '内心有一根不可轻易折弯的价值标尺，愿为信仰、尊严或远大愿景承担代价。',
  },
  {
    key: 'empathy',
    label: '情绪质地',
    shortLabel: '敏锐共情',
    lowLabel: '钝感韧性',
    highLabel: '敏锐共情',
    description: '刻画你在风浪与人际中的情绪接收器：是以高度克制与冷峻耐力抵御外界噪音，还是以细腻丰沛的共情体察众生。',
    lowSummary: '在压力和争议中保持沉着自持，不易被外界波澜消耗，拥有极强的抗震能力。',
    highSummary: '能敏锐感知人心冷暖与时代微澜，悲悯、热情与情感张力是你创造力的源泉。',
  },
  {
    key: 'risk',
    label: '抉择胆魄',
    shortLabel: '冒险孤勇',
    lowLabel: '审慎蓄势',
    highLabel: '冒险孤勇',
    description: '面对信息不全的命运岔路口，你倾向反复推演后稳步落子，还是在窗口打开的一瞬纵身跃入未知。',
    lowSummary: '深信“谋定而后动”，习惯预留安全边际，在胜率清晰时再全力出击。',
    highSummary: '不被未知吓退，敢于在无人走过的荒原押注自己，把不确定性当作机遇。',
  },
];

export const DIMENSION_MAP: Record<DimensionKey, DimensionDefinition> = DIMENSIONS.reduce(
  (acc, item) => {
    acc[item.key] = item;
    return acc;
  },
  {} as Record<DimensionKey, DimensionDefinition>
);
