'use client';

import React from 'react';
import { TOSGridRow } from '@/types';
import { recalculateTOSGrid, calculateTOSTotals } from '@/lib/assessment';

interface TOSInteractiveGridProps {
  rows: TOSGridRow[];
  onChangeRows: (newRows: TOSGridRow[]) => void;
  onImportTOSFileClick: () => void;
}

export function TOSInteractiveGrid({ rows, onChangeRows, onImportTOSFileClick }: TOSInteractiveGridProps) {
  // Add new row with clean placeholders
  const handleAddRow = () => {
    const nextNum = rows.length + 1;
    const newRow: TOSGridRow = {
      id: crypto.randomUUID(),
      itemNumber: nextNum,
      competencyDescription: '',
      hoursTaught: 4,
      weightPercent: 0,
      rem: 0,
      und: 0,
      app: 0,
      ana: 0,
      eva: 0,
      cre: 0,
      numberOfItems: 0,
      itemPlacement: ''
    };
    recalculateGrid([...rows, newRow]);
  };

  // Delete row
  const handleDeleteRow = (id: string) => {
    const filtered = rows.filter((r) => r.id !== id);
    recalculateGrid(filtered);
  };

  // Helper to recalculate Weights, Number of Items, and Item Placements across the grid
  const recalculateGrid = (currentRows: TOSGridRow[]) => {
    const updatedRows = recalculateTOSGrid(currentRows);
    onChangeRows(updatedRows);
  };

  // Update specific field in row
  const handleUpdateField = (id: string, field: keyof TOSGridRow, value: any) => {
    const updated = rows.map((r) => {
      if (r.id === id) {
        return { ...r, [field]: value };
      }
      return r;
    });
    recalculateGrid(updated);
  };

  // Download DepEd TOS CSV Template aligned with GUI Manual TOS columns
  const handleDownloadCSVTemplate = () => {
    const csvContent =
      'Item #,Learning Competency,Hours Taught,Weight (%),Rem,Und,App,Ana,Eva,Cre,No. of Items,Item Placement\n' +
      '1,"Represents real-life situations using functions, including piece-wise functions.",4,25.00%,1,1,1,1,0,0,4,1-4\n' +
      '2,"Evaluates functions accurately given specific domain values.",4,25.00%,1,2,1,0,0,0,4,5-8\n' +
      '3,"Performs addition, subtraction, multiplication, division, and composition of functions.",4,25.00%,0,1,2,1,0,0,4,9-12\n' +
      '4,"Solves rational equations and inequalities using algebraic methods.",4,25.00%,0,1,1,1,1,0,4,13-16\n';

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'deped_tos_template.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Calculate Totals for Footer
  const {
    totalHoursTaught,
    totalWeightPercent,
    totalRem,
    totalUnd,
    totalApp,
    totalAna,
    totalEva,
    totalCre,
    totalItems,
    remPct,
    undPct,
    appPct,
    anaPct,
    evaPct,
    crePct
  } = calculateTOSTotals(rows);

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-5">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <h3 className="text-base font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wide flex items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5 text-[#004A83] dark:text-sky-400">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 0 1 6 3.75h2.25A2.25 2.25 0 0 1 10.5 6v2.25a2.25 2.25 0 0 1-2.25 2.25H6a2.25 2.25 0 0 1-2.25-2.25V6ZM3.75 15.75A2.25 2.25 0 0 1 6 13.5h2.25a2.25 2.25 0 0 1 2.25 2.25V18a2.25 2.25 0 0 1-2.25 2.25H6A2.25 2.25 0 0 1 3.75 18v-2.25ZM13.5 6a2.25 2.25 0 0 1 2.25-2.25H18A2.25 2.25 0 0 1 20.25 6v2.25A2.25 2.25 0 0 1 18 10.5h-2.25a2.25 2.25 0 0 1-2.25-2.25V6ZM13.5 15.75a2.25 2.25 0 0 1 2.25-2.25H18a2.25 2.25 0 0 1 2.25 2.25V18A2.25 2.25 0 0 1 18 20.25h-2.25A2.25 2.25 0 0 1 13.5 18v-2.25Z" />
            </svg>
            Table of Specifications (TOS) Manual Encoder Matrix
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-0.5">
            Interactive DepEd TOS Spreadsheet Blueprint with real-time weight accumulators and item placement generators.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleDownloadCSVTemplate}
            className="bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-700 font-bold px-3 py-1.5 rounded-lg text-xs transition-all flex items-center gap-1.5 cursor-pointer"
            title="Download DepEd CSV Template for Excel / Google Sheets"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4 text-emerald-700 dark:text-emerald-400">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3" />
            </svg>
            Download CSV Template
          </button>
          <button
            type="button"
            onClick={onImportTOSFileClick}
            className="bg-emerald-50 dark:bg-emerald-950/40 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800 font-bold px-3 py-1.5 rounded-lg text-xs transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
            </svg>
            Upload TOS File
          </button>
          <button
            type="button"
            onClick={handleAddRow}
            className="bg-[#004A83] hover:bg-[#003762] text-white font-bold px-3 py-1.5 rounded-lg text-xs shadow-sm transition-all flex items-center gap-1 cursor-pointer"
          >
            + Add Competency
          </button>
        </div>
      </div>
      <div className="overflow-x-auto border border-slate-300 dark:border-slate-700 rounded-xl shadow-inner">
        <table className="w-full text-left text-xs border-collapse font-sans">
          <thead className="bg-[#2d3748] dark:bg-slate-800 text-white uppercase text-xs font-semibold sticky top-0 z-20 shadow">
            <tr>
              <th rowSpan={2} className="p-2 border border-slate-600 dark:border-slate-700 text-center w-10">Item #</th>
              <th rowSpan={2} className="p-2 border border-slate-600 dark:border-slate-700 min-w-[240px]">Learning Competency</th>
              <th rowSpan={2} className="p-2 border border-slate-600 dark:border-slate-700 w-20 text-center">Hours Taught</th>
              <th rowSpan={2} className="p-2 border border-slate-600 dark:border-slate-700 w-20 text-center">Weight (%)</th>
              <th colSpan={6} className="p-2 border border-slate-600 dark:border-slate-700 text-center bg-[#1a202c] dark:bg-slate-900">
                Cognitive Process Dimensions (Bloom&apos;s Revised Taxonomy)
              </th>
              <th rowSpan={2} className="p-2 border border-slate-600 dark:border-slate-700 w-20 text-center bg-[#1a202c] dark:bg-slate-900">No. of Items</th>
              <th rowSpan={2} className="p-2 border border-slate-600 dark:border-slate-700 w-24 text-center">Item Placement</th>
              <th rowSpan={2} className="p-2 border border-slate-600 dark:border-slate-700 w-8 text-center">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
            <tr className="bg-[#1a202c] dark:bg-slate-900 text-center text-xs font-semibold text-slate-200">
              <th className="p-1.5 border border-slate-600 dark:border-slate-700 w-12" title="Remembering (LOTS)">Rem</th>
              <th className="p-1.5 border border-slate-600 dark:border-slate-700 w-12" title="Understanding (LOTS)">Und</th>
              <th className="p-1.5 border border-slate-600 dark:border-slate-700 w-12" title="Applying (LOTS)">App</th>
              <th className="p-1.5 border border-slate-600 dark:border-slate-700 w-12" title="Analyzing (HOTS)">Ana</th>
              <th className="p-1.5 border border-slate-600 dark:border-slate-700 w-12" title="Evaluating (HOTS)">Eva</th>
              <th className="p-1.5 border border-slate-600 dark:border-slate-700 w-12" title="Creating (HOTS)">Cre</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-300 dark:divide-slate-700 text-slate-800 dark:text-slate-200 bg-white dark:bg-slate-900">
            {rows.length === 0 ? (
              <tr>
                <td colSpan={13} className="text-center py-10 px-4 bg-slate-50 dark:bg-slate-800/50">
                  <div className="flex flex-col items-center justify-center max-w-sm mx-auto space-y-1">
                    <svg className="w-8 h-8 text-slate-400 mb-1" aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 0 1 6 3.75h2.25A2.25 2.25 0 0 1 10.5 6v2.25a2.25 2.25 0 0 1-2.25 2.25H6a2.25 2.25 0 0 1-2.25-2.25V6ZM3.75 15.75A2.25 2.25 0 0 1 6 13.5h2.25a2.25 2.25 0 0 1 2.25 2.25V18a2.25 2.25 0 0 1-2.25 2.25H6A2.25 2.25 0 0 1 3.75 18v-2.25ZM13.5 6a2.25 2.25 0 0 1 2.25-2.25H18A2.25 2.25 0 0 1 20.25 6v2.25A2.25 2.25 0 0 1 18 10.5h-2.25a2.25 2.25 0 0 1-2.25-2.25V6ZM13.5 15.75a2.25 2.25 0 0 1 2.25-2.25H18a2.25 2.25 0 0 1 2.25 2.25V18A2.25 2.25 0 0 1 18 20.25h-2.25A2.25 2.25 0 0 1 13.5 18v-2.25Z" />
                    </svg>
                    <h4 className="text-base font-semibold text-slate-800 dark:text-slate-200">No TOS Competencies Added</h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      Click &apos;Add Competency Row&apos; or &apos;Sync from Saved Curriculum&apos; to start building your Table of Specifications matrix.
                    </p>
                  </div>
                </td>
              </tr>
            ) : (
              rows.map((row, idx) => (
                <tr key={row.id} className="hover:bg-[#ebf8ff] dark:hover:bg-slate-800/70 transition-colors">
                  <td className="p-2 text-center font-bold text-slate-600 dark:text-slate-400 border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80">{idx + 1}</td>
                  <td className="p-1.5 border border-slate-300 dark:border-slate-700">
                    <textarea
                      rows={2}
                      maxLength={255}
                      placeholder="Enter learning competency description..."
                      value={row.competencyDescription}
                      onChange={(e) => handleUpdateField(row.id, 'competencyDescription', e.target.value)}
                      className="w-full p-1 border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 rounded text-xs text-slate-800 dark:text-slate-200 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#004A83] dark:focus:ring-blue-500 focus:border-transparent leading-tight resize-y"
                    />
                  </td>
                  <td className="p-1.5 border border-slate-300 dark:border-slate-700 text-center">
                    <input
                      type="number"
                      min={0}
                      step={1}
                      placeholder="0"
                      value={row.hoursTaught !== undefined ? row.hoursTaught : ''}
                      onChange={(e) => handleUpdateField(row.id, 'hoursTaught', Math.max(0, Number(e.target.value)))}
                      className="w-14 p-1 border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 rounded text-center text-xs font-bold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#004A83] dark:focus:ring-blue-500 focus:border-transparent"
                    />
                  </td>
                  <td className="p-1.5 border border-slate-300 dark:border-slate-700 text-center font-mono font-bold text-xs bg-slate-50 dark:bg-slate-800/50 text-slate-700 dark:text-slate-300">
                    {(row.weightPercent || 0).toFixed(2)}%
                  </td>
                  <td className="p-1 border border-slate-300 dark:border-slate-700 text-center">
                    <input
                      type="number"
                      min={0}
                      step={1}
                      value={row.rem || 0}
                      onChange={(e) => handleUpdateField(row.id, 'rem', Math.max(0, Number(e.target.value)))}
                      className={`w-10 p-1 border rounded text-center text-xs font-bold transition-all ${
                        (row.rem || 0) > 0 ? 'bg-blue-100 dark:bg-blue-950/60 text-blue-900 dark:text-sky-300 border-blue-400 dark:border-blue-700 font-extrabold' : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-400 dark:text-slate-500'
                      }`}
                    />
                  </td>
                  <td className="p-1 border border-slate-300 dark:border-slate-700 text-center">
                    <input
                      type="number"
                      min={0}
                      step={1}
                      value={row.und || 0}
                      onChange={(e) => handleUpdateField(row.id, 'und', Math.max(0, Number(e.target.value)))}
                      className={`w-10 p-1 border rounded text-center text-xs font-bold transition-all ${
                        (row.und || 0) > 0 ? 'bg-blue-100 dark:bg-blue-950/60 text-blue-900 dark:text-sky-300 border-blue-400 dark:border-blue-700 font-extrabold' : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-400 dark:text-slate-500'
                      }`}
                    />
                  </td>
                  <td className="p-1 border border-slate-300 dark:border-slate-700 text-center">
                    <input
                      type="number"
                      min={0}
                      step={1}
                      value={row.app || 0}
                      onChange={(e) => handleUpdateField(row.id, 'app', Math.max(0, Number(e.target.value)))}
                      className={`w-10 p-1 border rounded text-center text-xs font-bold transition-all ${
                        (row.app || 0) > 0 ? 'bg-blue-100 dark:bg-blue-950/60 text-blue-900 dark:text-sky-300 border-blue-400 dark:border-blue-700 font-extrabold' : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-400 dark:text-slate-500'
                      }`}
                    />
                  </td>
                  <td className="p-1 border border-slate-300 dark:border-slate-700 text-center">
                    <input
                      type="number"
                      min={0}
                      step={1}
                      value={row.ana || 0}
                      onChange={(e) => handleUpdateField(row.id, 'ana', Math.max(0, Number(e.target.value)))}
                      className={`w-10 p-1 border rounded text-center text-xs font-bold transition-all ${
                        (row.ana || 0) > 0 ? 'bg-violet-100 dark:bg-violet-950/60 text-violet-900 dark:text-purple-300 border-violet-400 dark:border-violet-700 font-extrabold' : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-400 dark:text-slate-500'
                      }`}
                    />
                  </td>
                  <td className="p-1 border border-slate-300 dark:border-slate-700 text-center">
                    <input
                      type="number"
                      min={0}
                      step={1}
                      value={row.eva || 0}
                      onChange={(e) => handleUpdateField(row.id, 'eva', Math.max(0, Number(e.target.value)))}
                      className={`w-10 p-1 border rounded text-center text-xs font-bold transition-all ${
                        (row.eva || 0) > 0 ? 'bg-violet-100 dark:bg-violet-950/60 text-violet-900 dark:text-purple-300 border-violet-400 dark:border-violet-700 font-extrabold' : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-400 dark:text-slate-500'
                      }`}
                    />
                  </td>
                  <td className="p-1 border border-slate-300 dark:border-slate-700 text-center">
                    <input
                      type="number"
                      min={0}
                      step={1}
                      value={row.cre || 0}
                      onChange={(e) => handleUpdateField(row.id, 'cre', Math.max(0, Number(e.target.value)))}
                      className={`w-10 p-1 border rounded text-center text-xs font-bold transition-all ${
                        (row.cre || 0) > 0 ? 'bg-violet-100 dark:bg-violet-950/60 text-violet-900 dark:text-purple-300 border-violet-400 dark:border-violet-700 font-extrabold' : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-400 dark:text-slate-500'
                      }`}
                    />
                  </td>
                  <td className="p-1.5 border border-slate-300 dark:border-slate-700 text-center font-mono font-extrabold text-xs bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white">
                    {row.numberOfItems || 0}
                  </td>
                  <td className="p-1 border border-slate-300 dark:border-slate-700 text-center">
                    <input
                      type="text"
                      placeholder="e.g. 1-4"
                      value={row.itemPlacement || ''}
                      onChange={(e) => handleUpdateField(row.id, 'itemPlacement', e.target.value)}
                      title="Set test item placement numbers (e.g. 1-4 or 1, 2, 5)"
                      className="w-20 p-1 border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 rounded text-center text-xs font-mono font-bold text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#004A83] dark:focus:ring-blue-500 focus:border-transparent"
                    />
                  </td>
                  <td className="p-1.5 border border-slate-300 dark:border-slate-700 text-center">
                    <button
                      type="button"
                      onClick={() => handleDeleteRow(row.id)}
                      className="text-rose-600 dark:text-rose-400 hover:text-rose-800 p-1 font-semibold text-xs cursor-pointer inline-flex items-center justify-center rounded hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                      title="Remove Competency"
                      aria-label="Remove Competency"
                    >
                      <svg className="w-3.5 h-3.5" aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
                      </svg>
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
          {rows.length > 0 && (
            <tfoot className="bg-[#edf2f7] dark:bg-slate-800 text-slate-900 dark:text-white font-bold border-t-2 border-slate-600 dark:border-slate-700 text-xs">
              <tr className="border-b border-slate-300 dark:border-slate-700">
                <td colSpan={2} className="p-2.5 text-right uppercase tracking-wider text-slate-800 dark:text-slate-200">
                  TOTAL:
                </td>
                <td className="p-2.5 text-center font-mono text-xs">{totalHoursTaught} hrs</td>
                <td className="p-2.5 text-center font-mono text-xs">{totalWeightPercent.toFixed(2)}%</td>
                <td className="p-2.5 text-center font-mono text-xs text-blue-900 dark:text-sky-300">{totalRem}</td>
                <td className="p-2.5 text-center font-mono text-xs text-blue-900 dark:text-sky-300">{totalUnd}</td>
                <td className="p-2.5 text-center font-mono text-xs text-blue-900 dark:text-sky-300">{totalApp}</td>
                <td className="p-2.5 text-center font-mono text-xs text-violet-900 dark:text-purple-300">{totalAna}</td>
                <td className="p-2.5 text-center font-mono text-xs text-violet-900 dark:text-purple-300">{totalEva}</td>
                <td className="p-2.5 text-center font-mono text-xs text-violet-900 dark:text-purple-300">{totalCre}</td>
                <td className="p-2.5 text-center font-mono text-xs font-black text-slate-900 dark:text-white bg-slate-200 dark:bg-slate-700">
                  {totalItems} items
                </td>
                <td colSpan={2} className="p-2.5 text-center text-xs text-slate-500 dark:text-slate-400 italic">
                  1 - {totalItems}
                </td>
              </tr>
              <tr className="text-xs text-slate-700 dark:text-slate-300 bg-slate-200 dark:bg-slate-900">
                <td colSpan={4} className="p-2 text-right uppercase font-bold text-slate-800 dark:text-slate-200">
                  PERCENTAGE PER COGNITIVE LEVEL (%):
                </td>
                <td className="p-2 text-center font-mono font-bold text-blue-900 dark:text-sky-300">{remPct.toFixed(1)}%</td>
                <td className="p-2 text-center font-mono font-bold text-blue-900 dark:text-sky-300">{undPct.toFixed(1)}%</td>
                <td className="p-2 text-center font-mono font-bold text-blue-900 dark:text-sky-300">{appPct.toFixed(1)}%</td>
                <td className="p-2 text-center font-mono font-bold text-violet-900 dark:text-purple-300">{anaPct.toFixed(1)}%</td>
                <td className="p-2 text-center font-mono font-bold text-violet-900 dark:text-purple-300">{evaPct.toFixed(1)}%</td>
                <td className="p-2 text-center font-mono font-bold text-violet-900 dark:text-purple-300">{crePct.toFixed(1)}%</td>
                <td colSpan={3} className="p-2 text-center font-mono font-bold text-slate-900 dark:text-white">
                  100.0%
                </td>
              </tr>
            </tfoot>
          )}
        </table>
      </div>
    </div>
  );
}
