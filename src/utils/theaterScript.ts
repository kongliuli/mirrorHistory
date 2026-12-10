import type { FigureComparisonReport } from '../types';

export interface CrossroadsChoice {
  id: 'echo' | 'diverge';
  title: string;
  subtitle: string;
  stageAction: string;
  endingNarrative: string;
  curtainLine: string;
}

export interface TheaterScript {
  overtureTitle: string;
  overtureLines: string[];
  act1Setting: string;
  stageDirection: string;
  entranceMonologue: string;
  resonanceScript: string;
  divergenceScript: string;
  crossroadsSceneTitle: string;
  crossroadsStageCue: string;
  historicalChoiceSummary: string;
  crossroadsChoices: [CrossroadsChoice, CrossroadsChoice];
  encoreLine: string;
}

export function buildTheaterScript(report: FigureComparisonReport): TheaterScript {
  const { figure, matchPercent, similarities, differences } = report;
  const topSim = similarities[0];
  const secondSim = similarities[1];
  const topDiff = differences[0];
  const turningPoint = figure.biographyMilestones[1] ?? figure.biographyMilestones[0];

  const simTraitUser =
    topSim.userScore >= 50 ? topSim.highLabel : topSim.lowLabel;
  const secondTraitUser =
    secondSim && secondSim.userScore >= 50 ? secondSim.highLabel : secondSim?.lowLabel ?? '';

  const userDiffPole = topDiff.delta >= 0 ? topDiff.highLabel : topDiff.lowLabel;
  const figureDiffPole = topDiff.delta >= 0 ? topDiff.lowLabel : topDiff.highLabel;

  const cultureScene =
    figure.culture === 'east'
      ? `烛火轻摇，墨香与松烟在木格窗外缓缓散开。`
      : `一束冷冽而澄澈的舞台追光斜落而下，照见石阶与旧手稿的轮廓。`;

  const overtureTitle = `${figure.era} · ${figure.name}`;
  const overtureLines = [
    `全场灯光渐暗，你的六维性格星轨在幕布后缓缓成型。`,
    `在「${simTraitUser}」与「${secondTraitUser}」的交汇处，有一道跨越时空的脚步声正在靠近……`,
    `当聚光灯落在「${figure.era}」，${figure.name}转过身来，与你达成 ${matchPercent}% 的灵魂共振。`,
  ];

  const act1Setting = `${figure.era}（${figure.lifespan}）· ${figure.archetype}`;
  const stageDirection = `【幕启 · 追光渐亮】${cultureScene}${figure.name}停下手中之事，越过数百年的光阴望向观众席上的你。`;

  const entranceMonologue = `“${figure.quote}”——别只把我当作史书里静止的名字。你在刚才的抉择里显露出的「${simTraitUser}」，我当年也曾凭它走过长夜。`;

  const resonanceScript = `台灯下两道影子几乎重合：你在「${topSim.label}」上得分 ${topSim.userScore}，与${figure.name}（${topSim.figureScore} 分）仅差 ${topSim.absDelta} 分。${figure.dimensionNotes[topSim.key]} 这正是你们隔空击掌的暗语。`;

  const divergenceScript = `但当灯光推近「${topDiff.label}」这一侧，两人的脚步悄然分岔——你带着更鲜明的「${userDiffPole}」（${topDiff.userScore} 分），而${figure.name}当年倚重的是「${figureDiffPole}」（${topDiff.figureScore} 分）。你并非他/她的复刻，而是同一束精神火种在当代长出的新枝。`;

  const crossroadsSceneTitle = `${turningPoint.period} · ${turningPoint.title}`;
  const crossroadsStageCue = `【剧场换景】灯光切至${figure.name}一生最关键的转折时刻：${turningPoint.detail}`;
  const historicalChoiceSummary = `在原本的历史剧本里，${figure.name}凭借「${figureDiffPole}」扛住了这一幕的风浪，也因此背负了“${figure.blindSpots[0]}”的隐秘代价。`;

  const echoChoice: CrossroadsChoice = {
    id: 'echo',
    title: `沿用${figure.name}的原剧本：以「${figureDiffPole}」正面迎局`,
    subtitle: '致敬历史原声，体验他/她当年的破局气魄',
    stageAction: `【你迈步走入聚光灯中央，接过${figure.name}手中的戏份】`,
    endingNarrative: `你选择与${figure.name}并肩走同一条险途。凭借你们共同拥有的「${simTraitUser}」，你同样能在这场风波中留下极具分量的印记；只是剧终谢幕前，舞台提醒你留意当年他/她曾踩过的暗礁——「${figure.blindSpots[0]}」。`,
    curtainLine: `两代灵魂同声应答，历史在你的呼吸里重新滚烫。`,
  };

  const divergeChoice: CrossroadsChoice = {
    id: 'diverge',
    title: `按你的当代本心改写：带着「${userDiffPole}」另辟新路`,
    subtitle: `发挥你与${figure.name}拉开最大分差（Δ${topDiff.absDelta}）的独有筹码`,
    stageAction: `【你在舞台边缘停顿半拍，将原本紧绷的剧本轻轻折出新的折痕】`,
    endingNarrative: `如果当年站在「${turningPoint.title}」现场的是你，你会把${figure.name}的「${simTraitUser}」底色，与你独有的「${userDiffPole}」结合起来。你未必会复刻同一段悲壮传奇，却很可能绕开“${figure.blindSpots[0]}”的消耗，把这场风波改写得更从容、更贴近现代人的长期胜局。`,
    curtainLine: `历史负责照见来路，而你负责把结局演成自己的版本。`,
  };

  const encoreLine = `本场演出并非宿命判词，而是一面借历史光影折射当下的镜子。`;

  return {
    overtureTitle,
    overtureLines,
    act1Setting,
    stageDirection,
    entranceMonologue,
    resonanceScript,
    divergenceScript,
    crossroadsSceneTitle,
    crossroadsStageCue,
    historicalChoiceSummary,
    crossroadsChoices: [divergeChoice, echoChoice],
    encoreLine,
  };
}
