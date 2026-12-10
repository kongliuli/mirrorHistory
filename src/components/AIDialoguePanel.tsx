import React, { useEffect, useState } from 'react';
import { MessageSquare, Send, Sparkles, WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/usePWA';
import type { AIInsightResponse, ChatTurn, FigureComparisonReport } from '../types';

interface AIDialoguePanelProps {
  report: FigureComparisonReport;
  theme?: 'paper' | 'theater';
}

export const AIDialoguePanel: React.FC<AIDialoguePanelProps> = ({
  report,
  theme = 'paper',
}) => {
  const isOnline = useOnlineStatus();
  const isTheater = theme === 'theater';
  const { figure, matchPercent, dimensionComparisons } = report;

  const [activeTab, setActiveTab] = useState<'insight' | 'chat'>('chat');
  const [focusTopic, setFocusTopic] = useState('');
  const [insight, setInsight] = useState<AIInsightResponse | null>(null);
  const [insightLoading, setInsightLoading] = useState(false);
  const [insightError, setInsightError] = useState<string | null>(null);

  const [chatHistory, setChatHistory] = useState<ChatTurn[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);

  useEffect(() => {
    setInsight(null);
    setInsightError(null);
    setChatHistory([]);
    setChatError(null);
  }, [figure.id]);

  const buildDimensionsPayload = () =>
    dimensionComparisons.map((d) => ({
      key: d.key,
      label: d.label,
      lowLabel: d.lowLabel,
      highLabel: d.highLabel,
      userScore: d.userScore,
      figureScore: d.figureScore,
    }));

  const handleGenerateInsight = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!isOnline) {
      setInsightError('当前处于离线模式，连网后即可生成 AI 跨时空剧评手记。');
      return;
    }

    setInsightLoading(true);
    setInsightError(null);
    try {
      const resp = await fetch('/api/ai/insight', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          figureName: figure.name,
          figureEra: figure.era,
          figureRole: figure.role,
          figureSummary: figure.summary,
          matchPercent,
          dimensions: buildDimensionsPayload(),
          milestones: figure.biographyMilestones,
          userPromptFocus: focusTopic,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        setInsightError(data.error || '生成失败，请稍后重试。');
        return;
      }
      setInsight(data.insight as AIInsightResponse);
    } catch {
      setInsightError('网络请求受阻，请确认已连接网络后重试。');
    } finally {
      setInsightLoading(false);
    }
  };

  const sendChatMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed) return;
    if (!isOnline) {
      setChatError('当前处于离线模式，连网后即可发起后台对谈。');
      return;
    }

    const nextHistory: ChatTurn[] = [...chatHistory, { role: 'user', text: trimmed }];
    setChatHistory(nextHistory);
    setChatInput('');
    setChatLoading(true);
    setChatError(null);

    try {
      const resp = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          figureName: figure.name,
          figureEra: figure.era,
          figureRole: figure.role,
          figureQuote: figure.quote,
          matchPercent,
          dimensions: buildDimensionsPayload(),
          history: chatHistory,
          message: trimmed,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        setChatError(data.error || '对话暂时中断，请稍后重试。');
        return;
      }
      setChatHistory([...nextHistory, { role: 'model', text: data.reply }]);
    } catch {
      setChatError('无法连接服务器，请检查网络状态。');
    } finally {
      setChatLoading(false);
    }
  };

  const handleChatSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendChatMessage(chatInput);
  };

  const starterQuestions = [
    `如果当年你面对的是今天的焦虑与节奏，你会如何自处？`,
    `在「${figure.biographyMilestones[0]?.title}」那一幕，你内心真的没有动摇过吗？`,
    `我们性格分差最大的那一点，你觉得是我的幸运还是遗憾？`,
  ];

  return (
    <section
      className={`rounded-2xl border p-6 sm:p-8 space-y-6 ${
        isTheater
          ? 'bg-[#181520] border-[#2E293B] text-[#F5EFE6]'
          : 'bg-white border-[#E4DFD4] text-[#1A1816]'
      }`}
      aria-label="后台跨时空对谈与 AI 剧评手记"
    >
      <div
        className={`flex flex-wrap items-start justify-between gap-4 border-b pb-5 ${
          isTheater ? 'border-[#2B2638]' : 'border-[#EFECE4]'
        }`}
      >
        <div className="space-y-1.5">
          <p
            className={`text-xs tracking-[0.16em] uppercase ${
              isTheater ? 'text-[#E5C17B]' : 'text-[#8C6239]'
            }`}
          >
            终幕 · 后台沙龙（联网可选增强）
          </p>
          <h3 className="text-xl sm:text-2xl font-semibold">
            散场之后，与「{figure.name}」在后台对坐深谈
          </h3>
          <p className={`text-sm ${isTheater ? 'text-[#B5ADC2]' : 'text-[#57534E]'}`}>
            可以直接向{figure.name}递出纸条展开跨时空对话，或让 AI 策展人为你撰写一份专属剧评手记。
          </p>
        </div>

        <div
          className={`inline-flex items-center p-1 rounded-xl border ${
            isTheater
              ? 'bg-[#110F17] border-[#2E293B]'
              : 'bg-[#F1EDE4] border-[#E4DFD4]'
          }`}
          role="tablist"
          aria-label="切换后台功能"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'chat'}
            onClick={() => setActiveTab('chat')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer min-h-[40px] ${
              activeTab === 'chat'
                ? isTheater
                  ? 'bg-[#2A2438] text-[#F5EFE6]'
                  : 'bg-white text-[#1A1816] shadow-xs'
                : isTheater
                  ? 'text-[#A29AB0] hover:text-[#F5EFE6]'
                  : 'text-[#57534E] hover:text-[#1A1816]'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
            <span>后台对谈</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'insight'}
            onClick={() => setActiveTab('insight')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer min-h-[40px] ${
              activeTab === 'insight'
                ? isTheater
                  ? 'bg-[#2A2438] text-[#F5EFE6]'
                  : 'bg-white text-[#1A1816] shadow-xs'
                : isTheater
                  ? 'text-[#A29AB0] hover:text-[#F5EFE6]'
                  : 'text-[#57534E] hover:text-[#1A1816]'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            <span>AI 专属剧评</span>
          </button>
        </div>
      </div>

      {!isOnline && (
        <div
          className={`rounded-xl border p-4 flex items-center gap-3 text-sm ${
            isTheater
              ? 'border-[#342E42] bg-[#12101A] text-[#C5BDCE]'
              : 'border-[#DFD8CA] bg-[#F8F6F1] text-[#57534E]'
          }`}
        >
          <WifiOff className="w-4 h-4 text-[#E5C17B] shrink-0" aria-hidden="true" />
          <span>当前为离线模式。上方完整剧场演出、交互对戏与海报导出均可离线体验，恢复联网后即可开启后台实时对话。</span>
        </div>
      )}

      {activeTab === 'chat' ? (
        <div className="space-y-4">
          {chatHistory.length === 0 && (
            <div className="space-y-2.5">
              <p className={`text-xs ${isTheater ? 'text-[#9B93A8]' : 'text-[#78716C]'}`}>
                点选一张开场纸条，或直接写下你的困惑：
              </p>
              <div className="flex flex-wrap gap-2">
                {starterQuestions.map((q) => (
                  <button
                    key={q}
                    type="button"
                    disabled={chatLoading || !isOnline}
                    onClick={() => void sendChatMessage(q)}
                    className={`text-left px-3.5 py-2 min-h-[40px] rounded-lg border text-xs sm:text-sm transition-colors cursor-pointer disabled:opacity-50 ${
                      isTheater
                        ? 'border-[#322C40] bg-[#13101B] text-[#E6DEC8] hover:border-[#E5C17B] hover:text-[#E5C17B]'
                        : 'border-[#DFD8CA] bg-[#FCFBF8] text-[#44403C] hover:border-[#1E3A5F] hover:text-[#1E3A5F]'
                    }`}
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          )}

          {chatHistory.length > 0 && (
            <div className="space-y-3 max-h-[360px] overflow-y-auto pr-1">
              {chatHistory.map((turn, idx) => (
                <div
                  key={idx}
                  className={`flex ${turn.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-xl px-4 py-3 text-sm leading-relaxed ${
                      turn.role === 'user'
                        ? isTheater
                          ? 'bg-[#E5C17B] text-[#14111B] font-medium'
                          : 'bg-[#1E3A5F] text-white'
                        : isTheater
                          ? 'bg-[#12101A] border border-[#2F2A3D] text-[#F5EFE6]'
                          : 'bg-[#F5F2EB] border border-[#E4DFD4] text-[#1A1816]'
                    }`}
                  >
                    {turn.role === 'model' && (
                      <p
                        className={`text-[11px] font-medium mb-1 ${
                          isTheater ? 'text-[#E5C17B]' : 'text-[#8C6239]'
                        }`}
                      >
                        {figure.name} · 后台回信
                      </p>
                    )}
                    <p className="whitespace-pre-wrap">{turn.text}</p>
                  </div>
                </div>
              ))}
              {chatLoading && (
                <div className={`text-xs pl-1 ${isTheater ? 'text-[#A29AB0]' : 'text-[#78716C]'}`}>
                  {figure.name} 正在提笔回信…
                </div>
              )}
            </div>
          )}

          {chatError && (
            <div
              role="alert"
              className={`rounded-xl border px-4 py-3 text-sm ${
                isTheater
                  ? 'border-[#C2785C]/40 bg-[#C2785C]/12 text-[#F3D1C2]'
                  : 'border-[#9A3412]/25 bg-[#9A3412]/[0.05] text-[#7C2D12]'
              }`}
            >
              {chatError}
            </div>
          )}

          <form onSubmit={handleChatSubmit} className="flex gap-2.5">
            <label htmlFor="figure-chat-input" className="sr-only">
              向{figure.name}提问
            </label>
            <input
              id="figure-chat-input"
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder={`递一张纸条给${figure.name}…`}
              maxLength={400}
              className={`flex-1 min-h-[44px] rounded-xl border px-4 py-2.5 text-sm focus:outline-none ${
                isTheater
                  ? 'border-[#332D42] bg-[#12101A] text-[#F5EFE6] placeholder:text-[#7F788D] focus:border-[#E5C17B]'
                  : 'border-[#D8D1C4] bg-[#FCFBF8] text-[#1A1816] placeholder:text-[#A8A29E] focus:border-[#1E3A5F]'
              }`}
            />
            <button
              type="submit"
              disabled={chatLoading || !chatInput.trim() || !isOnline}
              aria-label="发送跨时空对话消息"
              className={`inline-flex items-center justify-center gap-1.5 px-5 min-h-[44px] rounded-xl text-sm font-medium disabled:opacity-50 transition-colors cursor-pointer shrink-0 ${
                isTheater
                  ? 'bg-[#E5C17B] text-[#14111B] hover:bg-[#ECCD8E]'
                  : 'bg-[#1E3A5F] text-white hover:bg-[#162C49]'
              }`}
            >
              <Send className="w-4 h-4" aria-hidden="true" />
              <span>发送</span>
            </button>
          </form>
        </div>
      ) : (
        <div className="space-y-5">
          <form onSubmit={handleGenerateInsight} className="flex flex-col sm:flex-row gap-3">
            <label htmlFor="ai-focus-input" className="sr-only">
              可选：输入你当前关心的现实议题
            </label>
            <input
              id="ai-focus-input"
              type="text"
              value={focusTopic}
              onChange={(e) => setFocusTopic(e.target.value)}
              placeholder="可选：补充你此刻的现实境遇（如转折选择、孤独创作、人际拉扯）…"
              maxLength={120}
              className={`flex-1 min-h-[44px] rounded-xl border px-4 py-2.5 text-sm focus:outline-none ${
                isTheater
                  ? 'border-[#332D42] bg-[#12101A] text-[#F5EFE6] placeholder:text-[#7F788D] focus:border-[#E5C17B]'
                  : 'border-[#D8D1C4] bg-[#FCFBF8] text-[#1A1816] placeholder:text-[#A8A29E] focus:border-[#1E3A5F]'
              }`}
            />
            <button
              type="submit"
              disabled={insightLoading || !isOnline}
              className={`inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl text-sm font-medium disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isTheater
                  ? 'bg-[#E5C17B] text-[#14111B] hover:bg-[#ECCD8E]'
                  : 'bg-[#1E3A5F] text-white hover:bg-[#162C49]'
              }`}
            >
              <Sparkles className="w-4 h-4" aria-hidden="true" />
              <span>{insightLoading ? '剧评撰稿中…' : insight ? '重新撰写剧评' : '生成专属剧评手记'}</span>
            </button>
          </form>

          {insightError && (
            <div
              role="alert"
              className={`rounded-xl border px-4 py-3 text-sm ${
                isTheater
                  ? 'border-[#C2785C]/40 bg-[#C2785C]/12 text-[#F3D1C2]'
                  : 'border-[#9A3412]/25 bg-[#9A3412]/[0.05] text-[#7C2D12]'
              }`}
            >
              {insightError}
            </div>
          )}

          {insight ? (
            <article
              className={`rounded-xl border p-5 sm:p-7 space-y-5 ${
                isTheater
                  ? 'border-[#312B40] bg-[#12101A]'
                  : 'border-[#E4DFD4] bg-[#FCFBF8]'
              }`}
            >
              <div className={`border-b pb-4 ${isTheater ? 'border-[#2A2438]' : 'border-[#E4DFD4]'}`}>
                <p className={`text-xs ${isTheater ? 'text-[#9B93A8]' : 'text-[#78716C]'}`}>
                  本场 AI 剧评手记 · 基于你的 6 维实测星轨
                </p>
                <h4 className="mt-1.5 text-xl font-semibold">{insight.headline}</h4>
              </div>

              <div
                className={`grid grid-cols-1 md:grid-cols-2 gap-6 text-sm leading-relaxed ${
                  isTheater ? 'text-[#D6CEE0]' : 'text-[#44403C]'
                }`}
              >
                <div className="space-y-1.5">
                  <p
                    className={`text-xs font-semibold tracking-wider uppercase ${
                      isTheater ? 'text-[#93C5FD]' : 'text-[#1E3A5F]'
                    }`}
                  >
                    01. 共振剖析
                  </p>
                  <p>{insight.resonanceEssay}</p>
                </div>
                <div className="space-y-1.5">
                  <p
                    className={`text-xs font-semibold tracking-wider uppercase ${
                      isTheater ? 'text-[#E5C17B]' : 'text-[#8C6239]'
                    }`}
                  >
                    02. 分叉优势
                  </p>
                  <p>{insight.divergenceEssay}</p>
                </div>
              </div>

              <div
                className={`pt-4 border-t space-y-1.5 text-sm leading-relaxed ${
                  isTheater ? 'border-[#2A2438] text-[#D6CEE0]' : 'border-[#EAE4D8] text-[#44403C]'
                }`}
              >
                <p
                  className={`text-xs font-semibold tracking-wider uppercase ${
                    isTheater ? 'text-[#F5EFE6]' : 'text-[#1A1816]'
                  }`}
                >
                  03. 平行时空改写推演
                </p>
                <p>{insight.crossroadsScenario}</p>
              </div>

              <p
                className={`pt-3 border-t font-editorial italic text-base ${
                  isTheater
                    ? 'border-[#2A2438] text-[#E5C17B]'
                    : 'border-[#EAE4D8] text-[#1E3A5F]'
                }`}
              >
                —— {insight.letterSignoff}
              </p>
            </article>
          ) : (
            <div
              className={`rounded-xl border border-dashed p-6 text-sm leading-relaxed ${
                isTheater
                  ? 'border-[#342E42] bg-[#12101A]/70 text-[#B5ADC2]'
                  : 'border-[#D8D1C4] bg-[#FCFBF8] text-[#57534E]'
              }`}
            >
              点击上方按钮，AI 将结合你的 6 维精确分差与「{figure.name}」的真实生平转折，为你落笔一份专属跨时空剧评手记。
            </div>
          )}
        </div>
      )}
    </section>
  );
};
