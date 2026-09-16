'use client';

import { useState } from 'react';
import { supabase } from '@/lib/supabase';

interface SignatoryFormProps {
  onSuccess?: () => void;
}

export default function SignatoryForm({ onSuccess }: SignatoryFormProps) {
  const [name, setName] = useState('');
  const [title, setTitle] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    if (!name.trim() || !title.trim()) {
      setError('Name and title are required');
      setLoading(false);
      return;
    }

    try {
      const { error } = await supabase
        .from('signatories')
        .insert([{ name, title }]);

      if (error) throw error;

      setName('');
      setTitle('');
      if (onSuccess) onSuccess();
    } catch (err: any) {
      setError(err.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 p-4 border rounded-lg bg-white shadow-sm">
      <h2 className="text-xl font-semibold mb-4">Add New Signatory</h2>
      
      {error && (
        <div className="p-3 text-sm text-red-600 bg-red-50 border border-red-200 rounded">
          {error}
        </div>
      )}

      <div>
        <label htmlFor="name" className="block text-sm font-medium text-gray-700">
          Name
        </label>
        <input
          type="text"
          id="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-[#004A83] focus:border-transparent"
          placeholder="Signatory full name"
          required
        />
      </div>

      <div>
        <label htmlFor="title" className="block text-sm font-medium text-gray-700">
          Title
        </label>
        <input
          type="text"
          id="title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-[#004A83] focus:border-transparent"
          placeholder="e.g. School Principal"
          required
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className={`w-full flex justify-center items-center py-2 px-4 min-h-[44px] border border-transparent rounded-md shadow-sm text-sm font-medium text-white ${
          loading ? 'bg-slate-400' : 'bg-[#004A83] hover:bg-[#003762]'
        } focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#004A83] cursor-pointer`}
      >
        {loading ? 'Saving...' : 'Save Signatory'}
      </button>
    </form>
  );
}
