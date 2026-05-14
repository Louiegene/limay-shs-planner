'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Signatory, SelectedSignatory } from '@/types';

interface Curriculum {
  subject_name: string;
  extracted_data: {
    terms: {
      term: string;
      weeks: {
        week: number;
        competencies: string[];
      }[];
    }[];
  };
}

interface GeneratorFormProps {
  onGenerate: (data: any) => void;
}

export default function GeneratorForm({ onGenerate }: GeneratorFormProps) {
  const [subjects, setSubjects] = useState<Curriculum[]>([]);
  const [selectedSubject, setSelectedSubject] = useState<Curriculum | null>(null);
  const [selectedTerm, setSelectedTerm] = useState('');
  const [selectedWeek, setSelectedWeek] = useState<number | ''>('');
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  const [signatoryPool, setSignatoryPool] = useState<Signatory[]>([]);
  const [selectedSignatories, setSelectedSignatories] = useState<SelectedSignatory[]>([
    { role: 'Prepared by', name: '', title: '' },
    { role: 'Checked by', name: '', title: '' },
    { role: 'Reviewed by', name: '', title: '' },
    { role: 'Noted by', name: '', title: '' },
  ]);

  useEffect(() => {
    async function fetchData() {
      const [subjectsRes, signatoriesRes] = await Promise.all([
        supabase.from('curriculums').select('*'),
        supabase.from('signatories').select('*').order('name')
      ]);

      if (subjectsRes.data) setSubjects(subjectsRes.data);
      if (signatoriesRes.data) setSignatoryPool(signatoriesRes.data);
      setFetching(false);
    }
    fetchData();
  }, []);

  const handleSubjectChange = (name: string) => {
    const subject = subjects.find(s => s.subject_name === name) || null;
    setSelectedSubject(subject);
    setSelectedTerm('');
    setSelectedWeek('');
  };

  const handleSignatoryChange = (role: string, name: string) => {
    const signatory = signatoryPool.find(s => s.name === name);
    setSelectedSignatories(prev => prev.map(s => 
      s.role === role ? { ...s, name: name, title: signatory?.title || '' } : s
    ));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSubject || !selectedTerm || !selectedWeek) return;

    if (selectedSignatories.some(s => !s.name)) {
      alert('Please select all signatories');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/generate-lesson', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subject: selectedSubject.subject_name,
          term: selectedTerm,
          week: selectedWeek,
          signatories: selectedSignatories,
        }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to generate lesson');
      
      onGenerate({ ...data.lessonPlan, signatories: selectedSignatories });
    } catch (error: any) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  if (fetching) return <div className="p-4 text-center text-gray-500">Loading subjects...</div>;

  return (
    <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm space-y-6">
      <h2 className="text-xl font-bold text-gray-800">Lesson Parameters</h2>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Subject</label>
          <select 
            className="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500"
            value={selectedSubject?.subject_name || ''}
            onChange={(e) => handleSubjectChange(e.target.value)}
            required
          >
            <option value="">Select a subject</option>
            {subjects.map(s => (
              <option key={s.subject_name} value={s.subject_name}>{s.subject_name}</option>
            ))}
          </select>
        </div>

        {selectedSubject && (
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Term</label>
              <select 
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500"
                value={selectedTerm}
                onChange={(e) => setSelectedTerm(e.target.value)}
                required
              >
                <option value="">Select Term</option>
                {selectedSubject.extracted_data.terms?.map(t => (
                  <option key={t.term} value={t.term}>{t.term}</option>
                ))}
              </select>
              {!selectedSubject.extracted_data.terms && (
                <p className="text-[10px] text-red-500 mt-1">
                  ⚠️ This subject uses an old format. Please re-upload it in Settings.
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Week</label>
              <select 
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500"
                value={selectedWeek}
                onChange={(e) => setSelectedWeek(Number(e.target.value))}
                required
              >
                <option value="">Select Week</option>
                {selectedSubject.extracted_data.terms
                  ?.find(t => t.term === selectedTerm)
                  ?.weeks?.map(w => (
                    <option key={w.week} value={w.week}>Week {w.week}</option>
                  ))
                }
              </select>
            </div>
          </div>
        )}

        <div className="pt-4 border-t border-gray-100">
          <h3 className="text-sm font-semibold text-gray-900 mb-3">Signatories</h3>
          <div className="space-y-3">
            {selectedSignatories.map((sig) => (
              <div key={sig.role}>
                <label className="block text-[11px] font-medium text-gray-500 uppercase mb-1">
                  {sig.role}
                </label>
                <select
                  className="w-full p-2 border border-gray-300 rounded-md text-sm focus:ring-blue-500"
                  value={sig.name}
                  onChange={(e) => handleSignatoryChange(sig.role, e.target.value)}
                  required
                >
                  <option value="">Select Signatory</option>
                  {signatoryPool.map(s => (
                    <option key={s.id} value={s.name}>
                      {s.name} - {s.title}
                    </option>
                  ))}
                </select>
              </div>
            ))}
          </div>
        </div>

        <button
          type="submit"
          disabled={loading || !selectedWeek}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg transition-all disabled:bg-blue-300"
        >
          {loading ? 'Generating with AI...' : 'Generate Lesson Plan'}
        </button>
      </form>
    </div>
  );
}
