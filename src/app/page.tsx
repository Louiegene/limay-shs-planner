import Link from 'next/link';

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24 bg-gray-50 text-gray-900">
      <div className="max-w-4xl w-full space-y-12 text-center">
        <header className="space-y-4">
          <h1 className="text-5xl font-extrabold tracking-tight text-blue-700">
            Limay SHS Lesson Plan Generator
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Generate, manage, and export professional lesson plans for Limay Senior High School with the power of AI.
          </p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <Link
            href="/generator"
            className="group p-8 bg-white rounded-2xl shadow-sm border border-gray-100 hover:shadow-xl transition-all hover:-translate-y-1 text-left space-y-4"
          >
            <div className="h-12 w-12 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-gray-800">Create Lesson Plan</h2>
            <p className="text-gray-500">
              Start building a new lesson plan. Select your subject, term, and week to generate structured content.
            </p>
          </Link>

          <Link
            href="/settings"
            className="group p-8 bg-white rounded-2xl shadow-sm border border-gray-100 hover:shadow-xl transition-all hover:-translate-y-1 text-left space-y-4"
          >
            <div className="h-12 w-12 bg-purple-100 rounded-lg flex items-center justify-center text-purple-600 group-hover:bg-purple-600 group-hover:text-white transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 6h9.75M10.5 6a1.5 1.5 0 1 1-3 0m3 0a1.5 1.5 0 1 0-3 0M3.75 6H7.5m3 12h9.75m-9.75 0a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m-3.75 0H7.5m9-6h3.75m-3.75 0a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m-9.75 0h9.75" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-gray-800">Curriculum Guide Settings</h2>
            <p className="text-gray-500">
              Manage and export your curriculum maps, saving guides to browser storage for planner access.
            </p>
          </Link>
        </div>

        <footer className="pt-12 text-xs text-gray-400 space-y-1">
          <div>Powered by Google Gemini AI. Fully client-side storage.</div>
          <div className="font-semibold text-gray-500">Developed by Louiegene T. Donato, ICT Coordinator</div>
        </footer>
      </div>
    </main>
  );
}
