import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import type { TheaterScript } from '../../utils/theaterScript';

interface ActFourCrossroadsDuetProps {
  script: TheaterScript;
}

export const ActFourCrossroadsDuet: React.FC<ActFourCrossroadsDuetProps> = ({ script }) => {
  const [chosenCrossroads, setChosenCrossroads] = useState<'diverge' | 'echo' | null>(null);

  const selectedCrossroadsOutcome = useMemo(() => {
    if (!chosenCrossroads) return null;
    return script.crossroadsChoices.find((c) => c.id === chosenCrossroads) ?? null;
  }, [chosenCrossroads, script.crossroadsChoices]);

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-7"
      aria-label="第四幕：命运对戏"
    >
      <div className="space-y-1.5 border-b border-[#272133] pb-5">
        <p className="text-xs tracking-[0.2em] text-[#E5C17B] uppercase">
          第四幕 · 命运对戏（互动剧本）
        </p>
        <h2 className="text-2xl sm:text-3xl font-semibold text-[#F5EFE6]">
          若你踏入「{script.crossroadsSceneTitle}」的现场
        </h2>
      </div>

      <div className="rounded-2xl bg-[#181422] border border-[#302940] p-6 sm:p-8 space-y-6">
        <div className="space-y-3">
          <p className="font-editorial italic text-base text-[#E5C17B] leading-relaxed">
            {script.crossroadsStageCue}
          </p>
          <p className="text-sm text-[#CFC7DA] leading-relaxed">{script.historicalChoiceSummary}</p>
        </div>

        <div className="space-y-3 pt-2">
          <p className="text-xs tracking-wider text-[#9E95AC] uppercase">
            现在轮到你上台接戏——请选择你的走位：
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {script.crossroadsChoices.map((choice) => {
              const isPicked = chosenCrossroads === choice.id;
              return (
                <button
                  key={choice.id}
                  type="button"
                  onClick={() => setChosenCrossroads(choice.id)}
                  className={`text-left rounded-xl border p-5 transition-all cursor-pointer space-y-2 ${
                    isPicked
                      ? 'border-[#E5C17B] bg-[#E5C17B]/12'
                      : 'border-[#332B42] bg-[#13101B] hover:border-[#E5C17B]/60'
                  }`}
                >
                  <p className="text-sm sm:text-base font-semibold text-[#F5EFE6]">
                    {choice.title}
                  </p>
                  <p className="text-xs text-[#A59DB3]">{choice.subtitle}</p>
                </button>
              );
            })}
          </div>
        </div>

        <AnimatePresence mode="wait">
          {selectedCrossroadsOutcome && (
            <motion.div
              key={selectedCrossroadsOutcome.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="rounded-xl bg-[#110E18] border border-[#E5C17B]/35 p-5 sm:p-6 space-y-3"
            >
              <p className="text-xs font-editorial text-[#E5C17B]">
                {selectedCrossroadsOutcome.stageAction}
              </p>
              <p className="text-sm sm:text-base text-[#F5EFE6] leading-relaxed">
                {selectedCrossroadsOutcome.endingNarrative}
              </p>
              <p className="pt-2 border-t border-[#292336] font-editorial italic text-sm text-[#93C5FD]">
                —— {selectedCrossroadsOutcome.curtainLine}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.section>
  );
};
