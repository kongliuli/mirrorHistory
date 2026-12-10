import React, { useState } from 'react';
import type { HistoricalFigure } from '../types';

interface FigurePortraitProps {
  figure: HistoricalFigure;
  className?: string;
  aspectClass?: string;
  compact?: boolean;
}

export const FigurePortrait: React.FC<FigurePortraitProps> = ({
  figure,
  className = '',
  aspectClass = 'aspect-[3/4]',
  compact = false,
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const showImage = Boolean(figure.portraitUrl) && !imgFailed;

  if (showImage) {
    return (
      <div
        className={`relative overflow-hidden bg-[#EFECE4] border border-[#E4DFD4] ${aspectClass} ${className}`}
      >
        <img
          src={figure.portraitUrl}
          alt={`${figure.name} 历史档案肖像`}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover object-top transition-transform duration-500 ease-out"
        />
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#1A1816]/45 to-transparent"
          aria-hidden="true"
        />
        <span className="pointer-events-none absolute bottom-2.5 left-3 text-[11px] font-mono tracking-wider text-[#F8F6F1]/90 tabular-nums">
          {figure.accessionNo}
        </span>
      </div>
    );
  }

  // Bespoke museum archival engraving monogram plate (zero broken image fallback)
  return (
    <div
      className={`relative overflow-hidden border border-[#DED7C8] flex flex-col justify-between select-none ${aspectClass} ${className}`}
      style={{ backgroundColor: figure.sealStyle.bg }}
      aria-label={`${figure.name} 历史典藏铭牌`}
    >
      {/* Archival geometric frame SVG */}
      <svg
        viewBox="0 0 300 400"
        className="pointer-events-none absolute inset-0 h-full w-full"
        aria-hidden="true"
        preserveAspectRatio="none"
      >
        <rect
          x="14"
          y="14"
          width="272"
          height="372"
          fill="none"
          stroke={figure.sealStyle.accent}
          strokeOpacity="0.26"
          strokeWidth="1"
        />
        <circle
          cx="150"
          cy="185"
          r="94"
          fill="none"
          stroke={figure.sealStyle.accent}
          strokeOpacity="0.16"
          strokeWidth="1"
          strokeDasharray="3 5"
        />
        <circle
          cx="150"
          cy="185"
          r="68"
          fill="none"
          stroke={figure.sealStyle.accent}
          strokeOpacity="0.22"
          strokeWidth="1"
        />
        <line
          x1="150"
          y1="62"
          x2="150"
          y2="308"
          stroke={figure.sealStyle.accent}
          strokeOpacity="0.1"
          strokeWidth="1"
        />
        <line
          x1="40"
          y1="185"
          x2="260"
          y2="185"
          stroke={figure.sealStyle.accent}
          strokeOpacity="0.1"
          strokeWidth="1"
        />
      </svg>

      <div className={`relative z-10 flex items-center justify-between ${compact ? 'p-3' : 'p-5'}`}>
        <span className="font-mono text-[11px] tracking-widest text-[#78716C] tabular-nums">
          {figure.accessionNo}
        </span>
        <span className="text-[11px] tracking-wider text-[#78716C]">
          {figure.culture === 'east' ? '东方典藏' : '西方典藏'}
        </span>
      </div>

      <div className="relative z-10 flex flex-col items-center justify-center px-4 text-center">
        <div
          className={`font-editorial font-semibold leading-none ${
            compact ? 'text-5xl' : 'text-7xl'
          }`}
          style={{ color: figure.sealStyle.accent }}
        >
          {figure.monogram}
        </div>
        <p className={`mt-3 font-editorial text-[#1A1816] font-semibold ${compact ? 'text-sm' : 'text-lg'}`}>
          {figure.name}
        </p>
        <p className="mt-0.5 text-[11px] text-[#78716C] font-mono tabular-nums">
          {figure.lifespan}
        </p>
      </div>

      <div className={`relative z-10 text-center ${compact ? 'px-3 pb-3' : 'px-5 pb-5'}`}>
        <p className="text-[11px] text-[#57534E] truncate">{figure.era}</p>
      </div>
    </div>
  );
};
