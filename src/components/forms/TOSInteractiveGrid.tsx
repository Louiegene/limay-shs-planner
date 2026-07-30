'use client';

import React from 'react';
import { TOSGridRow } from '@/types';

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
      competencyCode: '',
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
    recalculateGrid([ ...rows, newRow ]);
  };

  // Delete row
  const handleDeleteRow = (id: string) => {
    const filtered = rows.filter((r) => r.id !== id);
    recalculateGrid(filtered);
  };

  // Helper to recalculate Weights, Number of Items, and Item Placements across the grid
  const recalculateGrid = (currentRows: TOSGridRow[]) => {
    // 1. Calculate total hours taught across all competencies
    const totalHours = currentRows.reduce((sum, r) => sum + (r.hoursTaught || 0), 0);

    let cumulativeItemIndex = 1;

    const updatedRows = currentRows.map((r, idx) => {
      // Auto-compute Weight % = (hoursTaught / totalHours) * 100
      const weight = totalHours > 0 ? ((r.hoursTaught || 0) / totalHours) * 100 : 0;

      // Auto-compute No. of Items = Rem + Und + App + Ana + Eva + Cre
      const itemsCount =
        (r.rem || 0) +
        (r.und || 0) +
        (r.app || 0) +
        (r.ana || 0) +
        (r.eva || 0) +
        (r.cre || 0);

      // Auto-compute Item Placement string (e.g. "1 - 3" or "4")
      let placement = '';
      if (itemsCount > 0) {
        const start = cumulativeItemIndex;
        const end = cumulativeItemIndex + itemsCount - 1;
        placement = start === end ? `${start}` : `${start} - ${end}`;
        cumulativeItemIndex += itemsCount;
      }

      // Determine predominant cognitive level
      let maxCognitive: TOSGridRow['cognitiveLevel'] = 'Understanding';
      const cogs = [
        { level: 'Remembering' as const, count: r.rem || 0 },
        { level: 'Understanding' as const, count: r.und || 0 },
        { level: 'Applying' as const, count: r.app || 0 },
        { level: 'Analyzing' as const, count: r.ana || 0 },
        { level: 'Evaluating' as const, count: r.eva || 0 },
        { level: 'Creating' as const, count: r.cre || 0 }
      ];
      cogs.sort((a, b) => b.count - a.count);
      if (cogs[0].count > 0) maxCognitive = cogs[0].level;

      return {
        ...r,
        itemNumber: idx + 1,
        weightPercent: weight,
        numberOfItems: itemsCount,
        itemPlacement: placement,
        cognitiveLevel: maxCognitive
      };
    });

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

  // Download DepEd TOS CSV Template
  const handleDownloadCSVTemplate = () => {
    const csvContent =
      'Competency Code,Learning Competency Description,Hours Taught,Rem (Remembering),Und (Understanding),App (Applying),Ana (Analyzing),Eva (Evaluating),Cre (Creating)\n' +
      'M11GM-Ia-1,"Represents real-life situations using functions, including piece-wise functions.",4,1,1,1,1,0,0\n' +
      'M11GM-Ia-2,"Evaluates functions accurately given specific domain values.",4,1,2,1,0,0,0\n' +
      'M11GM-Ib-1,"Performs addition, subtraction, multiplication, division, and composition of functions.",6,0,1,2,1,1,0\n' +
      'M11GM-Ic-1,"Solves rational equations and inequalities using algebraic methods.",6,0,1,1,2,1,0\n';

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
  const totalHoursTaught = rows.reduce((sum, r) => sum + (r.hoursTaught || 0), 0);
  const totalWeightPercent = rows.reduce((sum, r) => sum + (r.weightPercent || 0), 0);
  const totalRem = rows.reduce((sum, r) => sum + (r.rem || 0), 0);
  const totalUnd = rows.reduce((sum, r) => sum + (r.und || 0), 0);
  const totalApp = rows.reduce((sum, r) => sum + (r.app || 0), 0);
  const totalAna = rows.reduce((sum, r) => sum + (r.ana || 0), 0);
  const totalEva = rows.reduce((sum, r) => sum + (r.eva || 0), 0);
  const totalCre = rows.reduce((sum, r) => sum + (r.cre || 0), 0);
  const totalItems = rows.reduce((sum, r) => sum + (r.numberOfItems || 0), 0);

  // Cognitive Percentages
  const remPct = totalItems > 0 ? (totalRem / totalItems) * 100 : 0;
  const undPct = totalItems > 0 ? (totalUnd / totalItems) * 100 : 0;
  const appPct = totalItems > 0 ? (totalApp / totalItems) * 100 : 0;
  const anaPct = totalItems > 0 ? (totalAna / totalItems) * 100 : 0;
  const evaPct = totalItems > 0 ? (totalEva / totalItems) * 100 : 0;
  const crePct = totalItems > 0 ? (totalCre / totalItems) * 100 : 0;

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
      {/* Header Controls */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b pb-4">
        <div>
          <h3 className="text-base font-bold text-slate-800 uppercase tracking-wide flex items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5 text-[#004A83]">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 0 1 6 3.75h2.25A2.25 2.25 0 0 1 10.5 6v2.25a2.25 2.25 0 0 1-2.25 2.25H6a2.25 2.25 0 0 1-2.25-2.25V6ZM3.75 15.75A2.25 2.25 0 0 1 6 13.5h2.25a2.25 2.25 0 0 1 2.25 2.25V18a2.25 2.25 0 0 1-2.25 2.25H6A2.25 2.25 0 0 1 3.75 18v-2.25ZM13.5 6a2.25 2.25 0 0 1 2.25-2.25H18A2.25 2.25 0 0 1 20.25 6v2.25A2.25 2.25 0 0 1 18 10.5h-2.25a2.25 2.25 0 0 1-2.25-2.25V6ZM13.5 15.75a2.25 2.25 0 0 1 2.25-2.25H18a2.25 2.25 0 0 1 2.25 2.25V18A2.25 2.25 0 0 1 18 20.25h-2.25A2.25 2.25 0 0 1 13.5 18v-2.25Z" />
            </svg>
            Table of Specifications (TOS) Manual Encoder Matrix
          </h3>
          <p className="text-xs text-slate-500 font-medium mt-0.5">
            Interactive DepEd TOS Spreadsheet Blueprint with real-time weight accumulators and item placement generators.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleDownloadCSVTemplate}
            className="bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 font-bold px-3 py-1.5 rounded-lg text-xs transition-all flex items-center gap-1.5 cursor-pointer"
            title="Download DepEd CSV Template for Excel / Google Sheets"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4 text-emerald-700">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3" />
            </svg>
            Download CSV Template
          </button>
          <button
            type="button"
            onClick={onImportTOSFileClick}
            className="bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 font-bold px-3 py-1.5 rounded-lg text-xs transition-all flex items-center gap-1.5 cursor-pointer"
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

      {/* Spreadsheet Grid Table */}
      <div className="overflow-x-auto border border-slate-300 rounded-xl shadow-inner">
        <table className="w-full text-left text-xs border-collapse font-sans">
          {/* Double-Layered Sticky Matrix Header */}
          <thead className="bg-[#2d3748] text-white uppercase text-[10px] font-bold sticky top-0 z-20 shadow">
            {/* Tier 1 Header */}
            <tr>
              <th rowSpan={2} className="p-2 border border-slate-600 text-center w-10">Item #</th>
              <th rowSpan={2} className="p-2 border border-slate-600 w-28">Code</th>
              <th rowSpan={2} className="p-2 border border-slate-600 min-w-[220px]">Learning Competency</th>
              <th rowSpan={2} className="p-2 border border-slate-600 w-20 text-center">Hours Taught</th>
              <th rowSpan={2} className="p-2 border border-slate-600 w-20 text-center">Weight (%)</th>
              <th colSpan={6} className="p-2 border border-slate-600 text-center bg-[#1a202c]">
                Cognitive Process Dimensions (Bloom's Revised Taxonomy)
              </th>
              <th rowSpan={2} className="p-2 border border-slate-600 w-20 text-center bg-[#1a202c]">No. of Items</th>
              <th rowSpan={2} className="p-2 border border-slate-600 w-24 text-center">Item Placement</th>
              <th rowSpan={2} className="p-2 border border-slate-600 w-8 text-center">✕</th>
            </tr>
            {/* Tier 2 Header: Cognitive Levels */}
            <tr className="bg-[#1a202c] text-center text-[9px] font-bold text-slate-200">
              <th className="p-1.5 border border-slate-600 w-12" title="Remembering (LOTS)">Rem</th>
              <th className="p-1.5 border border-slate-600 w-12" title="Understanding (LOTS)">Und</th>
              <th className="p-1.5 border border-slate-600 w-12" title="Applying (LOTS)">App</th>
              <th className="p-1.5 border border-slate-600 w-12" title="Analyzing (HOTS)">Ana</th>
              <th className="p-1.5 border border-slate-600 w-12" title="Evaluating (HOTS)">Eva</th>
              <th className="p-1.5 border border-slate-600 w-12" title="Creating (HOTS)">Cre</th>
            </tr>
          </thead>

          {/* Matrix Body Rows */}
          <tbody className="divide-y divide-slate-300 text-slate-800 bg-white">
            {rows.length === 0 ? (
              <tr>
                <td colSpan={14} className="text-center py-10 text-slate-400 italic text-xs bg-slate-50">
                  No TOS entries. Click <strong>"+ Add Competency"</strong> to manually type your TOS or <strong>"Upload TOS File"</strong> to import CSV.
                </td>
              </tr>
            ) : (
              rows.map((row, idx) => (
                <tr key={row.id} className="hover:bg-[#ebf8ff] transition-colors">
                  {/* Item Number */}
                  <td className="p-2 text-center font-bold text-slate-600 border border-slate-300 bg-slate-50">{idx + 1}</td>

                  {/* Competency Code */}
                  <td className="p-1.5 border border-slate-300">
                    <input
                      type="text"
                      placeholder="e.g. M11GM-Ia-1"
                      value={row.competencyCode || ''}
                      onChange={(e) => handleUpdateField(row.id, 'competencyCode', e.target.value)}
                      className="w-full p-1 border border-slate-300 rounded font-mono text-[11px] font-bold text-slate-800 placeholder:text-slate-300 focus:outline-none focus:border-[#3182ce] focus:ring-1 focus:ring-[#3182ce]"
                    />
                  </td>

                  {/* Learning Competency Description */}
                  <td className="p-1.5 border border-slate-300">
                    <textarea
                      rows={2}
                      maxLength={255}
                      placeholder="Enter learning competency description..."
                      value={row.competencyDescription}
                      onChange={(e) => handleUpdateField(row.id, 'competencyDescription', e.target.value)}
                      className="w-full p-1 border border-slate-300 rounded text-xs text-slate-800 placeholder:text-slate-300 focus:outline-none focus:border-[#3182ce] focus:ring-1 focus:ring-[#3182ce] leading-tight resize-y"
                    />
                  </td>

                  {/* Hours Taught */}
                  <td className="p-1.5 border border-slate-300 text-center">
                    <input
                      type="number"
                      min={0}
                      step={1}
                      placeholder="0"
                      value={row.hoursTaught !== undefined ? row.hoursTaught : ''}
                      onChange={(e) => handleUpdateField(row.id, 'hoursTaught', Math.max(0, Number(e.target.value)))}
                      className="w-14 p-1 border border-slate-300 rounded text-center text-xs font-bold text-slate-900 focus:outline-none focus:border-[#3182ce]"
                    />
                  </td>

                  {/* Weight (%) - Auto-computed */}
                  <td className="p-1.5 border border-slate-300 text-center font-mono font-bold text-xs bg-slate-50 text-slate-700">
                    {(row.weightPercent || 0).toFixed(2)}%
                  </td>

                  {/* Cognitive Levels (Rem, Und, App, Ana, Eva, Cre) */}
                  <td className="p-1 border border-slate-300 text-center">
                    <input
                      type="number"
                      min={0}
                      step={1}
                      value={row.rem || 0}
                      onChange={(e) => handleUpdateField(row.id, 'rem', Math.max(0, Number(e.target.value)))}
                      className={`w-10 p-1 border rounded text-center text-xs font-bold transition-all ${
                        (row.rem || 0) > 0 ? 'bg-blue-100 text-blue-900 border-blue-400 font-extrabold' : 'border-slate-300 text-slate-400'
                      }`}
                    />
                  </td>
                  <td className="p-1 border border-slate-300 text-center">
                    <input
                      type="number"
                      min={0}
                      step={1}
                      value={row.und || 0}
                      onChange={(e) => handleUpdateField(row.id, 'und', Math.max(0, Number(e.target.value)))}
                      className={`w-10 p-1 border rounded text-center text-xs font-bold transition-all ${
                        (row.und || 0) > 0 ? 'bg-blue-100 text-blue-900 border-blue-400 font-extrabold' : 'border-slate-300 text-slate-400'
                      }`}
                    />
                  </td>
                  <td className="p-1 border border-slate-300 text-center">
                    <input
                      type="number"
                      min={0}
                      step={1}
                      value={row.app || 0}
                      onChange={(e) => handleUpdateField(row.id, 'app', Math.max(0, Number(e.target.value)))}
                      className={`w-10 p-1 border rounded text-center text-xs font-bold transition-all ${
                        (row.app || 0) > 0 ? 'bg-blue-100 text-blue-900 border-blue-400 font-extrabold' : 'border-slate-300 text-slate-400'
                      }`}
                    />
                  </td>
                  <td className="p-1 border border-slate-300 text-center">
                    <input
                      type="number"
                      min={0}
                      step={1}
                      value={row.ana || 0}
                      onChange={(e) => handleUpdateField(row.id, 'ana', Math.max(0, Number(e.target.value)))}
                      className={`w-10 p-1 border rounded text-center text-xs font-bold transition-all ${
                        (row.ana || 0) > 0 ? 'bg-violet-100 text-violet-900 border-violet-400 font-extrabold' : 'border-slate-300 text-slate-400'
                      }`}
                    />
                  </td>
                  <td className="p-1 border border-slate-300 text-center">
                    <input
                      type="number"
                      min={0}
                      step={1}
                      value={row.eva || 0}
                      onChange={(e) => handleUpdateField(row.id, 'eva', Math.max(0, Number(e.target.value)))}
                      className={`w-10 p-1 border rounded text-center text-xs font-bold transition-all ${
                        (row.eva || 0) > 0 ? 'bg-violet-100 text-violet-900 border-violet-400 font-extrabold' : 'border-slate-300 text-slate-400'
                      }`}
                    />
                  </td>
                  <td className="p-1 border border-slate-300 text-center">
                    <input
                      type="number"
                      min={0}
                      step={1}
                      value={row.cre || 0}
                      onChange={(e) => handleUpdateField(row.id, 'cre', Math.max(0, Number(e.target.value)))}
                      className={`w-10 p-1 border rounded text-center text-xs font-bold transition-all ${
                        (row.cre || 0) > 0 ? 'bg-violet-100 text-violet-900 border-violet-400 font-extrabold' : 'border-slate-300 text-slate-400'
                      }`}
                    />
                  </td>

                  {/* Read-Only No. of Items */}
                  <td className="p-1.5 border border-slate-300 text-center font-mono font-extrabold text-xs bg-slate-100 text-slate-900">
                    {row.numberOfItems || 0}
                  </td>

                  {/* Auto-compiled Item Placement */}
                  <td className="p-1.5 border border-slate-300 text-center font-mono font-semibold text-[11px] text-slate-700 bg-slate-50">
                    {row.itemPlacement || '—'}
                  </td>

                  {/* Delete Row */}
                  <td className="p-1.5 border border-slate-300 text-center">
                    <button
                      type="button"
                      onClick={() => handleDeleteRow(row.id)}
                      className="text-rose-500 hover:text-rose-700 p-1 font-bold text-xs cursor-pointer"
                      title="Remove Competency"
                    >
                      ✕
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>

          {/* Computed Total Footer */}
          {rows.length > 0 && (
            <tfoot className="bg-[#edf2f7] text-slate-900 font-bold border-t-2 border-slate-600 text-xs">
              {/* Row 1: TOTAL */}
              <tr className="border-b border-slate-300">
                <td colSpan={3} className="p-2.5 text-right uppercase tracking-wider text-slate-800">
                  TOTAL:
                </td>
                <td className="p-2.5 text-center font-mono text-xs">{totalHoursTaught} hrs</td>
                <td className="p-2.5 text-center font-mono text-xs">{totalWeightPercent.toFixed(2)}%</td>
                <td className="p-2.5 text-center font-mono text-xs text-blue-900">{totalRem}</td>
                <td className="p-2.5 text-center font-mono text-xs text-blue-900">{totalUnd}</td>
                <td className="p-2.5 text-center font-mono text-xs text-blue-900">{totalApp}</td>
                <td className="p-2.5 text-center font-mono text-xs text-violet-900">{totalAna}</td>
                <td className="p-2.5 text-center font-mono text-xs text-violet-900">{totalEva}</td>
                <td className="p-2.5 text-center font-mono text-xs text-violet-900">{totalCre}</td>
                <td className="p-2.5 text-center font-mono text-xs font-black text-slate-900 bg-slate-200">
                  {totalItems} items
                </td>
                <td colSpan={2} className="p-2.5 text-center text-[10px] text-slate-500 italic">
                  1 - {totalItems}
                </td>
              </tr>

              {/* Row 2: PERCENTAGE PER COGNITIVE LEVEL */}
              <tr className="text-[10px] text-slate-700 bg-slate-200">
                <td colSpan={5} className="p-2 text-right uppercase font-bold text-slate-800">
                  PERCENTAGE PER COGNITIVE LEVEL (%):
                </td>
                <td className="p-2 text-center font-mono font-bold text-blue-900">{remPct.toFixed(1)}%</td>
                <td className="p-2 text-center font-mono font-bold text-blue-900">{undPct.toFixed(1)}%</td>
                <td className="p-2 text-center font-mono font-bold text-blue-900">{appPct.toFixed(1)}%</td>
                <td className="p-2 text-center font-mono font-bold text-violet-900">{anaPct.toFixed(1)}%</td>
                <td className="p-2 text-center font-mono font-bold text-violet-900">{evaPct.toFixed(1)}%</td>
                <td className="p-2 text-center font-mono font-bold text-violet-900">{crePct.toFixed(1)}%</td>
                <td colSpan={3} className="p-2 text-center font-mono font-bold text-slate-900">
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
