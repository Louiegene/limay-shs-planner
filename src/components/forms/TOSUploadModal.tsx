'use client';

import { useState, useEffect } from 'react';
import { safeParseJson } from '@/lib/utils';
import { CompetencyMasteryItem, TOSGridRow } from '@/types';
import { recalculateTOSGrid, calculateCompetencyMasteryFromItemAnalysis } from '@/lib/assessment';

interface TOSUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImportTOS: (tosRows: TOSGridRow[], fileName: string, items?: CompetencyMasteryItem[]) => void;
  totalStudents: number;
}

// Helper to split CSV line handling quoted commas
function parseCSVLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }
  result.push(current.trim());
  return result;
}

export function TOSUploadModal({ isOpen, onClose, onImportTOS, totalStudents }: TOSUploadModalProps) {
  const [file, setFile] = useState<File | null>(null);
  const [csvText, setCsvText] = useState('');
  const [parsingError, setParsingError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleDownloadTemplate = () => {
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

  const parseTOSData = (rawText: string, fileName: string) => {
    setParsingError('');
    try {
      // 1. Try parsing as JSON first
      if (rawText.trim().startsWith('{') || rawText.trim().startsWith('[')) {
        const json = safeParseJson<any>(rawText);
        const rawList: any[] = Array.isArray(json) ? json : json.items || json.tos || json.tosGridData || [];
        if (rawList.length === 0) throw new Error('Invalid TOS file format. Must contain a valid items array.');

        const tosList: TOSGridRow[] = rawList.map((r, idx) => ({
          id: r.id || crypto.randomUUID(),
          itemNumber: idx + 1,
          competencyCode: r.competencyCode || r.code || `COMP-${idx + 1}`,
          competencyDescription: r.competencyDescription || r.description || '',
          hoursTaught: Number(r.hoursTaught) || 4,
          weightPercent: Number(r.weightPercent) || 0,
          rem: Number(r.rem) || 0,
          und: Number(r.und) || 0,
          app: Number(r.app) || 0,
          ana: Number(r.ana) || 0,
          eva: Number(r.eva) || 0,
          cre: Number(r.cre) || 0,
          numberOfItems: Number(r.numberOfItems) || 0,
          itemPlacement: r.itemPlacement || '',
          cognitiveLevel: r.cognitiveLevel || r.cognitiveDomain || 'Understanding'
        }));

        const recalculated = recalculateTOSGrid(tosList);
        const masteryItems = calculateCompetencyMasteryFromItemAnalysis(recalculated, [], totalStudents);
        onImportTOS(recalculated, fileName, masteryItems);
        onClose();
        return;
      }

      // 2. Parse as CSV
      const lines = rawText.split(/\r?\n/).filter((l) => l.trim().length > 0);
      if (lines.length < 2) throw new Error('CSV must contain a header row and at least 1 data row.');

      const headerCells = parseCSVLine(lines[0]);
      const h = headerCells.map((c) => c.toLowerCase().trim());

      // Locate column indices by inspecting header strings
      const colIdx = {
        itemNumber: h.findIndex((c) => c === '#' || c === 'item #' || c === 'item' || c.includes('item no')),
        competency: h.findIndex((c) => c.includes('competency') || c.includes('description') || c === 'learning competency'),
        code: h.findIndex((c) => c.includes('code') && !c.includes('competency code description')),
        hours: h.findIndex((c) => c.includes('hour') || c.includes('time')),
        weight: h.findIndex((c) => c.includes('weight')),
        rem: h.findIndex((c) => c.startsWith('rem')),
        und: h.findIndex((c) => c.startsWith('und')),
        app: h.findIndex((c) => c.startsWith('app')),
        ana: h.findIndex((c) => c.startsWith('ana')),
        eva: h.findIndex((c) => c.startsWith('eva')),
        cre: h.findIndex((c) => c.startsWith('cre')),
        numberOfItems: h.findIndex((c) => c.includes('no. of item') || c.includes('number of item') || c === 'items'),
        placement: h.findIndex((c) => c.includes('placement'))
      };

      const parsedRows: TOSGridRow[] = [];

      for (let i = 1; i < lines.length; i++) {
        const row = parseCSVLine(lines[i]);
        if (row.length === 0 || (row.length === 1 && !row[0])) continue;

        let compDesc = '';
        let compCode = `COMP-${i}`;
        let hours = 4;
        let rem = 0;
        let und = 0;
        let app = 0;
        let ana = 0;
        let eva = 0;
        let cre = 0;
        let placement = '';

        if (colIdx.competency !== -1) {
          compDesc = row[colIdx.competency] || '';
          if (colIdx.code !== -1 && row[colIdx.code]) compCode = row[colIdx.code];
          if (colIdx.hours !== -1) hours = parseInt(row[colIdx.hours]) || 4;
          if (colIdx.rem !== -1) rem = parseInt(row[colIdx.rem]) || 0;
          if (colIdx.und !== -1) und = parseInt(row[colIdx.und]) || 0;
          if (colIdx.app !== -1) app = parseInt(row[colIdx.app]) || 0;
          if (colIdx.ana !== -1) ana = parseInt(row[colIdx.ana]) || 0;
          if (colIdx.eva !== -1) eva = parseInt(row[colIdx.eva]) || 0;
          if (colIdx.cre !== -1) cre = parseInt(row[colIdx.cre]) || 0;
          if (colIdx.placement !== -1 && row[colIdx.placement]) {
            placement = row[colIdx.placement].trim();
          }
        } else {
          // Fallback positional mappings:
          // Format A: Item #, Learning Competency, Hours Taught, Weight, Rem, Und, App, Ana, Eva, Cre, No of Items, Item Placement (12 cols)
          if (row.length >= 11) {
            compDesc = row[1];
            hours = parseInt(row[2]) || 4;
            rem = parseInt(row[4]) || 0;
            und = parseInt(row[5]) || 0;
            app = parseInt(row[6]) || 0;
            ana = parseInt(row[7]) || 0;
            eva = parseInt(row[8]) || 0;
            cre = parseInt(row[9]) || 0;
            if (row.length >= 12 && row[11]) placement = row[11].trim();
          } else if (row.length >= 8) {
            // Format B: Learning Competency, Hours, Rem, Und, App, Ana, Eva, Cre, Item Placement (9 cols)
            compDesc = row[0];
            hours = parseInt(row[1]) || 4;
            rem = parseInt(row[2]) || 0;
            und = parseInt(row[3]) || 0;
            app = parseInt(row[4]) || 0;
            ana = parseInt(row[5]) || 0;
            eva = parseInt(row[6]) || 0;
            cre = parseInt(row[7]) || 0;
            if (row.length >= 9 && row[8]) placement = row[8].trim();
          } else {
            compDesc = row[0] || `Competency ${i}`;
            hours = parseInt(row[1]) || 4;
          }
        }

        if (!compDesc.trim()) continue;

        parsedRows.push({
          id: crypto.randomUUID(),
          itemNumber: i,
          competencyCode: compCode,
          competencyDescription: compDesc,
          hoursTaught: Math.max(0, hours),
          rem: Math.max(0, rem),
          und: Math.max(0, und),
          app: Math.max(0, app),
          ana: Math.max(0, ana),
          eva: Math.max(0, eva),
          cre: Math.max(0, cre),
          itemPlacement: placement
        });
      }

      if (parsedRows.length === 0) {
        throw new Error('No valid competency rows found in CSV. Please verify file format.');
      }

      // Run through recalculateTOSGrid to compute weights and placement
      const recalculated = recalculateTOSGrid(parsedRows);
      const masteryItems = calculateCompetencyMasteryFromItemAnalysis(recalculated, [], totalStudents);

      onImportTOS(recalculated, fileName, masteryItems);
      onClose();
    } catch (err: any) {
      setParsingError(err.message || 'Failed to parse TOS file.');
    }
  };

  const handleFileUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (file) {
      const text = await file.text();
      parseTOSData(text, file.name);
    } else if (csvText.trim()) {
      parseTOSData(csvText, 'pasted_tos.csv');
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="tos-modal-title"
      className="fixed inset-0 bg-slate-900/60 dark:bg-black/75 backdrop-blur-sm z-[9999] flex items-center justify-center p-4"
    >
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 max-w-lg w-full shadow-2xl border border-slate-100 dark:border-slate-800 space-y-5">
        <div className="flex justify-between items-center border-b border-slate-200 dark:border-slate-800 pb-3">
          <div>
            <h3 id="tos-modal-title" className="text-base font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wide">
              Import Table of Specifications (TOS)
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
              Upload CSV matching the GUI Manual TOS matrix with hours, Bloom&apos;s counts, and Item Placements.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="text-slate-400 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 font-bold p-1 rounded-lg cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#004A83]"
          >
            ✕
          </button>
        </div>

        <div className="flex items-center justify-between bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900/50 p-3 rounded-xl">
          <div className="text-xs text-blue-900 dark:text-sky-300 space-y-0.5">
            <p className="font-bold">Need the aligned DepEd TOS CSV Template?</p>
            <p className="text-[11px] text-blue-700 dark:text-sky-400">Includes columns: Item #, Learning Competency, Hours, Bloom&apos;s, and Item Placement.</p>
          </div>
          <button
            type="button"
            onClick={handleDownloadTemplate}
            className="bg-white dark:bg-slate-800 hover:bg-blue-100 dark:hover:bg-slate-700 text-[#004A83] dark:text-sky-300 border border-blue-300 dark:border-blue-700 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all shrink-0 cursor-pointer shadow-xs"
          >
            Download CSV
          </button>
        </div>

        {parsingError && (
          <div className="p-3 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-300 text-xs rounded-xl">
            {parsingError}
          </div>
        )}

        <form onSubmit={handleFileUpload} className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Select TOS File (.csv or .json)</label>
            <input
              type="file"
              accept=".csv,.json,.txt"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="w-full text-slate-500 dark:text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-blue-50 dark:file:bg-blue-950/50 file:text-blue-700 dark:file:text-sky-300 hover:file:bg-blue-100 dark:hover:file:bg-blue-900/50 cursor-pointer"
            />
          </div>

          <div className="relative flex py-1 items-center">
            <div className="flex-grow border-t border-slate-200 dark:border-slate-700"></div>
            <span className="flex-shrink mx-3 text-slate-400 dark:text-slate-500 font-bold uppercase text-[10px]">OR Paste Raw CSV</span>
            <div className="flex-grow border-t border-slate-200 dark:border-slate-700"></div>
          </div>

          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              Raw CSV Text (Aligned with GUI Manual TOS)
            </label>
            <textarea
              rows={4}
              value={csvText}
              onChange={(e) => setCsvText(e.target.value)}
              placeholder={`Item #,Learning Competency,Hours Taught,Weight (%),Rem,Und,App,Ana,Eva,Cre,No. of Items,Item Placement\n1,"Represents real-life situations using functions",4,25%,1,1,1,1,0,0,4,1-4\n2,"Evaluates functions accurately",4,25%,1,2,1,0,0,0,4,5-8`}
              className="w-full p-2.5 border border-slate-300 dark:border-slate-700 rounded-xl font-mono text-[11px] bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#004A83] dark:focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold py-2.5 px-4 min-h-[44px] rounded-xl transition-colors cursor-pointer focus-visible:ring-2 focus-visible:ring-slate-400 focus:outline-none"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 bg-[#004A83] hover:bg-[#003762] text-white font-bold py-2.5 px-4 min-h-[44px] rounded-xl shadow-md transition-colors cursor-pointer focus-visible:ring-2 focus-visible:ring-blue-400 focus:outline-none"
            >
              Import TOS Data
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
