import React, { useState } from 'react';
import type { FigureDomain, FigureIndexItem } from '../types';
import { assetUrl } from '../utils/assetUrl';

interface FigurePortraitProps {
  figure: FigureIndexItem;
  className?: string;
  aspectClass?: string;
  compact?: boolean;
}

export function getPortraitPresentation(figure: Pick<FigureIndexItem, 'portraitUrl'>, imgFailed: boolean): 'image' | 'monogram' {
  return figure.portraitUrl && !imgFailed ? 'image' : 'monogram';
}

function getPortraitDomain(figure: Pick<FigureIndexItem, 'domain' | 'role'>): FigureDomain {
  if (figure.domain) return figure.domain;
  if (/(科学|数学|技术)/.test(figure.role)) return 'sci';
  if (/(军事|探险|外交)/.test(figure.role)) return 'exp';
  if (/(政治|改革)/.test(figure.role)) return 'pol';
  if (/(哲学|思想)/.test(figure.role)) return 'phil';
  if (/(文学|艺术|音乐|诗|书画)/.test(figure.role)) return 'art';
  return 'soc';
}

function renderDomainGeometry(domain: FigureDomain, accent: string): React.ReactNode {
  const geometryProps = {
    fill: 'none',
    stroke: accent,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };

  switch (domain) {
    case 'phil':
      return (
        <g {...geometryProps} strokeOpacity="0.2" strokeWidth="1">
          <circle cx="150" cy="185" r="48" />
          <circle cx="150" cy="185" r="30" strokeDasharray="2 4" />
          <path d="M104 185h92M150 139v92" />
        </g>
      );
    case 'pol':
      return (
        <g {...geometryProps} strokeOpacity="0.18" strokeWidth="1">
          <rect x="92" y="127" width="116" height="116" />
          <rect x="110" y="145" width="80" height="80" strokeDasharray="5 4" />
          <path d="M92 185h116M150 127v116" />
        </g>
      );
    case 'sci':
      return (
        <g {...geometryProps} strokeOpacity="0.2" strokeWidth="1">
          <ellipse cx="150" cy="185" rx="76" ry="30" transform="rotate(-28 150 185)" />
          <ellipse cx="150" cy="185" rx="76" ry="30" transform="rotate(28 150 185)" />
          <circle cx="150" cy="185" r="8" fill={accent} fillOpacity="0.18" />
          <circle cx="216" cy="149" r="4" fill={accent} fillOpacity="0.36" stroke="none" />
        </g>
      );
    case 'soc':
      return (
        <g {...geometryProps} strokeOpacity="0.2" strokeWidth="1">
          <path d="M150 118l58 34v66l-58 34-58-34v-66z" />
          <path d="M92 152l58 34 58-34M150 186v66" />
          <circle cx="150" cy="186" r="7" fill={accent} fillOpacity="0.22" />
        </g>
      );
    case 'exp':
      return (
        <g {...geometryProps} strokeOpacity="0.2" strokeWidth="1">
          <path d="M150 112l14 58 52 15-52 15-14 58-14-58-52-15 52-15z" />
          <path d="M150 126v118M91 185h118" strokeDasharray="4 5" />
        </g>
      );
    case 'art':
      return (
        <g {...geometryProps} strokeOpacity="0.2" strokeWidth="1">
          <path d="M88 229c24-72 100-112 124-40 13 39-11 73-46 73-31 0-49-23-39-47 9-22 38-31 58-16" />
          <path d="M94 137l112 96M104 120l112 96" strokeDasharray="3 6" />
        </g>
      );
  }
}

export const FigurePortrait: React.FC<FigurePortraitProps> = ({
  figure,
  className = '',
  aspectClass = 'aspect-[3/4]',
  compact = false,
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const showImage = getPortraitPresentation(figure, imgFailed) === 'image';
  const portraitDomain = getPortraitDomain(figure);

  if (showImage) {
    return (
      <div
        className={`relative overflow-hidden bg-[#EFECE4] border border-[#E4DFD4] ${aspectClass} ${className}`}
      >
        <img
          src={assetUrl(figure.portraitUrl!)}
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
        {renderDomainGeometry(portraitDomain, figure.sealStyle.accent)}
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
