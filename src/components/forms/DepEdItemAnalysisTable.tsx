'use client';

import React, { useState } from 'react';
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
  const [bulkScore, setBulkScore] = useState<number | ''>('');
  const [isPasteModalOpen, setIsPasteModalOpen] = useState(false);
  const [pastedScoresText, setPastedScoresText] = useState('');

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

  // Bulk fill all items with the specified score
  const handleApplyBulkScore = () => {
    if (bulkScore === '' || isNaN(Number(bulkScore))) return;
    const scoreVal = Math.min(totalStudents, Math.max(0, Number(bulkScore)));
    const updated = entries.map((entry) =>
      recalculateItemAnalysisEntry({ ...entry, correctCount: scoreVal }, totalStudents)
    );
    onChangeEntries(updated);
    setBulkScore('');
  };

  // Paste raw score list (separated by commas, spaces, tabs, or newlines)
  const handleApplyPastedScores = () => {
    if (!pastedScoresText.trim()) return;
    const scores = pastedScoresText
      .split(/[,;\s\t\n\r]+/)
      .map((s) => parseInt(s.trim(), 10))
      .filter((n) => !isNaN(n));

    if (scores.length === 0) return;

    const updated = entries.map((entry, idx) => {
      if (idx < scores.length) {
        const scoreVal = Math.min(entry.totalStudents || totalStudents, Math.max(0, scores[idx]));
        return recalculateItemAnalysisEntry({ ...entry, correctCount: scoreVal }, totalStudents);
      }
      return entry;
    });

    onChangeEntries(updated);
    setIsPasteModalOpen(false);
    setPastedScoresText('');
  };

  // Reset all correct counts to 0
  const handleResetScores = () => {
    const updated = entries.map((entry) =>
      recalculateItemAnalysisEntry({ ...entry, correctCount: 0 }, totalStudents)
    );
    onChangeEntries(updated);
  };

  // Summary Metrics
  const totalItemsCount = entries.length;
  const avgCorrectCount =
    totalItemsCount > 0
      ? (entries.reduce((sum, e) => sum + (e.correctCount || 0), 0) / totalItemsCount).toFixed(1)
      : '0';
  const avgDifficulty =
    totalItemsCount > 0
      ? ((entries.reduce((sum, e) => sum + e.difficultyIndex, 0) / totalItemsCount) * 100).toFixed(1)
      : '0';
  const retainCount = entries.filter((e) => e.actionDecision === 'Retain').length;
  const reviseCount = entries.filter((e) => e.actionDecision === 'Revise').length;
  const rejectCount = entries.filter((e) => e.actionDecision === 'Reject').length;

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
            Set the number of correct responses per test item to compute Difficulty Index ($P$) and DepEd actions.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onPopulateFromTOS}
            className="bg-blue-50 dark:bg-blue-950/50 hover:bg-blue-100 dark:hover:bg-blue-900/50 text-blue-900 dark:text-blue-200 border border-blue-200 dark:border-blue-800 font-bold px-3 py-1.5 rounded-lg text-xs transition-all flex items-center gap-1.5 cursor-pointer"
            title="Map all items based on the TOS Grid Item Placements"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
            </svg>
            Auto-Sync from TOS Grid
          </button>
          <button
            type="button"
            onClick={() => setIsPasteModalOpen(true)}
            className="bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 font-bold px-3 py-1.5 rounded-lg text-xs transition-all flex items-center gap-1.5 cursor-pointer"
            title="Paste scores copied from Excel or Gradebook"
          >
            📋 Paste Scores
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

      {/* Teacher Quick-Set Controls Toolbar */}
      {entries.length > 0 && (
        <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 p-3 rounded-xl flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-700 dark:text-slate-300">Quick Fill All Items:</span>
            <div className="flex items-center gap-1.5">
              <input
                type="number"
                min={0}
                max={totalStudents}
                placeholder={`0 - ${totalStudents}`}
                value={bulkScore}
                onChange={(e) => setBulkScore(e.target.value === '' ? '' : Number(e.target.value))}
                className="w-20 p-1 border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 rounded text-center text-xs font-bold text-slate-900 dark:text-white"
              />
              <button
                type="button"
                onClick={handleApplyBulkScore}
                className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-2.5 py-1 rounded text-xs transition-colors cursor-pointer"
              >
                Apply to All
              </button>
              <button
                type="button"
                onClick={handleResetScores}
                className="text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 underline text-[11px] px-1.5 cursor-pointer"
              >
                Reset
              </button>
            </div>
          </div>

          <div className="flex items-center gap-4 text-xs font-semibold">
            <div>
              <span className="text-slate-500 dark:text-slate-400">Total Items: </span>
              <strong className="text-slate-900 dark:text-white">{totalItemsCount}</strong>
            </div>
            <div>
              <span className="text-slate-500 dark:text-slate-400">Avg Correct: </span>
              <strong className="text-[#004A83] dark:text-sky-300">{avgCorrectCount} / {totalStudents}</strong>
            </div>
            <div>
              <span className="text-slate-500 dark:text-slate-400">Avg $P$: </span>
              <strong className="text-slate-900 dark:text-white">{avgDifficulty}%</strong>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="px-1.5 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 text-[10px] font-bold">
                {retainCount} Retain
              </span>
              <span className="px-1.5 py-0.5 rounded bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 text-[10px] font-bold">
                {reviseCount} Revise
              </span>
              <span className="px-1.5 py-0.5 rounded bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300 text-[10px] font-bold">
                {rejectCount} Reject
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Paste Scores Modal */}
      {isPasteModalOpen && (
        <div className="bg-blue-50/80 dark:bg-slate-800 border-2 border-blue-300 dark:border-blue-700 p-4 rounded-xl space-y-3">
          <div className="flex justify-between items-center">
            <h4 className="font-bold text-xs text-blue-950 dark:text-sky-200">
              Paste Number of Correct Answers (from Excel / Google Sheets)
            </h4>
            <button
              type="button"
              onClick={() => setIsPasteModalOpen(false)}
              className="text-slate-400 hover:text-slate-600 font-bold"
            >
              ✕
            </button>
          </div>
          <p className="text-[11px] text-slate-600 dark:text-slate-400">
            Paste counts separated by commas, tabs, or new lines. They will be mapped sequentially to Item 1, Item 2, Item 3...
          </p>
          <textarea
            rows={3}
            value={pastedScoresText}
            onChange={(e) => setPastedScoresText(e.target.value)}
            placeholder="e.g. 35, 38, 24, 30, 40, 18, 29, 33"
            className="w-full p-2 border border-slate-300 dark:border-slate-600 rounded-lg text-xs font-mono bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsPasteModalOpen(false)}
              className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 text-xs font-bold"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleApplyPastedScores}
              className="px-4 py-1.5 rounded-lg bg-[#004A83] text-white text-xs font-bold hover:bg-[#003762]"
            >
              Apply Scores
            </button>
          </div>
        </div>
      )}

      <div className="overflow-x-auto border border-slate-200 dark:border-slate-700 rounded-xl">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 uppercase text-xs font-semibold border-b border-slate-200 dark:border-slate-700">
              <th className="p-2.5 w-12 text-center">Item #</th>
              <th className="p-2.5 w-24 text-center">Domain</th>
              <th className="p-2.5 min-w-[240px]">Competency Description</th>
              <th className="p-2.5 w-32 text-center bg-blue-50/50 dark:bg-blue-950/20">
                Correct Answers ($R$) / $N$
              </th>
              <th className="p-2.5 w-24 text-center">Difficulty ($P$)</th>
              <th className="p-2.5 w-28 text-center">Difficulty Level</th>
              <th className="p-2.5 w-28 text-center">DepEd Action</th>
              <th className="p-2.5 w-10 text-center">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-slate-800 dark:text-slate-200">
            {entries.length === 0 ? (
              <tr>
                <td colSpan={8} className="text-center py-10 text-slate-400 dark:text-slate-500 italic text-xs">
                  No item analysis entries recorded yet. Click &quot;Auto-Sync from TOS Grid&quot; to populate test items from your Table of Specifications.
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
                    <td className="p-2 text-center font-bold text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/50 border-r border-slate-200 dark:border-slate-800">
                      {entry.itemNumber || idx + 1}
                    </td>
                    <td className="p-2 text-center">
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
                        {entry.cognitiveDomain ? entry.cognitiveDomain.slice(0, 3).toUpperCase() : 'UND'}
                      </span>
                    </td>
                    <td className="p-2">
                      <input
                        type="text"
                        placeholder="Enter competency description..."
                        value={entry.competencyDescription || ''}
                        onChange={(e) => handleUpdateEntry(entry.id, 'competencyDescription', e.target.value)}
                        className="w-full p-1.5 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded text-xs text-slate-800 dark:text-slate-200 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                      />
                    </td>
                    <td className="p-2 text-center bg-blue-50/30 dark:bg-blue-950/10">
                      <div className="flex items-center justify-center gap-1.5">
                        <input
                          type="number"
                          min={0}
                          max={entry.totalStudents || totalStudents}
                          placeholder="0"
                          value={entry.correctCount === 0 ? '0' : entry.correctCount || ''}
                          onChange={(e) => {
                            const val = e.target.value === '' ? 0 : Number(e.target.value);
                            handleUpdateEntry(entry.id, 'correctCount', val);
                          }}
                          className={`w-14 p-1.5 border rounded text-center text-xs font-bold transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                            (entry.correctCount || 0) > 0
                              ? 'bg-blue-50 dark:bg-blue-950/60 border-blue-400 dark:border-blue-600 text-blue-900 dark:text-sky-200 font-extrabold'
                              : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                          }`}
                          title={`Enter number of students who answered item #${entry.itemNumber} correctly`}
                        />
                        <span className="text-slate-400 dark:text-slate-500 font-bold">/</span>
                        <span className="text-slate-600 dark:text-slate-400 font-bold text-xs" title="Total test takers">
                          {entry.totalStudents || totalStudents}
                        </span>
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
