import Link from 'next/link';

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-50 text-gray-900 pb-16 flex flex-col justify-between">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-emerald-800 via-emerald-700 to-teal-800 text-white shadow-md">
        <div className="max-w-6xl mx-auto px-8 py-3 flex items-center justify-between text-xs font-semibold">
          <div className="flex items-center gap-2">
            <span className="inline-block h-2 w-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span>Department of Education • Division of Bataan • Limay SHS</span>
          </div>
          <span className="bg-emerald-900/50 px-2 py-0.5 rounded border border-emerald-500/20">ILAW Planner v2.0</span>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="max-w-6xl w-full mx-auto px-6 py-12 space-y-12 flex-1">
        {/* Welcome Section */}
        <header className="text-center space-y-4 max-w-3xl mx-auto">
          <h1 className="text-4xl font-extrabold tracking-tight text-[#1E7E34] uppercase drop-shadow-sm sm:text-5xl">
            ILAW Lesson Planner
          </h1>
          <p className="text-base text-gray-600 font-medium leading-relaxed">
            Generate, customize, and print fully-compliant DepEd lesson plans (DO 3 s.2026) using Google Gemini AI. Everything is processed client-side in your browser.
          </p>
          <div className="w-24 h-1.5 bg-[#1E7E34] mx-auto rounded-full mt-4"></div>
        </header>

        {/* Action Blocks */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          <Link
            href="/generator"
            className="group p-8 bg-white rounded-2xl shadow-sm border border-gray-200/80 hover:border-emerald-300 hover:shadow-xl transition-all hover:-translate-y-1 text-left space-y-4"
          >
            <div className="h-12 w-12 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-600 group-hover:bg-[#1E7E34] group-hover:text-white transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-gray-800">Draft Lesson Plan</h2>
            <p className="text-gray-500 text-sm leading-relaxed">
              Create a new 2, 3, 4, or 5-session lesson plan using the ILAW framework. Map objectives, flows, integrations, and reflections instantly.
            </p>
          </Link>

          <Link
            href="/settings"
            className="group p-8 bg-white rounded-2xl shadow-sm border border-gray-200/80 hover:border-blue-300 hover:shadow-xl transition-all hover:-translate-y-1 text-left space-y-4"
          >
            <div className="h-12 w-12 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
                <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 6h9.75M10.5 6a1.5 1.5 0 1 1-3 0m3 0a1.5 1.5 0 1 0-3 0M3.75 6H7.5m3 12h9.75m-9.75 0a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m-3.75 0H7.5m9-6h3.75m-3.75 0a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m-9.75 0h9.75" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-gray-800">Curriculum Settings</h2>
            <p className="text-gray-500 text-sm leading-relaxed">
              Extract and ingest competencies from your Budget of Work (BOW) guides to store them offline in your browser database.
            </p>
          </Link>
        </div>

        {/* Instructions Panel */}
        <section className="bg-white border border-gray-200 rounded-2xl shadow-sm p-8 max-w-4xl mx-auto space-y-8">
          <div className="border-b border-gray-100 pb-4 text-center">
            <h2 className="text-xl font-extrabold text-gray-800 uppercase tracking-wide">
              Platform Setup & Quick Start Guide
            </h2>
            <p className="text-xs text-gray-500 mt-1">Follow these simple steps to configure the generator and create your lesson plans.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Step 1 */}
            <div className="space-y-3 bg-blue-50/30 p-4 rounded-xl border border-blue-100/50">
              <div className="flex items-center gap-2">
                <span className="h-6 w-6 rounded-full bg-blue-100 text-blue-800 font-bold text-xs flex items-center justify-center">1</span>
                <h3 className="font-bold text-xs uppercase text-blue-900">Get Gemini API Key</h3>
              </div>
              <p className="text-[11px] text-gray-600 leading-normal">
                To power the planning assistant, you need a free API Key from Google:
              </p>
              <ol className="list-decimal pl-4 text-[10.5px] text-gray-600 space-y-1">
                <li>Go to <a href="https://aistudio.google.com/" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline font-semibold">Google AI Studio</a>.</li>
                <li>Sign in with your Google account.</li>
                <li>Click <strong>Get API key</strong> in the sidebar.</li>
                <li>Click <strong>Create API key</strong>.</li>
                <li>Copy the key and paste it into the <strong>Gemini API Key</strong> box in the Generator or Settings page.</li>
              </ol>
            </div>

            {/* Step 2 */}
            <div className="space-y-3 bg-emerald-50/30 p-4 rounded-xl border border-emerald-100/50">
              <div className="flex items-center gap-2">
                <span className="h-6 w-6 rounded-full bg-emerald-100 text-emerald-800 font-bold text-xs flex items-center justify-center">2</span>
                <h3 className="font-bold text-xs uppercase text-emerald-900">Ingest Curriculum</h3>
              </div>
              <p className="text-[11px] text-gray-600 leading-normal">
                Avoid copy-pasting competencies manually by uploading your guide:
              </p>
              <ol className="list-decimal pl-4 text-[10.5px] text-gray-600 space-y-1">
                <li>Navigate to <Link href="/settings" className="text-emerald-600 hover:underline font-semibold">Curriculum Settings</Link>.</li>
                <li>In **Extract Curriculum**, upload your PDF, CSV, or Text Budget of Work (BOW) guide.</li>
                <li>Gemini will organize it by terms and weeks.</li>
                <li>Click **Save to Browser** to store the subject database locally in your browser.</li>
              </ol>
            </div>

            {/* Step 3 */}
            <div className="space-y-3 bg-purple-50/30 p-4 rounded-xl border border-purple-100/50">
              <div className="flex items-center gap-2">
                <span className="h-6 w-6 rounded-full bg-purple-100 text-purple-800 font-bold text-xs flex items-center justify-center">3</span>
                <h3 className="font-bold text-xs uppercase text-purple-900">Draft & Export PDF</h3>
              </div>
              <ol className="list-decimal pl-4 text-[10.5px] text-gray-600 space-y-1 pt-1">
                <li>Open the <Link href="/generator" className="text-purple-600 hover:underline font-semibold">Lesson Planner</Link> form.</li>
                <li>Select a saved subject, term, and week (which auto-populates the standard textareas).</li>
                <li>Set the number of sessions, reference matrix, and context details.</li>
                <li>Click <strong>Draft ILAW Matrix (AI)</strong>.</li>
                <li>Preview via tabs, click **Export PDF**, and print!</li>
              </ol>
            </div>
          </div>
        </section>
      </div>

      {/* Footer Info */}
      <footer className="text-center text-xs text-gray-400 space-y-1 py-8 border-t border-slate-200/80 bg-white">
        <div>Powered by Google Gemini AI. Fully client-side storage.</div>
        <div className="font-semibold text-gray-500">Developed by Louiegene T. Donato, ICT Coordinator</div>
      </footer>
    </main>
  );
}
