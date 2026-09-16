'use client';

import { useState, useEffect, useRef } from 'react';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { safeParseJson } from '@/lib/utils';
import { getModelFallbackList } from '@/lib/gemini';

interface CurriculumUploaderProps {
  onUploadComplete?: () => void;
  apiKeyProp?: string;
  modelProp?: string;
}

export default function CurriculumUploader({ 
  onUploadComplete,
  apiKeyProp,
  modelProp 
}: CurriculumUploaderProps) {
  const [file, setFile] = useState<File | null>(null);
  const [subject, setSubject] = useState('');
  const [generatorModalState, setGeneratorModalState] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const loading = generatorModalState === 'loading';
  const [progressPercentage, setProgressPercentage] = useState(0);
  const [loadingText, setLoadingText] = useState('Initiating curriculum extraction...');
  const [generationError, setGenerationError] = useState('');
  const isCancelledRef = useRef(false);
  const [extractedResult, setExtractedResult] = useState<any | null>(null);
  const [message, setMessage] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);

  // Rotate loading texts while generation is in progress and update progress percentage
  useEffect(() => {
    let textInterval: any;
    let progressInterval: any;

    if (loading) {
      isCancelledRef.current = false;
      const loadingTexts = [
        'Reading uploaded curriculum file...',
        'Parsing competencies and week bounds...',
        'Formatting terms and academic calendar dates...',
        'Aligning content standards and performance standards...',
        'Compressing elective subjects if detected...',
        'Mapping DepEd summative exams and test parameters...',
        'Sieving and structure validation of curriculum nodes...',
        'Running compliance checks for learning outcomes...',
        'Finalizing structured curriculum representation...'
      ];
      let index = 0;
      setLoadingText(loadingTexts[0]);
      textInterval = setInterval(() => {
        index = (index + 1) % loadingTexts.length;
        setLoadingText(loadingTexts[index]);
      }, 3000);

      // Increment progress bar to mimic stages of generation
      setProgressPercentage(0);
      progressInterval = setInterval(() => {
        setProgressPercentage((prev) => {
          if (prev >= 95) return 95; // Hold at 95 until model responds
          const increment = prev < 40 ? 5 : prev < 75 ? 3 : 1;
          return prev + increment;
        });
      }, 400);
    } else {
      setProgressPercentage(0);
    }

    return () => {
      if (textInterval) clearInterval(textInterval);
      if (progressInterval) clearInterval(progressInterval);
    };
  }, [loading]);

  const handleCancelExtraction = () => {
    isCancelledRef.current = true;
    setGeneratorModalState('idle');
    setProgressPercentage(0);
    setMessage({ type: 'error', text: 'Curriculum extraction was cancelled by user.' });
  };

  // Term 1 dates
  const [t1Start, setT1Start] = useState('June 8');
  const [t1End, setT1End] = useState('Sept 1');
  const [t1Summative1, setT1Summative1] = useState('July 6');
  const [t1Summative2, setT1Summative2] = useState('July 28');
  const [t1Exam, setT1Exam] = useState('Aug 28-Sept 1');

  // Term 2 dates
  const [t2Start, setT2Start] = useState('Sept 16');
  const [t2End, setT2End] = useState('Dec 4');
  const [t2Summative1, setT2Summative1] = useState('Oct 7');
  const [t2Summative2, setT2Summative2] = useState('Oct 29');
  const [t2Exam, setT2Exam] = useState('Dec 3-4');

  // Term 3 dates
  const [t3Start, setT3Start] = useState('Jan 4');
  const [t3End, setT3End] = useState('Mar 23');
  const [t3Summative1, setT3Summative1] = useState('Jan 25');
  const [t3Summative2, setT3Summative2] = useState('Feb 16');
  const [t3Exam, setT3Exam] = useState('Mar 22-23');

  // Collapsible section state
  const [showCalendarConfig, setShowCalendarConfig] = useState(false);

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

  const performExtraction = async () => {
    if (!file) return;

    // Check if it is a pre-extracted JSON file to import client-side directly
    if (file.name.endsWith('.json')) {
      setGeneratorModalState('loading');
      setLoadingText('Parsing local curriculum file...');
      setProgressPercentage(20);
      try {
        const text = await fileToText(file);
        setProgressPercentage(60);
        const extractedData = JSON.parse(text);
        if (!extractedData.subject || !extractedData.terms) {
          throw new Error('Invalid curriculum file format. Must contain "subject" and "terms" fields.');
        }

        // Save to localStorage
        const savedCurriculumsStr = localStorage.getItem('extracted_curriculums') || '[]';
        const savedCurriculums = JSON.parse(savedCurriculumsStr);

        const newCurriculum = {
          id: crypto.randomUUID(),
          subject_name: extractedData.subject,
          extracted_data: extractedData,
          created_at: new Date().toISOString(),
        };

        const updatedCurriculums = savedCurriculums.filter(
          (c: any) => c.subject_name.toLowerCase() !== extractedData.subject.toLowerCase()
        );
        updatedCurriculums.push(newCurriculum);

        localStorage.setItem('extracted_curriculums', JSON.stringify(updatedCurriculums));
        setExtractedResult(extractedData);
        setProgressPercentage(100);

        setMessage({ type: 'success', text: `Successfully imported curriculum for ${extractedData.subject}! (0 tokens consumed)` });
        setFile(null);
        setSubject('');

        if (onUploadComplete) onUploadComplete();
        setTimeout(() => {
          setGeneratorModalState('success');
        }, 300);
        return;
      } catch (err: any) {
        setGenerationError(err.message);
        setGeneratorModalState('error');
        setMessage({ type: 'error', text: `Failed to import curriculum file: ${err.message}` });
        return;
      }
    }

    if (!subject) {
      setMessage({ type: 'error', text: 'Subject Name is required for parsing files via Gemini.' });
      return;
    }

    let apiKey = apiKeyProp || localStorage.getItem('gemini_api_key') || process.env.NEXT_PUBLIC_GEMINI_API_KEY;
    if (apiKey === 'placeholder-key') apiKey = '';
    if (!apiKey) {
      setMessage({ type: 'error', text: 'Gemini API Key is missing! Please configure it on the Lesson Planner page first.' });
      return;
    }

    setGeneratorModalState('loading');
    setExtractedResult(null);
    setGenerationError('');
    isCancelledRef.current = false;

    try {
      let fileArg: any = null;
      let fileTextContent = '';
      if (file.type === 'application/pdf' || file.type.startsWith('image/')) {
        fileArg = await fileToGenerativePart(file);
      } else {
        const text = await fileToText(file);
        fileArg = { text };
        fileTextContent = text;
      }

      if (isCancelledRef.current) return;

      const isElective = 
        subject.toLowerCase().includes('elective') || 
        file.name.toLowerCase().includes('elective') ||
        fileTextContent.toLowerCase().includes('elective');

      const promptText = `
        You are an expert DepEd curriculum analyst for Senior High School. 
        Attached is the Curriculum Guide for the subject: ${subject}.
        
        Your task is to extract ALL Learning Competencies for the duration of the subject and align them with the provided academic calendar dates.
        
        ${isElective ? `
        **CRITICAL REQUIREMENT: ELECTIVE DETECTED**
        The subject or file has been identified as an 'Elective' course (TechPro Elective). TechPro Electives are completed within exactly ONE Term. 
        You MUST compress, align, and generate all competencies to fit inside exactly ONE Term (labeled "Term 1" only). Do NOT output a "Term 2" or "Term 3". All weeks and competencies must belong to "Term 1".
        ` : `
        **CRITICAL REQUIREMENT: STANDARD COURSE**
        This is a standard subject. You MUST distribute and align all competencies across exactly THREE Terms (labeled "Term 1", "Term 2", and "Term 3"). Do NOT output a "Term 4".
        `}
        
        --- DEPED ACADEMIC CALENDAR & DATES ---
        Use these dates to label the weeks and exams chronologically:
        
        **Term 1**:
        - Start Date: ${t1Start}
        - End Date: ${t1End}
        - Summative Exam 1 Date: ${t1Summative1}
        - Summative Exam 2 Date: ${t1Summative2}
        - Term Exam Dates: ${t1Exam}
        
        ${!isElective ? `
        **Term 2**:
        - Start Date: ${t2Start}
        - End Date: ${t2End}
        - Summative Exam 1 Date: ${t2Summative1}
        - Summative Exam 2 Date: ${t2Summative2}
        - Term Exam Dates: ${t2Exam}
        
        **Term 3**:
        - Start Date: ${t3Start}
        - End Date: ${t3End}
        - Summative Exam 1 Date: ${t3Summative1}
        - Summative Exam 2 Date: ${t3Summative2}
        - Term Exam Dates: ${t3Exam}
        ` : ''}

        Requirements:
        1. Group the competencies by Term: ${isElective ? '"Term 1" only.' : '"Term 1", "Term 2", and "Term 3".'}
        2. ${isElective ? 'Compress and align all curriculum guide competencies into exactly 1 Term (Term 1).' : 'Redistribute all curriculum competencies across exactly 3 Terms (Term 1, Term 2, and Term 3).'} Do not skip or omit any competencies; distribute the full material sequentially.
        3. **Term 1 Calendar Layout**:
           - **Week 1 (Opening Block)**: This week must strictly be labeled as the "Opening Block". The activities/competencies for this week MUST strictly be "Orientation" and "Pre-Test" (e.g., "Orientation, Pre-Test"). It must have "is_opening_block": true.
           - **Week 2**: Start of the "Instructional Block" (lessons start). Map the first set of curriculum guide learning competencies starting here.
        ${!isElective ? `
        4. **Term 2 and Term 3 Calendar Layout**:
           - **Week 1**: Start of the "Instructional Block" (lessons start immediately on Week 1 of Term 2 and Term 3). Do NOT include an Opening Block or orientation for Term 2 and Term 3.
        ` : ''}
        5. **Exam Dates / Entries**:
           - You must insert exactly 2 Summative Exam entries and 1 Term Exam entry as separate week entries inside the "weeks" array for each active Term:
             - **Term 1**: Summative Exam 1 on ${t1Summative1}, Summative Exam 2 on ${t1Summative2}, and Term 1 Exam on ${t1Exam}.
             ${!isElective ? `
             - **Term 2**: Summative Exam 1 on ${t2Summative1}, Summative Exam 2 on ${t2Summative2}, and Term 2 Exam on ${t2Exam}.
             - **Term 3**: Summative Exam 1 on ${t3Summative1}, Summative Exam 2 on ${t3Summative2}, and Term 3 Exam on ${t3Exam}.
             ` : ''}
           - For each exam entry, set "is_exam": true, "exam_type": "Summative Exam 1" or "Summative Exam 2" or "Term Exam", and "competencies": ["Teacher-made testing"] or similar. The week property must still be sequential.
        6. **Date Assignments**:
           - For each week entry, compute and assign the chronological calendar dates (e.g., "June 8-12", "June 15-19") using a standard Monday-Friday 5-day cycle based on the term start date. Skip or split weeks around the exact exam dates where necessary to ensure they align correctly with the calendar.
        7. **STRICT LIMITATION**: ${isElective ? 'Do NOT output "Term 2", "Term 3", or "Term 4". The entire guide must fit inside exactly ONE Term (Term 1).' : 'Do NOT output "Term 4" or have more than 3 elements in the "terms" array. The entire guide must be compressed and mapped to fit inside exactly 3 Terms (Term 1, Term 2, and Term 3).'}
        8. **Standards Extraction**:
           - For each week entry, extract and describe the aligned content standard (as a string under "content_standard") and performance standard (as a string under "performance_standard"). If the guide defines standards broadly, adapt and align them to the week's specific learning competencies so they are detailed and useful.
        
        Return the data strictly as a JSON object with this exact structure:
        {
          "subject": "${subject}",
          "terms": [
            {
              "term": "Term 1",
              "weeks": [
                {
                  "week": 1,
                  "dates": "June 8-12",
                  "is_opening_block": true,
                  "content_standard": "Orientation guidelines, classroom policies, and diagnostic pre-test rules.",
                  "performance_standard": "Active participation in orientation and completion of pre-test.",
                  "competencies": ["Orientation, Pre-Test"]
                },
                {
                  "week": 2,
                  "dates": "June 15-19",
                  "content_standard": "Programming language concepts, compilers, platform independence.",
                  "performance_standard": "Configure and test a standard development environment.",
                  "competencies": ["Explain Java fundamentals and platform independence"]
                },
                {
                  "week": 5,
                  "dates": "July 6",
                  "is_exam": true,
                  "exam_type": "Summative Exam 1",
                  "content_standard": "Summative assessment on weeks 1-4 topics.",
                  "performance_standard": "Write correct test outputs and demonstrate theoretical understanding.",
                  "competencies": ["Summative Exam 1 - Teacher-made testing"]
                }
              ]
            }
          ]
        }
        
        Important:
        - Only return valid JSON. No markdown code blocks, no preambles.
        - ${isElective ? 'The "terms" array MUST contain exactly 1 object (for Term 1 only).' : 'The "terms" array MUST contain exactly 3 objects (for Term 1, Term 2, and Term 3 only). Any extra or late curriculum guides must be merged into Term 3.'}
        - CRITICAL JSON SAFETY: Do NOT use double quotes (") inside any text values/fields in the JSON response. If you need to write dialog, quote someone, or cite text, use single quotes (') instead. This avoids JSON syntax crashes.
      `;

      let contents: any[] = [];
      if (fileArg.inlineData) {
        contents.push(fileArg);
      } else {
        contents.push({ text: `Uploaded File Content (${file.name}):\n${fileArg.text}` });
      }
      contents.push({ text: promptText });

      const genAI = new GoogleGenerativeAI(apiKey);
      const savedModel = modelProp || localStorage.getItem('gemini_model') || 'gemini-2.5-flash';
      const modelsToTry = getModelFallbackList(savedModel);

      let result = null;
      let lastError = null;
      for (const mName of modelsToTry) {
        if (isCancelledRef.current) return;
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
        }
      }
      if (!result) throw lastError || new Error('All models failed');

      if (isCancelledRef.current) return;

      const responseText = result.response.text();
      const extractedData = safeParseJson(responseText);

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
                ...w,
                week: targetWeekNum
              });
            }
          });

          extractedData.terms = extractedData.terms.filter((t: any) => t.term !== 'Term 4' && t.term !== 'Term 4 (Enrichment)');
        }
      }

      // Enforce elective single-term constraint: merge any generated Term 2/3 into Term 1 if isElective is true
      if (isElective && extractedData.terms && extractedData.terms.length > 1) {
        let term1 = extractedData.terms.find((t: any) => t.term === 'Term 1');
        if (!term1) {
          term1 = { term: 'Term 1', weeks: [] };
          extractedData.terms.push(term1);
        }
        const term1LastWeek = term1.weeks.length > 0 
          ? Math.max(...term1.weeks.map((w: any) => w.week)) 
          : 0;

        extractedData.terms.forEach((t: any) => {
          if (t.term !== 'Term 1') {
            t.weeks?.forEach((w: any) => {
              const targetWeekNum = term1LastWeek + w.week;
              if (!term1.weeks.some((ew: any) => ew.week === targetWeekNum)) {
                term1.weeks.push({
                  ...w,
                  week: targetWeekNum
                });
              }
            });
          }
        });
        extractedData.terms = [term1];
      }

      if (isCancelledRef.current) return;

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
      setGeneratorModalState('success');
    } catch (error: any) {
      console.error(error);
      if (isCancelledRef.current) return;
      setGenerationError(error.message || 'Unknown error occurred during extraction.');
      setGeneratorModalState('error');
      setMessage({ type: 'error', text: `Failed to extract curriculum: ${error.message}` });
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    await performExtraction();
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
                <th style="width: 10%">Week</th>
                <th style="width: 25%">Content Standards</th>
                <th style="width: 25%">Performance Standards</th>
                <th style="width: 40%">Learning Competencies</th>
              </tr>
            </thead>
            <tbody>
               ${term.weeks?.map((w: any) => `
                <tr>
                  <td style="font-weight: bold; text-align: center;">
                    ${w.is_opening_block 
                      ? 'Opening Block' 
                      : w.is_exam 
                        ? (w.exam_type || 'Exam') 
                        : `Week ${w.week}`}
                    ${w.dates ? `<br/><span style="font-size: 10px; font-weight: normal; color: #555;">${w.dates}</span>` : ''}
                  </td>
                  <td>
                    ${w.content_standard || ''}
                  </td>
                  <td>
                    ${w.performance_standard || ''}
                  </td>
                  <td>
                    <ul>
                      ${Array.isArray(w.competencies) 
                        ? w.competencies.map((comp: string) => `<li>${comp}</li>`).join('')
                        : w.competencies 
                          ? `<li>${w.competencies}</li>` 
                          : ''}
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
          <title>Budget of Works in ${extractedResult.subject}</title>
          <style>
            body {
              font-family: Arial, sans-serif;
              padding: 10px;
              color: #333;
              background-color: #fff;
              -webkit-print-color-adjust: exact;
              print-color-adjust: exact;
            }
            h1 {
              color: #004A83;
              font-size: 24px;
              font-weight: 800;
              margin: 0;
              text-align: center;
              border-bottom: 2px solid #004A83;
              padding-bottom: 10px;
            }
            h2 {
              color: #22543D;
              border-bottom: 1px solid #ddd;
              padding-bottom: 5px;
              margin-top: 20px;
              margin-bottom: 8px;
            }
            table {
              width: 100%;
              border-collapse: collapse;
              margin-bottom: 25px;
              font-size: 12px;
            }
            tr {
              page-break-inside: avoid;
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
              font-size: 11px;
            }
            ul {
              margin: 0;
              padding-left: 20px;
            }
            .term-block {
              page-break-after: always;
            }
            .term-block:last-child {
              page-break-after: avoid;
            }
            @media print {
              body {
                padding: 0;
                margin: 0;
              }
              button {
                display: none;
              }
              @page {
                size: 13in 8.5in;
                margin: 0.4in;
              }
            }
          </style>
        </head>
        <body>
          <h1>Budget of Works in ${extractedResult.subject}</h1>
          <p style="text-align: center; font-style: italic; font-size: 11px; margin-top: 5px;">Department of Education • Schools Division of Bataan • Limay Senior High School</p>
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

  const handleExportJSON = () => {
    if (!extractedResult) return;
    const blob = new Blob([JSON.stringify(extractedResult, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${extractedResult.subject.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_curriculum.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-gray-200 dark:border-slate-800 shadow-sm space-y-4">
      <h2 className="text-xl font-bold text-gray-800 dark:text-slate-100">Extract Curriculum Guide</h2>
      <p className="text-sm text-gray-500 dark:text-slate-400">
        Upload a PDF/Image of your DepEd Curriculum Guide (processed via Gemini), or import a previously extracted <b>backup file (.json)</b> directly (0 token burn!).
      </p>

      <form onSubmit={handleUpload} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">Subject Name (Optional if importing backup)</label>
          <input
            type="text"
            placeholder="e.g., Computer Programming (Java)"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="w-full p-2 border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-800 dark:text-slate-100 placeholder:text-gray-400 dark:placeholder:text-slate-500 rounded-md focus:ring-blue-500 focus:border-blue-500 font-medium text-sm"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">Curriculum File (PDF, Images, or Backup File)</label>
          <input
            type="file"
            accept=".pdf,.txt,.csv,.png,.jpg,.jpeg,.json"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            className="w-full text-sm text-gray-500 dark:text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 dark:file:bg-blue-950/40 file:text-blue-700 dark:file:text-blue-300 hover:file:bg-blue-100 dark:hover:file:bg-blue-900/40 cursor-pointer"
            required
          />
        </div>
        <div className="border border-gray-200 dark:border-slate-800 rounded-lg p-3 bg-gray-50/50 dark:bg-slate-800/40 space-y-2">
          <button
            type="button"
            onClick={() => setShowCalendarConfig(!showCalendarConfig)}
            className="flex items-center justify-between w-full text-xs font-semibold text-gray-700 dark:text-slate-300 hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors"
          >
            <span className="flex items-center gap-1.5">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5" />
              </svg>
              <span>DepEd Calendar Block & Exam Dates</span>
            </span>
            <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400 font-semibold text-xs">
              {showCalendarConfig ? (
                <>
                  <svg className="w-3.5 h-3.5" aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 15.75 7.5-7.5 7.5 7.5" />
                  </svg>
                  <span>Hide Schedule</span>
                </>
              ) : (
                <>
                  <svg className="w-3.5 h-3.5" aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
                  </svg>
                  <span>View / Edit Schedule</span>
                </>
              )}
            </span>
          </button>
          
          {showCalendarConfig && (
            <div className="pt-2 space-y-4 text-xs border-t border-gray-200 dark:border-slate-800 mt-2">
              <p className="text-xs text-slate-500 dark:text-slate-400 italic">
                Set term date bounds and exam dates. The system aligns competencies and formats instructional weeks chronologically using this schedule.
              </p>
              <div className="space-y-2 border-b border-gray-200/80 dark:border-slate-800 pb-3">
                <h4 className="font-semibold text-emerald-800 dark:text-emerald-400 text-xs uppercase tracking-wider">Term 1 Timeline</h4>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase mb-0.5">Start Date</label>
                    <input type="text" value={t1Start} onChange={(e) => setT1Start(e.target.value)} className="w-full p-1.5 border border-gray-300 dark:border-slate-700 rounded text-xs text-gray-800 dark:text-slate-100 font-medium bg-white dark:bg-slate-900" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase mb-0.5">End Date</label>
                    <input type="text" value={t1End} onChange={(e) => setT1End(e.target.value)} className="w-full p-1.5 border border-gray-300 dark:border-slate-700 rounded text-xs text-gray-800 dark:text-slate-100 font-medium bg-white dark:bg-slate-900" />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2 pt-1">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase mb-0.5">Summative 1</label>
                    <input type="text" value={t1Summative1} onChange={(e) => setT1Summative1(e.target.value)} className="w-full p-1.5 border border-gray-300 dark:border-slate-700 rounded text-xs text-gray-800 dark:text-slate-100 font-medium bg-white dark:bg-slate-900" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase mb-0.5">Summative 2</label>
                    <input type="text" value={t1Summative2} onChange={(e) => setT1Summative2(e.target.value)} className="w-full p-1.5 border border-gray-300 dark:border-slate-700 rounded text-xs text-gray-800 dark:text-slate-100 font-medium bg-white dark:bg-slate-900" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase mb-0.5">Term 1 Exam</label>
                    <input type="text" value={t1Exam} onChange={(e) => setT1Exam(e.target.value)} className="w-full p-1.5 border border-gray-300 dark:border-slate-700 rounded text-xs text-gray-800 dark:text-slate-100 font-medium bg-white dark:bg-slate-900" />
                  </div>
                </div>
              </div>
              <div className="space-y-2 border-b border-gray-200/80 dark:border-slate-800 pb-3">
                <h4 className="font-semibold text-emerald-800 dark:text-emerald-400 text-xs uppercase tracking-wider">Term 2 Timeline</h4>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase mb-0.5">Start Date</label>
                    <input type="text" value={t2Start} onChange={(e) => setT2Start(e.target.value)} className="w-full p-1.5 border border-gray-300 dark:border-slate-700 rounded text-xs text-gray-800 dark:text-slate-100 font-medium bg-white dark:bg-slate-900" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase mb-0.5">End Date</label>
                    <input type="text" value={t2End} onChange={(e) => setT2End(e.target.value)} className="w-full p-1.5 border border-gray-300 dark:border-slate-700 rounded text-xs text-gray-800 dark:text-slate-100 font-medium bg-white dark:bg-slate-900" />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2 pt-1">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase mb-0.5">Summative 1</label>
                    <input type="text" value={t2Summative1} onChange={(e) => setT2Summative1(e.target.value)} className="w-full p-1.5 border border-gray-300 dark:border-slate-700 rounded text-xs text-gray-800 dark:text-slate-100 font-medium bg-white dark:bg-slate-900" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase mb-0.5">Summative 2</label>
                    <input type="text" value={t2Summative2} onChange={(e) => setT2Summative2(e.target.value)} className="w-full p-1.5 border border-gray-300 dark:border-slate-700 rounded text-xs text-gray-800 dark:text-slate-100 font-medium bg-white dark:bg-slate-900" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase mb-0.5">Term 2 Exam</label>
                    <input type="text" value={t2Exam} onChange={(e) => setT2Exam(e.target.value)} className="w-full p-1.5 border border-gray-300 dark:border-slate-700 rounded text-xs text-gray-800 dark:text-slate-100 font-medium bg-white dark:bg-slate-900" />
                  </div>
                </div>
              </div>
              <div className="space-y-2">
                <h4 className="font-semibold text-emerald-800 dark:text-emerald-400 text-xs uppercase tracking-wider">Term 3 Timeline</h4>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase mb-0.5">Start Date</label>
                    <input type="text" value={t3Start} onChange={(e) => setT3Start(e.target.value)} className="w-full p-1.5 border border-gray-300 dark:border-slate-700 rounded text-xs text-gray-800 dark:text-slate-100 font-medium bg-white dark:bg-slate-900" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase mb-0.5">End Date</label>
                    <input type="text" value={t3End} onChange={(e) => setT3End(e.target.value)} className="w-full p-1.5 border border-gray-300 dark:border-slate-700 rounded text-xs text-gray-800 dark:text-slate-100 font-medium bg-white dark:bg-slate-900" />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2 pt-1">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase mb-0.5">Summative 1</label>
                    <input type="text" value={t3Summative1} onChange={(e) => setT3Summative1(e.target.value)} className="w-full p-1.5 border border-gray-300 dark:border-slate-700 rounded text-xs text-gray-800 dark:text-slate-100 font-medium bg-white dark:bg-slate-900" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase mb-0.5">Summative 2</label>
                    <input type="text" value={t3Summative2} onChange={(e) => setT3Summative2(e.target.value)} className="w-full p-1.5 border border-gray-300 dark:border-slate-700 rounded text-xs text-gray-800 dark:text-slate-100 font-medium bg-white dark:bg-slate-900" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase mb-0.5">Term 3 Exam</label>
                    <input type="text" value={t3Exam} onChange={(e) => setT3Exam(e.target.value)} className="w-full p-1.5 border border-gray-300 dark:border-slate-700 rounded text-xs text-gray-800 dark:text-slate-100 font-medium bg-white dark:bg-slate-900" />
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        <button
          type="submit"
          disabled={loading || !file}
          className="w-full bg-[#004A83] hover:bg-[#003762] text-white font-semibold py-2 px-4 rounded-lg transition-colors disabled:bg-slate-300 dark:disabled:bg-slate-800 disabled:text-slate-500 dark:disabled:text-slate-600 disabled:cursor-not-allowed text-sm"
        >
          {loading ? 'Processing File...' : file?.name?.endsWith('.json') ? 'Import Curriculum File' : 'Extract Curriculum Competencies'}
        </button>
      </form>

      {message && (
        <div className={`p-3 rounded-lg text-xs border ${
          message.type === 'success' ? 'bg-blue-50 dark:bg-blue-950/40 border-blue-200 dark:border-blue-800 text-[#004A83] dark:text-blue-300' : 
          message.type === 'error' ? 'bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-800 text-red-700 dark:text-red-300' :
          'bg-blue-50 dark:bg-blue-950/40 border-blue-200 dark:border-blue-800 text-[#004A83] dark:text-blue-300 font-medium'
        }`}>
          {message.text}
        </div>
      )}

      {extractedResult && (
        <div className="grid grid-cols-2 gap-2 pt-2">
          <button
            onClick={handleDownloadPDF}
            className="bg-slate-800 hover:bg-slate-900 dark:bg-slate-800 dark:hover:bg-slate-700 text-white font-semibold py-2 px-3 rounded-lg transition-colors text-xs flex items-center justify-center gap-1"
            title="Download PDF version"
            aria-label="Download PDF version"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3" />
            </svg>
            Download PDF
          </button>
          
          <button
            onClick={handleExportJSON}
            className="bg-[#004A83] hover:bg-[#003762] text-white font-semibold py-2 px-3 rounded-lg transition-colors text-xs flex items-center justify-center gap-1"
            title="Export extracted guide backup file"
            aria-label="Export extracted guide backup file"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9.75v6.75m0 0-3-3m3 3 3-3m-8.25 6a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
            </svg>
            Export File
          </button>
        </div>
      )}
      {generatorModalState !== 'idle' && (
        <div className="fixed inset-0 bg-slate-900/60 dark:bg-slate-950/80 backdrop-blur-xs z-[9999] flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-xl p-8 max-w-md w-full shadow-2xl border border-slate-200 dark:border-slate-800 flex flex-col items-center text-center space-y-6">
            {generatorModalState === 'loading' && (
              <>
                <div className="relative flex items-center justify-center w-20 h-20">
                  <div className="absolute inset-0 rounded-full border-4 border-slate-100 dark:border-slate-800"></div>
                  <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-[#004A83] animate-spin"></div>
                  <div className="relative bg-blue-50 dark:bg-blue-950/50 text-[#004A83] dark:text-blue-400 p-3.5 rounded-full">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor" className="w-7 h-7" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 0 0 6 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 0 1 6 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 0 1 6-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0 0 18 18a8.967 8.967 0 0 0-6 2.292m0-14.25v14.25" />
                    </svg>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 tracking-tight">Extracting Curriculum Competencies</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 min-h-[40px] px-2 leading-relaxed pt-1">
                    {loadingText}
                  </p>
                </div>

                <div className="w-full space-y-4">
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
                      <span>Extraction Progress</span>
                      <span>{progressPercentage}%</span>
                    </div>
                    <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                      <div 
                        className="bg-[#004A83] h-full rounded-full transition-all duration-300 ease-out" 
                        style={{ width: `${progressPercentage}%` }}
                      ></div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleCancelExtraction}
                    className="w-full bg-slate-100 dark:bg-slate-800 hover:bg-rose-50 dark:hover:bg-rose-950/50 text-slate-600 dark:text-slate-300 hover:text-rose-700 dark:hover:text-rose-400 border border-slate-200 dark:border-slate-700 hover:border-rose-200 dark:hover:border-rose-800 transition-colors font-semibold text-xs py-2.5 px-4 rounded-lg cursor-pointer"
                  >
                    Cancel Extraction
                  </button>
                </div>
              </>
            )}

            {generatorModalState === 'success' && (
              <>
                <div className="relative flex items-center justify-center w-20 h-20">
                  <div className="relative bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400 p-4 rounded-full border border-emerald-200 dark:border-emerald-800">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-8 h-8" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                    </svg>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">Curriculum Extracted</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 px-4 leading-relaxed">
                    The Budget of Works competencies have been successfully parsed and saved to your registry.
                  </p>
                </div>

                <div className="w-full space-y-2">
                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        handleDownloadPDF();
                      }}
                      className="flex-1 bg-slate-800 hover:bg-slate-900 dark:bg-slate-800 dark:hover:bg-slate-700 text-white font-semibold py-2.5 px-3 rounded-lg transition-colors text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3" />
                      </svg>
                      Print / PDF
                    </button>
                    
                    <button
                      onClick={() => {
                        handleExportJSON();
                      }}
                      className="flex-1 bg-[#004A83] hover:bg-[#003762] text-white font-semibold py-2.5 px-3 rounded-lg transition-colors text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 9.75v6.75m0 0-3-3m3 3 3-3m-8.25 6a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                      </svg>
                      Export File
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => setGeneratorModalState('idle')}
                    className="w-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors font-semibold text-xs py-2.5 px-4 rounded-lg cursor-pointer flex items-center justify-center gap-2"
                  >
                    Done & Close
                  </button>
                </div>
              </>
            )}

            {generatorModalState === 'error' && (
              <>
                <div className="relative flex items-center justify-center w-20 h-20">
                  <div className="relative bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-400 p-4 rounded-full border border-rose-200 dark:border-rose-800">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-8 h-8" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
                    </svg>
                  </div>
                </div>

                <div className="space-y-2 w-full">
                  <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">Curriculum Extraction Notice</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 px-2 leading-relaxed">
                    The document could not be parsed into structured competencies. Ensure the file is an uncorrupted PDF or text document.
                  </p>
                  {generationError && (
                    <div className="bg-rose-50 dark:bg-rose-950/40 border border-rose-100 dark:border-rose-800 text-rose-800 dark:text-rose-300 text-xs p-3 rounded-lg text-left max-h-[120px] overflow-y-auto font-mono whitespace-pre-wrap leading-relaxed">
                      {generationError}
                    </div>
                  )}
                </div>

                <div className="w-full flex gap-3">
                  <button
                    type="button"
                    onClick={() => setGeneratorModalState('idle')}
                    className="flex-1 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors font-semibold text-xs py-2.5 px-4 rounded-lg active:scale-95 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => performExtraction()}
                    className="flex-1 bg-[#004A83] hover:bg-[#003762] text-white transition-colors font-semibold text-xs py-2.5 px-4 rounded-lg active:scale-95 shadow-sm cursor-pointer"
                  >
                    Retry
                  </button>
                </div>
              </>
            )}

            <p className="text-xs text-slate-400 dark:text-slate-500 italic">
              Limay SHS Lesson Planner • Processing with Gemini
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
