import React, { useState } from 'react';
import { CompetencyMasteryItem } from '@/types';

interface MasteryChartsProps {
  items: CompetencyMasteryItem[];
  overallMPS: number;
}

export function MasteryCharts({ items, overallMPS }: MasteryChartsProps) {
  const [activeTab, setActiveTab] = useState<'mps_bars' | 'cognitive' | 'distribution'>('mps_bars');

  const mostMastered = items.filter((i) => i.category === 'most_mastered');
  const averageMastered = items.filter((i) => i.category === 'average');
  const leastMastered = items.filter((i) => i.category === 'least_mastered');
  const total = items.length || 1;

  const mostPct = Math.round((mostMastered.length / total) * 100);
  const avgPct = Math.round((averageMastered.length / total) * 100);
  const leastPct = Math.max(0, 100 - mostPct - avgPct);

  // Group by Cognitive Domain
  const domains = ['Remembering', 'Understanding', 'Applying', 'Analyzing', 'Evaluating', 'Creating'] as const;
  const domainData = domains.map((domain) => {
    const domainItems = items.filter((i) => i.cognitiveDomain === domain);
    const avg = domainItems.length > 0
      ? domainItems.reduce((sum, item) => sum + item.mps, 0) / domainItems.length
      : 0;
    return {
      domain,
      count: domainItems.length,
      mps: avg
    };
  });

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <h3 className="text-base font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wide flex items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5 text-[#004A83] dark:text-sky-400">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 0 1 3 19.875v-6.75ZM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V8.625ZM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V4.125Z" />
            </svg>
            Graphical Competency Mastery Analytics
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-0.5">Visual MPS benchmarks & cognitive process performance breakdown</p>
        </div>
        <div className="flex gap-1.5 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl text-xs font-bold">
          <button
            onClick={() => setActiveTab('mps_bars')}
            className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
              activeTab === 'mps_bars' ? 'bg-white dark:bg-slate-900 text-[#004A83] dark:text-sky-400 shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            Competency MPS Bars
          </button>
          <button
            onClick={() => setActiveTab('distribution')}
            className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
              activeTab === 'distribution' ? 'bg-white dark:bg-slate-900 text-[#004A83] dark:text-sky-400 shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            Mastery Breakdown
          </button>
          <button
            onClick={() => setActiveTab('cognitive')}
            className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
              activeTab === 'cognitive' ? 'bg-white dark:bg-slate-900 text-[#004A83] dark:text-sky-400 shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            Bloom&apos;s Cognitive HOTS
          </button>
        </div>
      </div>
      {activeTab === 'mps_bars' && (
        <div className="space-y-5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-medium">
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 bg-emerald-500 rounded-sm inline-block"></span> Most Mastered (≥80%)
              <span className="w-3 h-3 bg-amber-400 rounded-sm inline-block ml-3"></span> Average (75-79%)
              <span className="w-3 h-3 bg-rose-500 rounded-sm inline-block ml-3"></span> Least Mastered (&lt;75%)
            </span>
            <span className="text-[11px] italic font-semibold text-slate-700 dark:text-slate-300">Dashed Line = 75% DepEd Passing Target</span>
          </div>

          <div className="space-y-4 pt-2">
            {items.map((item) => {
              const barColor = item.mps >= 80 ? 'bg-emerald-500' : item.mps >= 75 ? 'bg-amber-400' : 'bg-rose-500';
              const textColor = item.mps >= 80 ? 'text-emerald-700 dark:text-emerald-400' : item.mps >= 75 ? 'text-amber-700 dark:text-amber-400' : 'text-rose-700 dark:text-rose-400';

              return (
                <div key={item.id} className="space-y-1.5">
                  <div className="flex justify-between items-center text-xs font-bold">
                    <span className="text-slate-800 dark:text-slate-200 truncate max-w-[75%]" title={item.description}>
                      {item.description}
                    </span>
                    <span className={`font-mono text-xs ${textColor}`}>
                      {item.mps.toFixed(1)}% MPS
                    </span>
                  </div>

                  <div className="relative w-full bg-slate-100 dark:bg-slate-800 h-5 rounded-full overflow-hidden flex items-center p-0.5 border border-slate-200 dark:border-slate-700">
                    {/* DepEd 75% Reference Line */}
                    <div
                      className="absolute top-0 bottom-0 border-r-2 border-dashed border-slate-700 dark:border-slate-300 z-10 opacity-70"
                      style={{ left: '75%' }}
                      title="75% DepEd Passing Target"
                    ></div>
                    {/* DepEd 80% Reference Line */}
                    <div
                      className="absolute top-0 bottom-0 border-r-2 border-dashed border-emerald-700 dark:border-emerald-400 z-10 opacity-70"
                      style={{ left: '80%' }}
                      title="80% Most Mastered Threshold"
                    ></div>
                    <div
                      className={`h-full rounded-full ${barColor} transition-all duration-500 flex items-center justify-end pr-2 text-[10px] font-black text-white`}
                      style={{ width: `${Math.min(100, Math.max(5, item.mps))}%` }}
                    >
                      {item.mps >= 15 && `${item.mps.toFixed(1)}%`}
                    </div>
                  </div>

                  <div className="flex justify-between text-[10px] text-slate-500 dark:text-slate-400">
                    <span>Item Placement: {item.itemNumbers || 'N/A'} • {item.totalItems || 1} Items</span>
                    <span>Correct Answers: <strong className="text-slate-700 dark:text-slate-300">{item.correctAnswers || 0}</strong> / {(item.totalStudentsTested || 1) * (item.totalItems || 1)}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
      {activeTab === 'distribution' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center py-2">
          <div className="space-y-4 text-center">
            <div className="relative w-44 h-44 mx-auto flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                <path
                  className="text-slate-100 dark:text-slate-800"
                  strokeWidth="4"
                  stroke="currentColor"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
                <path
                  className="text-emerald-500 transition-all duration-700"
                  strokeDasharray={`${mostPct}, 100`}
                  strokeWidth="4"
                  strokeLinecap="round"
                  stroke="currentColor"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className={`text-3xl font-black ${overallMPS >= 75 ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'}`}>
                  {overallMPS.toFixed(1)}%
                </span>
                <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">Overall Subject MPS</span>
              </div>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 font-medium max-w-xs mx-auto">
              Overall Subject MPS is <strong className={overallMPS >= 75 ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'}>{overallMPS >= 75 ? 'ABOVE' : 'BELOW'}</strong> the 75.0% DepEd passing standard.
            </p>
          </div>
          <div className="space-y-3">
            <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-xl flex items-center justify-between">
              <div>
                <p className="text-xs font-bold uppercase text-emerald-900 dark:text-emerald-300">Most Mastered (MPS ≥ 80%)</p>
                <p className="text-xs text-emerald-700 dark:text-emerald-400 font-medium">{mostMastered.length} Competencies ({mostPct}%)</p>
              </div>
              <div className="w-12 h-12 bg-emerald-600 text-white rounded-xl flex items-center justify-center font-black text-lg shadow-sm">
                {mostPct}%
              </div>
            </div>

            <div className="p-4 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-xl flex items-center justify-between">
              <div>
                <p className="text-xs font-bold uppercase text-amber-900 dark:text-amber-300">Average Mastery (75 - 79.9%)</p>
                <p className="text-xs text-amber-700 dark:text-amber-400 font-medium">{averageMastered.length} Competencies ({avgPct}%)</p>
              </div>
              <div className="w-12 h-12 bg-amber-500 text-white rounded-xl flex items-center justify-center font-black text-lg shadow-sm">
                {avgPct}%
              </div>
            </div>

            <div className="p-4 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 rounded-xl flex items-center justify-between">
              <div>
                <p className="text-xs font-bold uppercase text-rose-900 dark:text-rose-300">Least Mastered (MPS &lt; 75%)</p>
                <p className="text-xs text-rose-700 dark:text-rose-400 font-medium">{leastMastered.length} Competencies ({leastPct}%)</p>
              </div>
              <div className="w-12 h-12 bg-rose-600 text-white rounded-xl flex items-center justify-center font-black text-lg shadow-sm">
                {leastPct}%
              </div>
            </div>
          </div>
        </div>
      )}
      {activeTab === 'cognitive' && (
        <div className="space-y-4 py-2">
          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
            Cognitive Domain Analysis based on Revised Bloom&apos;s Taxonomy (LOTS vs HOTS). Evaluates where student learning bottlenecks occur.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 pt-2">
            {domainData.map((d) => {
              const isHOTS = ['Analyzing', 'Evaluating', 'Creating'].includes(d.domain);
              const cardBg = d.mps >= 80 ? 'bg-emerald-50/60 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800' : d.mps >= 75 ? 'bg-amber-50/60 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800' : d.mps > 0 ? 'bg-rose-50/60 dark:bg-rose-950/30 border-rose-200 dark:border-rose-800' : 'bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700';
              const badgeBg = isHOTS ? 'bg-violet-100 dark:bg-violet-950/60 text-violet-800 dark:text-violet-300 border-violet-200 dark:border-violet-800' : 'bg-blue-100 dark:bg-slate-800 text-blue-800 dark:text-slate-200 border-blue-200 dark:border-slate-700';

              return (
                <div key={d.domain} className={`p-4 rounded-xl border ${cardBg} space-y-2`}>
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-xs text-slate-800 dark:text-slate-200">{d.domain}</span>
                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded-md border ${badgeBg}`}>
                      {isHOTS ? 'HOTS' : 'LOTS'}
                    </span>
                  </div>

                  <div className="flex items-baseline justify-between pt-1">
                    <span className="text-2xl font-black text-slate-900 dark:text-white">
                      {d.count > 0 ? `${d.mps.toFixed(1)}%` : 'N/A'}
                    </span>
                    <span className="text-[10px] text-slate-500 dark:text-slate-400 font-semibold">{d.count} Competencies</span>
                  </div>

                  {d.count > 0 && (
                    <div className="w-full bg-slate-200 dark:bg-slate-700 h-2 rounded-full overflow-hidden">
                      <div
                        className={`h-full ${d.mps >= 80 ? 'bg-emerald-500' : d.mps >= 75 ? 'bg-amber-500' : 'bg-rose-500'}`}
                        style={{ width: `${Math.min(100, Math.max(5, d.mps))}%` }}
                      ></div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
