import React from 'react';
import { CompetencyMasteryReport } from '@/types';

interface DepEdItemAnalysisPDFProps {
  report: CompetencyMasteryReport;
}

export function DepEdItemAnalysisPDF({ report }: DepEdItemAnalysisPDFProps) {
  const items = report.items || [];
  const mostMastered = items.filter((i) => i.category === 'most_mastered');
  const leastMastered = items.filter((i) => i.category === 'least_mastered');
  const tosGrid = report.tosGridData || [];
  const itemAnalysis = report.itemAnalysisData || [];

  return (
    <div className="bg-white text-black p-8 font-sans max-w-[8.5in] mx-auto text-xs leading-normal">
      {/* DepEd Official Header */}
      <div className="text-center border-b-2 border-slate-900 pb-3 mb-4 space-y-1">
        <p className="text-[10px] uppercase font-bold tracking-wider text-slate-700">Republic of the Philippines</p>
        <p className="text-[12px] uppercase font-extrabold text-slate-900">Department of Education</p>
        <p className="text-[10px] font-semibold text-slate-700">REGION III – CENTRAL LUZON • DIVISION OF BATAAN</p>
        <p className="text-[12px] font-black text-[#004A83] uppercase tracking-wide">LIMAY NATIONAL HIGH SCHOOL – SENIOR HIGH SCHOOL</p>
        <p className="text-[9px] italic text-slate-500">Project L.I.G.H.T. — Lesson Innovation & Generative Hub for Teachers</p>
      </div>

      {/* Document Title */}
      <div className="text-center mb-5">
        <h2 className="text-sm font-black uppercase tracking-wider text-slate-900">
          ITEM ANALYSIS, TABLE OF SPECIFICATIONS (TOS) & COMPETENCY MASTERY REPORT
        </h2>
        <p className="text-[10px] font-bold text-slate-600 uppercase mt-0.5">
          {report.term} • SY {report.schoolYear}
        </p>
      </div>

      {/* Metadata Matrix */}
      <div className="grid grid-cols-2 gap-4 mb-5 border border-slate-300 p-3 rounded bg-slate-50/50 text-[10px]">
        <div>
          <p><span className="font-bold">Learning Area / Subject:</span> {report.subject}</p>
          <p><span className="font-bold">Grade & Section:</span> {report.gradeLevelSection}</p>
          <p><span className="font-bold">Track & Strand:</span> {report.trackPathway}</p>
        </div>
        <div>
          <p><span className="font-bold">Assessment Title:</span> {report.examName}</p>
          <p><span className="font-bold">Subject Teacher:</span> {report.teacherName}</p>
          <p><span className="font-bold">Total Test Takers:</span> {report.totalStudents} Students</p>
          <p><span className="font-bold">Overall Subject MPS:</span> <strong className={report.overallMPS >= 75 ? 'text-emerald-800' : 'text-rose-800'}>{report.overallMPS.toFixed(1)}%</strong></p>
        </div>
      </div>

      {/* Section 1: Table of Specifications (TOS) Blueprint */}
      {tosGrid.length > 0 && (
        <div className="mb-6">
          <h3 className="text-xs font-bold uppercase border-b-2 border-slate-800 pb-1 mb-2 text-slate-900">
            SECTION I: TABLE OF SPECIFICATIONS (TOS) BLUEPRINT
          </h3>
          <table className="w-full text-left border-collapse border border-slate-400 text-[9px]">
            <thead>
              <tr className="bg-slate-200 text-slate-900 font-bold border-b border-slate-400 text-center">
                <th rowSpan={2} className="p-1 border border-slate-400 w-8">#</th>
                <th rowSpan={2} className="p-1 border border-slate-400 w-20">Code</th>
                <th rowSpan={2} className="p-1 border border-slate-400 text-left">Learning Competency</th>
                <th rowSpan={2} className="p-1 border border-slate-400 w-12">Hours</th>
                <th rowSpan={2} className="p-1 border border-slate-400 w-12">Weight</th>
                <th colSpan={6} className="p-1 border border-slate-400">Cognitive Process Dimensions</th>
                <th rowSpan={2} className="p-1 border border-slate-400 w-12">Items</th>
                <th rowSpan={2} className="p-1 border border-slate-400 w-16">Placement</th>
              </tr>
              <tr className="bg-slate-300 text-center text-[8px] font-bold">
                <th className="p-0.5 border border-slate-400 w-7">Rem</th>
                <th className="p-0.5 border border-slate-400 w-7">Und</th>
                <th className="p-0.5 border border-slate-400 w-7">App</th>
                <th className="p-0.5 border border-slate-400 w-7">Ana</th>
                <th className="p-0.5 border border-slate-400 w-7">Eva</th>
                <th className="p-0.5 border border-slate-400 w-7">Cre</th>
              </tr>
            </thead>
            <tbody>
              {tosGrid.map((row, idx) => (
                <tr key={row.id || idx} className="border-b border-slate-300">
                  <td className="p-1 border border-slate-300 text-center font-bold">{idx + 1}</td>
                  <td className="p-1 border border-slate-300 font-mono font-semibold">{row.competencyCode || `COMP-${idx + 1}`}</td>
                  <td className="p-1 border border-slate-300">{row.competencyDescription}</td>
                  <td className="p-1 border border-slate-300 text-center">{row.hoursTaught || 0}</td>
                  <td className="p-1 border border-slate-300 text-center font-bold">{(row.weightPercent || 0).toFixed(1)}%</td>
                  <td className="p-1 border border-slate-300 text-center">{row.rem || 0}</td>
                  <td className="p-1 border border-slate-300 text-center">{row.und || 0}</td>
                  <td className="p-1 border border-slate-300 text-center">{row.app || 0}</td>
                  <td className="p-1 border border-slate-300 text-center">{row.ana || 0}</td>
                  <td className="p-1 border border-slate-300 text-center">{row.eva || 0}</td>
                  <td className="p-1 border border-slate-300 text-center">{row.cre || 0}</td>
                  <td className="p-1 border border-slate-300 text-center font-bold">{row.numberOfItems || 0}</td>
                  <td className="p-1 border border-slate-300 text-center font-mono">{row.itemPlacement || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Section 2: DepEd Item Analysis Matrix */}
      {itemAnalysis.length > 0 && (
        <div className="mb-6">
          <h3 className="text-xs font-bold uppercase border-b-2 border-slate-800 pb-1 mb-2 text-slate-900">
            SECTION II: DEPED FORMAT ITEM ANALYSIS MATRIX
          </h3>
          <table className="w-full text-left border-collapse border border-slate-400 text-[10px]">
            <thead>
              <tr className="bg-slate-200 text-slate-900 font-bold border-b border-slate-400">
                <th className="p-1.5 border border-slate-400 text-center w-10">Item #</th>
                <th className="p-1.5 border border-slate-400 w-24">Code</th>
                <th className="p-1.5 border border-slate-400">Competency Description</th>
                <th className="p-1.5 border border-slate-400 w-20 text-center">Correct ($R$)</th>
                <th className="p-1.5 border border-slate-400 w-20 text-center">Difficulty ($P$)</th>
                <th className="p-1.5 border border-slate-400 w-24 text-center">Difficulty Level</th>
                <th className="p-1.5 border border-slate-400 w-20 text-center">DepEd Action</th>
              </tr>
            </thead>
            <tbody>
              {itemAnalysis.map((entry, idx) => (
                <tr key={entry.id || idx} className="border-b border-slate-300">
                  <td className="p-1.5 border border-slate-300 text-center font-bold">{idx + 1}</td>
                  <td className="p-1.5 border border-slate-300 font-mono font-semibold">{entry.competencyCode || `COMP-${idx + 1}`}</td>
                  <td className="p-1.5 border border-slate-300">{entry.competencyDescription}</td>
                  <td className="p-1.5 border border-slate-300 text-center font-bold">{entry.correctCount} / {entry.totalStudents || report.totalStudents}</td>
                  <td className="p-1.5 border border-slate-300 text-center font-mono font-bold">{(entry.difficultyIndex * 100).toFixed(1)}%</td>
                  <td className="p-1.5 border border-slate-300 text-center font-medium">{entry.difficultyLevel}</td>
                  <td className="p-1.5 border border-slate-300 text-center font-bold">{entry.actionDecision}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Section 3: Most & Least Mastered Action Plan */}
      <div className="mb-6">
        <h3 className="text-xs font-bold uppercase border-b-2 border-slate-800 pb-1 mb-2 text-slate-900">
          SECTION III: LEAST & MOST MASTERED COMPETENCIES ACTION PLAN
        </h3>
        
        {/* Most Mastered */}
        <div className="mb-4">
          <p className="font-bold text-[11px] text-emerald-800 mb-1 uppercase">Part A: Most Mastered Competencies (MPS ≥ 80%)</p>
          <table className="w-full text-left border-collapse border border-slate-400 text-[10px]">
            <thead>
              <tr className="bg-emerald-100 text-emerald-900 font-bold border-b border-slate-400">
                <th className="p-1.5 border border-slate-400 w-10 text-center">Rank</th>
                <th className="p-1.5 border border-slate-400 w-24">Code</th>
                <th className="p-1.5 border border-slate-400">Learning Competency</th>
                <th className="p-1.5 border border-slate-400 w-16 text-center">MPS (%)</th>
                <th className="p-1.5 border border-slate-400 w-44">Enrichment Strategy</th>
              </tr>
            </thead>
            <tbody>
              {mostMastered.length === 0 ? (
                <tr><td colSpan={5} className="p-2 text-center text-slate-500 italic">No competencies categorized as Most Mastered (MPS ≥ 80%).</td></tr>
              ) : (
                mostMastered.map((item, idx) => (
                  <tr key={item.id} className="border-b border-slate-300">
                    <td className="p-1.5 border border-slate-300 text-center font-bold">{idx + 1}</td>
                    <td className="p-1.5 border border-slate-300 font-mono font-semibold">{item.code || `COMP-${idx + 1}`}</td>
                    <td className="p-1.5 border border-slate-300">{item.description}</td>
                    <td className="p-1.5 border border-slate-300 text-center font-bold text-emerald-800">{item.mps.toFixed(1)}%</td>
                    <td className="p-1.5 border border-slate-300">{item.interventionPlan || 'Peer tutoring & extension problem sets'}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Least Mastered */}
        <div>
          <p className="font-bold text-[11px] text-rose-800 mb-1 uppercase">Part B: Least Mastered Competencies & DepEd Action Plan (MPS &lt; 75%)</p>
          <table className="w-full text-left border-collapse border border-slate-400 text-[10px]">
            <thead>
              <tr className="bg-rose-100 text-rose-900 font-bold border-b border-slate-400">
                <th className="p-1.5 border border-slate-400 w-10 text-center">Rank</th>
                <th className="p-1.5 border border-slate-400 w-24">Code</th>
                <th className="p-1.5 border border-slate-400">Learning Competency</th>
                <th className="p-1.5 border border-slate-400 w-16 text-center">MPS (%)</th>
                <th className="p-1.5 border border-slate-400 w-36">Identified Learning Gap</th>
                <th className="p-1.5 border border-slate-400 w-44">Targeted Action Plan</th>
              </tr>
            </thead>
            <tbody>
              {leastMastered.length === 0 ? (
                <tr><td colSpan={6} className="p-2 text-center text-slate-500 italic">No competencies categorized as Least Mastered (&lt;75%). Great work!</td></tr>
              ) : (
                leastMastered.map((item, idx) => (
                  <tr key={item.id} className="border-b border-slate-300">
                    <td className="p-1.5 border border-slate-300 text-center font-bold">{idx + 1}</td>
                    <td className="p-1.5 border border-slate-300 font-mono font-semibold">{item.code || `COMP-${idx + 1}`}</td>
                    <td className="p-1.5 border border-slate-300">{item.description}</td>
                    <td className="p-1.5 border border-slate-300 text-center font-bold text-rose-800">{item.mps.toFixed(1)}%</td>
                    <td className="p-1.5 border border-slate-300 italic">{item.rootCause || 'Concept difficulty requiring remedial practice'}</td>
                    <td className="p-1.5 border border-slate-300 font-medium">{item.interventionPlan}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Signatories Block */}
      <div className="pt-6 border-t border-slate-400 grid grid-cols-3 gap-6 text-[10px]">
        <div>
          <p className="text-slate-600 font-medium mb-8">Prepared by:</p>
          <p className="font-bold uppercase text-slate-900 border-b border-slate-900 pb-0.5 inline-block min-w-[160px]">
            {report.teacherName || 'Subject Teacher'}
          </p>
          <p className="text-slate-500 italic">Subject Teacher</p>
        </div>

        <div>
          <p className="text-slate-600 font-medium mb-8">Checked & Reviewed by:</p>
          <p className="font-bold uppercase text-slate-900 border-b border-slate-900 pb-0.5 inline-block min-w-[160px]">
            {report.signatories?.[0]?.name || 'Department Head / Master Teacher'}
          </p>
          <p className="text-slate-500 italic">{report.signatories?.[0]?.title || 'Master Teacher / SHS Coordinator'}</p>
        </div>

        <div>
          <p className="text-slate-600 font-medium mb-8">Approved by:</p>
          <p className="font-bold uppercase text-slate-900 border-b border-slate-900 pb-0.5 inline-block min-w-[160px]">
            {report.signatories?.[1]?.name || 'School Principal'}
          </p>
          <p className="text-slate-500 italic">{report.signatories?.[1]?.title || 'Secondary School Principal IV'}</p>
        </div>
      </div>
    </div>
  );
}
