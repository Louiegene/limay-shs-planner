import React from 'react';
import { CompetencyMasteryReport } from '@/types';

interface MasteryReportPDFProps {
  report: CompetencyMasteryReport | null;
}

export function MasteryReportPDF({ report }: MasteryReportPDFProps) {
  if (!report) return null;

  const mostMastered = report.items.filter((i) => i.category === 'most_mastered');
  const leastMastered = report.items.filter((i) => i.category === 'least_mastered');
  const averageMastered = report.items.filter((i) => i.category === 'average');

  return (
    <div className="pdf-mastery-document bg-white text-black p-8 font-sans max-w-[1000px] mx-auto text-xs leading-relaxed">
      <style>{`
        @media print {
          @page {
            size: 8.5in 11in;
            margin: 0.5in;
          }
          body {
            background-color: white !important;
            color: black !important;
          }
          .no-print {
            display: none !important;
          }
        }
        .deped-table {
          width: 100%;
          border-collapse: collapse;
          margin-top: 10px;
          margin-bottom: 16px;
        }
        .deped-table th, .deped-table td {
          border: 1px solid #1e293b;
          padding: 6px 8px;
          vertical-align: top;
          font-size: 10px;
        }
        .deped-table th {
          background-color: #f1f5f9;
          font-weight: bold;
          text-align: center;
          text-transform: uppercase;
        }
      `}</style>

      {/* DepEd Header */}
      <div className="text-center border-b-2 border-slate-900 pb-4 mb-4 space-y-1">
        <div className="flex items-center justify-between px-4">
          <img src="/assets/lshs-logo.png" alt="DepEd Logo" className="h-14 w-14 object-contain" />
          <div className="text-center flex-1">
            <p className="text-[10px] uppercase tracking-widest font-semibold text-slate-600">Republic of the Philippines</p>
            <h1 className="text-sm font-bold uppercase tracking-wider text-slate-900">Department of Education</h1>
            <p className="text-[11px] font-medium text-slate-700">Region III – Central Luzon • Division of Bataan</p>
            <h2 className="text-xs font-bold uppercase tracking-wide text-[#004A83] mt-0.5">
              LIMAY NATIONAL HIGH SCHOOL – SENIOR HIGH SCHOOL
            </h2>
            <p className="text-[9px] text-slate-500 italic">Limay, Bataan</p>
          </div>
          <div className="h-14 w-14 flex items-center justify-center font-bold text-[#004A83] border border-[#004A83] rounded-full text-[10px]">
            L.I.G.H.T.
          </div>
        </div>
      </div>

      {/* Title */}
      <div className="text-center my-4 space-y-1">
        <h2 className="text-sm font-extrabold uppercase tracking-wide text-slate-900">
          REPORT ON MOST AND LEAST MASTERED COMPETENCIES
        </h2>
        <p className="text-[10px] font-semibold text-slate-600">
          S.Y. {report.schoolYear || '2025-2026'} • {report.term.toUpperCase()}
        </p>
      </div>

      {/* Subject Information Header Box */}
      <div className="border border-slate-800 rounded p-3 mb-4 bg-slate-50/50 grid grid-cols-2 gap-x-6 gap-y-2 text-[10px]">
        <div>
          <span className="font-bold text-slate-700">Learning Area / Subject:</span>{' '}
          <span className="font-semibold text-slate-900">{report.subject}</span>
        </div>
        <div>
          <span className="font-bold text-slate-700">Grade Level & Section:</span>{' '}
          <span className="font-semibold text-slate-900">{report.gradeLevelSection}</span>
        </div>
        <div>
          <span className="font-bold text-slate-700">Track & Strand:</span>{' '}
          <span className="font-semibold text-slate-900">{report.trackPathway}</span>
        </div>
        <div>
          <span className="font-bold text-slate-700">Assessment Name:</span>{' '}
          <span className="font-semibold text-slate-900">{report.examName}</span>
        </div>
        <div>
          <span className="font-bold text-slate-700">Total Test Takers:</span>{' '}
          <span className="font-semibold text-slate-900">{report.totalStudents} Students</span>
        </div>
        <div>
          <span className="font-bold text-slate-700">Overall Subject MPS:</span>{' '}
          <span className={`font-bold ${report.overallMPS >= 75 ? 'text-emerald-700' : 'text-rose-700'}`}>
            {report.overallMPS.toFixed(1)}%
          </span>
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
                <th style={{ width: '5%' }}>Rank</th>
                <th style={{ width: '12%' }}>Code</th>
                <th style={{ width: '32%' }}>Learning Competency Description</th>
                <th style={{ width: '11%' }}>Items Placement</th>
                <th style={{ width: '13%' }}>Correct / Total</th>
                <th style={{ width: '9%' }}>MPS (%)</th>
                <th style={{ width: '18%' }}>Enrichment / Maintenance Strategy</th>
              </tr>
            </thead>
            <tbody>
              {mostMastered.map((item, idx) => {
                const totalPossible = (item.totalStudentsTested || report.totalStudents || 1) * (item.totalItems || 1);
                return (
                  <tr key={item.id}>
                    <td className="text-center font-bold">{idx + 1}</td>
                    <td className="font-mono text-center font-semibold">{item.code || `COMP-${idx + 1}`}</td>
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
                    <td>{item.interventionPlan || 'Peer tutoring & advanced enrichment exercises'}</td>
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
                <th style={{ width: '5%' }}>Rank</th>
                <th style={{ width: '11%' }}>Code</th>
                <th style={{ width: '27%' }}>Learning Competency Description</th>
                <th style={{ width: '10%' }}>Items Placement</th>
                <th style={{ width: '12%' }}>Correct / Total</th>
                <th style={{ width: '8%' }}>MPS (%)</th>
                <th style={{ width: '13%' }}>Learning Barrier / Root Cause</th>
                <th style={{ width: '14%' }}>DepEd Action Plan / Intervention</th>
              </tr>
            </thead>
            <tbody>
              {leastMastered.map((item, idx) => {
                const totalPossible = (item.totalStudentsTested || report.totalStudents || 1) * (item.totalItems || 1);
                return (
                  <tr key={item.id}>
                    <td className="text-center font-bold">{idx + 1}</td>
                    <td className="font-mono text-center font-semibold">{item.code || `COMP-${idx + 1}`}</td>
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
                    <td className="italic text-slate-700">{item.rootCause || 'Abstract concept requiring concrete scaffolds & practice'}</td>
                    <td className="font-medium text-slate-900">{item.interventionPlan}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Signatories Section */}
      <div className="pt-6 border-t border-slate-400 grid grid-cols-3 gap-6 text-[10px] page-break-inside-avoid">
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

      <div className="mt-8 text-center text-[9px] text-slate-400 italic">
        Generated via Limay SHS Project L.I.G.H.T. Competency Mastery Tracker • DepEd Order Aligned
      </div>
    </div>
  );
}
