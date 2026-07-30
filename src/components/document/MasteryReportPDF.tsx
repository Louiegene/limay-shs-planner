import React from 'react';
import { CompetencyMasteryReport } from '@/types';

interface MasteryReportPDFProps {
  report: CompetencyMasteryReport;
}

export function MasteryReportPDF({ report }: MasteryReportPDFProps) {
  const items = report.items || [];
  const mostMastered = items.filter((i) => i.category === 'most_mastered');
  const leastMastered = items.filter((i) => i.category === 'least_mastered');
  const averageMastered = items.filter((i) => i.category === 'average');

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
          REPORT ON LEAST & MOST MASTERED LEARNING COMPETENCIES
        </h2>
        <p className="text-[10px] font-bold text-slate-600 uppercase mt-0.5">
          {report.term} • SY {report.schoolYear}
        </p>
      </div>

      {/* Metadata Matrix */}
      <div className="grid grid-cols-2 gap-4 mb-5 border border-slate-300 p-3 rounded bg-slate-50/50 text-[10px]">
        <div>
          <p><span className="font-bold">Learning Area / Subject:</span> {report.subject}</p>
          <p><span className="font-bold">Grade Level & Section:</span> {report.gradeLevelSection}</p>
          <p><span className="font-bold">Track & Strand:</span> {report.trackPathway}</p>
        </div>
        <div>
          <p><span className="font-bold">Assessment Title:</span> {report.examName}</p>
          <p><span className="font-bold">Subject Teacher:</span> {report.teacherName}</p>
          <p><span className="font-bold">Total Test Takers:</span> {report.totalStudents} Students</p>
          <p><span className="font-bold">Overall Subject MPS:</span> <strong className={report.overallMPS >= 75 ? 'text-emerald-800' : 'text-rose-800'}>{report.overallMPS.toFixed(1)}%</strong></p>
        </div>
      </div>

      {/* Metrics Summary Strip */}
      <div className="grid grid-cols-3 gap-3 mb-5 text-center text-[10px]">
        <div className="p-2 border border-emerald-300 bg-emerald-50 rounded">
          <p className="text-emerald-800 font-bold uppercase text-[9px]">Most Mastered (MPS ≥ 80%)</p>
          <p className="text-lg font-black text-emerald-900">{mostMastered.length}</p>
        </div>
        <div className="p-2 border border-amber-300 bg-amber-50 rounded">
          <p className="text-amber-800 font-bold uppercase text-[9px]">Average Mastery (75-79%)</p>
          <p className="text-lg font-black text-amber-900">{averageMastered.length}</p>
        </div>
        <div className="p-2 border border-rose-300 bg-rose-50 rounded">
          <p className="text-rose-800 font-bold uppercase text-[9px]">Least Mastered (MPS &lt; 75%)</p>
          <p className="text-lg font-black text-rose-900">{leastMastered.length}</p>
        </div>
      </div>

      {/* Part A: Most Mastered Competencies Table */}
      <div className="mb-6">
        <h3 className="text-xs font-bold uppercase text-emerald-800 border-b border-emerald-700 pb-1 mb-2 flex items-center gap-1.5">
          <span>PART A: MOST MASTERED LEARNING COMPETENCIES (MPS ≥ 80%)</span>
        </h3>
        {mostMastered.length === 0 ? (
          <p className="text-[10px] text-slate-500 italic py-2">No competencies categorized as Most Mastered (MPS ≥ 80%).</p>
        ) : (
          <table className="deped-table">
            <thead>
              <tr>
                <th style={{ width: '6%' }}>Rank</th>
                <th style={{ width: '40%' }}>Learning Competency Description</th>
                <th style={{ width: '14%' }}>Items Placement</th>
                <th style={{ width: '16%' }}>Correct / Total</th>
                <th style={{ width: '10%' }}>MPS (%)</th>
                <th style={{ width: '14%' }}>Enrichment Strategy</th>
              </tr>
            </thead>
            <tbody>
              {mostMastered.map((item, idx) => {
                const totalPossible = (item.totalStudentsTested || report.totalStudents || 1) * (item.totalItems || 1);
                return (
                  <tr key={item.id}>
                    <td className="text-center font-bold">{idx + 1}</td>
                    <td>
                      <div>{item.description}</div>
                      {item.cognitiveDomain && (
                        <span className="text-[8px] uppercase font-bold text-slate-500 block mt-0.5">
                          Domain: {item.cognitiveDomain}
                        </span>
                      )}
                    </td>
                    <td className="text-center font-medium">{item.itemNumbers || `${item.totalItems || 1} Item(s)`}</td>
                    <td className="text-center font-semibold">{item.correctAnswers || 0} / {totalPossible}</td>
                    <td className="text-center font-bold text-emerald-800">{item.mps.toFixed(1)}%</td>
                    <td>{item.interventionPlan || 'Peer tutoring & extension exercises'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Part B: Least Mastered Competencies & Action Plan Table */}
      <div className="mb-8">
        <h3 className="text-xs font-bold uppercase text-rose-800 border-b border-rose-700 pb-1 mb-2 flex items-center gap-1.5">
          <span>PART B: LEAST MASTERED COMPETENCIES & DEPED ACTION PLAN (MPS &lt; 75%)</span>
        </h3>
        {leastMastered.length === 0 ? (
          <p className="text-[10px] text-slate-500 italic py-2">Great job! No competencies recorded under Least Mastered threshold (&lt;75%).</p>
        ) : (
          <table className="deped-table">
            <thead>
              <tr>
                <th style={{ width: '6%' }}>Rank</th>
                <th style={{ width: '32%' }}>Learning Competency Description</th>
                <th style={{ width: '12%' }}>Items Placement</th>
                <th style={{ width: '14%' }}>Correct / Total</th>
                <th style={{ width: '10%' }}>MPS (%)</th>
                <th style={{ width: '13%' }}>Identified Learning Gap</th>
                <th style={{ width: '13%' }}>DepEd Action Plan</th>
              </tr>
            </thead>
            <tbody>
              {leastMastered.map((item, idx) => {
                const totalPossible = (item.totalStudentsTested || report.totalStudents || 1) * (item.totalItems || 1);
                return (
                  <tr key={item.id}>
                    <td className="text-center font-bold">{idx + 1}</td>
                    <td>
                      <div>{item.description}</div>
                      {item.cognitiveDomain && (
                        <span className="text-[8px] uppercase font-bold text-slate-500 block mt-0.5">
                          Domain: {item.cognitiveDomain}
                        </span>
                      )}
                    </td>
                    <td className="text-center font-medium">{item.itemNumbers || `${item.totalItems || 1} Item(s)`}</td>
                    <td className="text-center font-semibold">{item.correctAnswers || 0} / {totalPossible}</td>
                    <td className="text-center font-bold text-rose-700">{item.mps.toFixed(1)}%</td>
                    <td className="italic text-slate-700">{item.rootCause || 'Concept difficulty requiring practice'}</td>
                    <td className="font-medium text-slate-900">{item.interventionPlan}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Dynamic Signatories Block */}
      <div className="pt-6 border-t border-slate-400 flex flex-wrap justify-between gap-6 text-[10px] page-break-inside-avoid">
        {(!report.signatories || report.signatories.length === 0) ? (
          <>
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
                Master Teacher / Dept Head
              </p>
              <p className="text-slate-500 italic">Master Teacher / SHS Coordinator</p>
            </div>
            <div>
              <p className="text-slate-600 font-medium mb-8">Approved by:</p>
              <p className="font-bold uppercase text-slate-900 border-b border-slate-900 pb-0.5 inline-block min-w-[160px]">
                School Principal
              </p>
              <p className="text-slate-500 italic">Secondary School Principal IV</p>
            </div>
          </>
        ) : (
          report.signatories.map((sig, idx) => (
            <div key={idx} className="min-w-[150px] flex-1">
              <p className="text-slate-600 font-medium mb-8">{sig.role || 'Signatory'}:</p>
              <p className="font-bold uppercase text-slate-900 border-b border-slate-900 pb-0.5 inline-block w-full">
                {sig.name || '—'}
              </p>
              <p className="text-slate-500 italic mt-0.5">{sig.title || '—'}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
