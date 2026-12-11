import React, { useEffect, useRef, useState } from 'react';
import { Download, X } from 'lucide-react';
import { DIMENSIONS } from '../data/dimensions';
import { assetUrl } from '../utils/assetUrl';
import type { FigureComparisonReport, PersonalityVector } from '../types';

const LIBRARY_SIZE = 120;

interface PosterModalProps {
  report: FigureComparisonReport;
  userVector: PersonalityVector;
  onClose: () => void;
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines: number
): number {
  const chars = Array.from(text);
  let line = '';
  let currentY = y;
  let lineCount = 0;

  for (let i = 0; i < chars.length; i++) {
    const testLine = line + chars[i];
    if (ctx.measureText(testLine).width > maxWidth && line.length > 0) {
      lineCount++;
      if (lineCount >= maxLines) {
        ctx.fillText(line.slice(0, -1) + '…', x, currentY);
        return currentY + lineHeight;
      }
      ctx.fillText(line, x, currentY);
      line = chars[i];
      currentY += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line) {
    ctx.fillText(line, x, currentY);
    currentY += lineHeight;
  }
  return currentY;
}

export const PosterModal: React.FC<PosterModalProps> = ({
  report,
  userVector,
  onClose,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [posterTheme, setPosterTheme] = useState<'theater' | 'paper'>('theater');
  const [downloadUrl, setDownloadUrl] = useState<string>('');
  const { figure, matchPercent, similarities, differences } = report;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 900;
    const H = 1200;
    canvas.width = W;
    canvas.height = H;

    const isDark = posterTheme === 'theater';

    const palette = isDark
      ? {
          bg: '#14111B',
          frame: '#3B3249',
          divider: '#2D263B',
          title: '#F5EFE6',
          muted: '#9F96AE',
          body: '#D4CCE0',
          accentPrimary: '#93C5FD',
          accentGold: '#E5C17B',
          grid: '#332C42',
          boxBg: '#1C1726',
          boxBorder: '#342C45',
          userFill: 'rgba(147, 197, 253, 0.22)',
          figFill: 'rgba(229, 193, 123, 0.2)',
        }
      : {
          bg: '#F8F6F1',
          frame: '#D8D1C4',
          divider: '#E4DFD4',
          title: '#1A1816',
          muted: '#78716C',
          body: '#44403C',
          accentPrimary: '#1E3A5F',
          accentGold: '#8C6239',
          grid: '#DDD6C8',
          boxBg: '#EFECE4',
          boxBorder: '#DDD6C8',
          userFill: 'rgba(30, 58, 95, 0.22)',
          figFill: 'rgba(140, 98, 57, 0.18)',
        };

    const drawPoster = (portraitImg: HTMLImageElement | null) => {
      ctx.fillStyle = palette.bg;
      ctx.fillRect(0, 0, W, H);

      if (isDark) {
        const glow = ctx.createRadialGradient(W / 2, 120, 20, W / 2, 220, 560);
        glow.addColorStop(0, 'rgba(229, 193, 123, 0.16)');
        glow.addColorStop(1, 'rgba(20, 17, 27, 0)');
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, W, H);
      }

      // Double theatrical frame
      ctx.strokeStyle = palette.frame;
      ctx.lineWidth = 2;
      ctx.strokeRect(32, 32, W - 64, H - 64);
      if (isDark) {
        ctx.strokeStyle = 'rgba(229, 193, 123, 0.28)';
        ctx.lineWidth = 1;
        ctx.strokeRect(42, 42, W - 84, H - 84);
      }

      // Header Playbill bar
      ctx.fillStyle = palette.accentGold;
      ctx.font = '500 20px "Noto Sans SC", sans-serif';
      ctx.fillText(isDark ? '史镜小剧场 · 跨时空特映戏票' : '史镜 · 跨时空人格志', 68, 86);
      ctx.textAlign = 'right';
      ctx.fillStyle = palette.muted;
      ctx.font = '500 18px "IBM Plex Mono", monospace';
      ctx.fillText(
         `第 ${figure.accessionNo} / ${LIBRARY_SIZE} 席 · ${figure.culture === 'east' ? '东方剧目' : '西方剧目'}`,
        W - 68,
        86
      );
      ctx.textAlign = 'left';

      ctx.strokeStyle = palette.divider;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(68, 108);
      ctx.lineTo(W - 68, 108);
      ctx.stroke();

      // Portrait box
      const px = 68;
      const py = 138;
      const pw = 250;
      const ph = 330;

      ctx.save();
      ctx.beginPath();
      ctx.rect(px, py, pw, ph);
      ctx.clip();
      if (portraitImg) {
        const imgAspect = portraitImg.width / portraitImg.height;
        const boxAspect = pw / ph;
        let sx = 0,
          sy = 0,
          sw = portraitImg.width,
          sh = portraitImg.height;
        if (imgAspect > boxAspect) {
          sw = portraitImg.height * boxAspect;
          sx = (portraitImg.width - sw) / 2;
        } else {
          sh = portraitImg.width / boxAspect;
        }
        ctx.drawImage(portraitImg, sx, sy, sw, sh, px, py, pw, ph);
      } else {
        ctx.fillStyle = isDark ? '#1D1829' : figure.sealStyle.bg;
        ctx.fillRect(px, py, pw, ph);
        ctx.strokeStyle = isDark ? '#E5C17B' : figure.sealStyle.accent;
        ctx.globalAlpha = 0.3;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(px + 14, py + 14, pw - 28, ph - 28);
        ctx.beginPath();
        ctx.arc(px + pw / 2, py + ph / 2, 74, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = 1;
        ctx.fillStyle = isDark ? '#E5C17B' : figure.sealStyle.accent;
        ctx.textAlign = 'center';
        ctx.font = '600 108px "Noto Serif SC", Georgia, serif';
        ctx.fillText(figure.monogram, px + pw / 2, py + ph / 2 + 34);
        ctx.textAlign = 'left';
      }
      ctx.restore();

      ctx.strokeStyle = isDark ? 'rgba(229, 193, 123, 0.45)' : '#DDD6C8';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(px, py, pw, ph);

      // Right identity block
      const rx = 354;
      ctx.fillStyle = palette.muted;
      ctx.font = '500 20px "Noto Sans SC", sans-serif';
      ctx.fillText(`${figure.era} · ${figure.lifespan}`, rx, 174);

      ctx.fillStyle = palette.title;
      ctx.font = '700 54px "Noto Serif SC", Georgia, serif';
      ctx.fillText(figure.name, rx, 240);

      ctx.fillStyle = palette.accentGold;
      ctx.font = '500 24px "Noto Serif SC", Georgia, serif';
      ctx.fillText(figure.archetype, rx, 282);

      ctx.fillStyle = isDark ? palette.accentGold : palette.accentPrimary;
      ctx.font = '700 68px "IBM Plex Mono", monospace';
      ctx.fillText(`${matchPercent}%`, rx, 370);
      ctx.fillStyle = palette.muted;
      ctx.font = '500 20px "Noto Sans SC", sans-serif';
      ctx.fillText('六维灵魂共振度', rx + 165, 362);

      ctx.fillStyle = palette.body;
      ctx.font = 'italic 22px "Noto Serif SC", Georgia, serif';
      wrapText(ctx, `“${figure.quote}”`, rx, 424, W - rx - 68, 32, 2);

      // Perforated ticket divider line
      ctx.strokeStyle = palette.divider;
      ctx.setLineDash(isDark ? [6, 6] : []);
      ctx.beginPath();
      ctx.moveTo(68, 502);
      ctx.lineTo(W - 68, 502);
      ctx.stroke();
      ctx.setLineDash([]);

      // Dual Radar Chart (Left middle)
      const rcx = 236;
      const rcy = 672;
      const rr = 108;

      const polar = (idx: number, val: number) => {
        const a = -Math.PI / 2 + (idx * Math.PI * 2) / 6;
        const dist = (val / 100) * rr;
        return { x: rcx + dist * Math.cos(a), y: rcy + dist * Math.sin(a) };
      };

      [25, 50, 75, 100].forEach((lvl) => {
        ctx.beginPath();
        DIMENSIONS.forEach((_, idx) => {
          const p = polar(idx, lvl);
          if (idx === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        });
        ctx.closePath();
        ctx.strokeStyle = palette.grid;
        ctx.lineWidth = 1;
        ctx.stroke();
      });

      DIMENSIONS.forEach((dim, idx) => {
        const end = polar(idx, 100);
        ctx.beginPath();
        ctx.moveTo(rcx, rcy);
        ctx.lineTo(end.x, end.y);
        ctx.strokeStyle = palette.grid;
        ctx.stroke();

        const lp = polar(idx, 126);
        ctx.fillStyle = palette.body;
        ctx.font = '500 16px "Noto Sans SC", sans-serif';
        ctx.textAlign = Math.abs(lp.x - rcx) < 10 ? 'center' : lp.x > rcx ? 'left' : 'right';
        ctx.fillText(dim.shortLabel, lp.x, lp.y + 5);
      });
      ctx.textAlign = 'left';

      // Figure polygon
      ctx.beginPath();
      DIMENSIONS.forEach((dim, idx) => {
        const p = polar(idx, figure.vector[dim.key]);
        if (idx === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      });
      ctx.closePath();
      ctx.fillStyle = palette.figFill;
      ctx.fill();
      ctx.setLineDash([7, 4]);
      ctx.strokeStyle = palette.accentGold;
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.setLineDash([]);

      // User polygon
      ctx.beginPath();
      DIMENSIONS.forEach((dim, idx) => {
        const p = polar(idx, userVector[dim.key]);
        if (idx === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      });
      ctx.closePath();
      ctx.fillStyle = palette.userFill;
      ctx.fill();
      ctx.strokeStyle = palette.accentPrimary;
      ctx.lineWidth = 3;
      ctx.stroke();

      // Legend beneath radar
      ctx.fillStyle = palette.accentPrimary;
      ctx.fillRect(102, 858, 20, 10);
      ctx.fillStyle = palette.title;
      ctx.font = '500 16px "Noto Sans SC", sans-serif';
      ctx.fillText('你的光轨', 130, 869);

      ctx.fillStyle = palette.accentGold;
      ctx.fillRect(228, 858, 20, 10);
      ctx.fillStyle = palette.title;
      ctx.fillText(figure.name, 256, 869);

      // Right Middle: Similarities & Differences
      const sx = 456;
      const sw = W - sx - 68;
      let cy = 544;

      ctx.fillStyle = palette.accentPrimary;
      ctx.font = '600 21px "Noto Serif SC", Georgia, serif';
      ctx.fillText('同频独白 · 最相似的两个维度', sx, cy);
      cy += 30;

      similarities.forEach((item) => {
        ctx.fillStyle = palette.title;
        ctx.font = '600 18px "Noto Sans SC", sans-serif';
        ctx.fillText(`${item.label}（差值仅 ${item.absDelta} 分）`, sx, cy);
        cy += 24;
        ctx.fillStyle = palette.body;
        ctx.font = '400 16px "Noto Sans SC", sans-serif';
        cy = wrapText(ctx, item.narrative, sx, cy, sw, 23, 3) + 12;
      });

      cy += 8;
      ctx.fillStyle = palette.accentGold;
      ctx.font = '600 21px "Noto Serif SC", Georgia, serif';
      ctx.fillText('命运分叉 · 拉开差距的维度', sx, cy);
      cy += 30;

      differences.slice(0, 1).forEach((item) => {
        ctx.fillStyle = palette.title;
        ctx.font = '600 18px "Noto Sans SC", sans-serif';
        ctx.fillText(`${item.label}（你 ${item.userScore} vs ${figure.name} ${item.figureScore}）`, sx, cy);
        cy += 24;
        ctx.fillStyle = palette.body;
        ctx.font = '400 16px "Noto Sans SC", sans-serif';
        cy = wrapText(ctx, item.narrative, sx, cy, sw, 23, 3);
      });

      // Bottom Crossroads Reflection Box
      ctx.fillStyle = palette.boxBg;
      ctx.fillRect(68, 912, W - 136, 174);
      ctx.strokeStyle = palette.boxBorder;
      ctx.strokeRect(68, 912, W - 136, 174);

      ctx.fillStyle = palette.accentGold;
      ctx.font = '600 19px "Noto Serif SC", Georgia, serif';
      ctx.fillText('第四幕注记 · 命运十字路口', 96, 948);
      ctx.fillStyle = palette.body;
      ctx.font = '400 17px "Noto Sans SC", sans-serif';
      wrapText(ctx, report.crossroadsPrompt, 96, 982, W - 192, 26, 4);

      // Footer compliance note
      ctx.fillStyle = palette.muted;
      ctx.font = '400 16px "Noto Sans SC", sans-serif';
       ctx.fillText(`百席馆藏人格投射 · 仅供自我探索与阅读参考`, 68, 1134);
      ctx.textAlign = 'right';
      ctx.font = '500 16px "IBM Plex Mono", monospace';
      ctx.fillText('CHRONICLE MIRROR THEATER', W - 68, 1134);
      ctx.textAlign = 'left';

      try {
        setDownloadUrl(canvas.toDataURL('image/png'));
      } catch {
        setDownloadUrl('');
      }
    };

    if (figure.portraitUrl) {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => drawPoster(img);
      img.onerror = () => drawPoster(null);
      img.src = assetUrl(figure.portraitUrl);
    } else {
      drawPoster(null);
    }
  }, [figure, matchPercent, similarities, differences, report.crossroadsPrompt, userVector, posterTheme]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-xs p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="poster-modal-title"
    >
      <div className="w-full max-w-xl rounded-2xl bg-[#181422] border border-[#342C45] text-[#F5EFE6] p-5 sm:p-6 shadow-2xl my-auto space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div>
             <p className="text-xs tracking-widest text-[#E5C17B] uppercase">百席馆藏 · 3:4 剧场纪念海报</p>
             <h3 id="poster-modal-title" className="text-lg font-semibold text-[#F5EFE6]">
               你 × {figure.name} · 第 {figure.accessionNo} 席 · {matchPercent}% 特映戏票
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭海报预览"
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-[#B5ADC2] hover:bg-[#272035] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Poster Style Switcher */}
        <div className="flex items-center justify-between gap-3">
          <div
            className="inline-flex items-center p-1 rounded-xl bg-[#110E18] border border-[#2F283E]"
            role="tablist"
            aria-label="切换海报画风"
          >
            <button
              type="button"
              role="tab"
              aria-selected={posterTheme === 'theater'}
              onClick={() => setPosterTheme('theater')}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer min-h-[34px] ${
                posterTheme === 'theater'
                  ? 'bg-[#E5C17B] text-[#14111B]'
                  : 'text-[#B5ADC2] hover:text-[#F5EFE6]'
              }`}
            >
              剧场夜幕版
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={posterTheme === 'paper'}
              onClick={() => setPosterTheme('paper')}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer min-h-[34px] ${
                posterTheme === 'paper'
                  ? 'bg-[#E5C17B] text-[#14111B]'
                  : 'text-[#B5ADC2] hover:text-[#F5EFE6]'
              }`}
            >
              馆藏宣纸版
            </button>
          </div>
          <span className="text-xs text-[#9E95AC]">离线高清绘制</span>
        </div>

        <div className="bg-[#0F0C15] rounded-xl p-3 flex items-center justify-center border border-[#292336]">
          <canvas
            ref={canvasRef}
            data-testid="share-poster-canvas"
            className="w-full max-w-[360px] h-auto rounded-lg shadow-lg"
          />
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2.5 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 min-h-[44px] rounded-lg border border-[#342C45] text-sm text-[#C8C0D4] hover:text-[#F5EFE6] cursor-pointer"
          >
            关闭
          </button>
          {downloadUrl && (
            <a
              href={downloadUrl}
              download={`史镜剧场_${figure.name}_${matchPercent}pct.png`}
              className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-lg bg-[#E5C17B] text-[#14111B] text-sm font-semibold hover:bg-[#EED091] transition-colors whitespace-nowrap"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>下载高清海报</span>
            </a>
          )}
        </div>
      </div>
    </div>
  );
};
