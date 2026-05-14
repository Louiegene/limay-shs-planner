'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import CurriculumUploader from '@/components/forms/CurriculumUpload';
import SignatoryForm from '@/components/forms/SignatoryForm';
import { supabase } from '@/lib/supabase';
import { Signatory } from '@/types';

export default function SettingsPage() {
  const [savedCurriculums, setSavedCurriculums] = useState<any[]>([]);
  const [signatories, setSignatories] = useState<Signatory[]>([]);
  const [loadingCurriculums, setLoadingCurriculums] = useState(true);
  const [loadingSignatories, setLoadingSignatories] = useState(true);
  const [errorSignatories, setErrorSignatories] = useState<string | null>(null);

  const fetchCurriculums = async () => {
    setLoadingCurriculums(true);
    const { data, error } = await supabase.from('curriculums').select('*').order('subject_name');
    if (data) setSavedCurriculums(data);
    setLoadingCurriculums(false);
  };

  const fetchSignatories = async () => {
    try {
      setLoadingSignatories(true);
      const { data, error } = await supabase
        .from('signatories')
        .select('*')
        .order('name', { ascending: true });

      if (error) throw error;
      setSignatories(data || []);
    } catch (err: any) {
      setErrorSignatories(err.message || 'Failed to fetch signatories');
    } finally {
      setLoadingSignatories(false);
    }
  };

  useEffect(() => {
    fetchCurriculums();
    fetchSignatories();
  }, []);

  const handleDeleteCurriculum = async (id: string) => {
    if (!confirm('Are you sure you want to delete this subject data?')) return;
    const { error } = await supabase.from('curriculums').delete().eq('id', id);
    if (!error) fetchCurriculums();
  };

  const handleDeleteSignatory = async (id: string) => {
    if (!confirm('Are you sure you want to delete this signatory?')) return;

    try {
      const { error } = await supabase
        .from('signatories')
        .delete()
        .eq('id', id);

      if (error) throw error;
      fetchSignatories();
    } catch (err: any) {
      alert(err.message || 'Failed to delete signatory');
    }
  };

  return (
    <main className="min-h-screen bg-gray-50 p-8 text-gray-900">
      <div className="max-w-6xl mx-auto space-y-8">
        <header className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Signatory & Curriculum Settings</h1>
            <p className="text-gray-500">Manage your school information and curriculum guides.</p>
          </div>
          <Link 
            href="/"
            className="text-sm font-medium text-blue-600 hover:text-blue-800"
          >
            ← Back to Dashboard
          </Link>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Column: Curriculum Upload */}
          <div className="space-y-6">
            <CurriculumUploader onUploadComplete={fetchCurriculums} />
            
            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
              <h2 className="text-xl font-bold text-gray-800 mb-4">Saved Curriculums</h2>
              
              {loadingCurriculums ? (
                <p className="text-sm text-gray-500 italic">Loading saved subjects...</p>
              ) : savedCurriculums.length === 0 ? (
                <p className="text-sm text-gray-500 italic text-center py-4 bg-gray-50 rounded-lg">
                  No curriculums uploaded yet.
                </p>
              ) : (
                <div className="space-y-3">
                  {savedCurriculums.map((c) => (
                    <div key={c.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-100">
                      <div>
                        <h3 className="font-semibold text-sm">{c.subject_name}</h3>
                        <p className="text-[10px] text-gray-400">
                          {c.extracted_data.terms ? '✅ New Format (Terms)' : '⚠️ Old Format (Quarters)'}
                        </p>
                      </div>
                      <button 
                        onClick={() => handleDeleteCurriculum(c.id)}
                        className="text-red-500 hover:text-red-700 p-1"
                        title="Delete"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                          <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
                        </svg>
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Signatories */}
          <div className="space-y-6">
            <SignatoryForm onSuccess={fetchSignatories} />
            
            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
              <h2 className="text-xl font-bold text-gray-800 mb-4">Existing Signatories</h2>
              
              {loadingSignatories ? (
                <div className="p-4 text-center text-gray-500">Loading signatories...</div>
              ) : errorSignatories ? (
                <div className="p-4 text-center text-red-500">{errorSignatories}</div>
              ) : signatories.length === 0 ? (
                <div className="p-4 text-center text-gray-500 bg-gray-50 rounded-lg">No signatories found.</div>
              ) : (
                <ul className="divide-y divide-gray-200">
                  {signatories.map((signatory) => (
                    <li key={signatory.id} className="py-3 flex items-center justify-between hover:bg-gray-50 transition-colors px-2 rounded-md">
                      <div>
                        <p className="text-sm font-medium text-gray-900">{signatory.name}</p>
                        <p className="text-xs text-gray-500">{signatory.title}</p>
                      </div>
                      <button
                        onClick={() => handleDeleteSignatory(signatory.id)}
                        className="ml-4 text-sm font-medium text-red-600 hover:text-red-800 focus:outline-none"
                      >
                        Delete
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
