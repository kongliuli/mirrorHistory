import React, { useState } from 'react';
import { DIMENSIONS } from '../data/dimensions';
import type { DimensionKey, PersonalityVector } from '../types';

interface DualRadarChartProps {
  userVector: PersonalityVector;
  figureVector: PersonalityVector;
  figureName: string;
  theme?: 'paper' | 'theater';
}

const CX = 190;
const CY = 165;
const RADIUS = 104;
const LEVELS = [25, 50, 75, 100];

function polarToCartesian(index: number, value: number, radiusScale = 1): { x: number; y: number } {
  const angle = -Math.PI / 2 + (index * 2 * Math.PI) / 6;
  const r = (value / 100) * RADIUS * radiusScale;
  return {
    x: CX + r * Math.cos(angle),
    y: CY + r * Math.sin(angle),
  };
}

function buildPolygonPoints(vector: PersonalityVector): string {
  return DIMENSIONS.map((dim, i) => {
    const pt = polarToCartesian(i, vector[dim.key]);
    return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
  }).join(' ');
}

export const DualRadarChart: React.FC<DualRadarChartProps> = ({
  userVector,
  figureVector,
  figureName,
  theme = 'paper',
}) => {
  const [activeKey, setActiveKey] = useState<DimensionKey | null>(null);
  const activeDim = activeKey ? DIMENSIONS.find((d) => d.key === activeKey) : null;

  const isTheater = theme === 'theater';
  const gridStroke = isTheater ? '#353042' : '#DDD6C8';
  const userStroke = isTheater ? '#93C5FD' : '#1E5B50';
  const userFill = isTheater ? '#60A5FA' : '#1E5B50';
  const figureStroke = isTheater ? '#E5C17B' : '#A66E38';
  const figureFill = isTheater ? '#E5C17B' : '#A66E38';
  const dotOutline = isTheater ? '#16131E' : '#FAF8F3';

  return (
    <div className="w-full" data-testid="dual-radar-chart">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
        <div className={`flex items-center gap-5 text-xs ${isTheater ? 'text-[#B8B0C2]' : 'text-[#62716B]'}`}>
          <span className="inline-flex items-center gap-2">
            <span
              className="inline-block h-2.5 w-5 rounded-xs border-2"
              style={{
                borderColor: userStroke,
                backgroundColor: isTheater ? 'rgba(147,197,253,0.22)' : 'rgba(30,58,95,0.2)',
              }}
            />
            <span className={`font-medium ${isTheater ? 'text-[#F5EFE6]' : 'text-[#25342F]'}`}>
              你的回答
            </span>
          </span>
          <span className="inline-flex items-center gap-2">
            <span
              className="inline-block h-2.5 w-5 rounded-xs border-2 border-dashed"
              style={{
                borderColor: figureStroke,
                backgroundColor: isTheater ? 'rgba(229,193,123,0.2)' : 'rgba(140,98,57,0.2)',
              }}
            />
            <span className={`font-medium ${isTheater ? 'text-[#F5EFE6]' : 'text-[#25342F]'}`}>
              {figureName}
            </span>
          </span>
        </div>
        <span className={`text-xs ${isTheater ? 'text-[#9B93A8]' : 'text-[#5F6E67]'}`}>
          越靠外圈越偏该端 · 点击顶点看分差
        </span>
      </div>

      <svg
        viewBox="0 0 380 336"
        className="w-full max-w-[420px] mx-auto overflow-visible"
        role="img"
        aria-label={`你与${figureName}的六维性格双轨雷达对比图`}
      >
        {LEVELS.map((lvl) => {
          const pts = DIMENSIONS.map((_, i) => {
            const pt = polarToCartesian(i, lvl);
            return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
          }).join(' ');
          return (
            <polygon
              key={lvl}
              points={pts}
              fill="none"
              stroke={gridStroke}
              strokeWidth={lvl === 100 ? '1.2' : '0.85'}
              strokeDasharray={lvl === 50 ? '3 3' : undefined}
            />
          );
        })}

        {DIMENSIONS.map((dim, i) => {
          const end = polarToCartesian(i, 100);
          return (
            <line
              key={dim.key}
              x1={CX}
              y1={CY}
              x2={end.x}
              y2={end.y}
              stroke={gridStroke}
              strokeWidth="0.9"
            />
          );
        })}

        {/* Historical Figure Polygon */}
        <polygon
          points={buildPolygonPoints(figureVector)}
          fill={figureFill}
          fillOpacity={isTheater ? '0.18' : '0.16'}
          stroke={figureStroke}
          strokeWidth="2.1"
          strokeDasharray="6 3"
          strokeLinejoin="round"
        />

        {/* User Polygon */}
        <polygon
          points={buildPolygonPoints(userVector)}
          fill={userFill}
          fillOpacity={isTheater ? '0.2' : '0.2'}
          stroke={userStroke}
          strokeWidth="2.4"
          strokeLinejoin="round"
        />

        {/* Figure vertices */}
        {DIMENSIONS.map((dim, i) => {
          const pt = polarToCartesian(i, figureVector[dim.key]);
          return (
            <rect
              key={`fig-${dim.key}`}
              x={pt.x - 3.5}
              y={pt.y - 3.5}
              width="7"
              height="7"
              transform={`rotate(45 ${pt.x} ${pt.y})`}
              fill={figureStroke}
              stroke={dotOutline}
              strokeWidth="1.2"
            />
          );
        })}

        {/* User vertices */}
        {DIMENSIONS.map((dim, i) => {
          const pt = polarToCartesian(i, userVector[dim.key]);
          const isSelected = activeKey === dim.key;
          return (
            <circle
              key={`user-${dim.key}`}
              cx={pt.x}
              cy={pt.y}
              r={isSelected ? 5.5 : 4.2}
              fill={userStroke}
              stroke={dotOutline}
              strokeWidth="1.5"
            />
          );
        })}

        {/* Axis labels */}
        {DIMENSIONS.map((dim, i) => {
          const labelPt = polarToCartesian(i, 126);
          const isSelected = activeKey === dim.key;
          const anchor =
            Math.abs(labelPt.x - CX) < 12 ? 'middle' : labelPt.x > CX ? 'start' : 'end';
          const delta = Math.abs(userVector[dim.key] - figureVector[dim.key]);
          return (
            <g
              key={`label-${dim.key}`}
              onClick={() => setActiveKey(isSelected ? null : dim.key)}
              className="cursor-pointer"
            >
              <text
                x={labelPt.x}
                y={labelPt.y - 3}
                textAnchor={anchor}
                className={`text-[12px] font-medium transition-colors ${
                  isTheater
                    ? isSelected
                      ? 'fill-[#E5C17B]'
                      : 'fill-[#F5EFE6]'
                    : isSelected
                      ? 'fill-[#24685D]'
                      : 'fill-[#25342F]'
                }`}
              >
                {dim.shortLabel}
              </text>
              <text
                x={labelPt.x}
                y={labelPt.y + 12}
                textAnchor={anchor}
                className={`text-[10.5px] font-mono tabular-nums ${
                  isTheater ? 'fill-[#A8A0B5]' : 'fill-[#62716B]'
                }`}
              >
                你 {userVector[dim.key]} · Δ{delta}
              </text>
            </g>
          );
        })}
      </svg>

      {activeDim && (
        <div
          className={`mt-3 pt-3 border-t text-xs flex flex-wrap items-center justify-between gap-2 ${
            isTheater
              ? 'border-[#2E293A] text-[#D8D1C4]'
              : 'border-[#DFE7E2] text-[#44403C]'
          }`}
        >
          <div>
            <span className={`font-semibold ${isTheater ? 'text-[#F5EFE6]' : 'text-[#25342F]'}`}>
              {activeDim.label}
            </span>
            <span className="mx-1.5 opacity-60">·</span>
            <span>
              {activeDim.lowLabel} ↔ {activeDim.highLabel}
            </span>
          </div>
          <div
            className={`font-mono tabular-nums ${
              isTheater ? 'text-[#E5C17B]' : 'text-[#24685D]'
            }`}
          >
            你 {userVector[activeDim.key]} / {figureName} {figureVector[activeDim.key]}（差{' '}
            {Math.abs(userVector[activeDim.key] - figureVector[activeDim.key])}）
          </div>
        </div>
      )}
    </div>
  );
};
