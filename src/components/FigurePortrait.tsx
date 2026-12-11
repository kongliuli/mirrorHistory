import React, { useState } from 'react';
import type { FigureIndexItem } from '../types';
import { assetUrl } from '../utils/assetUrl';

interface FigurePortraitProps {
  figure: FigureIndexItem;
  className?: string;
  aspectClass?: string;
  compact?: boolean;
  eager?: boolean;
}

export function getPortraitPresentation(
  figure: Pick<FigureIndexItem, 'portraitUrl'>,
  imgFailed: boolean
): 'image' | 'monogram' {
  return figure.portraitUrl && !imgFailed ? 'image' : 'monogram';
}

export const FigurePortrait: React.FC<FigurePortraitProps> = ({
  figure,
  className = '',
  aspectClass = 'aspect-[3/4]',
  compact = false,
  eager = false,
}) => {
  const [failedUrl, setFailedUrl] = useState<string | undefined>();
  const showImage =
    getPortraitPresentation(
      figure,
      Boolean(figure.portraitUrl && failedUrl === figure.portraitUrl)
    ) === 'image';
  return (
    <div
      className={`figure-portrait relative overflow-hidden ${aspectClass} ${className}`}
      style={{ backgroundColor: '#EFE9DD' }}
    >
      {showImage ? (
        <img
          src={assetUrl(figure.portraitUrl!)}
          alt={`${figure.name} · ${figure.portraitKindLabel ?? '人物图像'}`}
          width={300}
          height={400}
          loading={eager ? 'eager' : 'lazy'}
          fetchPriority={eager ? 'high' : 'auto'}
          referrerPolicy="no-referrer"
          onError={() => setFailedUrl(figure.portraitUrl)}
          className="h-full w-full object-contain p-2"
        />
      ) : (
        <div
          className="figure-monogram"
          role="img"
          aria-label={`${figure.name}人物占位图`}
          style={{ color: figure.sealStyle.ink }}
        >
          {!compact && <small>{figure.culture === 'east' ? '东方人物' : '西方人物'}</small>}
          <span>{figure.monogram}</span>
          {!compact && <small>{figure.lifespan}</small>}
        </div>
      )}
      {!compact && showImage && <span className="portrait-kind-label">{figure.portraitKindLabel}</span>}
    </div>
  );
};
