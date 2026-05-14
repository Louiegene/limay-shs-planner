'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Signatory } from '@/types';
import SignatoryForm from '@/components/forms/SignatoryForm';

export default function SettingsPage() {
  const [signatories, setSignatories] = useState<Signatory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSignatories = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('signatories')
        .select('*')
        .order('name', { ascending: true });

      if (error) throw error;
      setSignatories(data || []);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch signatories');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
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

  useEffect(() => {
    fetchSignatories();
  }, []);

  return (
    <div className="max-w-4xl mx-auto p-8">
      <h1 className="text-3xl font-bold mb-8">Signatory Settings</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-1">
          <SignatoryForm onSuccess={fetchSignatories} />
        </div>

        <div className="md:col-span-2">
          <div className="bg-white shadow-sm border rounded-lg overflow-hidden">
            <div className="px-4 py-5 sm:px-6 border-b">
              <h3 className="text-lg leading-6 font-medium text-gray-900">
                Existing Signatories
              </h3>
            </div>
            
            {loading ? (
              <div className="p-4 text-center text-gray-500">Loading signatories...</div>
            ) : error ? (
              <div className="p-4 text-center text-red-500">{error}</div>
            ) : signatories.length === 0 ? (
              <div className="p-4 text-center text-gray-500">No signatories found.</div>
            ) : (
              <ul className="divide-y divide-gray-200">
                {signatories.map((signatory) => (
                  <li key={signatory.id} className="px-4 py-4 flex items-center justify-between hover:bg-gray-50">
                    <div>
                      <p className="text-sm font-medium text-gray-900">{signatory.name}</p>
                      <p className="text-sm text-gray-500">{signatory.title}</p>
                    </div>
                    <button
                      onClick={() => handleDelete(signatory.id)}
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
  );
}
