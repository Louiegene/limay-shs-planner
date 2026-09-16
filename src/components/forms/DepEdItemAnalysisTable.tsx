'use client';

import React from 'react';
import { ItemAnalysisEntry } from '@/types';
import { recalculateItemAnalysisEntry } from '@/lib/assessment';

interface DepEdItemAnalysisTableProps {
  entries: ItemAnalysisEntry[];
  totalStudents: number;
  onChangeEntries: (newEntries: ItemAnalysisEntry[]) => void;
  onPopulateFromTOS: () => void;
}

export function DepEdItemAnalysisTable({
  entries,
  totalStudents,
  onChangeEntries,
  onPopulateFromTOS
}: DepEdItemAnalysisTableProps) {
  // Add new item entry row
  const handleAddItem = () => {
    const nextItemNum = entries.length + 1;
    const newEntry: ItemAnalysisEntry = {
      id: crypto.randomUUID(),
      itemNumber: nextItemNum,
      competencyDescription: '',
      cognitiveDomain: 'Understanding',
      correctCount: 0,
      totalStudents,
      difficultyIndex: 0,
      difficultyLevel: 'Average',
      actionDecision: 'Retain'
    };
    onChangeEntries([...entries, newEntry]);
  };

  // Delete entry row
  const handleDeleteItem = (id: string) => {
    const filtered = entries.filter((e) => e.id !== id);
    const reindexed = filtered.map((e, idx) => ({ ...e, itemNumber: idx + 1 }));
    onChangeEntries(reindexed);
  };

  // Update field with auto-computation of Difficulty Index and Classification
  const handleUpdateEntry = (id: string, field: keyof ItemAnalysisEntry, value: any) => {
    const updated = entries.map((entry) => {
      if (entry.id === id) {
        const item = { ...entry, [field]: value };

        if (
          field === 'correctCount' ||
          field === 'totalStudents' ||
          field === 'upperGroupCorrect' ||
          field === 'lowerGroupCorrect'
        ) {
          return recalculateItemAnalysisEntry(item, totalStudents);
        }
        return item;
      }
      return entry;
    });
    onChangeEntries(updated);
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-5">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <h3 className="text-base font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wide flex items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5 text-[#004A83] dark:text-sky-400" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 0 0 2.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 0 0-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 0 0 .75-.75 2.25 2.25 0 0 0-.1-.664m-5.8 0A2.251 2.251 0 0 1 13.5 2.25H15c1.03 0 1.9.693 2.166 1.638m-7.332 0A2.25 2.25 0 0 0 5.25 6v13.5A2.25 2.25 0 0 0 7.5 21.75h9a2.25 2.25 0 0 0 2.25-2.25V6.75m-11.25 0h.008v.008H6.75V6.75Z" />
            </svg>
            DepEd Format Item Analysis Matrix
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-0.5">
            Input correct response counts to compute item difficulty index ($P$) & discrimination level ($D$).
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={onPopulateFromTOS}
            className="bg-blue-50 dark:bg-blue-950/50 hover:bg-blue-100 dark:hover:bg-blue-900/50 text-blue-900 dark:text-blue-200 border border-blue-200 dark:border-blue-800 font-bold px-3 py-1.5 rounded-lg text-xs transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
            </svg>
            Auto-Sync from TOS Grid
          </button>
          <button
            type="button"
            onClick={handleAddItem}
            className="bg-[#004A83] hover:bg-[#003762] text-white font-bold px-3 py-1.5 rounded-lg text-xs shadow-sm transition-all flex items-center gap-1 cursor-pointer"
          >
            + Add Test Item
          </button>
        </div>
      </div>
      <div className="bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 p-3 rounded-xl text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2.5">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 1 1-18 0 9 9 0 0 1 18 0zm-9 3.75h.008v.008H12v-.008z" />
        </svg>
        <div className="space-y-0.5">
          <p className="font-bold">Seasoned Teacher Guide for Item Analysis:</p>
          <p className="text-xs text-amber-800 dark:text-amber-300 leading-relaxed">
            Enter the <strong>Number of Correct Answers</strong> scored by students for each test item. The platform will automatically calculate the <strong>Difficulty Index ($P$)</strong>, classify difficulty level (<em>Easy, Average, Difficult</em>), and recommend standard DepEd actions (<em>Retain, Revise, Reject</em>).
          </p>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 uppercase text-xs font-semibold border-b border-slate-200 dark:border-slate-700">
              <th className="p-2.5 w-12 text-center">Item #</th>
              <th className="p-2.5 min-w-[240px]">Competency Description</th>
              <th className="p-2.5 w-28 text-center">Correct Count / Total</th>
              <th className="p-2.5 w-20 text-center">Difficulty Index ($P$)</th>
              <th className="p-2.5 w-24 text-center">Difficulty Level</th>
              <th className="p-2.5 w-24 text-center">DepEd Action</th>
              <th className="p-2.5 w-10 text-center">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-slate-800 dark:text-slate-200">
            {entries.length === 0 ? (
              <tr>
                <td colSpan={7} className="text-center py-8 text-slate-400 dark:text-slate-500 italic text-xs">
                  No item analysis entries recorded yet. Click &quot;+ Add Test Item&quot; or &quot;Auto-Sync from TOS Grid&quot; to populate.
                </td>
              </tr>
            ) : (
              entries.map((entry, idx) => {
                const pPercent = (entry.difficultyIndex * 100).toFixed(1);
                const isVeryEasy = entry.difficultyLevel === 'Very Easy';
                const isEasy = entry.difficultyLevel === 'Easy';
                const isAverage = entry.difficultyLevel === 'Average';

                const diffBadgeClass = isVeryEasy || isEasy
                  ? 'bg-blue-50 dark:bg-blue-950/50 text-blue-800 dark:text-blue-300 border-blue-200 dark:border-blue-800'
                  : isAverage
                  ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                  : 'bg-rose-50 dark:bg-rose-950/50 text-rose-800 dark:text-rose-300 border-rose-200 dark:border-rose-800';

                return (
                  <tr key={entry.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                    <td className="p-2 text-center font-bold text-slate-600 dark:text-slate-400">{idx + 1}</td>
                    <td className="p-2">
                      <input
                        type="text"
                        placeholder="Enter competency description..."
                        value={entry.competencyDescription || ''}
                        onChange={(e) => handleUpdateEntry(entry.id, 'competencyDescription', e.target.value)}
                        className="w-full p-1.5 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded text-xs text-slate-800 dark:text-slate-200 placeholder:text-slate-400 dark:placeholder:text-slate-500"
                      />
                    </td>
                    <td className="p-2 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <input
                          type="number"
                          placeholder="e.g. 35"
                          value={entry.correctCount || ''}
                          onChange={(e) => handleUpdateEntry(entry.id, 'correctCount', Number(e.target.value))}
                          className="w-14 p-1.5 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded text-center text-xs font-bold text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500"
                        />
                        <span className="text-slate-400 dark:text-slate-500">/</span>
                        <span className="text-slate-600 dark:text-slate-400 font-semibold text-xs">{entry.totalStudents || totalStudents}</span>
                      </div>
                    </td>
                    <td className="p-2 text-center font-mono font-bold text-xs text-slate-800 dark:text-slate-200">
                      {pPercent}%
                    </td>
                    <td className="p-2 text-center">
                      <span className={`text-xs font-semibold px-2 py-0.5 rounded-md border ${diffBadgeClass}`}>
                        {entry.difficultyLevel}
                      </span>
                    </td>
                    <td className="p-2 text-center">
                      <select
                        value={entry.actionDecision}
                        onChange={(e) => handleUpdateEntry(entry.id, 'actionDecision', e.target.value)}
                        className={`p-1 border rounded text-xs font-semibold ${
                          entry.actionDecision === 'Retain'
                            ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                            : entry.actionDecision === 'Revise'
                            ? 'bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800'
                            : 'bg-rose-50 dark:bg-rose-950/50 text-rose-800 dark:text-rose-300 border-rose-200 dark:border-rose-800'
                        }`}
                      >
                        <option value="Retain">Retain (Good)</option>
                        <option value="Revise">Revise (Needs Edit)</option>
                        <option value="Reject">Reject (Discard)</option>
                      </select>
                    </td>
                    <td className="p-2 text-center">
                      <button
                        type="button"
                        onClick={() => handleDeleteItem(entry.id)}
                        className="text-rose-600 dark:text-rose-400 hover:text-rose-800 p-1 font-semibold text-xs cursor-pointer inline-flex items-center justify-center rounded hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                        title="Delete Item"
                        aria-label="Delete Item"
                      >
                        <svg className="w-3.5 h-3.5" aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
                        </svg>
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
