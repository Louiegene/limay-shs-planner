'use client';

import { useState, useEffect } from 'react';

export default function FeedbackWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [category, setCategory] = useState<'Bug' | 'Suggestion' | 'Compliment' | 'Other'>('Suggestion');
  const [comments, setComments] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!comments.trim()) return;

    setSubmitting(true);
    setStatus(null);

    try {
      const response = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: isAnonymous ? '' : email,
          isAnonymous,
          category,
          comments,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to submit feedback.');
      }

      setStatus({ type: 'success', text: data.message || 'Thank you for your feedback!' });
      setComments('');
      // Keep widget open for 6 seconds then close
      setTimeout(() => {
        setIsOpen(false);
        setStatus(null);
      }, 6000);
    } catch (err: any) {
      console.error(err);
      setStatus({ type: 'error', text: err.message || 'An error occurred. Please try again.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-[999] font-sans">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="inline-flex items-center gap-2 bg-[#004A83] hover:bg-[#003762] text-white text-xs font-semibold px-4 py-2.5 min-h-[44px] rounded-xl shadow-lg hover:shadow-xl transition-all duration-150 cursor-pointer border border-white/20 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#004A83] outline-none"
        title="Faculty Helpdesk & Feedback"
      >
        {isOpen ? (
          <>
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
            </svg>
            <span>Close Helpdesk</span>
          </>
        ) : (
          <>
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
              <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 8.25h9m-9 3H12m-9.75 1.51c0 1.6 1.123 2.994 2.707 3.227 1.129.166 2.27.293 3.423.379.35.026.67.21.865.501L12 21l2.755-4.133a1.14 1.14 0 0 1 .865-.501 48.172 48.172 0 0 0 3.423-.379c1.584-.233 2.707-1.626 2.707-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0 0 12 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018Z" />
            </svg>
            <span>Faculty Helpdesk</span>
          </>
        )}
      </button>
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="helpdesk-dialog-title"
          className="absolute bottom-14 right-0 w-[min(380px,calc(100vw-2rem))] bg-white dark:bg-slate-900 rounded-xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden"
        >
          <div className="bg-[#004A83] text-white px-5 py-3.5 flex items-center justify-between border-b border-[#003762]">
            <div>
              <h3 id="helpdesk-dialog-title" className="font-bold text-xs uppercase tracking-wide">DepEd Limay ICT Helpdesk</h3>
              <p className="text-[11px] text-slate-200">Submit feature requests, defects, or comments</p>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="text-white/80 hover:text-white p-1 transition-colors cursor-pointer"
              aria-label="Close dialog"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs text-slate-800 dark:text-slate-200">
            <div className="space-y-1.5">
              <label className="block font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider text-[10px]">Feedback Category</label>
              <div className="grid grid-cols-4 gap-1.5">
                {(['Suggestion', 'Bug', 'Compliment', 'Other'] as const).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`py-1.5 px-1 rounded-lg font-semibold border transition-colors text-center text-xs cursor-pointer ${
                      category === cat
                        ? 'border-[#004A83] dark:border-sky-500 bg-blue-50 dark:bg-blue-950/60 text-[#004A83] dark:text-sky-300'
                        : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {cat === 'Bug' ? 'Defect' :
                     cat === 'Suggestion' ? 'Feature' :
                     cat === 'Compliment' ? 'Appraisal' : 'Inquiry'}
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <label className="block font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider text-[10px]">DepEd / Contact Email</label>
                <label className="flex items-center gap-1 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={isAnonymous}
                    onChange={(e) => setIsAnonymous(e.target.checked)}
                    className="rounded border-slate-300 dark:border-slate-700 text-[#004A83] focus:ring-[#004A83] w-3 h-3 cursor-pointer"
                  />
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 font-semibold">Submit anonymously</span>
                </label>
              </div>
              {!isAnonymous && (
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@deped.gov.ph"
                  className="w-full p-2.5 border border-slate-300 dark:border-slate-700 rounded-lg text-xs bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:ring-2 focus:ring-[#004A83] focus:border-transparent outline-none font-medium"
                />
              )}
            </div>
            <div className="space-y-1.5">
              <label className="block font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider text-[10px]">Detailed Remarks</label>
              <textarea
                required
                rows={4}
                value={comments}
                onChange={(e) => setComments(e.target.value)}
                placeholder="Describe your suggestion, encountered error, or feedback..."
                className="w-full p-2.5 border border-slate-300 dark:border-slate-700 rounded-lg text-xs bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:ring-2 focus:ring-[#004A83] focus:border-transparent outline-none font-medium resize-none leading-relaxed"
              />
            </div>
            {status && (
              <div className={`p-3 rounded-lg border text-xs font-medium leading-normal ${
                status.type === 'success' ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300' : 'bg-rose-50 dark:bg-rose-950/50 border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-300'
              }`}>
                {status.text}
              </div>
            )}
            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-[#004A83] hover:bg-[#003762] text-white font-semibold py-2.5 rounded-lg shadow-xs transition-colors text-xs flex items-center justify-center gap-1.5 cursor-pointer disabled:bg-slate-200 dark:disabled:bg-slate-800 disabled:text-slate-400 dark:disabled:text-slate-600 disabled:cursor-not-allowed"
            >
              {submitting ? (
                <>
                  <svg className="animate-spin h-3.5 w-3.5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  <span>Transmitting Feedback...</span>
                </>
              ) : (
                <>
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-3.5 h-3.5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 12 3.269 3.125A59.769 59.769 0 0 1 21.485 12 59.768 59.768 0 0 1 3.27 20.875L5.999 12Zm0 0h7.5" />
                  </svg>
                  <span>Submit to ICT Coordinator</span>
                </>
              )}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
