'use client';

import { useState, useEffect, useCallback } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';

export default function FirstTimeApiKeyChecker() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [apiKeyInput, setApiKeyInput] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const checkKeyStatus = useCallback(() => {
    // Never interrupt teachers who are already on the settings page or reading the public homepage
    if (pathname === '/settings' || pathname === '/') {
      setIsOpen(false);
      return;
    }

    // Check if the user has already configured a key
    const savedKey = localStorage.getItem('gemini_api_key');
    const defaultKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY;
    const hasActiveKey = !!savedKey || (!!defaultKey && defaultKey !== 'placeholder-key');

    if (hasActiveKey) {
      setIsOpen(false);
      return;
    }

    // Check if user dismissed the prompt for this browsing session
    const isDismissed = sessionStorage.getItem('api_key_checker_dismissed') === 'true';
    if (!isDismissed) {
      setIsOpen(true);
    }
  }, [pathname]);

  useEffect(() => {
    checkKeyStatus();

    const handleKeyUpdated = () => {
      checkKeyStatus();
    };

    const handleOpenModal = () => {
      setIsOpen(true);
      setError('');
      setSuccess(false);
    };

    window.addEventListener('gemini-key-updated', handleKeyUpdated);
    window.addEventListener('open-api-key-modal', handleOpenModal);

    return () => {
      window.removeEventListener('gemini-key-updated', handleKeyUpdated);
      window.removeEventListener('open-api-key-modal', handleOpenModal);
    };
  }, [checkKeyStatus]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleDismiss();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  const handleSave = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = apiKeyInput.trim();

    if (!trimmed) {
      setError('Please paste your Gemini API key to continue.');
      return;
    }

    if (trimmed.length < 15) {
      setError('The API key seems too short. Google Gemini keys usually start with AIza.');
      return;
    }

    localStorage.setItem('gemini_api_key', trimmed);
    window.dispatchEvent(new Event('gemini-key-updated'));
    setError('');
    setSuccess(true);

    setTimeout(() => {
      setIsOpen(false);
      setSuccess(false);
      setApiKeyInput('');
    }, 1200);
  };

  const handleDismiss = () => {
    sessionStorage.setItem('api_key_checker_dismissed', 'true');
    setIsOpen(false);
    setError('');
    setApiKeyInput('');
  };

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="first-time-key-title"
      aria-describedby="first-time-key-description"
      className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4"
    >
      <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-lg w-full p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-xl space-y-5 relative">
        {/* Close button */}
        <button
          type="button"
          onClick={handleDismiss}
          className="absolute right-4 top-4 p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center cursor-pointer"
          title="Remind me later"
          aria-label="Close setup prompt"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        {/* Header Icon & Titles */}
        <div className="flex items-start gap-3.5">
          <div className="bg-blue-50 dark:bg-blue-950/60 p-3 rounded-xl text-[#004A83] dark:text-blue-400 border border-blue-100 dark:border-blue-900/50 shadow-xs shrink-0">
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 5.25a3 3 0 0 1 3 3m3 0a6 6 0 0 1-7.029 5.912c-.563-.097-1.159.026-1.563.43L10.5 17.25H8.25v2.25H6v2.25H2.25v-2.818c0-.597.237-1.17.659-1.591l6.499-6.499c.404-.404.527-1 .43-1.563A6 6 0 1 1 21.75 8.25Z" />
            </svg>
          </div>
          <div className="space-y-1 pr-6">
            <h2 id="first-time-key-title" className="text-lg font-bold text-slate-900 dark:text-slate-100 tracking-tight">
              Connect Your Gemini API Key
            </h2>
            <p id="first-time-key-description" className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Before you start, connect your free Google Gemini key so your lesson plans, test blueprints, and worksheets generate without interruptions.
            </p>
          </div>
        </div>

        {/* Input Form */}
        <form onSubmit={handleSave} className="space-y-3 pt-1">
          <div>
            <label htmlFor="first-time-api-key-input" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
              Paste Gemini API Key
            </label>
            <input
              id="first-time-api-key-input"
              type="password"
              placeholder="AIzaSy..."
              value={apiKeyInput}
              onChange={(e) => {
                setApiKeyInput(e.target.value);
                if (error) setError('');
              }}
              disabled={success}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2.5 text-xs sm:text-sm font-mono text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:ring-2 focus:ring-[#004A83] dark:focus:ring-blue-500 focus:outline-none min-h-[44px]"
            />
            {error && (
              <p className="text-xs text-rose-600 dark:text-rose-400 mt-1.5 font-medium">
                {error}
              </p>
            )}
            {success && (
              <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-1.5 font-semibold flex items-center gap-1.5">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                </svg>
                Key saved. Loading your workspace...
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={success}
            className="w-full bg-[#004A83] hover:bg-[#003762] dark:bg-blue-600 dark:hover:bg-blue-700 text-white font-semibold text-xs sm:text-sm px-4 py-2.5 rounded-lg shadow-xs transition-colors min-h-[44px] cursor-pointer flex items-center justify-center gap-2 disabled:opacity-75"
          >
            {success ? 'Connected!' : 'Save Key & Continue'}
          </button>
        </form>

        {/* Free key instructions */}
        <div className="bg-slate-50 dark:bg-slate-800/60 rounded-xl p-3.5 border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300 space-y-1.5">
          <p className="font-semibold text-slate-800 dark:text-slate-200">
            Need a free API key?
          </p>
          <ol className="list-decimal list-inside space-y-1 text-slate-600 dark:text-slate-400">
            <li>Open <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener noreferrer" className="text-[#004A83] dark:text-blue-400 underline font-semibold">Google AI Studio</a>.</li>
            <li>Click <strong>Create API key</strong> (free with any Google account).</li>
            <li>Copy and paste it into the field above.</li>
          </ol>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 pt-1">
            Stored 100% locally on your device. It is never uploaded to any external server.
          </p>
        </div>

        {/* Secondary Navigation Options */}
        <div className="flex items-center justify-between pt-1 text-xs">
          <Link
            href="/settings"
            onClick={() => setIsOpen(false)}
            className="text-[#004A83] dark:text-blue-400 hover:underline font-semibold min-h-[44px] inline-flex items-center"
          >
            Open Settings Page
          </Link>
          <button
            type="button"
            onClick={handleDismiss}
            className="text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 min-h-[44px] px-2 cursor-pointer"
          >
            Remind me later
          </button>
        </div>
      </div>
    </div>
  );
}
