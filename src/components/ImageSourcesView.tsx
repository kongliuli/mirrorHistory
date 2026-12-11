import React, { useEffect, useState } from 'react';
import { loadPortraitCredits, type PortraitCreditRecord } from '../data/portraitCredits';
import { assetUrl } from '../utils/assetUrl';

export const ImageSourcesView: React.FC = () => {
  const [records, setRecords] = useState<PortraitCreditRecord[]>([]);
  const [query, setQuery] = useState('');
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let active = true;
    void loadPortraitCredits().then((value) => { if (active) setRecords(value); }).catch(() => { if (active) setFailed(true); });
    return () => { active = false; };
  }, []);
  const shown = records.filter((record) => `${record.name} ${record.artist} ${record.kindLabel}`.toLowerCase().includes(query.toLowerCase()));
  return <section className="image-sources-page">
    <p className="section-label">120 位人物的图像档案</p><h1>图片来源与使用许可</h1>
    <p>使用真实历史画像、照片、古代艺术品及纪念雕像。缺少可核实肖像的少数人物以相关史料补图，并明确标注。历史画像不一定是生前写实肖像，原作归属和人物身份请以来源页记录为准。</p>
    <p>图片来自 Wikimedia Commons，保留原图内容，以统一画框等比显示；不生成或重绘人物。每幅图的作者、许可和原始页面列在下方。海报也会带上对应的署名与来源。</p>
    <input type="search" className="source-search" aria-label="搜索图片来源" placeholder="按人物、作者或图像类型查找" value={query} onChange={(event) => setQuery(event.target.value)} />
    {failed && <p role="status">来源清单暂时无法读取，请联网后重试。</p>}
    {!records.length && !failed && <p role="status">正在读取来源清单…</p>}
    {!!records.length && <p className="sources-count">显示 {shown.length} / {records.length} 幅图像</p>}
    <div className="image-source-list">{shown.map((record) => <article key={record.id}>
      <img src={assetUrl(record.portraitUrl)} alt={`${record.name} · ${record.kindLabel}`} loading="lazy" width={96} height={128} />
      <div><h2>{record.name}<small>{record.kindLabel}</small></h2><p>{record.artist}</p>{record.note && <p>{record.note}</p>}<p><a href={record.sourceUrl} target="_blank" rel="noreferrer">原图及完整出处</a> · <a href={record.licenseUrl} target="_blank" rel="noreferrer">{record.license}</a></p></div>
    </article>)}</div>
  </section>;
};
