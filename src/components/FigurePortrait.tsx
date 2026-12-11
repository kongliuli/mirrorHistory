import React, { useEffect, useRef, useState } from 'react';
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
  const imgRef = useRef<HTMLImageElement>(null);
  const [failedUrl, setFailedUrl] = useState<string | undefined>();
  const [loadedUrl, setLoadedUrl] = useState<string | undefined>();

  useEffect(() => {
    setFailedUrl(undefined);
    if (figure.portraitUrl && imgRef.current?.complete && imgRef.current.naturalWidth > 0) {
      setLoadedUrl(figure.portraitUrl);
    }
  }, [figure.portraitUrl]);

  const showImage =
    getPortraitPresentation(
      figure,
      Boolean(figure.portraitUrl && failedUrl === figure.portraitUrl)
    ) === 'image';
  const isLoaded = Boolean(figure.portraitUrl && loadedUrl === figure.portraitUrl);

  return (
    <div className={`figure-portrait relative overflow-hidden ${aspectClass} ${className}`}>
      {/* Archival monogram stays visible until real image finishes loading, avoiding blank gray boxes */}
      {(!showImage || !isLoaded) && (
        <div
          className="figure-monogram"
          role={showImage ? undefined : 'img'}
          aria-hidden={showImage ? 'true' : undefined}
          aria-label={showImage ? undefined : `${figure.name}人物占位图`}
          style={{ color: figure.sealStyle.ink }}
        >
          {!compact && <small>{figure.culture === 'east' ? '东方人物' : '西方人物'}</small>}
          <span>{figure.monogram}</span>
          {!compact && <small>{figure.lifespan}</small>}
        </div>
      )}

      {showImage && (
        <img
          ref={imgRef}
          src={assetUrl(figure.portraitUrl!)}
          alt={`${figure.name} · ${figure.portraitKindLabel ?? '人物图像'}`}
          width={300}
          height={400}
          loading={eager ? 'eager' : 'lazy'}
          decoding={eager ? 'sync' : 'async'}
          fetchPriority={eager ? 'high' : 'auto'}
          referrerPolicy="no-referrer"
          onLoad={() => setLoadedUrl(figure.portraitUrl)}
          onError={() => setFailedUrl(figure.portraitUrl)}
          className={`relative z-1 h-full w-full object-contain p-2 transition-opacity duration-200 ${
            isLoaded ? 'opacity-100' : 'opacity-0'
          }`}
        />
      )}

      {!compact && showImage && isLoaded && (
        <span className="portrait-kind-label z-2">{figure.portraitKindLabel}</span>
      )}
    </div>
  );
};
