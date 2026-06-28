'use client';

import { useState } from 'react';

export default function FeedbackWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [category, setCategory] = useState<'Bug' | 'Suggestion' | 'Compliment' | 'Other'>('Suggestion');
  const [comments, setComments] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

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

      setStatus({ type: 'success', text: 'Thank you for your feedback! It has been sent.' });
      setComments('');
      // Keep widget open for 3 seconds then close
      setTimeout(() => {
        setIsOpen(false);
        setStatus(null);
      }, 3000);
    } catch (err: any) {
      console.error(err);
      setStatus({ type: 'error', text: err.message || 'An error occurred. Please try again.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-[999] font-sans">
      {/* Floating Action Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="h-14 w-14 rounded-full bg-[#1E7E34] text-white flex items-center justify-center shadow-lg hover:shadow-xl hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer relative group"
        title="Send Comments & Feedback"
      >
        {isOpen ? (
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-6 h-6">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
          </svg>
        ) : (
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
            <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 8.25h9m-9 3H12m-9.75 1.51c0 1.6 1.123 2.994 2.707 3.227 1.129.166 2.27.293 3.423.379.35.026.67.21.865.501L12 21l2.755-4.133a1.14 1.14 0 0 1 .865-.501 48.172 48.172 0 0 0 3.423-.379c1.584-.233 2.707-1.626 2.707-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0 0 12 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018Z" />
          </svg>
        )}
      </button>

      {/* Slide-Up Feedback Dialog */}
      {isOpen && (
        <div className="absolute bottom-16 right-0 w-[360px] bg-white/95 backdrop-blur-md rounded-2xl shadow-2xl border border-gray-200 overflow-hidden animate-slideUp">
          {/* Header */}
          <div className="bg-[#1E7E34] text-white px-5 py-4 flex items-center justify-between">
            <div>
              <h3 className="font-bold text-sm">Send Comments & Feedback</h3>
              <p className="text-[10px] text-emerald-100">Send suggestions directly to coordinator's inbox</p>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="text-white/80 hover:text-white transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-4 h-4">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs text-gray-800">
            {/* Category selection */}
            <div className="space-y-1.5">
              <label className="block font-bold text-gray-700 uppercase tracking-wider text-[10px]">Feedback Category</label>
              <div className="grid grid-cols-4 gap-1.5">
                {(['Suggestion', 'Bug', 'Compliment', 'Other'] as const).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`py-1.5 px-1 rounded-lg font-bold border transition-all text-center ${
                      category === cat
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
                        : 'border-gray-200 bg-gray-50 hover:bg-gray-100 text-gray-500'
                    }`}
                  >
                    {cat === 'Bug' ? '🐛 Bug' :
                     cat === 'Suggestion' ? '💡 Idea' :
                     cat === 'Compliment' ? '❤️ Love' : '❓ Other'}
                  </button>
                ))}
              </div>
            </div>

            {/* Email Address */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <label className="block font-bold text-gray-700 uppercase tracking-wider text-[10px]">Your Email Address</label>
                <label className="flex items-center gap-1 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={isAnonymous}
                    onChange={(e) => setIsAnonymous(e.target.checked)}
                    className="rounded border-gray-300 text-emerald-600 focus:ring-emerald-500 w-3 h-3 cursor-pointer"
                  />
                  <span className="text-[10px] text-gray-500 font-semibold">Send anonymously</span>
                </label>
              </div>
              {!isAnonymous && (
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@deped.gov.ph"
                  className="w-full p-2.5 border border-gray-300 rounded-lg text-xs bg-white focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none font-medium"
                />
              )}
            </div>

            {/* Comments */}
            <div className="space-y-1.5">
              <label className="block font-bold text-gray-700 uppercase tracking-wider text-[10px]">Comments & Feedback</label>
              <textarea
                required
                rows={4}
                value={comments}
                onChange={(e) => setComments(e.target.value)}
                placeholder="Write your comments, suggestions, or reports here..."
                className="w-full p-2.5 border border-gray-300 rounded-lg text-xs bg-white focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none font-medium resize-none leading-relaxed"
              />
            </div>

            {/* Status alerts */}
            {status && (
              <div className={`p-3 rounded-lg border text-[11px] font-medium leading-normal ${
                status.type === 'success' ? 'bg-green-50 border-green-200 text-green-700' : 'bg-red-50 border-red-200 text-red-700'
              }`}>
                {status.text}
              </div>
            )}

            {/* Actions */}
            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-[#1E7E34] hover:bg-emerald-800 text-white font-bold py-2.5 rounded-xl shadow-md transition-colors active:scale-95 text-xs flex items-center justify-center gap-1.5 cursor-pointer disabled:bg-emerald-200 disabled:cursor-not-allowed"
            >
              {submitting ? (
                <>
                  <svg className="animate-spin h-3.5 w-3.5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  <span>Sending Feedback...</span>
                </>
              ) : (
                <>
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 12 3.269 3.125A59.769 59.769 0 0 1 21.485 12 59.768 59.768 0 0 1 3.27 20.875L5.999 12Zm0 0h7.5" />
                  </svg>
                  <span>Submit Comments</span>
                </>
              )}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
