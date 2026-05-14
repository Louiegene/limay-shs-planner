'use client';

import { useState } from 'react';
import Link from 'next/link';
import GeneratorForm from '@/components/forms/GeneratorForm';
import LessonPreview from '@/components/preview/LessonPreview';

export default function GeneratorPage() {
  const [lessonPlan, setLessonPlan] = useState<any>(null);

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="max-w-[1400px] mx-auto p-8 space-y-8">
        <header className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Lesson Plan Generator</h1>
            <p className="text-gray-500">Generate contextualized lesson plans based on your uploaded curriculum guides.</p>
          </div>
          <Link 
            href="/"
            className="text-sm font-medium text-blue-600 hover:text-blue-800 flex items-center gap-1"
          >
            ← Back to Dashboard
          </Link>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Form Section */}
          <div className="lg:col-span-4 sticky top-8">
            <GeneratorForm onGenerate={(data) => setLessonPlan(data)} />
          </div>

          {/* Preview Section */}
          <div className="lg:col-span-8 min-h-[800px]">
            <LessonPreview data={lessonPlan} />
          </div>
        </div>
      </div>
    </main>
  );
}
