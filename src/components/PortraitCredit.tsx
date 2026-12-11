import React, { useEffect, useState } from 'react';
import { getPortraitCredit, type PortraitCreditRecord } from '../data/portraitCredits';

export const PortraitCredit: React.FC<{ figureId: string; dark?: boolean }> = ({ figureId, dark = false }) => {
  const [credit, setCredit] = useState<PortraitCreditRecord | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let active = true;
    setCredit(null); setFailed(false);
    void getPortraitCredit(figureId).then((value) => { if (active) setCredit(value); }).catch(() => { if (active) setFailed(true); });
    return () => { active = false; };
  }, [figureId]);
  return <div className={`portrait-credit ${dark ? 'portrait-credit-dark' : ''}`}>
    {credit ? <>
      <p><strong>{credit.kindLabel}</strong> · {credit.artist}</p>
      {credit.note && <p>{credit.note}</p>}
      <p><a href={credit.sourceUrl} target="_blank" rel="noreferrer">查看原图与出处</a><span> · </span><a href={credit.licenseUrl} target="_blank" rel="noreferrer">{credit.license}</a></p>
    </> : <p>{failed ? '出处暂时无法读取，可稍后在页脚的“图片来源”中查看。' : '正在读取图片出处…'}</p>}
  </div>;
};
