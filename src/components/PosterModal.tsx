import React, { useEffect, useRef, useState } from 'react';
import { Download, X } from 'lucide-react';
import { DIMENSIONS } from '../data/dimensions';
import { assetUrl } from '../utils/assetUrl';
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
) {
  let line = '';
  let row = 0;
  for (const character of Array.from(text)) {
    if (ctx.measureText(line + character).width > width && line) {
      if (row === maxLines - 1) {
        ctx.fillText(`${line.slice(0, -1)}…`, x, y + row * lineHeight);
        return;
      }
      ctx.fillText(line, x, y + row * lineHeight);
      row += 1;
      line = character;
    } else {
      line += character;
    }
  }
  ctx.fillText(line, x, y + row * lineHeight);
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
    image.crossOrigin = 'anonymous';
    const draw = (portrait: HTMLImageElement | null) => {
      if (!active) return;
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (!canvas || !ctx) {
        setError(true);
        return;
      }
      const dark = theme === 'dark';
      const bg = dark ? '#183C34' : '#FFFFFF';
      const ink = dark ? '#F1F6F1' : '#25342F';
      const muted = dark ? '#BCD1C5' : '#62716B';
      const accent = dark ? '#A4D0BB' : '#24685D';
      const line = dark ? '#406358' : '#DFE7E2';
      const font = '"PingFang SC", "Microsoft YaHei", sans-serif';
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, 900, 1200);
      ctx.textAlign = 'left';
      ctx.fillStyle = ink;
      ctx.font = `600 30px ${font}`;
      ctx.fillText('史镜', 56, 74);
      ctx.textAlign = 'right';
      ctx.fillStyle = muted;
      ctx.font = `18px ${font}`;
      ctx.fillText('历史人物性格测试', 844, 72);
      ctx.textAlign = 'left';
      ctx.strokeStyle = line;
      ctx.beginPath();
      ctx.moveTo(56, 106);
      ctx.lineTo(844, 106);
      ctx.stroke();
      ctx.font = `20px ${font}`;
      ctx.fillText('我的对照人物', 56, 155);
      ctx.fillStyle = ink;
      ctx.font = `600 48px ${font}`;
      drawLines(ctx, report.figure.name, 56, 220, 788, 56, 2);
      if (portrait) {
        const ratio = Math.max(264 / portrait.naturalWidth, 352 / portrait.naturalHeight);
        ctx.save();
        ctx.beginPath();
        ctx.rect(56, 300, 264, 352);
        ctx.clip();
        ctx.drawImage(
          portrait,
          56 + (264 - portrait.naturalWidth * ratio) / 2,
          300,
          portrait.naturalWidth * ratio,
          portrait.naturalHeight * ratio
        );
        ctx.restore();
      } else {
        ctx.fillStyle = dark ? '#254D41' : report.figure.sealStyle.bg;
        ctx.fillRect(56, 300, 264, 352);
        ctx.fillStyle = accent;
        ctx.font = `600 130px ${font}`;
        ctx.textAlign = 'center';
        ctx.fillText(report.figure.monogram, 188, 515);
        ctx.textAlign = 'left';
      }
      ctx.fillStyle = accent;
      ctx.font = `600 86px ${font}`;
      ctx.fillText(`${report.matchPercent}%`, 382, 405);
      ctx.fillStyle = muted;
      ctx.font = `20px ${font}`;
      ctx.fillText('本次回答的相似度', 386, 445);
      ctx.fillStyle = ink;
      ctx.font = `22px ${font}`;
      drawLines(ctx, report.figure.role, 386, 502, 448, 34, 3);
      ctx.fillStyle = muted;
      ctx.font = `18px ${font}`;
      drawLines(ctx, `${report.figure.lifespan} · ${report.figure.era}`, 386, 619, 448, 28, 2);
      ctx.fillStyle = ink;
      ctx.font = `600 24px ${font}`;
      ctx.fillText('六维倾向', 56, 718);
      ctx.fillStyle = muted;
      ctx.font = `16px ${font}`;
      ctx.fillText('圆点是你，短线是对照人物', 570, 718);
      DIMENSIONS.forEach((dimension, index) => {
        const y = 775 + index * 48;
        ctx.fillStyle = ink;
        ctx.font = `19px ${font}`;
        ctx.fillText(dimension.label, 56, y + 6);
        ctx.strokeStyle = line;
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.moveTo(240, y);
        ctx.lineTo(730, y);
        ctx.stroke();
        ctx.fillStyle = accent;
        ctx.beginPath();
        ctx.arc(240 + (userVector[dimension.key] / 100) * 490, y, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = dark ? '#E8BE86' : '#A76D36';
        ctx.fillRect(238 + (report.figure.vector[dimension.key] / 100) * 490, y - 11, 4, 22);
        ctx.fillStyle = muted;
        ctx.font = `17px ${font}`;
        ctx.fillText(String(userVector[dimension.key]), 782, y + 6);
      });
      ctx.strokeStyle = line;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(56, 1068);
      ctx.lineTo(844, 1068);
      ctx.stroke();
      ctx.fillStyle = muted;
      ctx.font = `16px ${font}`;
      ctx.fillText('结果用于自我探索与历史阅读，不是性格定论。', 56, 1110);
      ctx.font = `15px ${font}`;
      ctx.fillText('kongliuli.github.io/mirrorHistory', 56, 1143);
      try {
        setDownload(canvas.toDataURL('image/png'));
      } catch {
        setError(true);
      }
    };
    image.onload = () => draw(image);
    image.onerror = () => draw(null);
    if (report.figure.portraitUrl) image.src = assetUrl(report.figure.portraitUrl);
    else draw(null);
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
          <p>900 × 1200 像素 · 可直接分享</p>
        </div>
        <button
          type="button"
          className="poster-close"
          aria-label="关闭海报预览"
          autoFocus
          onClick={onClose}
        >
          <X size={22} />
        </button>
      </div>
      <fieldset className="poster-theme">
        <legend className="sr-only">选择海报样式</legend>
        {(
          [
            ['light', '简约白'],
            ['dark', '墨绿色'],
          ] as const
        ).map(([value, label]) => (
          <label key={value}>
            <input
              type="radio"
              name="poster-theme"
              value={value}
              checked={theme === value}
              onChange={() => setTheme(value)}
            />
            {label}
          </label>
        ))}
      </fieldset>
      <canvas
        ref={canvasRef}
        width={900}
        height={1200}
        aria-label={`${report.figure.name}，相似度 ${report.matchPercent}% 的结果海报`}
      />
      {error && <p role="alert">海报暂时无法生成，请关闭后重试。</p>}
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
            <Download size={17} />
            下载海报
          </a>
        ) : (
          <span role="status">正在生成…</span>
        )}
      </div>
    </dialog>
  );
};
