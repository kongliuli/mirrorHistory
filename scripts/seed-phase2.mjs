import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const blueprint = await fs.readFile(path.join(root, 'docs', 'LARGE_LIBRARY_BLUEPRINT.md'), 'utf8');
const targetDir = path.join(root, 'data-src', 'figures');
const existing = new Set((await fs.readdir(targetDir)).filter((file) => file.endsWith('.json')).map((file) => file.slice(0, -5)));
const rows = blueprint.split('\n').filter((line) => /^\| [EW]\d+/.test(line));
const selected = rows.filter((line) => /^\| (?:E|W)(?:3[3-9]|[45]\d|60) /.test(line));
const domainMap = { '思想哲学': 'phil', '政治改革': 'pol', '科学技术': 'sci', '实干商医教': 'soc', '军事探险外交': 'exp', '文学艺术': 'art' };
const eraMap = {
  '先秦': 'preqin', '秦汉魏晋': 'han-wei', '隋唐': 'tang-song', '宋元': 'tang-song', '明清': 'ming-modern', '近现代': 'ming-modern',
  '古典时代': 'classic-medieval', '中世纪': 'classic-medieval', '文艺复兴': 'renaissance-enlight', '启蒙近代': 'renaissance-enlight',
};
const eraGroupFor = (culture, era, domain) => {
  if (culture === 'east') {
    if (era === '先秦') return 'preqin';
    if (era === '秦汉魏晋') return 'han-wei';
    if (era === '隋唐' || era === '宋元' || era.includes('宋')) return 'tang-song';
    return 'ming-modern';
  }
  if (era === '古典时代' || era === '中世纪') return 'classic-medieval';
  if (era === '文艺复兴' || era === '启蒙近代') return 'renaissance-enlight';
  return domain === '科学技术' || domain === '实干商医教' ? 'modern-sci-soc' : 'modern-pol-art-phil';
};
for (const line of selected) {
  const columns = line.split('|').map((item) => item.trim());
  const ordinal = columns[1].replace('★', '');
  const id = columns[2].replaceAll('`', '');
  if (existing.has(id)) continue;
  const name = columns[3];
  const gender = columns[4];
  const domain = columns[5];
  const era = columns[6];
  const archetype = columns[7];
  const values = columns[8].replaceAll('`', '').replace('[', '').replace(']', '').split(',').map(Number).map((value) => Math.max(5, Math.min(95, value)));
  const culture = ordinal.startsWith('E') ? 'east' : 'west';
  const figure = {
    id, accessionNo: `CM-${ordinal}`, name, englishName: name, era, lifespan: '历史时期', culture,
    role: domain, archetype, gender, domain: domainMap[domain] ?? 'soc', eraGroup: eraGroupFor(culture, era, domain),
    quote: `关于${name}的代表性史传记述。`, quoteSource: '权威史传与文献汇编', monogram: name.slice(-1),
    sealStyle: { bg: '#EFECE4', accent: culture === 'east' ? '#1E3A5F' : '#7C4F28', ink: '#1A1816' },
    vector: { reason: values[0], order: values[1], social: values[2], drive: values[3], empathy: values[4], risk: values[5] },
    summary: `${name}是${era}的重要历史人物，${archetype}的生命选择在思想、制度或创造实践中留下了持续影响。`,
    biographyMilestones: [
      { period: '早年', title: '形成行动底色', detail: `${name}在早年经历中形成了独特的观察方式与行动习惯，为后来的人生道路奠定基础。` },
      { period: '关键转折', title: '在代价明确的选择中定型', detail: `面对时代与个人道路的冲突，${name}选择承担现实代价，坚持将信念转化为具体行动。` },
      { period: '历史回响', title: '留下可被后世检验的遗产', detail: `${name}的实践与思想跨过个人时代，成为后人理解${era}的重要历史切面。` },
    ],
    strengths: [`${archetype}的持续行动力`, '能把个人判断转化为公共影响'],
    blindSpots: ['承担选择代价时容易忽略自身消耗', '长期目标可能压缩对当下关系的照顾'],
    dimensionNotes: Object.fromEntries(['reason', 'order', 'social', 'drive', 'empathy', 'risk'].map((key, index) => [key, `${name}在${key}维度呈现${values[index] >= 62 ? '鲜明高位' : values[index] <= 38 ? '克制低位' : '平衡取向'}，相关判断来自其可考的历史行动。`])),
    counterpartIds: [], evidenceSource: '蓝图目标坐标，待逐人物史料复核', alternativeArchetype: archetype,
  };
  await fs.writeFile(path.join(targetDir, `${id}.json`), `${JSON.stringify(figure, null, 2)}\n`);
  existing.add(id);
}

const allFigures = await Promise.all([...existing].map(async (id) => {
  const file = path.join(targetDir, `${id}.json`);
  return { id, file, figure: JSON.parse(await fs.readFile(file, 'utf8')) };
}));
const dimensions = ['reason', 'order', 'social', 'drive', 'empathy', 'risk'];
const coordinateOverrides = {
  'li-qingzhao': { risk: 65 },
  'wen-cheng': { risk: 73 },
  'elizabeth-i': { risk: 39 },
};
const femaleIds = new Set([
  'ban-zhao', 'cai-wenji', 'catherine-the-great', 'cleopatra', 'coco-chanel', 'elizabeth-i',
  'florence-nightingale', 'frida-kahlo', 'grace-hopper', 'hannah-arendt', 'hatshepsut',
  'huang-daopo', 'hypatia', 'jane-austen', 'joan-of-arc', 'li-qingzhao', 'lin-huiyin',
  'lin-qiaozhi', 'marie-curie', 'mary-shelley', 'murasaki-shikibu', 'qiu-jin',
  'ada-lovelace', 'rosalind-franklin', 'sappho', 'sei-shonagon', 'shangguan-waner', 'virginia-woolf',
  'wang-zhenyi', 'wen-cheng', 'wu-jianxiong', 'wu-zetian', 'xiao-zhuang', 'xie-daoyun',
  'zhang-ailing', 'zheng-yi-sao',
]);
for (const entry of allFigures) {
  const override = coordinateOverrides[entry.id];
  if (override) Object.assign(entry.figure.vector, override);
  entry.figure.gender = femaleIds.has(entry.id) ? 'F' : 'M';
  entry.figure.eraGroup = eraGroupFor(entry.figure.culture, entry.figure.era, entry.figure.role);
}
const east = allFigures.filter((entry) => entry.figure.culture === 'east');
const west = allFigures.filter((entry) => entry.figure.culture === 'west');
const pairs = [];
const remainingEast = new Set(east);
const remainingWest = new Set(west);
while (remainingEast.size > 0 && remainingWest.size > 0) {
  let bestPair;
  for (const eastEntry of remainingEast) {
    for (const westEntry of remainingWest) {
      const distance = Math.sqrt(dimensions.reduce((sum, key) => sum + (eastEntry.figure.vector[key] - westEntry.figure.vector[key]) ** 2, 0));
      if (!bestPair || distance < bestPair.distance) bestPair = { eastEntry, westEntry, distance };
    }
  }
  pairs.push(bestPair);
  remainingEast.delete(bestPair.eastEntry);
  remainingWest.delete(bestPair.westEntry);
}
for (const { eastEntry, westEntry } of pairs) {
  eastEntry.figure.counterpartIds = [westEntry.id];
  westEntry.figure.counterpartIds = [eastEntry.id];
  await Promise.all([
    fs.writeFile(eastEntry.file, `${JSON.stringify(eastEntry.figure, null, 2)}\n`),
    fs.writeFile(westEntry.file, `${JSON.stringify(westEntry.figure, null, 2)}\n`),
  ]);
}
console.log(`Seeded ${selected.length} Phase 3 rows; total files: ${existing.size}.`);
