import React, { useState } from 'react';
import { Download, WifiOff, X } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWA';

interface PWAInstallButtonProps {
  compact?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ compact = false }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuide(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={`inline-flex items-center justify-center gap-2 border border-[#D8D1C4] bg-white text-[#25342F] hover:border-[#24685D] hover:text-[#24685D] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#24685D] ${
          compact ? 'px-3 py-2 text-xs min-h-[40px]' : 'px-4 py-2.5 text-sm min-h-[44px]'
        } rounded-lg font-medium`}
      >
        <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>添加到桌面</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-guide-title"
        >
          <div className="w-full max-w-md rounded-2xl bg-[#FFFFFF] border border-[#DFE7E2] p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs text-[#62716B]">下次打开更方便</p>
                <h3 id="pwa-guide-title" className="mt-1 text-xl font-semibold text-[#25342F]">
                  将「史镜」添加到主屏幕
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="关闭安装指引"
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-[#62716B] hover:bg-[#EBE6DC] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {isIOS ? (
              <ol className="mt-4 space-y-2.5 text-sm text-[#44403C] leading-relaxed list-decimal list-inside">
                <li>
                  在 Safari 底部工具栏点击 <strong>分享</strong> 图标。
                </li>
                <li>
                  向下滑动菜单，选择 <strong>添加到主屏幕</strong>。
                </li>
                <li>
                  点击右上角 <strong>添加</strong>，即可像原生应用一样全屏、离线查阅你的历史人物档案。
                </li>
              </ol>
            ) : (
              <ol className="mt-4 space-y-2.5 text-sm text-[#44403C] leading-relaxed list-decimal list-inside">
                <li>
                  在 Chrome、Edge 或桌面浏览器地址栏右侧，点击 <strong>安装应用</strong> 图标。
                </li>
                <li>
                  或在浏览器右上角菜单中选择 <strong>安装「史镜 · 跨时空人格志」</strong>。
                </li>
                <li>
                  联网完成缓存后，可离线测评、查看双轨雷达与已缓存的人物档案。
                </li>
              </ol>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-6 w-full min-h-[44px] rounded-lg bg-[#24685D] text-white text-sm font-medium hover:bg-[#174D43] transition-colors cursor-pointer"
            >
              知道了
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-20 md:bottom-5 left-4 z-40 flex items-center gap-2 rounded-lg bg-[#25342F] text-[#FFFFFF] px-3.5 py-2 text-xs shadow-lg border border-[#3A352F]"
    >
      <WifiOff className="w-3.5 h-3.5 text-[#E5C17B] shrink-0" aria-hidden="true" />
      <span>当前处于离线模式 · 本地测评、图鉴与海报可正常使用</span>
    </div>
  );
};
