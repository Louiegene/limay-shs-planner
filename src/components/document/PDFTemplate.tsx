import { SelectedSignatory } from '@/types';

interface PDFTemplateProps {
  data: any;
  signatories?: SelectedSignatory[];
}

export function PDFTemplate({ data, signatories }: PDFTemplateProps) {
  if (!data) return null;

  const displaySignatories = signatories || (data as any)?.signatories || [];

  return (
    <div className="p-10 font-sans text-sm">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-xl font-bold uppercase">Lesson Plan</h1>
        <p className="text-gray-600">Generated via Limay SHS Planner</p>
      </div>

      {/* Content sections would go here... for now focusing on signatories */}
      <div className="space-y-6">
        <section>
          <h3 className="font-bold border-b-2 border-black pb-1 mb-2">I. Header Information</h3>
          <div className="grid grid-cols-2 gap-2">
            <p><strong>Teacher:</strong> {data.header?.teacher}</p>
            <p><strong>Learning Area:</strong> {data.header?.learning_area}</p>
          </div>
        </section>

        {/* ... other sections ... */}
      </div>

      {/* Signatories Section */}
      {displaySignatories.length > 0 && (
        <div className="grid grid-cols-4 gap-4 mt-20 pt-8 border-t border-gray-400">
          {displaySignatories.map((sig: SelectedSignatory, i: number) => (
            <div key={i} className="text-center">
              <p className="font-bold text-xs mb-6">{sig.role}:</p>
              <p className="underline font-bold uppercase text-[12px]">{sig.name}</p>
              <p className="text-[9px] text-gray-700 leading-tight mt-1">{sig.title}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
