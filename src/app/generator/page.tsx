import { SubjectForm } from '@/components/forms/SubjectForm';
import { LessonPreview } from '@/components/preview/LessonPreview';

export default function GeneratorPage() {
  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">Lesson Generator</h1>
      <SubjectForm />
      <LessonPreview />
    </div>
  );
}
