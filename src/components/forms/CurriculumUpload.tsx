'use client';

import { useState } from 'react';
import { GoogleGenerativeAI } from '@google/generative-ai';

export default function CurriculumUploader({ onUploadComplete }: { onUploadComplete?: () => void }) {
  const [file, setFile] = useState<File | null>(null);
  const [subject, setSubject] = useState('');
  const [loading, setLoading] = useState(false);
  const [extractedResult, setExtractedResult] = useState<any | null>(null);
  const [message, setMessage] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);

  const fileToGenerativePart = async (file: File) => {
    return new Promise<{ inlineData: { data: string; mimeType: string } }>((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64Data = (reader.result as string).split(',')[1];
        resolve({
          inlineData: {
            data: base64Data,
            mimeType: file.type
          }
        });
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const fileToText = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsText(file);
    });
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !subject) return;

    let apiKey = localStorage.getItem('gemini_api_key') || process.env.NEXT_PUBLIC_GEMINI_API_KEY;
    if (apiKey === 'placeholder-key') apiKey = '';
    if (!apiKey) {
      setMessage({ type: 'error', text: 'Gemini API Key is missing! Please configure it on the Lesson Planner page first.' });
      return;
    }

    setLoading(true);
    setMessage({ type: 'info', text: 'Gemini is reading and extracting curriculum competencies... Please wait.' });
    setExtractedResult(null);

    try {
      let fileArg: any = null;
      if (file.type === 'application/pdf' || file.type.startsWith('image/')) {
        fileArg = await fileToGenerativePart(file);
      } else {
        const text = await fileToText(file);
        fileArg = { text };
      }

      // Model will be resolved during generation waterfall

      const promptText = `
        You are an expert DepEd curriculum analyst for Senior High School. 
        Attached is the Curriculum Guide for the subject: ${subject}.
        
        Your task is to extract ALL Learning Competencies for the ENTIRE duration of the subject (typically 3 terms or 4 quarters).
        
        Requirements:
        1. Group the competencies by Term: "Term 1", "Term 2", and "Term 3".
        2. If the uploaded curriculum guide uses "Quarters" (Quarter 1, 2, 3, and 4) instead of "Terms":
           - You MUST redistribute and align all 4 Quarters into exactly 3 Terms (Term 1, Term 2, and Term 3) in chronological order.
           - Map Quarter 1 and the first half of Quarter 2 to "Term 1".
           - Map the second half of Quarter 2 and Quarter 3 to "Term 2".
           - Map Quarter 4 and any final curriculum competencies to "Term 3".
           - Ensure that week numbers inside each Term are sequential and start from Week 1 (e.g., Term 1: Week 1 to 12; Term 2: Week 1 to 12; Term 3: Week 1 to 10) representing the DepEd academic calendar.
           - Do not skip or omit any competencies; distribute the full material sequentially.
        3. For each Term, list the competencies by Week (Week 1, Week 2, etc.).
        4. Ensure NO weeks or competencies are skipped. Process the document from start to finish.
        5. **STRICT LIMITATION**: Do NOT under any circumstances output a "Term 4" or have more than 3 elements in the "terms" array. The entire guide must be compressed, combined, and mapped to fit inside exactly 3 Terms (Term 1, Term 2, and Term 3).
        
        Return the data strictly as a JSON object with this exact structure:
        {
          "subject": "${subject}",
          "terms": [
            {
              "term": "Term 1",
              "weeks": [
                {
                  "week": 1,
                  "competencies": ["competency 1", "competency 2"]
                }
              ]
            }
          ]
        }
        
        Important:
        - Only return valid JSON. No markdown code blocks, no preambles.
        - **NO TERM 4**: The "terms" array MUST contain exactly 3 objects (for Term 1, Term 2, and Term 3 only). Any extra or late curriculum guides must be merged into Term 3.
      `;

      let contents: any[] = [];
      if (fileArg.inlineData) {
        contents.push(fileArg);
      } else {
        contents.push({ text: `Uploaded File Content (${file.name}):\n${fileArg.text}` });
      }
      contents.push({ text: promptText });

      const genAI = new GoogleGenerativeAI(apiKey);
      const savedModel = localStorage.getItem('gemini_model') || 'gemini-flash-latest';
      const modelsToTry = Array.from(new Set([
        savedModel,
        'gemini-2.5-flash-lite',
        'gemini-2.0-flash-lite',
        'gemini-2.0-flash',
        'gemini-flash-latest',
        'gemini-3-flash-preview'
      ]));

      let result = null;
      let lastError = null;
      for (const mName of modelsToTry) {
        const apiModelName = mName === 'gemini-3-flash' ? 'gemini-3-flash-preview' : mName;
        try {
          const model = genAI.getGenerativeModel({
            model: apiModelName,
            generationConfig: { responseMimeType: 'application/json' },
          });
          result = await model.generateContent(contents);
          break;
        } catch (err: any) {
          console.warn(`Curriculum extraction failed with model ${mName}, trying next...`, err);
          lastError = err;
          const errorMsg = err.message || '';
          if (!errorMsg.includes('404') && !errorMsg.includes('not found') && !errorMsg.includes('not supported')) {
            throw err;
          }
        }
      }
      if (!result) throw lastError || new Error('All models failed');

      const responseText = result.response.text();
      const cleanJson = responseText.replace(/```json|```/g, '').trim();
      const extractedData = JSON.parse(cleanJson);

      // Enforce 3-term constraint: merge any generated Term 4 into Term 3
      if (extractedData.terms && extractedData.terms.length > 0) {
        const term4Index = extractedData.terms.findIndex((t: any) => t.term === 'Term 4' || t.term === 'Term 4 (Enrichment)');
        if (term4Index !== -1) {
          const term4Data = extractedData.terms[term4Index];
          let term3 = extractedData.terms.find((t: any) => t.term === 'Term 3');
          if (!term3) {
            term3 = { term: 'Term 3', weeks: [] };
            extractedData.terms.push(term3);
          }
          const term3LastWeek = term3.weeks.length > 0 
            ? Math.max(...term3.weeks.map((w: any) => w.week)) 
            : 0;

          term4Data.weeks?.forEach((w: any) => {
            const targetWeekNum = term3LastWeek + w.week;
            if (!term3.weeks.some((ew: any) => ew.week === targetWeekNum)) {
              term3.weeks.push({
                week: targetWeekNum,
                competencies: w.competencies
              });
            }
          });

          extractedData.terms = extractedData.terms.filter((t: any) => t.term !== 'Term 4' && t.term !== 'Term 4 (Enrichment)');
        }
      }

      // Save to localStorage
      const savedCurriculumsStr = localStorage.getItem('extracted_curriculums') || '[]';
      const savedCurriculums = JSON.parse(savedCurriculumsStr);

      const newCurriculum = {
        id: crypto.randomUUID(),
        subject_name: subject,
        extracted_data: extractedData,
        created_at: new Date().toISOString(),
      };

      // Filter out duplicates
      const updatedCurriculums = savedCurriculums.filter(
        (c: any) => c.subject_name.toLowerCase() !== subject.toLowerCase()
      );
      updatedCurriculums.push(newCurriculum);

      localStorage.setItem('extracted_curriculums', JSON.stringify(updatedCurriculums));
      setExtractedResult(extractedData);

      setMessage({ type: 'success', text: `Successfully extracted and locally saved curriculum for ${subject}!` });
      setFile(null);
      setSubject('');
      
      if (onUploadComplete) onUploadComplete();
    } catch (error: any) {
      console.error(error);
      setMessage({ type: 'error', text: `Failed to extract curriculum: ${error.message}` });
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPDF = () => {
    if (!extractedResult) return;

    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert('Pop-up blocked! Please allow pop-ups to print/download the PDF.');
      return;
    }

    let termsHtml = '';
    extractedResult.terms?.forEach((term: any) => {
      termsHtml += `
        <div class="term-block">
          <h2>${term.term}</h2>
          <table>
            <thead>
              <tr>
                <th style="width: 15%">Week</th>
                <th>Learning Competencies</th>
              </tr>
            </thead>
            <tbody>
              ${term.weeks?.map((w: any) => `
                <tr>
                  <td style="font-weight: bold; text-align: center;">Week ${w.week}</td>
                  <td>
                    <ul>
                      ${w.competencies?.map((comp: string) => `<li>${comp}</li>`).join('')}
                    </ul>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `;
    });

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Curriculum Guide Extraction - ${extractedResult.subject}</title>
          <style>
            body {
              font-family: Arial, sans-serif;
              padding: 20px;
              color: #333;
            }
            h1 {
              color: #1E7E34;
              text-align: center;
              border-bottom: 2px solid #1E7E34;
              padding-bottom: 10px;
            }
            h2 {
              color: #22543D;
              border-bottom: 1px solid #ddd;
              padding-bottom: 5px;
              margin-top: 30px;
            }
            table {
              width: 100%;
              border-collapse: collapse;
              margin-top: 10px;
            }
            th, td {
              border: 1px solid #333;
              padding: 8px;
              text-align: left;
              vertical-align: top;
            }
            th {
              background-color: #f2f2f2;
              font-weight: bold;
            }
            ul {
              margin: 0;
              padding-left: 20px;
            }
            .term-block {
              page-break-inside: avoid;
            }
            @media print {
              body {
                padding: 0;
              }
              button {
                display: none;
              }
            }
          </style>
        </head>
        <body>
          <h1>Curriculum Guide: ${extractedResult.subject}</h1>
          <p style="text-align: center; font-style: italic; font-size: 11px;">Extracted via AI ILAW Lesson Planner</p>
          ${termsHtml}
          <script>
            window.addEventListener('load', () => {
              setTimeout(() => {
                window.print();
                window.close();
              }, 500);
            });
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm space-y-4">
      <h2 className="text-xl font-bold text-gray-800">Extract Curriculum Guide</h2>
      <p className="text-sm text-gray-500">
        Upload a PDF of your DepEd Curriculum Guide. Gemini will parse it locally using your API Key and save it in your browser storage for planner dropdown access.
      </p>

      <form onSubmit={handleUpload} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Subject Name</label>
          <input
            type="text"
            placeholder="e.g., Computer Programming (Java)"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 text-gray-800 font-medium text-sm"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Curriculum File (PDF/TXT/Images)</label>
          <input
            type="file"
            accept=".pdf,.txt,.csv,.png,.jpg,.jpeg"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
            required
          />
        </div>

        <button
          type="submit"
          disabled={loading || !file || !subject}
          className="w-full bg-[#1E7E34] hover:bg-[#155A24] text-white font-semibold py-2 px-4 rounded-md transition-colors disabled:bg-emerald-200 disabled:cursor-not-allowed text-sm"
        >
          {loading ? 'Extracting Data...' : 'Extract Curriculum Guide'}
        </button>
      </form>

      {message && (
        <div className={`p-3 rounded-md text-xs border ${
          message.type === 'success' ? 'bg-green-50 border-green-200 text-green-700' : 
          message.type === 'error' ? 'bg-red-50 border-red-200 text-red-700' :
          'bg-blue-50 border-blue-200 text-blue-700 animate-pulse'
        }`}>
          {message.text}
        </div>
      )}

      {extractedResult && (
        <div className="pt-2">
          <button
            onClick={handleDownloadPDF}
            className="w-full bg-slate-800 hover:bg-slate-900 text-white font-semibold py-2 px-4 rounded-md transition-colors text-xs flex items-center justify-center gap-1.5"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3" />
            </svg>
            Download Extracted Guide as PDF
          </button>
        </div>
      )}
    </div>
  );
}
