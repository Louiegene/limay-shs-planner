'use client';

import { useState } from 'react';
import { safeParseJson } from '@/lib/utils';
import { CompetencyMasteryItem, TOSItem } from '@/types';

interface TOSUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImportTOS: (items: CompetencyMasteryItem[], fileName: string) => void;
  totalStudents: number;
}

export function TOSUploadModal({ isOpen, onClose, onImportTOS, totalStudents }: TOSUploadModalProps) {
  const [file, setFile] = useState<File | null>(null);
  const [csvText, setCsvText] = useState('');
  const [parsingError, setParsingError] = useState('');

  if (!isOpen) return null;

  const parseTOSData = (rawText: string, fileName: string) => {
    setParsingError('');
    try {
      // 1. Try parsing as JSON first
      if (rawText.trim().startsWith('{') || rawText.trim().startsWith('[')) {
        const json = safeParseJson<any>(rawText);
        const tosList: TOSItem[] = Array.isArray(json) ? json : json.items || json.tos || [];
        if (tosList.length === 0) throw new Error('Invalid TOS JSON format. Must contain items array.');
        
        const mappedItems = mapTOSListToCompetencyItems(tosList, totalStudents);
        onImportTOS(mappedItems, fileName);
        onClose();
        return;
      }

      // 2. Parse as CSV
      const lines = rawText.split(/\r?\n/).filter((l) => l.trim().length > 0);
      if (lines.length < 2) throw new Error('CSV must contain a header row and at least 1 data row.');

      const tosList: TOSItem[] = [];
      const headers = lines[0].toLowerCase();

      for (let i = 1; i < lines.length; i++) {
        const row = lines[i].split(',').map((c) => c.replace(/^"|"$/g, '').trim());
        if (row.length < 2) continue;

        const compCode = row[0] || `COMP-${i}`;
        const compDesc = row.length >= 2 ? row[1] : row[0];
        const hoursTaught = row.length >= 3 ? parseInt(row[2]) || 4 : 4;
        const rem = row.length >= 4 ? parseInt(row[3]) || 0 : 0;
        const und = row.length >= 5 ? parseInt(row[4]) || 0 : 0;
        const app = row.length >= 6 ? parseInt(row[5]) || 0 : 0;
        const ana = row.length >= 7 ? parseInt(row[6]) || 0 : 0;
        const eva = row.length >= 8 ? parseInt(row[7]) || 0 : 0;
        const cre = row.length >= 9 ? parseInt(row[8]) || 0 : 0;

        const totalItemsInRow = rem + und + app + ana + eva + cre || 1;

        tosList.push({
          id: crypto.randomUUID(),
          itemNumber: i,
          competencyCode: compCode,
          competencyDescription: compDesc,
          hoursTaught,
          rem,
          und,
          app,
          ana,
          eva,
          cre,
          numberOfItems: totalItemsInRow,
          cognitiveLevel: rem > 0 ? 'Remembering' : und > 0 ? 'Understanding' : app > 0 ? 'Applying' : ana > 0 ? 'Analyzing' : eva > 0 ? 'Evaluating' : 'Creating'
        });
      }

      const mappedItems = mapTOSListToCompetencyItems(tosList, totalStudents);
      onImportTOS(mappedItems, fileName);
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
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[9999] flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl p-6 max-w-lg w-full shadow-2xl border border-slate-100 space-y-5">
        <div className="flex justify-between items-center border-b pb-3">
          <div>
            <h3 className="text-base font-bold text-slate-800 uppercase tracking-wide">Import Table of Specifications (TOS)</h3>
            <p className="text-xs text-slate-500 font-medium">Upload CSV/JSON TOS to map test items & cognitive domains</p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-700 font-bold">✕</button>
        </div>

        {parsingError && (
          <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-xl">
            {parsingError}
          </div>
        )}

        <form onSubmit={handleFileUpload} className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-slate-700 mb-1">Select TOS File (.csv or .json)</label>
            <input
              type="file"
              accept=".csv,.json,.txt"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="w-full text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 cursor-pointer"
            />
          </div>

          <div className="relative flex py-1 items-center">
            <div className="flex-grow border-t border-slate-200"></div>
            <span className="flex-shrink mx-3 text-slate-400 font-bold uppercase text-[10px]">OR Paste Raw CSV</span>
            <div className="flex-grow border-t border-slate-200"></div>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Raw CSV Text (Item#, Code, Description, Cognitive Level, Item Count)</label>
            <textarea
              rows={4}
              value={csvText}
              onChange={(e) => setCsvText(e.target.value)}
              placeholder={`Item#, Code, Description, Cognitive Level\n1, M11GM-Ia-1, Represents real-life situations using functions, Applying\n2, M11GM-Ib-1, Solves rational equations and inequalities, Analyzing`}
              className="w-full p-2.5 border border-slate-300 rounded-xl font-mono text-[11px] bg-slate-50 text-slate-800"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-2.5 px-4 rounded-xl transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 bg-[#004A83] hover:bg-[#003762] text-white font-bold py-2.5 px-4 rounded-xl shadow-md transition-colors"
            >
              Import TOS Data
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// Helper to group TOS items into Competency Masteries
function mapTOSListToCompetencyItems(tosList: TOSItem[], totalStudents: number): CompetencyMasteryItem[] {
  const map: { [codeOrDesc: string]: TOSItem[] } = {};

  tosList.forEach((t) => {
    const key = t.competencyCode || t.competencyDescription;
    if (!map[key]) map[key] = [];
    map[key].push(t);
  });

  const results: CompetencyMasteryItem[] = [];
  let rankCount = 1;

  Object.entries(map).forEach(([key, list]) => {
    const code = list[0].competencyCode || `COMP-${rankCount}`;
    const desc = list[0].competencyDescription || key;
    const cog = list[0].cognitiveLevel || 'Understanding';
    const totalItems = list.length;
    const itemNums = list.map((l) => l.itemNumber).join(', ');

    // Default simulated initial correct answers (75% benchmark)
    const possibleAnswers = totalStudents * totalItems;
    const correctAnswers = Math.round(possibleAnswers * 0.76);
    const mps = (correctAnswers / possibleAnswers) * 100;

    let category: 'most_mastered' | 'least_mastered' | 'average' = 'average';
    if (mps >= 80) category = 'most_mastered';
    else if (mps < 75) category = 'least_mastered';

    results.push({
      id: crypto.randomUUID(),
      code,
      description: desc,
      totalStudentsTested: totalStudents,
      totalItems,
      correctAnswers,
      studentsPassed: Math.round(totalStudents * 0.76),
      itemNumbers: `Items ${itemNums}`,
      cognitiveDomain: cog,
      mps,
      category,
      rank: rankCount,
      rootCause: category === 'least_mastered' ? 'Need remediation on item problem solving' : 'Solid conceptual understanding',
      interventionPlan: category === 'least_mastered' ? 'Targeted remedial worksheets & step-by-step scaffolds' : 'Peer mentoring & extension exercises'
    });
    rankCount++;
  });

  return results;
}
