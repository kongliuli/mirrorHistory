import React, { useEffect, useRef, useState } from 'react';
import { Download, X } from 'lucide-react';
import { DIMENSIONS } from '../data/dimensions';
import { assetUrl } from '../utils/assetUrl';
import { getPortraitCredit, type PortraitCreditRecord } from '../data/portraitCredits';
import { PortraitCredit } from './PortraitCredit';
import type { FigureComparisonReport, PersonalityVector } from '../types';

interface PosterModalProps {
  report: FigureComparisonReport;
  userVector: PersonalityVector;
  onClose: () => void;
}

function drawLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  width: number,
  lineHeight: number,
  maxLines: number
): number {
  let line = '';
  let row = 0;
  for (const character of Array.from(text)) {
    if (ctx.measureText(line + character).width > width && line) {
      if (row === maxLines - 1) {
        ctx.fillText(`${line.slice(0, -1)}…`, x, y + row * lineHeight);
        return row + 1;
      }
      ctx.fillText(line, x, y + row * lineHeight);
      row += 1;
      line = character;
    } else {
      line += character;
    }
  }
  if (line) {
    ctx.fillText(line, x, y + row * lineHeight);
    return row + 1;
  }
  return row;
}

function fillRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

function strokeRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.stroke();
}

function drawMiniRadar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  userVector: PersonalityVector,
  figureVector: PersonalityVector,
  palette: {
    grid: string;
    userStroke: string;
    userFill: string;
    figureStroke: string;
    figureFill: string;
    muted: string;
    sansFont: string;
  }
) {
  const getPoint = (index: number, value: number, scale = 1) => {
    const angle = -Math.PI / 2 + (index * 2 * Math.PI) / 6;
    const r = (value / 100) * radius * scale;
    return { x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle) };
  };

  // Concentric hexagons
  [33, 66, 100].forEach((lvl) => {
    ctx.beginPath();
    DIMENSIONS.forEach((_, i) => {
      const pt = getPoint(i, lvl);
      if (i === 0) ctx.moveTo(pt.x, pt.y);
      else ctx.lineTo(pt.x, pt.y);
    });
    ctx.closePath();
    ctx.strokeStyle = palette.grid;
    ctx.lineWidth = lvl === 100 ? 1.5 : 1;
    ctx.stroke();
  });

  // Spokes
  DIMENSIONS.forEach((_, i) => {
    const pt = getPoint(i, 100);
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(pt.x, pt.y);
    ctx.strokeStyle = palette.grid;
    ctx.lineWidth = 1;
    ctx.stroke();
  });

  // Figure polygon
  ctx.beginPath();
  DIMENSIONS.forEach((dim, i) => {
    const pt = getPoint(i, figureVector[dim.key]);
    if (i === 0) ctx.moveTo(pt.x, pt.y);
    else ctx.lineTo(pt.x, pt.y);
  });
  ctx.closePath();
  ctx.fillStyle = palette.figureFill;
  ctx.fill();
  ctx.save();
  ctx.setLineDash([6, 4]);
  ctx.strokeStyle = palette.figureStroke;
  ctx.lineWidth = 2.2;
  ctx.stroke();
  ctx.restore();

  // User polygon
  ctx.beginPath();
  DIMENSIONS.forEach((dim, i) => {
    const pt = getPoint(i, userVector[dim.key]);
    if (i === 0) ctx.moveTo(pt.x, pt.y);
    else ctx.lineTo(pt.x, pt.y);
  });
  ctx.closePath();
  ctx.fillStyle = palette.userFill;
  ctx.fill();
  ctx.strokeStyle = palette.userStroke;
  ctx.lineWidth = 2.6;
  ctx.stroke();

  // Axis labels
  ctx.font = `500 14px ${palette.sansFont}`;
  ctx.fillStyle = palette.muted;
  DIMENSIONS.forEach((dim, i) => {
    const pt = getPoint(i, 100, 1.26);
    ctx.textAlign = Math.abs(pt.x - cx) < 10 ? 'center' : pt.x > cx ? 'left' : 'right';
    ctx.fillText(dim.shortLabel, pt.x, pt.y + 5);
  });
  ctx.textAlign = 'left';
}

export const PosterModal: React.FC<PosterModalProps> = ({ report, userVector, onClose }) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [download, setDownload] = useState('');
  const [error, setError] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      dialog?.close();
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  useEffect(() => {
    let active = true;
    setDownload('');
    setError(false);
    const image = new Image();
    let credit: PortraitCreditRecord | null = null;

    const draw = (portrait: HTMLImageElement | null) => {
      if (!active || !credit) return;
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (!canvas || !ctx) {
        setError(true);
        return;
      }

      const dark = theme === 'dark';
      const bg = dark ? '#14352E' : '#FAF8F3';
      const cardBg = dark ? '#1B443B' : '#F3EFE6';
      const frameBg = dark ? '#204C42' : '#ECE6D8';
      const ink = dark ? '#F6F2E8' : '#1F2D28';
      const muted = dark ? '#B6C9C0' : '#5F6E67';
      const accent = dark ? '#7ED1B5' : '#1E5B50';
      const gold = dark ? '#E5C17B' : '#A66E38';
      const line = dark ? 'rgba(229, 193, 123, 0.24)' : '#DFD9CB';
      const barTrack = dark ? 'rgba(246, 242, 232, 0.14)' : '#E4DED0';
      const serif = '"Songti SC", "Noto Serif SC", "STSong", "SimSun", Georgia, serif';
      const sans = '-apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif';
      const mono = 'ui-monospace, SFMono-Regular, Menlo, monospace';

      // Background
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, 900, 1200);

      // Double Archival Border Frame
      ctx.strokeStyle = line;
      ctx.lineWidth = 2;
      strokeRoundedRect(ctx, 26, 26, 848, 1148, 16);
      ctx.lineWidth = 1;
      strokeRoundedRect(ctx, 36, 36, 828, 1128, 10);

      // Header Bar: Brand Seal + Title + Accession Number
      ctx.fillStyle = dark ? gold : accent;
      fillRoundedRect(ctx, 64, 62, 42, 42, 10);
      ctx.fillStyle = dark ? '#14352E' : '#FAF8F3';
      ctx.font = `700 24px ${serif}`;
      ctx.textAlign = 'center';
      ctx.fillText('镜', 85, 91);

      ctx.textAlign = 'left';
      ctx.fillStyle = ink;
      ctx.font = `700 28px ${serif}`;
      ctx.fillText('史镜', 120, 91);
      ctx.fillStyle = muted;
      ctx.font = `400 15px ${sans}`;
      ctx.fillText('跨时空人格志', 188, 90);

      ctx.textAlign = 'right';
      ctx.fillStyle = gold;
      ctx.font = `600 15px ${mono}`;
      const cultureLabel = report.figure.culture === 'east' ? '东方镜像' : '西方镜像';
      ctx.fillText(`${cultureLabel} · NO.${report.figure.accessionNo}`, 836, 89);
      ctx.textAlign = 'left';

      // Header Divider
      ctx.strokeStyle = line;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(64, 122);
      ctx.lineTo(836, 122);
      ctx.stroke();

      // Portrait Frame (Left)
      const px = 64;
      const py = 148;
      const pw = 252;
      const ph = 336;
      ctx.fillStyle = frameBg;
      fillRoundedRect(ctx, px, py, pw, ph, 12);
      ctx.strokeStyle = line;
      ctx.lineWidth = 1.5;
      strokeRoundedRect(ctx, px, py, pw, ph, 12);

      if (portrait) {
        const pad = 12;
        const innerW = pw - pad * 2;
        const innerH = ph - pad * 2;
        const ratio = Math.min(innerW / portrait.naturalWidth, innerH / portrait.naturalHeight);
        const dw = portrait.naturalWidth * ratio;
        const dh = portrait.naturalHeight * ratio;
        ctx.save();
        ctx.beginPath();
        ctx.roundRect(px + 4, py + 4, pw - 8, ph - 8, 8);
        ctx.clip();
        ctx.drawImage(
          portrait,
          px + (pw - dw) / 2,
          py + (ph - dh) / 2,
          dw,
          dh
        );
        ctx.restore();
      } else {
        ctx.fillStyle = accent;
        ctx.font = `700 112px ${serif}`;
        ctx.textAlign = 'center';
        ctx.fillText(report.figure.monogram, px + pw / 2, py + ph / 2 + 36);
        ctx.textAlign = 'left';
      }

      // Portrait kind badge inside frame bottom-left
      const imageLabel =
        credit.kind === 'document'
          ? '相关史料（非本人画像）'
          : credit.kind === 'memorial'
            ? '纪念雕像（非本人肖像）'
            : credit.kind === 'posthumous'
              ? '后世画像（非生前写实）'
              : credit.kindLabel;
      ctx.font = `500 13px ${sans}`;
      const labelW = Math.min(pw - 24, ctx.measureText(imageLabel).width + 18);
      ctx.fillStyle = dark ? 'rgba(20, 53, 46, 0.88)' : 'rgba(250, 248, 243, 0.92)';
      fillRoundedRect(ctx, px + 12, py + ph - 36, labelW, 24, 6);
      ctx.fillStyle = dark ? '#E2EBE6' : '#4E493F';
      ctx.fillText(imageLabel, px + 21, py + ph - 19, pw - 40);

      // Right Hero Metadata
      const rx = 352;
      const rw = 484;

      // Match Pill & Big Score
      ctx.fillStyle = dark ? 'rgba(126, 209, 181, 0.14)' : '#EAF2EE';
      fillRoundedRect(ctx, rx, 148, 210, 44, 22);
      ctx.fillStyle = accent;
      ctx.font = `600 16px ${sans}`;
      ctx.fillText('本次相似度', rx + 18, 176);
      ctx.font = `700 28px ${mono}`;
      ctx.fillText(`${report.matchPercent}%`, rx + 114, 179);

      // Name (Serif Display)
      ctx.fillStyle = ink;
      const nameSize = report.figure.name.length > 7 ? 42 : 52;
      ctx.font = `700 ${nameSize}px ${serif}`;
      const nameRows = drawLines(ctx, report.figure.name, rx, 254, rw, nameSize + 10, 2);

      const afterNameY = 254 + (nameRows - 1) * (nameSize + 10) + 34;
      ctx.fillStyle = dark ? gold : accent;
      ctx.font = `500 20px ${sans}`;
      const roleRows = drawLines(ctx, report.figure.role, rx, afterNameY, rw, 30, 2);

      const eraY = afterNameY + roleRows * 30 + 6;
      ctx.fillStyle = muted;
      ctx.font = `400 16px ${mono}`;
      ctx.fillText(`${report.figure.era} · ${report.figure.lifespan}`, rx, eraY);

      // Top Similar & Top Difference Highlight Pills
      const topSimilar = report.similarities[0];
      const topDiff = report.differences[0];
      const pillY = Math.max(eraY + 26, 392);
      if (topSimilar && topDiff) {
        // Similar card
        ctx.fillStyle = cardBg;
        fillRoundedRect(ctx, rx, pillY, 234, 88, 12);
        ctx.fillStyle = accent;
        ctx.font = `600 14px ${sans}`;
        ctx.fillText(`最像 · 仅差 ${topSimilar.absDelta} 分`, rx + 16, pillY + 28);
        ctx.fillStyle = ink;
        ctx.font = `600 18px ${sans}`;
        ctx.fillText(topSimilar.label, rx + 16, pillY + 58);

        // Diff card
        ctx.fillStyle = cardBg;
        fillRoundedRect(ctx, rx + 248, pillY, 236, 88, 12);
        ctx.fillStyle = gold;
        ctx.font = `600 14px ${sans}`;
        ctx.fillText(`反差 · 相差 ${topDiff.absDelta} 分`, rx + 264, pillY + 28);
        ctx.fillStyle = ink;
        ctx.font = `600 18px ${sans}`;
        ctx.fillText(topDiff.label, rx + 264, pillY + 58);
      }

      // Quote Card (Full Width)
      const qy = 514;
      const qh = 112;
      ctx.fillStyle = cardBg;
      fillRoundedRect(ctx, 64, qy, 772, qh, 12);
      ctx.fillStyle = gold;
      fillRoundedRect(ctx, 64, qy, 5, qh, 3);

      ctx.fillStyle = ink;
      ctx.font = `400 21px ${serif}`;
      drawLines(ctx, `“${report.figure.quote}”`, 90, qy + 40, 722, 32, 2);
      ctx.fillStyle = muted;
      ctx.font = `400 14px ${sans}`;
      ctx.textAlign = 'right';
      ctx.fillText(`—— ${report.figure.quoteSource}`, 814, qy + 94);
      ctx.textAlign = 'left';

      // Section Title: 6D Comparison
      const sy = 670;
      ctx.fillStyle = ink;
      ctx.font = `700 22px ${serif}`;
      ctx.fillText('六维性格对照', 64, sy);

      // Legend on right
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.arc(632, sy - 6, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = muted;
      ctx.font = `400 15px ${sans}`;
      ctx.fillText('你', 646, sy - 1);

      ctx.fillStyle = gold;
      ctx.fillRect(692, sy - 14, 4, 16);
      ctx.fillStyle = muted;
      ctx.fillText(report.figure.name.slice(0, 6), 706, sy - 1);

      // Left: Mini Dual Radar Chart
      drawMiniRadar(ctx, 214, 845, 108, userVector, report.figure.vector, {
        grid: line,
        userStroke: accent,
        userFill: dark ? 'rgba(126, 209, 181, 0.22)' : 'rgba(30, 91, 80, 0.18)',
        figureStroke: gold,
        figureFill: dark ? 'rgba(229, 193, 123, 0.16)' : 'rgba(166, 110, 56, 0.15)',
        muted,
        sansFont: sans,
      });

      // Right: 6 Compact Dimension Bars
      DIMENSIONS.forEach((dimension, index) => {
        const y = 720 + index * 52;
        const bx = 420;
        const bw = 356;

        ctx.fillStyle = ink;
        ctx.font = `600 16px ${sans}`;
        ctx.fillText(dimension.label, bx, y);

        ctx.fillStyle = muted;
        ctx.font = `400 14px ${mono}`;
        ctx.textAlign = 'right';
        ctx.fillText(
          `${userVector[dimension.key]} / ${report.figure.vector[dimension.key]}`,
          836,
          y
        );
        ctx.textAlign = 'left';

        // Track
        const trackY = y + 16;
        ctx.fillStyle = barTrack;
        fillRoundedRect(ctx, bx, trackY - 3, bw, 6, 3);

        // Figure tick
        const figX = bx + (report.figure.vector[dimension.key] / 100) * bw;
        ctx.fillStyle = gold;
        fillRoundedRect(ctx, figX - 2.5, trackY - 9, 5, 18, 2);

        // User dot
        const userX = bx + (userVector[dimension.key] / 100) * bw;
        ctx.fillStyle = accent;
        ctx.beginPath();
        ctx.arc(userX, trackY, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = bg;
        ctx.lineWidth = 2;
        ctx.stroke();
      });

      // Footer Divider & Mandatory Wikimedia Attribution
      ctx.strokeStyle = line;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(64, 1042);
      ctx.lineTo(836, 1042);
      ctx.stroke();

      ctx.fillStyle = muted;
      ctx.font = `400 13px ${sans}`;
      drawLines(ctx, `图像：${credit.artist} · ${credit.license}`, 64, 1068, 772, 18, 2);
      ctx.fillText(`原图：commons.wikimedia.org/?curid=${credit.commonsPageId}`, 64, 1106);
      ctx.fillText(credit.licenseUrl, 64, 1126);
      ctx.fillText(
        `${credit.license.includes('BY-SA') ? `海报依 ${credit.license} 共享 · ` : ''}等比展示与报告排版 · kongliuli.github.io/mirrorHistory`,
        64,
        1148
      );

      try {
        setDownload(canvas.toDataURL('image/png'));
      } catch {
        setError(true);
      }
    };

    image.onload = () => draw(image);
    image.onerror = () => {
      if (active) setError(true);
    };
    void getPortraitCredit(report.figure.id)
      .then((value) => {
        if (!active) return;
        credit = value;
        if (report.figure.portraitUrl) image.src = assetUrl(report.figure.portraitUrl);
        else setError(true);
      })
      .catch(() => {
        if (active) setError(true);
      });

    return () => {
      active = false;
      image.onload = null;
      image.onerror = null;
    };
  }, [report, userVector, theme]);

  return (
    <dialog
      ref={dialogRef}
      className="poster-dialog"
      aria-labelledby="poster-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <div className="poster-dialog-header">
        <div>
          <h2 id="poster-title">保存结果海报</h2>
          <p>900 × 1200 高清馆藏卡 · 长按图片或点击下载</p>
        </div>
        <button
          type="button"
          className="poster-close"
          aria-label="关闭海报预览"
          onClick={onClose}
        >
          <X size={20} />
        </button>
      </div>

      <div className="poster-theme-tabs" role="radiogroup" aria-label="选择海报样式">
        {(
          [
            ['light', '宣纸白'],
            ['dark', '深墨绿'],
          ] as const
        ).map(([value, label]) => (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={theme === value}
            onClick={() => setTheme(value)}
            className={`poster-theme-tab ${theme === value ? 'is-active' : ''}`}
          >
            <span className={`poster-swatch is-${value}`} aria-hidden="true" />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {/* Hidden offscreen canvas used to render PNG; visible <img> supports long-press save on mobile */}
      <canvas
        ref={canvasRef}
        width={900}
        height={1200}
        className={download ? 'sr-only' : 'poster-preview-canvas'}
        aria-hidden={Boolean(download)}
      />

      {download && (
        <img
          src={download}
          width={900}
          height={1200}
          alt={`${report.figure.name}，相似度 ${report.matchPercent}% 的结果海报`}
          className="poster-preview-img"
        />
      )}

      <p className="poster-mobile-tip">提示：手机浏览器或微信内可直接长按上方海报保存到相册。</p>

      <PortraitCredit figureId={report.figure.id} />

      {error && (
        <p role="alert" className="text-sm text-[#9A3412] mt-2">
          请联网确认图片与出处已加载，再关闭窗口重试生成海报。
        </p>
      )}

      <div className="poster-dialog-actions">
        <button type="button" className="ui-button ui-button-quiet" onClick={onClose}>
          返回结果
        </button>
        {download ? (
          <a
            className="ui-button ui-button-primary"
            href={download}
            download={`史镜-${report.figure.name}-${theme}.png`}
          >
            <Download size={17} aria-hidden="true" />
            下载海报 PNG
          </a>
        ) : !error ? (
          <span role="status" className="text-sm text-[#5F6E67] self-center">
            正在绘制海报…
          </span>
        ) : null}
      </div>
    </dialog>
  );
};
