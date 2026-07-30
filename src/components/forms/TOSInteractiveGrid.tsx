'use client';

import React from 'react';
import { TOSGridRow } from '@/types';

interface TOSInteractiveGridProps {
  rows: TOSGridRow[];
  onChangeRows: (newRows: TOSGridRow[]) => void;
  onImportTOSFileClick: () => void;
}

export function TOSInteractiveGrid({ rows, onChangeRows, onImportTOSFileClick }: TOSInteractiveGridProps) {
  // Add new empty row with clear placeholder
  const handleAddRow = () => {
    const nextNum = rows.length + 1;
    const newRow: TOSGridRow = {
      id: crypto.randomUUID(),
      itemNumber: nextNum,
      competencyCode: '',
      competencyDescription: '',
      cognitiveLevel: 'Understanding',
      weightPercent: 0
    };
    onChangeRows([...rows, newRow]);
  };

  // Delete row
  const handleDeleteRow = (id: string) => {
    const filtered = rows.filter((r) => r.id !== id);
    // Re-index item numbers
    const reindexed = filtered.map((r, idx) => ({ ...r, itemNumber: idx + 1 }));
    onChangeRows(reindexed);
  };

  // Update specific field
  const handleUpdateRow = (id: string, field: keyof TOSGridRow, value: any) => {
    const updated = rows.map((r) => {
      if (r.id === id) {
        return { ...r, [field]: value };
      }
      return r;
    });
    onChangeRows(updated);
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b pb-4">
        <div>
          <h3 className="text-base font-bold text-slate-800 uppercase tracking-wide flex items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5 text-[#004A83]">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 0 1 6 3.75h2.25A2.25 2.25 0 0 1 10.5 6v2.25a2.25 2.25 0 0 1-2.25 2.25H6a2.25 2.25 0 0 1-2.25-2.25V6ZM3.75 15.75A2.25 2.25 0 0 1 6 13.5h2.25a2.25 2.25 0 0 1 2.25 2.25V18a2.25 2.25 0 0 1-2.25 2.25H6A2.25 2.25 0 0 1 3.75 18v-2.25ZM13.5 6a2.25 2.25 0 0 1 2.25-2.25H18A2.25 2.25 0 0 1 20.25 6v2.25A2.25 2.25 0 0 1 18 10.5h-2.25a2.25 2.25 0 0 1-2.25-2.25V6ZM13.5 15.75a2.25 2.25 0 0 1 2.25-2.25H18a2.25 2.25 0 0 1 2.25 2.25V18A2.25 2.25 0 0 1 18 20.25h-2.25A2.25 2.25 0 0 1 13.5 18v-2.25Z" />
            </svg>
            Table of Specification (TOS) Grid
          </h3>
          <p className="text-xs text-slate-500 font-medium mt-0.5">
            Type your TOS manually in the grid below or import a file. Guided placeholders provided for seasoned teachers.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={onImportTOSFileClick}
            className="bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 font-bold px-3 py-1.5 rounded-lg text-xs transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
            </svg>
            Upload / Import File
          </button>
          <button
            type="button"
            onClick={handleAddRow}
            className="bg-[#004A83] hover:bg-[#003762] text-white font-bold px-3 py-1.5 rounded-lg text-xs shadow-sm transition-all flex items-center gap-1 cursor-pointer"
          >
            + Add TOS Item
          </button>
        </div>
      </div>

      {/* Interactive TOS Grid Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-slate-100 text-slate-700 uppercase text-[10px] font-bold border-b border-slate-200">
              <th className="p-2.5 w-12 text-center">Item #</th>
              <th className="p-2.5 w-32">Competency Code</th>
              <th className="p-2.5 min-w-[240px]">Learning Competency Description</th>
              <th className="p-2.5 w-36">Bloom's Cognitive Level</th>
              <th className="p-2.5 w-20 text-center">Weight %</th>
              <th className="p-2.5 w-10 text-center">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 text-slate-800">
            {rows.length === 0 ? (
              <tr>
                <td colSpan={6} className="text-center py-8 text-slate-400 italic text-xs">
                  No TOS items in grid yet. Click "+ Add TOS Item" to manually type your TOS or upload a CSV file.
                </td>
              </tr>
            ) : (
              rows.map((row, idx) => (
                <tr key={row.id} className="hover:bg-slate-50 transition-colors">
                  <td className="p-2 text-center font-bold text-slate-600">{idx + 1}</td>
                  <td className="p-2">
                    <input
                      type="text"
                      placeholder="e.g. M11GM-Ia-1"
                      value={row.competencyCode}
                      onChange={(e) => handleUpdateRow(row.id, 'competencyCode', e.target.value)}
                      className="w-full p-1.5 border border-slate-200 rounded font-mono text-[11px] font-bold text-slate-800 placeholder:text-slate-300 focus:ring-1 focus:ring-[#004A83] outline-none"
                    />
                  </td>
                  <td className="p-2">
                    <input
                      type="text"
                      placeholder="e.g. Solves problems involving rational functions, equations, and inequalities."
                      value={row.competencyDescription}
                      onChange={(e) => handleUpdateRow(row.id, 'competencyDescription', e.target.value)}
                      className="w-full p-1.5 border border-slate-200 rounded text-xs text-slate-800 placeholder:text-slate-300 focus:ring-1 focus:ring-[#004A83] outline-none"
                    />
                  </td>
                  <td className="p-2">
                    <select
                      value={row.cognitiveLevel}
                      onChange={(e) => handleUpdateRow(row.id, 'cognitiveLevel', e.target.value)}
                      className="w-full p-1.5 border border-slate-200 rounded text-xs font-bold text-slate-700 bg-white focus:ring-1 focus:ring-[#004A83] outline-none"
                    >
                      <option value="Remembering">Remembering (LOTS)</option>
                      <option value="Understanding">Understanding (LOTS)</option>
                      <option value="Applying">Applying (LOTS)</option>
                      <option value="Analyzing">Analyzing (HOTS)</option>
                      <option value="Evaluating">Evaluating (HOTS)</option>
                      <option value="Creating">Creating (HOTS)</option>
                    </select>
                  </td>
                  <td className="p-2 text-center">
                    <input
                      type="number"
                      placeholder="e.g. 10%"
                      value={row.weightPercent || ''}
                      onChange={(e) => handleUpdateRow(row.id, 'weightPercent', Number(e.target.value))}
                      className="w-16 p-1.5 border border-slate-200 rounded text-center text-xs font-bold placeholder:text-slate-300"
                    />
                  </td>
                  <td className="p-2 text-center">
                    <button
                      type="button"
                      onClick={() => handleDeleteRow(row.id)}
                      className="text-rose-500 hover:text-rose-700 p-1 font-bold text-xs cursor-pointer"
                      title="Remove Row"
                    >
                      ✕
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
