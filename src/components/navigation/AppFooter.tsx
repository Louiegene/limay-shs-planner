import React from 'react';
import Link from 'next/link';

export default function AppFooter() {
  return (
    <footer className="mt-auto border-t border-[#003865] dark:border-slate-800 bg-[#002D54] dark:bg-slate-900 text-xs text-blue-100/90 dark:text-slate-400 transition-colors duration-200">
      <div className="max-w-[1600px] w-full mx-auto px-4 sm:px-6 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="space-y-2 md:col-span-2">
            <div className="flex items-center gap-2.5">
              <img
                src="/assets/lshs-logo.png"
                alt="Limay Senior High School Crest"
                className="h-9 w-9 object-contain bg-white rounded-full p-0.5 border border-blue-300/40 dark:border-slate-700 shadow-xs"
              />
              <div>
                <p className="font-bold text-white dark:text-slate-100 text-sm leading-tight">
                  Limay Senior High School
                </p>
                <p className="text-[11px] text-blue-200 dark:text-slate-400">
                  Schools Division of Bataan • Region III (Central Luzon)
                </p>
              </div>
            </div>
            <p className="text-xs text-blue-100/80 dark:text-slate-400 max-w-md leading-relaxed mt-2">
              <strong className="text-white dark:text-slate-200 font-semibold">Project L.I.G.H.T. (ILAW)</strong> is the official instructional workbench for Limay Senior High School faculty, supporting DepEd Order No. 003, s. 2026 daily lesson formulation, item analysis, Table of Specifications (TOS), and assessment drafting.
            </p>
          </div>

          <div>
            <h4 className="font-bold text-white dark:text-slate-200 text-xs uppercase tracking-wider mb-2.5">
              Instructional Modules
            </h4>
            <ul className="space-y-1.5 text-xs text-blue-200 dark:text-slate-400">
              <li>
                <Link href="/dashboard" className="hover:text-white dark:hover:text-slate-100 hover:underline transition-colors font-medium">
                  Teacher Portal & Registries
                </Link>
              </li>
              <li>
                <Link href="/generator" className="hover:text-white dark:hover:text-slate-100 hover:underline transition-colors">
                  Lesson Plan Matrix (DO 3, s.2026)
                </Link>
              </li>
              <li>
                <Link href="/mastery-tracker" className="hover:text-white dark:hover:text-slate-100 hover:underline transition-colors">
                  Item Analysis & TOS Grid
                </Link>
              </li>
              <li>
                <Link href="/quiz-maker" className="hover:text-white dark:hover:text-slate-100 hover:underline transition-colors">
                  Periodic Assessment Maker
                </Link>
              </li>
              <li>
                <Link href="/activity-sheets" className="hover:text-white dark:hover:text-slate-100 hover:underline transition-colors">
                  Activity Worksheet Studio
                </Link>
              </li>
              <li>
                <Link href="/presentation" className="hover:text-white dark:hover:text-slate-100 hover:underline transition-colors">
                  Classroom Slide Studio
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-white dark:text-slate-200 text-xs uppercase tracking-wider mb-2.5">
              Governance & Support
            </h4>
            <ul className="space-y-1.5 text-xs text-blue-200 dark:text-slate-400">
              <li>
                <span>Policy: DepEd Order No. 003, s. 2026</span>
              </li>
              <li>
                <span>Format: Long Legal (8.5 × 13 in)</span>
              </li>
              <li>
                <span>Architecture: Client-side Storage</span>
              </li>
              <li>
                <span>Maintained by: LSHS ICT & Academics</span>
              </li>
              <li>
                <Link href="/settings" className="text-blue-100 dark:text-slate-300 hover:text-white dark:hover:text-white font-semibold hover:underline">
                  Configure Gemini Engine
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 border-t border-blue-900/80 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-blue-200/70 dark:text-slate-400">
          <p>© {new Date().getFullYear()} Limay Senior High School • Department of Education Region III. All rights reserved.</p>
          <p>Local browser execution • Zero third-party telemetry</p>
        </div>
      </div>
    </footer>
  );
}
