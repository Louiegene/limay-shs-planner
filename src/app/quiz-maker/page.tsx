'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { getModelFallbackList } from '@/lib/gemini';

interface SavedLessonPlan {
  id: string;
  lesson_title: string;
  subject_name: string;
  created_at: string;
  lesson_data: any;
}

interface TOSRow {
  competency: string;
  hours: number;
  weight: number;
  items: number;
  remembering: number;
  understanding: number;
  applying: number;
  analyzing: number;
  evaluating: number;
  creating: number;
}

export default function QuizMakerPage() {
  const [savedPlans, setSavedPlans] = useState<SavedLessonPlan[]>([]);
  const [selectedPlanId, setSelectedPlanId] = useState<string>('');
  const [selectedPlan, setSelectedPlan] = useState<any>(null);
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  
  // Scope of competencies input
  const [competenciesScope, setCompetenciesScope] = useState<string>('');

  // Quiz parameters state
  const [quizTitle, setQuizTitle] = useState<string>('First Summative Examination');
  const [quizFormat, setQuizFormat] = useState<string>('multiple_choice');
  const [quizItems, setQuizItems] = useState<number>(15);
  const [examType, setExamType] = useState<string>('summative');
  const [easyPct, setEasyPct] = useState<number>(30); // Default to less rote-memorization (HOTS alignment)
  const [mediumPct, setMediumPct] = useState<number>(40);
  const [hardPct, setHardPct] = useState<number>(30);
  const [includeTOS, setIncludeTOS] = useState<boolean>(true);
  const [includeKey, setIncludeKey] = useState<boolean>(true);
  
  // TOS Creation Modes: 'generate' | 'upload' | 'scratch'
  const [tosMode, setTosMode] = useState<'generate' | 'upload' | 'scratch'>('generate');
  const [uploadedTOSData, setUploadedTOSData] = useState<TOSRow[] | null>(null);
  const [uploadedTOSFilename, setUploadedTOSFilename] = useState<string>('');
  
  // Scratch built TOS rows state
  const [scratchTOSRows, setScratchTOSRows] = useState<TOSRow[]>([
    { competency: 'Deploy and test subnet configurations', hours: 4, weight: 50, items: 8, remembering: 1, understanding: 1, applying: 2, analyzing: 2, evaluating: 1, creating: 1 },
    { competency: 'Troubleshoot physical and data-link layers', hours: 4, weight: 50, items: 7, remembering: 0, understanding: 1, applying: 2, analyzing: 2, evaluating: 2, creating: 0 }
  ]);

  // Operational state
  const [message, setMessage] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);
  const [generating, setGenerating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [statusText, setStatusText] = useState('');
  const [generatedContent, setGeneratedContent] = useState<string>('');
  const [aikenText, setAikenText] = useState<string>('');
  const [streamedText, setStreamedText] = useState<string>('');
  const [activeModelUsed, setActiveModelUsed] = useState<string>('');
  const [activePreviewTab, setActivePreviewTab] = useState<'tos' | 'exam'>('exam');
  const [savedExams, setSavedExams] = useState<any[]>([]);
  const [selectedSavedExamId, setSelectedSavedExamId] = useState<string>('');

  // API Config State
  const [apiKey, setApiKey] = useState('');
  const [showApiKey, setShowApiKey] = useState(false);
  const [selectedModel, setSelectedModel] = useState('gemini-2.5-flash-lite');

  const isCancelledRef = useRef(false);

  // Load saved plans and API config from localStorage on mount
  useEffect(() => {
    fetchSavedPlans();
    
    // Fetch saved exams
    try {
      const exams = JSON.parse(localStorage.getItem('generated_exams') || '[]');
      setSavedExams(exams);
    } catch (e) {
      console.error('Failed to load saved exams:', e);
    }
    
    const savedKey = localStorage.getItem('gemini_api_key');
    const defaultKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY;
    if (savedKey) {
      setApiKey(savedKey);
    } else if (defaultKey && defaultKey !== 'placeholder-key') {
      setApiKey(defaultKey);
    }

    const savedModel = localStorage.getItem('gemini_model');
    if (savedModel) {
      setSelectedModel(savedModel);
    }
  }, []);

  const fetchSavedPlans = () => {
    try {
      const savedPlansStr = localStorage.getItem('drafted_lesson_plans') || '[]';
      const plans = JSON.parse(savedPlansStr);
      plans.sort((a: any, b: any) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
      setSavedPlans(plans);
    } catch (err) {
      console.error('Failed to load saved plans:', err);
    }
  };

  const handleSelectPlan = (id: string) => {
    setSelectedPlanId(id);
    if (!id) {
      setSelectedPlan(null);
      return;
    }
    const plan = savedPlans.find((p) => p.id === id);
    if (plan) {
      setSelectedPlan(plan.lesson_data);
      setQuizTitle(`Summative Test: ${plan.lesson_title || 'General Lesson'}`);
      
      // Auto-populate competencies scope
      const lc = plan.lesson_data.intentions?.curriculum_standards?.learning_competency || '';
      if (lc) {
        setCompetenciesScope(lc.replace(/\n+/g, '\n').trim());
      }
      setMessage(null);
    }
  };

  const handleDeleteExam = (examId: string) => {
    if (window.confirm('Delete Generated Exam: Are you sure you want to permanently remove this exam draft?')) {
      const updated = savedExams.filter((ex) => ex.id !== examId);
      setSavedExams(updated);
      localStorage.setItem('generated_exams', JSON.stringify(updated));
      if (selectedSavedExamId === examId) {
        setSelectedSavedExamId('');
        setGeneratedContent('');
        setAikenText('');
      }
      setMessage({ type: 'info', text: 'Exam draft permanently removed from storage.' });
    }
  };

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const base64String = (reader.result as string).split(',')[1];
        resolve(base64String);
      };
      reader.onerror = (error) => reject(error);
    });
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.name.endsWith('.pdf')) {
      setPdfFile(file);
      setSelectedPlan(null);
      setSelectedPlanId('pdf-uploaded');
      setMessage({ type: 'success', text: `Loaded PDF file: ${file.name}. Ready to generate quiz/exam.` });
      return;
    }

    if (!file.name.endsWith('.json')) {
      setMessage({ type: 'error', text: 'Please upload a valid lesson plan (.pdf or backup file).' });
      return;
    }

    try {
      setPdfFile(null);
      const text = await file.text();
      const planData = JSON.parse(text);
      if (!planData.header || !planData.session_matrix) {
        throw new Error('Invalid ILAW lesson plan format. Must contain header and session matrix.');
      }
      setSelectedPlan(planData);
      setQuizTitle(`Summative Test: ${planData.header.lesson_title || 'General Lesson'}`);
      
      const lc = planData.intentions?.curriculum_standards?.learning_competency || '';
      if (lc) {
        setCompetenciesScope(lc.replace(/\n+/g, '\n').trim());
      }
      
      setSelectedPlanId('uploaded');
      setMessage({ type: 'success', text: `Loaded uploaded lesson plan: ${planData.header.lesson_title || 'Untitled'}` });
    } catch (err: any) {
      console.error(err);
      setMessage({ type: 'error', text: `Failed to parse uploaded file: ${err.message}` });
    }
  };

  // CSV TOS Download Template
  const handleDownloadCSVTemplate = () => {
    const csvHeader = "Learning Competency,Hours Taught,Weight (%),No. of Items,Remembering,Understanding,Applying,Analyzing,Evaluating,Creating\n";
    const csvRow1 = "Troubleshoot Local Area Networks (LAN) hardware connections,4,50%,10,1,1,3,3,2,0\n";
    const csvRow2 = "Configure static routing protocols in edge routers,4,50%,10,0,1,2,3,2,2\n";
    
    const blob = new Blob([csvHeader + csvRow1 + csvRow2], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "TOS_CSV_Template.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // CSV TOS Upload Handler
  const handleTOSCSVUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadedTOSFilename(file.name);
    
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        const lines = text.split('\n').map(l => l.trim()).filter(Boolean);
        const parsedTOS: TOSRow[] = [];
        
        // Skip header at index 0
        for (let i = 1; i < lines.length; i++) {
          const cols = lines[i].split(',').map(c => c.trim().replace(/^"|"$/g, ''));
          if (cols.length >= 10) {
            parsedTOS.push({
              competency: cols[0],
              hours: parseFloat(cols[1]) || 0,
              weight: parseInt(cols[2].replace('%', '')) || 0,
              items: parseInt(cols[3]) || 0,
              remembering: parseInt(cols[4]) || 0,
              understanding: parseInt(cols[5]) || 0,
              applying: parseInt(cols[6]) || 0,
              analyzing: parseInt(cols[7]) || 0,
              evaluating: parseInt(cols[8]) || 0,
              creating: parseInt(cols[9]) || 0
            });
          }
        }
        
        if (parsedTOS.length === 0) {
          throw new Error('No valid TOS rows found. Ensure the CSV contains at least 10 columns.');
        }
        
        setUploadedTOSData(parsedTOS);
        
        // Sum items to set the quiz items length automatically
        const totalItems = parsedTOS.reduce((sum, row) => sum + row.items, 0);
        if (totalItems > 0) {
          setQuizItems(totalItems);
        }
        
        setMessage({ type: 'success', text: `Loaded TOS with ${parsedTOS.length} rows from ${file.name}. Total items: ${totalItems}` });
      } catch (err: any) {
        console.error(err);
        setMessage({ type: 'error', text: `Failed to read CSV: ${err.message}` });
        setUploadedTOSData(null);
      }
    };
    reader.readAsText(file);
  };

  // Scratch TOS row adjustments
  const handleAddScratchRow = () => {
    setScratchTOSRows([
      ...scratchTOSRows,
      { competency: '', hours: 2, weight: 0, items: 5, remembering: 1, understanding: 1, applying: 1, analyzing: 1, evaluating: 1, creating: 0 }
    ]);
  };

  const handleRemoveScratchRow = (idx: number) => {
    setScratchTOSRows(scratchTOSRows.filter((_, i) => i !== idx));
  };

  const handleUpdateScratchRow = (idx: number, field: keyof TOSRow, value: any) => {
    const updated = [...scratchTOSRows];
    updated[idx] = { ...updated[idx], [field]: value } as TOSRow;
    
    // Automatically recalculate weights if items are edited
    if (field === 'items' || field === 'remembering' || field === 'understanding' || field === 'applying' || field === 'analyzing' || field === 'evaluating' || field === 'creating') {
      const totalItems = updated.reduce((acc, row) => acc + (Number(row.items) || 0), 0);
      updated.forEach(row => {
        const rowItems = Number(row.items) || 0;
        row.weight = totalItems > 0 ? Math.round((rowItems / totalItems) * 100) : 0;
      });
      setQuizItems(totalItems);
    }
    setScratchTOSRows(updated);
  };

  // Generation call
  const handleGenerateQuiz = async () => {
    if (!selectedPlan && !pdfFile && !competenciesScope.trim()) {
      setMessage({ type: 'error', text: 'Please select a lesson plan, upload a file, or enter scope competencies first.' });
      return;
    }

    if (easyPct + mediumPct + hardPct !== 100 && tosMode === 'generate') {
      setMessage({ type: 'error', text: `Difficulty percentages must sum to exactly 100%. Currently: ${easyPct + mediumPct + hardPct}%` });
      return;
    }

    let activeApiKey = apiKey || localStorage.getItem('gemini_api_key') || process.env.NEXT_PUBLIC_GEMINI_API_KEY;
    if (activeApiKey === 'placeholder-key') activeApiKey = '';
    if (!activeApiKey) {
      setMessage({ type: 'error', text: 'Gemini API Key is missing! Please configure it on this page or in Settings first.' });
      return;
    }

    setGenerating(true);
    setProgress(15);
    setStatusText('Reviewing curriculum alignment objectives...');
    isCancelledRef.current = false;
    setGeneratedContent('');
    setAikenText('');

    try {
      let promptText = '';
      const contents: any[] = [];
      
      let tosDescriptionStr = '';
      if (includeTOS) {
        if (tosMode === 'upload' && uploadedTOSData && uploadedTOSData.length > 0) {
          let currentItem = 1;
          const tableLines = uploadedTOSData.map((row) => {
            const items = row.items;
            const placement = items > 0 ? (items === 1 ? `${currentItem}` : `${currentItem} - ${currentItem + items - 1}`) : '';
            if (items > 0) currentItem += items;
            return `| ${row.competency} | ${row.hours} | ${row.weight}% | ${row.remembering} | ${row.understanding} | ${row.applying} | ${row.analyzing} | ${row.evaluating} | ${row.creating} | ${row.items} | ${placement} |`;
          });
          tosDescriptionStr = `
            The teacher has uploaded a specific Table of Specifications (TOS). You MUST strictly follow the uploaded TOS structure below to generate the questions and render this exact table as the official Table of Specifications (TOS):
            | Learning Competency | Hours Taught | Weight (%) | Rem | Und | App | Ana | Eva | Cre | No. of Items | Item Placement |
            | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
            ${tableLines.join('\n')}
          `;
        } else if (tosMode === 'scratch' && scratchTOSRows.length > 0) {
          let currentItem = 1;
          const tableLines = scratchTOSRows.map((row) => {
            const items = row.items || (row.remembering + row.understanding + row.applying + row.analyzing + row.evaluating + row.creating);
            const placement = items > 0 ? (items === 1 ? `${currentItem}` : `${currentItem} - ${currentItem + items - 1}`) : '';
            if (items > 0) currentItem += items;
            return `| ${row.competency || 'Custom Competency'} | ${row.hours || 0} | ${(row.weight || 0).toFixed(1)}% | ${row.remembering || 0} | ${row.understanding || 0} | ${row.applying || 0} | ${row.analyzing || 0} | ${row.evaluating || 0} | ${row.creating || 0} | ${items} | ${placement} |`;
          });
          tosDescriptionStr = `
            The teacher has built a custom Table of Specifications (TOS) from scratch. You MUST strictly align the questions with the scratch TOS structure below and render this exact table as the official Table of Specifications (TOS):
            | Learning Competency | Hours Taught | Weight (%) | Rem | Und | App | Ana | Eva | Cre | No. of Items | Item Placement |
            | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
            ${tableLines.join('\n')}
          `;
        } else {
          tosDescriptionStr = `
            TOS Mode: Auto-Generate. Create a Table of Specifications (TOS) table mapping the competencies to the item count (${quizItems}) and distribute items among cognitive levels according to difficulty: Easy (Remembering/Understanding): ${easyPct}%, Medium (Applying/Analyzing): ${mediumPct}%, Hard (Evaluating/Creating): ${hardPct}%.
          `;
        }
      }

      const promptInstructions = `
        You are a highly experienced Senior High School master teacher and examination designer under the Department of Education (DepEd), division of Bataan, Philippines.
        Your task is to draft an official, classroom-ready examination paper.
        
        Exam Details:
        - Subject / Learning Area: ${selectedPlan?.header?.learning_area || 'General'}
        - Exam Title: ${quizTitle}
        - Assessment Type: ${examType.toUpperCase()}
        - Assessment Guidelines: ${
          examType === 'formative'
            ? 'This is a Formative Assessment. Focus on diagnostic questions that reveal learner misconceptions, check core understanding, and provide immediate feedback loops. Ensure the questions target micro-milestones in the competency.'
            : examType === 'summative'
            ? 'This is a Summative Exam. Focus on verifying mastery of the content standards and performance standards. Balance cognitive levels with standard DepEd distributions and highlight practical application or troubleshooting scenarios.'
            : 'This is a Term Exam (Quarterly / Midterm / Final Examination). Focus on comprehensive assessment across all sub-competencies. The questions must have strict psychometric quality, high standards of distractor plausibility, rigorous scenario-based case questions, and clear item placement mapping across the Table of Specifications (TOS) to cover all weeks of the curriculum segment.'
        }
        - Format: ${
          quizFormat === 'mixed' 
            ? 'Mixed Format (comprising Part I Multiple Choice, Part II Matching Type, Part III Identification)' 
            : quizFormat.replace('_', ' ')
        }
        - Number of Items: ${quizItems} items
        - Scope Competencies: ${competenciesScope || 'General Competencies'}
        
        ${tosDescriptionStr}
        
        CRITICAL FOCUS ON HIGHER-ORDER THINKING SKILLS (HOTS):
        - The exam must prioritize **Higher Order Thinking Skills (HOTS)** rather than rote memorization.
        - Minimize pure definition questions ("What is the definition of X?").
        - Emphasize application, analysis, evaluation, and creation.
        - Create scenario-based questions where the student must troubleshoot, analyze a code/network block, diagnose a configuration failure, compare options, or evaluate a technical architecture to arrive at the solution.
        - Distribute difficulty so that students are forced to think critically.
        
        CRITICAL EXAM CREDIBILITY & PSYCHOMETRIC QUALITY RULES:
        - **Strictly Balanced Answer Key Distribution:** The correct answer options (A, B, C, D) MUST be distributed equally and randomly across all test items (e.g., for a 20-item test, produce exactly ~5 As, ~5 Bs, ~5 Cs, and ~5 Ds). Do NOT cluster answers or bias the answer key toward B or C.
        - **Prevent Easy-to-Guess Answers & Option Homogeneity:**
          - The correct option MUST NOT be noticeably longer, more detailed, or more complex than the distractors. Test-wise students immediately pick long options. Ensure all 4 choices (A, B, C, D) are of similar length, grammar, and detail level.
          - Distractors must be highly plausible, logical, and target realistic student misconceptions. Avoid obviously wrong options.
          - No stem clues across questions.
        
        Structure your output PRECISELY following this Document Design Blueprint layout structure:
        
        # REPUBLIC OF THE PHILIPPINES
        ## DEPARTMENT OF EDUCATION
        ### REGION III – CENTRAL LUZON | SCHOOLS DIVISION OF BATAAN
        ### LIMAY SENIOR HIGH SCHOOL
        #### ${quizTitle.toUpperCase()}

        ---

        | Student Name: ___________________________ | Grade & Section: ________________________ |
        | Date: ___________________________________ | Score: __________________________________ |

        **General Directions:** Read each question carefully. Write the letter of the correct answer on the response gutter line provided before each question number. Avoid erasures.

        ---

        ${includeTOS ? `
        ## TABLE OF SPECIFICATIONS (TOS)

        Render a markdown table mapping the competencies strictly using this exact 11-column DepEd blueprint:
        | Learning Competency | Hours Taught | Weight (%) | Rem | Und | App | Ana | Eva | Cre | No. of Items | Item Placement |
        | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
        | [Competency 1 description] | 4 | 20.00% | 1 | 1 | 1 | 1 | 0 | 0 | 4 | 1, 4, 7, 12 |
        | [Competency 2 description] | 4 | 20.00% | 1 | 1 | 1 | 1 | 0 | 0 | 4 | 2, 5, 8, 11 |
        | **TOTAL** | **20** | **100%** | **4** | **4** | **4** | **4** | **2** | **2** | **${quizItems}** | **1 - ${quizItems}** |

        CRITICAL TOS ITEM PLACEMENT RULES:
        1. **Scattered & Realistic Distribution**: Do NOT use plain sequential blocks (like 1-4, 5-8). Instead, distribute the question item numbers in a scattered, realistic order across competencies (e.g. "1, 4, 7, 12" for Competency 1; "2, 5, 8, 11" for Competency 2; "3, 6, 9, 10, 13" for Competency 3).
        2. **Strict Question Synchronization**: The item placement numbers listed in the TOS table MUST match the exact question numbers created in the Questions Section! If Item Placement for a competency lists "1, 4, 7", then Question 1, Question 4, and Question 7 in the test paper MUST directly assess that specific competency.

        ---
        ` : ''}

        ## QUESTIONS SECTION

        Numbered sequentially from 1 to ${quizItems}. Preface EVERY question stem with an explicit response gutter hook \`___\`:
        ### ___ 1. Question Stem Text
        *   A. Option Variant Alpha
        *   B. Option Variant Beta
        *   C. Option Variant Gamma
        *   D. Option Variant Delta

        CRITICAL MONOSPACED ENCAPSULATION RULE:
        - For all source code syntax, HTML tags (e.g., \`<table>\`, \`<thead>\`, \`<video>\`, \`<a>\`), CSS selectors (\`#main-header\`, \`color: red;\`), attributes (\`colspan="2"\`), network commands (\`ping\`, \`ipconfig\`), or technical code variables, you MUST enclose them in monospaced inline backticks (\`code\`) or multi-line fenced code blocks (\`\`\`html or \`\`\`css or \`\`\`js).

        ${includeKey ? `
        ---

        ## ANSWER KEY & RATIONALE MATRIX

        Render a Markdown table mapping every item with its correct key and pedagogical rationale:
        | Item | Correct Key | Pedagogical Objective & Technical Rationale |
        | :---: | :---: | :--- |
        | 1 | A | [Pedagogical objective and technical rationale explaining why A is correct and addressing misconceptions.] |
        ` : ''}

        5. LMS INTEGRATION (AIKEN FORMAT):
           - At the absolute bottom of the output, insert a dedicated block enclosed precisely between \`---AIKEN_START---\` and \`---AIKEN_END---\`.
           - Inside this block, output ONLY the multiple-choice questions in strict Aiken format:
             Question stem on a single line.
             A. Option 1
             B. Option 2
             C. Option 3
             D. Option 4
             ANSWER: [Correct Letter]
           - Use a single blank line between questions. No matching type or identification in this block.
      `;

      if (pdfFile) {
        setProgress(25);
        setStatusText('Reading uploaded PDF contents...');
        const pdfBase64 = await fileToBase64(pdfFile);
        contents.push({
          inlineData: {
            data: pdfBase64,
            mimeType: 'application/pdf'
          }
        });
        
        promptText = `
          Attached is the ILAW Daily Lesson Plan PDF.
          
          Task:
          ${promptInstructions}
          
          Formatting Rule:
          - Do not wrap the entire output in a markdown block code (e.g. \`\`\`markdown ... \`\`\`). Write the raw markdown directly.
        `;
      } else if (selectedPlan) {
        promptText = `
          Attached is the ILAW Daily Lesson Plan details:
          
          Subject: ${selectedPlan.header?.learning_area || 'General'}
          Lesson Title: ${selectedPlan.header?.lesson_title || 'General Lesson'}
          Grade Level: ${selectedPlan.header?.grade_level_section || 'SHS'}
          Learning Competency: ${selectedPlan.intentions?.curriculum_standards?.learning_competency || 'DepEd competencies.'}
          
          Task:
          ${promptInstructions}
          
          Formatting Rule:
          - Do not wrap the entire output in a markdown block code (e.g. \`\`\`markdown ... \`\`\`). Write the raw markdown directly.
        `;
      } else {
        promptText = `
          No document uploaded. Use the scope competencies text input.
          
          Task:
          ${promptInstructions}
          
          Formatting Rule:
          - Do not wrap the entire output in a markdown block code (e.g. \`\`\`markdown ... \`\`\`). Write the raw markdown directly.
        `;
      }

      contents.unshift(promptText);

      if (isCancelledRef.current) return;
      setProgress(30);
      setStatusText('Initializing Gemini AI...');

      const genAI = new GoogleGenerativeAI(activeApiKey);
      const activeModelName = selectedModel || localStorage.getItem('gemini_model') || 'gemini-2.5-flash';
      const modelsToTry = getModelFallbackList(activeModelName);

      let responseText = '';
      let success = false;
      let errorMsg = '';

      for (let i = 0; i < modelsToTry.length; i++) {
        const currentModel = modelsToTry[i];
        if (isCancelledRef.current) return;

        setActiveModelUsed(currentModel);
        setProgress(35 + i * 5);
        setStatusText(`Connecting to model ${currentModel}...`);

        try {
          const model = genAI.getGenerativeModel({ model: currentModel });
          const resultStream = await model.generateContentStream(contents);
          
          let localAccumulated = '';
          setStreamedText('');
          
          for await (const chunk of resultStream.stream) {
            if (isCancelledRef.current) {
              break;
            }
            const text = chunk.text();
            localAccumulated += text;
            setStreamedText(localAccumulated);
            
            setProgress((prev) => {
              if (prev >= 95) return 95;
              return prev + 1;
            });
            setStatusText(`Streaming questions... (${localAccumulated.length} characters generated)`);
          }

          if (isCancelledRef.current) return;

          responseText = localAccumulated;
          if (!responseText) {
            throw new Error('Empty stream response received.');
          }

          success = true;
          break;
        } catch (err: any) {
          console.warn(`Generation failed using model ${currentModel}:`, err);
          errorMsg = err.message || err;
        }
      }

      if (!success) {
        throw new Error(`All models failed to generate content. Last error: ${errorMsg}`);
      }

      if (isCancelledRef.current) return;
      setProgress(98);
      setStatusText('Finalizing exam format & extracting LMS exports...');
      
      let mainExamContent = responseText;
      let extractedAiken = '';

      const aikenMatch = responseText.match(/---AIKEN_START---([\s\S]*?)---AIKEN_END---/);
      if (aikenMatch) {
        extractedAiken = aikenMatch[1].trim();
        mainExamContent = responseText.replace(/---AIKEN_START---[\s\S]*?---AIKEN_END---/, '').trim();
      }

      setGeneratedContent(mainExamContent);
      setAikenText(extractedAiken);
      setProgress(100);
      setMessage({ type: 'success', text: `Successfully generated ${quizItems}-item exam: ${quizTitle}!` });

      // Save newly generated exam to localStorage for retrieval
      try {
        const newExam = {
          id: 'exam_' + Date.now(),
          title: quizTitle || 'Untitled Exam',
          subject: selectedPlan?.header?.learning_area || 'General Area',
          items: quizItems,
          content: mainExamContent,
          aiken: extractedAiken,
          created_at: new Date().toISOString()
        };
        const savedExamsStr = localStorage.getItem('generated_exams') || '[]';
        const currentExams = JSON.parse(savedExamsStr);
        const updatedExams = [newExam, ...currentExams];
        setSavedExams(updatedExams);
        localStorage.setItem('generated_exams', JSON.stringify(updatedExams));
      } catch (err) {
        console.error('Failed to save exam to browser:', err);
      }
    } catch (err: any) {
      console.error(err);
      setMessage({ type: 'error', text: `Generation failed: ${err.message || err}` });
    } finally {
      setGenerating(false);
    }
  };

  const handlePrint = () => {
    if (!generatedContent) return;
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert('Pop-up blocked! Please allow pop-ups for this website to print.');
      return;
    }

    const isPrintingTOS = activePreviewTab === 'tos';
    const paperSizeCss = isPrintingTOS ? 'size: 13in 8.5in;' : 'size: 8.5in 13in;';
    const parsed = splitTOSAndExam(generatedContent);
    const contentToPrint = isPrintingTOS ? parsed.tos : parsed.exam;
    const htmlContent = parseMarkdownToHtml(contentToPrint || generatedContent);

    // Capture stylesheet links
    let stylesHtml = '';
    const styleElements = document.querySelectorAll('style, link[rel="stylesheet"]');
    styleElements.forEach(el => {
      stylesHtml += el.outerHTML;
    });

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>${quizTitle || 'Exam'}${isPrintingTOS ? ' - TOS' : ''}</title>
          ${stylesHtml}
          <style>
            @page {
              ${paperSizeCss}
              margin: 0.4in;
            }
            @media print {
              body {
                background: white !important;
                color: black !important;
                padding: 0 !important;
                margin: 0 !important;
                font-family: 'Segoe UI', Arial, sans-serif;
                font-size: 10pt;
                line-height: 1.35;
              }
              .paper {
                background-color: white !important;
                padding: 0 !important;
                margin: 0 !important;
                border: none !important;
                box-shadow: none !important;
                max-width: 100% !important;
                width: 100% !important;
              }
              .no-print {
                display: none !important;
              }
              .section-divider {
                border-top: 1px solid #94a3b8 !important;
                margin: 12px 0 !important;
              }
              h1, h2, h3, h4, .print-title, .print-section, .print-subtitle {
                break-after: avoid !important;
                page-break-after: avoid !important;
              }
              tr, table, .print-table, .tos-matrix-table {
                break-inside: avoid !important;
                page-break-inside: avoid !important;
              }
              .question-block, .option-item {
                break-inside: avoid !important;
                page-break-inside: avoid !important;
              }
              .page-break-forced {
                break-before: page !important;
                page-break-before: always !important;
                margin-top: 15px !important;
              }
            }
            body {
              background-color: #f8fafc;
              margin: 0;
              padding: 30px;
              font-family: 'Segoe UI', Arial, sans-serif;
            }
            .paper {
              background-color: white;
              padding: 40px;
              border: 1px solid #cbd5e1;
              box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
              max-width: 800px;
              margin: 0 auto;
            }
            .print-title {
              font-size: 13pt;
              font-weight: 900;
              text-align: center;
              margin-top: 10px;
              margin-bottom: 2px;
              text-transform: uppercase;
              color: #0f172a;
            }
            .print-section {
              font-size: 11pt;
              font-weight: bold;
              border-bottom: 2px solid #0f172a;
              padding-bottom: 4px;
              margin-top: 20px;
              margin-bottom: 10px;
              text-transform: uppercase;
              color: #0f172a;
              break-after: avoid;
              page-break-after: avoid;
            }
            .print-subtitle {
              font-size: 10pt;
              font-weight: bold;
              margin-top: 12px;
              margin-bottom: 4px;
              color: #1e293b;
              break-after: avoid;
              page-break-after: avoid;
            }
            .print-subsubtitle {
              font-size: 9.5pt;
              font-weight: bold;
              margin-top: 8px;
              margin-bottom: 2px;
              break-after: avoid;
              page-break-after: avoid;
            }
            .print-p {
              margin: 0 0 6px 0;
              line-height: 1.4;
              font-size: 10pt;
            }
            .question-block {
              break-inside: avoid;
              page-break-inside: avoid;
              margin-bottom: 12px;
            }
            .section-divider {
              border: none;
              border-top: 1px solid #cbd5e1;
              margin: 14px 0;
            }
            .page-break-forced {
              break-before: page;
              page-break-before: always;
              margin-top: 20px;
            }
            .print-table {
              width: 100%;
              border-collapse: collapse;
              margin: 15px 0;
              font-size: 9.5pt;
              break-inside: avoid;
              page-break-inside: avoid;
            }
            .print-th {
              background-color: #f1f5f9;
              color: #0f172a;
              font-weight: bold;
              border: 1px solid #4a5568;
              padding: 6px;
              text-align: center;
            }
            .print-td {
              border: 1px solid #cbd5e1;
              padding: 6px;
            }
            .toolbar {
              position: sticky;
              top: 0;
              background-color: #065f46;
              color: white;
              padding: 12px 24px;
              display: flex;
              justify-content: space-between;
              align-items: center;
              box-shadow: 0 2px 4px rgba(0,0,0,0.1);
              z-index: 1000;
              max-width: 800px;
              margin: 0 auto 15px auto;
              border-radius: 8px;
            }
            .print-btn {
              background-color: white;
              color: #065f46;
              border: none;
              padding: 8px 16px;
              border-radius: 6px;
              font-weight: bold;
              font-size: 12px;
              cursor: pointer;
              box-shadow: 0 1px 3px rgba(0,0,0,0.1);
            }
          </style>
        </head>
        <body>
          <div class="toolbar no-print">
            <div>
              <p style="margin:0; font-weight:bold; font-size:14px; text-transform:uppercase;">Quiz/Exam Paper Preview</p>
              <p style="margin:2px 0 0 0; font-size:10px; color:#a7f3d0;">DepEd Limay SHS Portrait Format</p>
            </div>
            <button onclick="window.print()" class="print-btn">Print Exam Document</button>
          </div>
          <div class="paper">
            ${htmlContent}
          </div>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  const handleCopyText = (text: string) => {
    navigator.clipboard.writeText(text);
    setMessage({ type: 'info', text: 'Exam content copied to clipboard!' });
    setTimeout(() => setMessage(null), 3500);
  };

  const handleDownloadAiken = () => {
    if (!aikenText) return;
    const blob = new Blob([aikenText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${quizTitle.replace(/\s+/g, '_')}_aiken.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setMessage({ type: 'success', text: 'Aiken text exported and downloaded!' });
    setTimeout(() => setMessage(null), 3000);
  };

  const saveSettings = () => {
    localStorage.setItem('gemini_api_key', apiKey);
    localStorage.setItem('gemini_model', selectedModel);
    setMessage({ type: 'success', text: 'API settings saved to browser locally!' });
    setTimeout(() => setMessage(null), 3000);
  };

  const { tos, exam } = splitTOSAndExam(generatedContent);
  const showTOSOption = includeTOS && tos.trim().length > 0;
  const isTOSActive = activePreviewTab === 'tos' && showTOSOption;
  const contentToDisplay = isTOSActive ? tos : exam;

  return (
    <div className="w-full flex-1 flex flex-col justify-between">
      <main className="max-w-[1600px] w-full mx-auto px-4 sm:px-6 py-8 space-y-6 flex-1">
        <header className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                <Link href="/dashboard" className="hover:text-[#004A83] dark:hover:text-sky-400">Dashboard</Link>
                <span>/</span>
                <span className="text-[#004A83] dark:text-sky-400">Assessment Maker</span>
              </div>
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                Summative Assessment & Table of Specifications (TOS) Construction
              </h1>
            </div>
            <div className="flex items-center gap-2">
              <span className="bg-blue-50 dark:bg-slate-800 text-[#004A83] dark:text-sky-300 text-xs font-bold px-2.5 py-1 rounded-md border border-blue-100 dark:border-slate-700">
                Bloom&apos;s Taxonomy
              </span>
              <span className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-semibold px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700">
                Periodic Assessment Standard
              </span>
            </div>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed mt-3">
            Construct summative examinations, periodic quarterly tests, and automated Table of Specifications (TOS) matching your lesson plan competencies and cognitive level distributions.
          </p>
        </header>
        {message && (
          <div className={`max-w-4xl mx-auto p-4 rounded-xl border flex items-center justify-between shadow-sm text-xs font-semibold transition-all ${
            message.type === 'success' ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300' :
            message.type === 'error' ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-300' :
            'bg-blue-50 dark:bg-slate-800 border-blue-200 dark:border-slate-700 text-blue-800 dark:text-slate-200'
          }`}>
            <span>{message.text}</span>
            <button 
              onClick={() => setMessage(null)} 
              className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 rounded transition-colors"
              title="Dismiss notification"
              aria-label="Dismiss notification"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
              <h3 className="text-xs font-semibold text-slate-800 dark:text-slate-200 uppercase tracking-wider border-b border-slate-200 dark:border-slate-800 pb-2">
                Select Content Source
              </h3>
              
              <div className="space-y-4 text-xs">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase mb-1">Saved Lesson Plans</label>
                  <select
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg py-2 px-3 focus:outline-none focus:ring-2 focus:ring-[#004A83] dark:focus:ring-blue-500 focus:border-transparent font-semibold text-xs text-slate-800 dark:text-slate-200"
                    value={selectedPlanId}
                    onChange={(e) => handleSelectPlan(e.target.value)}
                  >
                    <option value="">-- Choose generated plan --</option>
                    {savedPlans.map((plan) => (
                      <option key={plan.id} value={plan.id}>
                        [{plan.subject_name}] {plan.lesson_title}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="relative flex py-1 items-center">
                  <div className="flex-grow border-t border-slate-200 dark:border-slate-700"></div>
                  <span className="flex-shrink mx-2 text-xs text-slate-400 dark:text-slate-500 font-semibold">OR UPLOAD</span>
                  <div className="flex-grow border-t border-slate-200 dark:border-slate-700"></div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase mb-1">Upload Lesson Plan (PDF or File)</label>
                  <input
                    type="file"
                    accept=".pdf,.json"
                    className="w-full border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 rounded-lg py-2 px-3 focus:outline-none focus:ring-2 focus:ring-[#004A83] dark:focus:ring-blue-500 focus:border-transparent bg-slate-50 dark:bg-slate-800 text-xs file:mr-3 file:py-1 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-[#004A83]/10 dark:file:bg-sky-500/20 file:text-[#004A83] dark:file:text-sky-300 hover:file:bg-[#004A83]/20 dark:hover:file:bg-sky-500/30 cursor-pointer"
                    onChange={handleFileUpload}
                  />
                  <span className="text-xs text-slate-400 dark:text-slate-500 mt-1 block font-normal">Upload standard ILAW Lesson Plan file or PDF document</span>
                </div>
              </div>
            </div>
            {savedExams.length > 0 && (
              <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                <h3 className="text-xs font-semibold text-slate-800 dark:text-slate-200 uppercase tracking-wider border-b border-slate-200 dark:border-slate-800 pb-2">
                  Retrieve Saved Exams
                </h3>
                
                <div className="space-y-2 text-xs">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase mb-1">Select Drafted Exam</label>
                  <div className="flex items-center gap-2">
                    <select
                      className="flex-1 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg py-2 px-3 focus:outline-none focus:ring-2 focus:ring-[#004A83] dark:focus:ring-blue-500 focus:border-transparent font-semibold text-xs text-slate-800 dark:text-slate-200"
                      value={selectedSavedExamId}
                      onChange={(e) => {
                        const selectedId = e.target.value;
                        setSelectedSavedExamId(selectedId);
                        if (!selectedId) return;
                        const found = savedExams.find(ex => ex.id === selectedId);
                        if (found) {
                          setGeneratedContent(found.content);
                          setAikenText(found.aiken);
                          setQuizTitle(found.title);
                          setQuizItems(found.items);
                          setMessage({ type: 'success', text: `Retrieved saved exam: ${found.title}` });
                        }
                      }}
                    >
                      <option value="">-- Choose saved exam --</option>
                      {savedExams.map((ex) => (
                        <option key={ex.id} value={ex.id}>
                          [{ex.subject}] {ex.title} ({ex.items} items)
                        </option>
                      ))}
                    </select>
                    {selectedSavedExamId && (
                      <button
                        type="button"
                        onClick={() => handleDeleteExam(selectedSavedExamId)}
                        className="p-2 text-rose-600 hover:text-rose-800 dark:text-rose-400 dark:hover:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/40 border border-rose-200 dark:border-rose-900/50 rounded-lg transition-colors cursor-pointer"
                        title="Delete Generated Exam"
                        aria-label="Delete Generated Exam"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4" aria-hidden="true">
                          <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
                        </svg>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
              <h3 className="text-xs font-semibold text-slate-800 dark:text-slate-200 uppercase tracking-wider border-b border-slate-200 dark:border-slate-800 pb-2">
                Competency Scope
              </h3>
              
              <div className="space-y-2 text-xs">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase mb-1">Target Learning Competencies</label>
                <textarea
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg py-2.5 px-3 focus:outline-none focus:ring-2 focus:ring-[#004A83] dark:focus:ring-blue-500 focus:border-transparent font-medium text-xs h-28 leading-normal text-slate-800 dark:text-slate-200"
                  value={competenciesScope}
                  onChange={(e) => setCompetenciesScope(e.target.value)}
                  placeholder="Paste the DepEd learning competencies / curriculum codes here. (One per line if multiple)..."
                />
                <span className="text-xs text-slate-400 dark:text-slate-500 block font-normal leading-normal">
                  Define the exact scope that will be tested. Automatically filled if a lesson plan is loaded.
                </span>
              </div>
            </div>
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
              <h3 className="text-xs font-semibold text-slate-800 dark:text-slate-200 uppercase tracking-wider border-b border-slate-200 dark:border-slate-800 pb-2">
                Table of Specifications (TOS) Settings
              </h3>
              
              <div className="space-y-4 text-xs font-semibold">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase mb-1">TOS Mode</label>
                  <select
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg py-2 px-3 focus:outline-none focus:ring-2 focus:ring-[#004A83] dark:focus:ring-blue-500 focus:border-transparent font-semibold text-[#004A83] dark:text-sky-400 text-xs"
                    value={tosMode}
                    onChange={(e) => {
                      const mode = e.target.value as any;
                      setTosMode(mode);
                      if (mode !== 'generate') {
                        setIncludeTOS(true);
                      }
                    }}
                  >
                    <option value="generate">Auto-Generate TOS via AI</option>
                    <option value="upload">Upload Custom TOS (CSV)</option>
                    <option value="scratch">Build Custom TOS (Grid)</option>
                  </select>
                </div>

                {tosMode === 'upload' && (
                  <div className="border border-slate-200 dark:border-slate-700 p-3.5 rounded-xl bg-slate-50/50 dark:bg-slate-800/50 space-y-3">
                    <div className="flex justify-between items-center border-b border-slate-200 dark:border-slate-700 pb-1.5">
                      <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase">TOS CSV File</span>
                      <button
                        type="button"
                        onClick={handleDownloadCSVTemplate}
                        className="text-[#004A83] dark:text-sky-400 hover:text-[#003762] dark:hover:text-sky-300 text-xs font-semibold underline"
                      >
                        Download CSV Template
                      </button>
                    </div>
                    
                    <input
                      type="file"
                      accept=".csv"
                      className="w-full text-xs text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 p-1.5"
                      onChange={handleTOSCSVUpload}
                    />
                    
                    {uploadedTOSFilename && (
                      <div className="text-xs text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-2 rounded-lg">
                        <strong>Loaded File:</strong> {uploadedTOSFilename}
                        {uploadedTOSData && (
                          <div className="text-xs text-emerald-700 dark:text-emerald-400 mt-1 font-semibold">
                            ✓ {uploadedTOSData.length} competencies registered
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {tosMode === 'scratch' && (
                  <div className="border border-slate-200 dark:border-slate-700 p-3.5 rounded-xl bg-slate-50/50 dark:bg-slate-800/50 space-y-3 overflow-hidden">
                    <div className="flex justify-between items-center border-b border-slate-200 dark:border-slate-700 pb-1.5">
                      <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase">Scratch Grid Rows</span>
                      <button
                        type="button"
                        onClick={handleAddScratchRow}
                        className="bg-blue-50 dark:bg-slate-800 hover:bg-blue-100 dark:hover:bg-slate-700 text-[#004A83] dark:text-slate-200 px-2.5 py-1 rounded text-xs font-semibold border border-blue-200 dark:border-slate-700 shadow-sm cursor-pointer"
                      >
                        + Add Row
                      </button>
                    </div>

                    <div className="overflow-x-auto w-full max-h-[250px]">
                      <table className="min-w-[600px] text-xs text-left border-collapse">
                        <thead>
                          <tr className="bg-slate-100 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 font-semibold text-slate-700 dark:text-slate-300">
                            <th className="p-1 w-[40%]">Competency</th>
                            <th className="p-1 text-center w-[10%]">Hours</th>
                            <th className="p-1 text-center w-[10%]">Items</th>
                            <th className="p-1 text-center w-[7%]">Rem</th>
                            <th className="p-1 text-center w-[7%]">Und</th>
                            <th className="p-1 text-center w-[7%]">App</th>
                            <th className="p-1 text-center w-[7%]">Ana</th>
                            <th className="p-1 text-center w-[7%]">Eva</th>
                            <th className="p-1 text-center w-[7%]">Cre</th>
                            <th className="p-1 text-center w-[5%]"></th>
                          </tr>
                        </thead>
                        <tbody>
                          {scratchTOSRows.map((row, idx) => (
                            <tr key={idx} className="border-b border-slate-100 dark:border-slate-800 hover:bg-white/60 dark:hover:bg-slate-800/60">
                              <td className="p-1">
                                <input
                                  type="text"
                                  className="w-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-1 rounded font-medium text-xs text-slate-800 dark:text-slate-200"
                                  value={row.competency}
                                  onChange={(e) => handleUpdateScratchRow(idx, 'competency', e.target.value)}
                                  placeholder="e.g. Subnet networks"
                                />
                              </td>
                              <td className="p-1">
                                <input
                                  type="number"
                                  className="w-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-1 rounded text-center text-xs text-slate-800 dark:text-slate-200"
                                  value={row.hours}
                                  onChange={(e) => handleUpdateScratchRow(idx, 'hours', parseFloat(e.target.value) || 0)}
                                />
                              </td>
                              <td className="p-1">
                                <input
                                  type="number"
                                  className="w-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-1 rounded text-center text-xs font-semibold text-slate-800 dark:text-slate-200"
                                  value={row.items}
                                  onChange={(e) => handleUpdateScratchRow(idx, 'items', parseInt(e.target.value) || 0)}
                                />
                              </td>
                              <td className="p-1">
                                <input
                                  type="number"
                                  className="w-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-1 rounded text-center text-xs text-slate-800 dark:text-slate-200"
                                  value={row.remembering}
                                  onChange={(e) => handleUpdateScratchRow(idx, 'remembering', parseInt(e.target.value) || 0)}
                                />
                              </td>
                              <td className="p-1">
                                <input
                                  type="number"
                                  className="w-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-1 rounded text-center text-xs text-slate-800 dark:text-slate-200"
                                  value={row.understanding}
                                  onChange={(e) => handleUpdateScratchRow(idx, 'understanding', parseInt(e.target.value) || 0)}
                                />
                              </td>
                              <td className="p-1">
                                <input
                                  type="number"
                                  className="w-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-1 rounded text-center text-xs text-slate-800 dark:text-slate-200"
                                  value={row.applying}
                                  onChange={(e) => handleUpdateScratchRow(idx, 'applying', parseInt(e.target.value) || 0)}
                                />
                              </td>
                              <td className="p-1">
                                <input
                                  type="number"
                                  className="w-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-1 rounded text-center text-xs text-slate-800 dark:text-slate-200"
                                  value={row.analyzing}
                                  onChange={(e) => handleUpdateScratchRow(idx, 'analyzing', parseInt(e.target.value) || 0)}
                                />
                              </td>
                              <td className="p-1">
                                <input
                                  type="number"
                                  className="w-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-1 rounded text-center text-xs text-slate-800 dark:text-slate-200"
                                  value={row.evaluating}
                                  onChange={(e) => handleUpdateScratchRow(idx, 'evaluating', parseInt(e.target.value) || 0)}
                                />
                              </td>
                              <td className="p-1">
                                <input
                                  type="number"
                                  className="w-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-1 rounded text-center text-xs text-slate-800 dark:text-slate-200"
                                  value={row.creating}
                                  onChange={(e) => handleUpdateScratchRow(idx, 'creating', parseInt(e.target.value) || 0)}
                                />
                              </td>
                              <td className="p-1 text-center">
                                <button
                                  type="button"
                                  onClick={() => handleRemoveScratchRow(idx)}
                                  className="text-rose-600 hover:text-rose-800 dark:text-rose-400 dark:hover:text-rose-300 p-1 rounded hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors cursor-pointer"
                                  title="Delete Competency Row"
                                  aria-label="Delete Competency Row"
                                >
                                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-3.5 h-3.5" aria-hidden="true">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                                  </svg>
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            </div>
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
              <h3 className="text-xs font-semibold text-slate-800 dark:text-slate-200 uppercase tracking-wider border-b border-slate-200 dark:border-slate-800 pb-2">
                Exam Configuration
              </h3>
              
              <div className="space-y-4 text-xs font-semibold">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase mb-1">Exam Title</label>
                  <input
                    type="text"
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg py-2 px-3 focus:outline-none focus:ring-2 focus:ring-[#004A83] dark:focus:ring-blue-500 focus:border-transparent font-semibold text-xs text-slate-800 dark:text-slate-200"
                    value={quizTitle}
                    onChange={(e) => setQuizTitle(e.target.value)}
                    placeholder="First Summative Examination"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase mb-1">Quiz Format</label>
                    <select
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg py-2 px-3 focus:outline-none focus:ring-2 focus:ring-[#004A83] dark:focus:ring-blue-500 focus:border-transparent font-semibold text-xs text-slate-800 dark:text-slate-200"
                      value={quizFormat}
                      onChange={(e) => setQuizFormat(e.target.value)}
                    >
                      <option value="multiple_choice">Multiple Choice</option>
                      <option value="true_false">True or False</option>
                      <option value="identification">Identification</option>
                      <option value="matching_type">Matching Type</option>
                      <option value="mixed">Mixed (Proportionate)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase mb-1">No. of Items</label>
                    <select
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg py-2 px-3 focus:outline-none focus:ring-2 focus:ring-[#004A83] dark:focus:ring-blue-500 focus:border-transparent font-semibold text-slate-800 dark:text-slate-200 text-xs"
                      value={quizItems}
                      onChange={(e) => setQuizItems(Number(e.target.value))}
                      disabled={tosMode === 'scratch' || (tosMode === 'upload' && uploadedTOSData !== null)}
                    >
                      <option value="5">5 items</option>
                      <option value="10">10 items</option>
                      <option value="15">15 items</option>
                      <option value="20">20 items</option>
                      <option value="25">25 items</option>
                      <option value="30">30 items</option>
                      <option value="40">40 items</option>
                      <option value="50">50 items</option>
                      <option value="60">60 items</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase mb-1">Assessment Type</label>
                  <select
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg py-2 px-3 focus:outline-none focus:ring-2 focus:ring-[#004A83] dark:focus:ring-blue-500 focus:border-transparent font-semibold text-slate-800 dark:text-slate-200 text-xs"
                    value={examType}
                    onChange={(e) => {
                      const val = e.target.value;
                      setExamType(val);
                      if (val === 'formative') {
                        setQuizTitle('Formative Assessment Checkpoint');
                      } else if (val === 'summative') {
                        setQuizTitle('Summative Examination');
                      } else if (val === 'term') {
                        setQuizTitle('Quarterly Examination');
                      }
                    }}
                  >
                    <option value="formative">Formative Assessment</option>
                    <option value="summative">Summative Exam</option>
                    <option value="term">Term Exam</option>
                  </select>
                </div>

                {tosMode === 'generate' && (
                  <div className="border border-slate-200 dark:border-slate-700 p-3 rounded-xl space-y-3 bg-slate-50/50 dark:bg-slate-800/50">
                    <div className="flex justify-between items-center">
                      <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase">DepEd Cognitive Dimensions</span>
                      <span className="text-xs bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 font-semibold py-0.5 px-2 rounded tracking-wide uppercase">
                        HOTS Oriented
                      </span>
                    </div>
                    
                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <label className="block text-xs text-slate-600 dark:text-slate-400 font-semibold mb-0.5" title="Remembering/Understanding">Easy (%)</label>
                        <input
                          type="number"
                          className="w-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 rounded-lg p-1.5 focus:outline-none focus:ring-2 focus:ring-[#004A83] dark:focus:ring-blue-500 focus:border-transparent text-center font-semibold text-xs text-slate-800 dark:text-slate-200"
                          value={easyPct}
                          onChange={(e) => setEasyPct(Number(e.target.value))}
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-slate-600 dark:text-slate-400 font-semibold mb-0.5" title="Applying/Analyzing">Medium (%)</label>
                        <input
                          type="number"
                          className="w-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 rounded-lg p-1.5 focus:outline-none focus:ring-2 focus:ring-[#004A83] dark:focus:ring-blue-500 focus:border-transparent text-center font-semibold text-xs text-slate-800 dark:text-slate-200"
                          value={mediumPct}
                          onChange={(e) => setMediumPct(Number(e.target.value))}
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-slate-600 dark:text-slate-400 font-semibold mb-0.5" title="Evaluating/Creating">Hard (%)</label>
                        <input
                          type="number"
                          className="w-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 rounded-lg p-1.5 focus:outline-none focus:ring-2 focus:ring-[#004A83] dark:focus:ring-blue-500 focus:border-transparent text-center font-semibold text-xs text-slate-800 dark:text-slate-200"
                          value={hardPct}
                          onChange={(e) => setHardPct(Number(e.target.value))}
                        />
                      </div>
                    </div>
                    
                    <div className="text-xs text-center font-semibold text-slate-600 dark:text-slate-400">
                      Total Sum: <span className={easyPct + mediumPct + hardPct === 100 ? 'text-emerald-700 dark:text-emerald-400 font-bold' : 'text-rose-600 dark:text-rose-400 font-bold'}>
                        {easyPct + mediumPct + hardPct}%
                      </span> (must be exactly 100%)
                    </div>
                  </div>
                )}

                <div className="space-y-2 pt-1 font-semibold text-slate-700 dark:text-slate-300">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      className="rounded border-slate-300 dark:border-slate-700 text-[#004A83] focus:ring-[#004A83] h-4 w-4"
                      checked={includeTOS}
                      onChange={(e) => setIncludeTOS(e.target.checked)}
                    />
                    <span>Include Table of Specifications (TOS)</span>
                  </label>
                  
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      className="rounded border-slate-300 dark:border-slate-700 text-[#004A83] focus:ring-[#004A83] h-4 w-4"
                      checked={includeKey}
                      onChange={(e) => setIncludeKey(e.target.checked)}
                    />
                    <span>Include Answer Key & Rationales</span>
                  </label>
                </div>

                <button
                  type="button"
                  disabled={generating}
                  onClick={handleGenerateQuiz}
                  className="w-full bg-[#004A83] hover:bg-[#003762] text-white font-semibold py-2.5 px-4 rounded-lg shadow-sm transition-colors active:scale-95 disabled:bg-slate-300 dark:disabled:bg-slate-800 cursor-pointer flex items-center justify-center gap-2 text-sm"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
                  </svg>
                  {generating ? 'Generating Summative Exam...' : 'Generate Summative Exam'}
                </button>
              </div>
            </div>
          </div>
          <div className="lg:col-span-2 space-y-6">


            {!generating && !generatedContent && (
              <div className="bg-white dark:bg-slate-900 rounded-2xl p-16 border-2 border-dashed border-slate-200 dark:border-slate-800 shadow-sm flex flex-col items-center justify-center text-center space-y-4 min-h-[500px]">
                <div className="bg-blue-50 dark:bg-slate-800 p-4 rounded-2xl shadow-xs text-[#004A83] dark:text-sky-400">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-10 h-10" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 0 0 2.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 0 0-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 0 0 .75-.75 2.25 2.25 0 0 0-.1-.664m-5.8 0A2.251 2.251 0 0 1 13.5 2.25H15c1.03 0 1.9.693 2.166 1.638m-7.332 0A2.25 2.25 0 0 0 5.25 6v13.5A2.25 2.25 0 0 0 7.5 21.75h9a2.25 2.25 0 0 0 2.25-2.25V6.75m-11.25 0h.008v.008H6.75V6.75Z" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-base font-semibold text-slate-800 dark:text-slate-200">No Summative Exam Generated Yet</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto mt-1 leading-normal">
                    Configure test parameters and click &apos;Generate Summative Exam&apos; to build an aligned assessment with answer key.
                  </p>
                </div>
              </div>
            )}

            {!generating && generatedContent && (
              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-md overflow-hidden flex flex-col min-h-[500px]">
                <div className="bg-[#004A83] dark:bg-slate-900 px-6 py-4 flex flex-col sm:flex-row gap-3 justify-between items-center shrink-0 border-b border-[#003762] dark:border-slate-800">
                  <div className="flex items-center gap-2 text-white">
                    <span className="p-1.5 bg-white/10 rounded-lg text-white">
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M11.35 11.69a2.625 2.625 0 1 1 3.5 3.5l-3.5-3.5ZM18 12a6 6 0 1 1-12 0 6 6 0 0 1 12 0Z" />
                      </svg>
                    </span>
                    <div>
                      <h4 className="text-xs font-semibold uppercase tracking-wider">Exam Document Ready</h4>
                      <p className="text-xs text-blue-100 dark:text-slate-400 font-normal">HOTS-Aligned & Psychometrically Credible</p>
                    </div>
                  </div>
                  
                  <div className="flex flex-wrap gap-2 font-semibold justify-center">
                    <button
                      onClick={() => handleCopyText(generatedContent)}
                      className="bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold text-xs px-3.5 py-1.5 rounded-lg active:scale-95 transition-all shadow-sm flex items-center gap-1 cursor-pointer border border-slate-200 dark:border-slate-700"
                    >
                      Copy Markdown
                    </button>
                    {aikenText && (
                      <button
                        onClick={handleDownloadAiken}
                        className="bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold text-xs px-3.5 py-1.5 rounded-lg active:scale-95 transition-all shadow-sm flex items-center gap-1 cursor-pointer border border-slate-200 dark:border-slate-700"
                      >
                        Download AIKEN (.txt)
                      </button>
                    )}
                    <button
                      onClick={handlePrint}
                      className="bg-white dark:bg-slate-800 text-[#004A83] dark:text-sky-300 font-semibold text-xs px-3.5 py-1.5 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 active:scale-95 transition-all shadow-sm flex items-center gap-1 cursor-pointer border border-slate-200 dark:border-slate-700"
                    >
                      Print Exam Paper
                    </button>
                  </div>
                </div>
                {showTOSOption && (
                  <div className="bg-slate-50 dark:bg-slate-900/90 border-b border-slate-200 dark:border-slate-800 px-6 py-2 flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0 select-none">
                    <div className="flex items-center gap-1 bg-slate-200/50 dark:bg-slate-800 p-1 rounded-xl">
                      <button
                        type="button"
                        onClick={() => setActivePreviewTab('exam')}
                        className={`text-xs font-semibold px-3 py-1.5 rounded-lg transition-all active:scale-95 cursor-pointer ${
                          !isTOSActive
                            ? 'bg-[#004A83] text-white shadow-sm'
                            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                        }`}
                      >
                        Exam Proper (Portrait)
                      </button>
                      <button
                        type="button"
                        onClick={() => setActivePreviewTab('tos')}
                        className={`text-xs font-semibold px-3 py-1.5 rounded-lg transition-all active:scale-95 cursor-pointer ${
                          isTOSActive
                            ? 'bg-[#004A83] text-white shadow-sm'
                            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                        }`}
                      >
                        Table of Specifications (Landscape)
                      </button>
                    </div>
                    <span className="text-xs text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider">
                      {isTOSActive ? 'Landscape View Mode' : 'Portrait View Mode'}
                    </span>
                  </div>
                )}
                <div className="flex-1 overflow-auto bg-slate-100 dark:bg-slate-950 p-6 flex justify-center">
                  <div 
                    className={`bg-white border border-slate-300 shadow-xl p-10 font-sans text-xs leading-relaxed text-slate-800 selection:bg-blue-100 transition-all duration-350 ease-out print-sheet overflow-x-auto w-full ${
                      isTOSActive ? 'max-w-[1050px]' : 'max-w-[800px]'
                    }`}
                    dangerouslySetInnerHTML={{ __html: parseMarkdownToHtml(contentToDisplay) }}
                  ></div>
                </div>
              </div>
            )}
          </div>
        </div>
      {generating && (
        <div className="fixed inset-0 bg-slate-900/60 dark:bg-black/75 backdrop-blur-sm z-[9999] flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 md:p-8 max-w-2xl w-full shadow-2xl border border-slate-100 dark:border-slate-800 flex flex-col space-y-5 animate-scaleIn">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white tracking-tight">Compiling Periodic Assessment & TOS</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-0.5">DepEd Cognitive Domain & Item Alignment</p>
              </div>
              <span className="text-xs bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 font-semibold px-2 py-0.5 rounded border border-emerald-200 dark:border-emerald-800 uppercase tracking-wider">
                {activeModelUsed || selectedModel}
              </span>
            </div>

            <div className="space-y-3">
              <div className="flex justify-between items-center text-xs font-semibold">
                <span className="text-emerald-800 dark:text-emerald-400">{statusText}</span>
                <span className="text-slate-500 dark:text-slate-400 font-mono">{progress}%</span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden border border-slate-200/50 dark:border-slate-700">
                <div 
                  className="bg-[#004A83] h-full rounded-full transition-all duration-300 ease-out shadow-sm"
                  style={{ width: `${progress}%` }}
                ></div>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider">
                <span>Generation Stream Output</span>
                <span className="flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-medium">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 inline-block"></span>
                  Active Stream ({streamedText.length} chars)
                </span>
              </div>
              <div className="w-full h-48 bg-slate-50 dark:bg-slate-950 rounded-xl p-4 font-mono text-xs text-slate-800 dark:text-slate-200 overflow-y-auto leading-relaxed border border-slate-200 dark:border-slate-800 text-left whitespace-pre-wrap select-text scrollbar-thin">
                {streamedText ? (
                  streamedText
                ) : (
                  <span className="text-slate-500 dark:text-slate-400 italic">Connecting to generation engine...</span>
                )}
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center gap-3">
              <p className="text-xs text-slate-500 dark:text-slate-400 font-normal">
                Fallback Path: {selectedModel} → gemini-2.5-flash-lite → gemini-2.5-flash → gemini-1.5-flash
              </p>
              <button
                type="button"
                onClick={() => {
                  isCancelledRef.current = true;
                  setGenerating(false);
                  setProgress(0);
                  setMessage({ type: 'info', text: 'Generation was cancelled by the teacher.' });
                }}
                className="bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-900/50 text-rose-700 dark:text-rose-300 font-semibold text-xs py-1.5 px-3 rounded-lg border border-rose-200 dark:border-rose-900 transition-all cursor-pointer hover:shadow active:scale-95 text-right shrink-0"
              >
                Cancel Draft
              </button>
            </div>
          </div>
        </div>
      )}
      <style dangerouslySetInnerHTML={{ __html: `
        .print-sheet {
          font-family: 'Arial', 'Calibri', sans-serif !important;
          font-size: 10pt !important;
          line-height: 1.35 !important;
          color: #1e293b !important;
          background-color: #ffffff !important;
          box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1) !important;
          border: 1px solid #cbd5e1 !important;
          box-sizing: border-box !important;
        }
        
        .print-sheet .print-title {
          font-size: 13pt !important;
          font-weight: bold !important;
          text-align: center !important;
          margin-top: 15px !important;
          margin-bottom: 5px !important;
          text-transform: uppercase !important;
          color: #000000 !important;
        }

        .print-sheet .print-section {
          font-size: 11pt !important;
          font-weight: bold !important;
          margin-top: 15px !important;
          margin-bottom: 5px !important;
          text-transform: uppercase !important;
          color: #000000 !important;
        }

        .print-sheet .print-subtitle {
          font-size: 10.5pt !important;
          font-weight: bold !important;
          margin-top: 10px !important;
          margin-bottom: 3px !important;
          color: #000000 !important;
        }

        .print-sheet .print-subsubtitle {
          font-size: 10pt !important;
          font-weight: bold !important;
          margin-top: 8px !important;
          margin-bottom: 2px !important;
          color: #000000 !important;
        }

        .print-sheet .print-p {
          margin: 0 0 8px 0 !important;
          line-height: 1.35 !important;
          font-size: 10pt !important;
          color: #1e293b !important;
        }

        .print-sheet .print-list {
          margin: 0 0 10px 0 !important;
          padding-left: 20px !important;
          list-style-type: disc !important;
          font-size: 10pt !important;
        }

        .print-sheet .print-list-ordered {
          margin: 0 0 10px 0 !important;
          padding-left: 20px !important;
          list-style-type: decimal !important;
          font-size: 10pt !important;
        }

        .print-sheet .list-item-bullet, .print-sheet .list-item-order {
          margin-bottom: 4px !important;
        }

        .print-sheet .print-table {
          width: 100% !important;
          border-collapse: collapse !important;
          margin: 15px 0 !important;
          font-size: 9pt !important;
        }

        .print-sheet .print-th {
          background-color: #f1f5f9 !important;
          font-weight: bold !important;
          border: 1px solid #475569 !important;
          padding: 6px !important;
          text-align: center !important;
          color: #0f172a !important;
        }

        .print-sheet .print-td {
          border: 1px solid #475569 !important;
          padding: 6px !important;
          color: #334155 !important;
        }

        .print-sheet .page-break {
          border-top: 1px dashed #94a3b8 !important;
          margin: 30px 0 !important;
          text-align: center !important;
          position: relative !important;
        }

        .print-sheet .page-break::after {
          content: "PAGE BREAK / CUT HERE" !important;
          font-size: 8px !important;
          color: #94a3b8 !important;
          position: absolute !important;
          top: -6px !important;
          left: 50% !important;
          transform: translateX(-50%) !important;
          background: #ffffff !important;
          padding: 0 8px !important;
          font-weight: bold !important;
        }
      ` }} />
      </main>
    </div>
  );
}

function splitTOSAndExam(content: string): { tos: string; exam: string } {
  if (!content) return { tos: '', exam: '' };
  
  const lines = content.split('\n');
  const tosLines: string[] = [];
  const examLines: string[] = [];
  const schoolHeader: string[] = [];
  
  let inTOSSection = false;
  let collectingHeader = true;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();
    const upper = trimmed.toUpperCase();

    // Check if we hit student details or questions or TOS heading
    if (collectingHeader) {
      if (
        upper.includes('STUDENT NAME') ||
        upper.includes('GENERAL DIRECTIONS') ||
        upper.includes('TABLE OF SPECIFICATIONS') ||
        (trimmed.startsWith('|') && upper.includes('COMPETENCY'))
      ) {
        collectingHeader = false;
      } else {
        schoolHeader.push(line);
      }
    }

    // Detect TOS Section start
    if (
      upper.includes('TABLE OF SPECIFICATIONS') ||
      (trimmed.startsWith('|') && (upper.includes('LEARNING COMPETENCY') || upper.includes('COGNITIVE') || upper.includes('HOURS TAUGHT')))
    ) {
      inTOSSection = true;
    }

    if (inTOSSection) {
      // Detect end of TOS section (start of questions section or answer key)
      if (
        upper.includes('QUESTIONS SECTION') ||
        upper.includes('ANSWER KEY') ||
        trimmed.startsWith('### ___') ||
        trimmed.startsWith('### 1.')
      ) {
        inTOSSection = false;
        examLines.push(line);
      } else {
        tosLines.push(line);
      }
    } else {
      examLines.push(line);
    }
  }

  // Filter out any lingering TOS lines/headings from examLines
  const cleanExamLines = examLines.filter(
    l => !l.toUpperCase().includes('TABLE OF SPECIFICATIONS')
  );

  // Build TOS Markdown
  let tosMarkdown = '';
  if (tosLines.length > 0) {
    const cleanTosBody = tosLines.filter(l => !l.toUpperCase().includes('TABLE OF SPECIFICATIONS'));
    tosMarkdown = [
      ...schoolHeader,
      '\n## TABLE OF SPECIFICATIONS (TOS)\n',
      ...cleanTosBody
    ].join('\n');
  }

  const examMarkdown = cleanExamLines.join('\n');

  return {
    tos: tosMarkdown,
    exam: examMarkdown
  };
}

function parseMarkdownToHtml(markdown: string): string {
  if (!markdown) return '';

  let html = markdown;

  // Strip all emojis for strict, clean academic presentation
  html = html.replace(/[\u{1F300}-\u{1F9FF}]|[\u{2600}-\u{26FF}]|[\u{2700}-\u{27BF}]/gu, '');

  // 1. Extract Fenced Code Blocks (```html ... ```) BEFORE HTML character escaping
  const codeBlocks: string[] = [];
  html = html.replace(/```([a-z0-9_]*)\n([\s\S]*?)```/gi, (_, lang, code) => {
    const escapedCode = code
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
    const blockHtml = `<pre class="code-block-container" style="background-color: #f8fafc; color: #0f172a; padding: 10px 14px; border-radius: 4px; font-family: 'Courier New', Courier, 'Consolas', monospace; font-size: 9.5pt; font-weight: 600; line-height: 1.45; overflow-x: auto; margin: 10px 0; border: 1px solid #cbd5e1; border-left: 4px solid #0f172a; tab-size: 2;"><code class="language-${lang || 'text'}">${escapedCode}</code></pre>`;
    codeBlocks.push(blockHtml);
    return `__CODE_BLOCK_${codeBlocks.length - 1}__`;
  });

  // 2. Extract Inline Backtick Code (`tag`) BEFORE HTML character escaping
  const inlineCodes: string[] = [];
  html = html.replace(/`([^`]+)`/g, (_, codeText) => {
    const escapedText = codeText
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
    const inlineHtml = `<code style="font-family: 'Courier New', Courier, 'Consolas', monospace; background-color: #f1f5f9; color: #0f172a; padding: 2px 6px; border-radius: 4px; border: 1px solid #cbd5e1; font-size: 9.5pt; font-weight: bold; font-style: normal;">${escapedText}</code>`;
    inlineCodes.push(inlineHtml);
    return `__INLINE_CODE_${inlineCodes.length - 1}__`;
  });

  // 3. Escape raw < and > outside code blocks
  html = html
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  // Restore inline codes & code blocks
  inlineCodes.forEach((codeHtml, idx) => {
    html = html.replace(`__INLINE_CODE_${idx}__`, codeHtml);
  });
  codeBlocks.forEach((blockHtml, idx) => {
    html = html.replace(`__CODE_BLOCK_${idx}__`, blockHtml);
  });

  // 4. Parse Tables
  const lines = html.split('\n');
  let inTable = false;
  let tableRows: string[] = [];
  const processedLines: string[] = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (line.startsWith('|') && line.endsWith('|')) {
      if (!inTable) {
        inTable = true;
        tableRows = [];
      }
      tableRows.push(line);
    } else {
      if (inTable) {
        processedLines.push(buildHtmlTable(tableRows));
        inTable = false;
      }
      processedLines.push(lines[i]);
    }
  }
  if (inTable) {
    processedLines.push(buildHtmlTable(tableRows));
  }
  html = processedLines.join('\n');

  // 5. Headers & Institutional Metadata
  html = html.replace(/^# (.*$)/gim, '<h1 class="print-title" style="font-size: 13pt; font-weight: 900; text-align: center; margin-top: 10px; margin-bottom: 2px; text-transform: uppercase; color: #0f172a;">$1</h1>');

  // Center-align Institutional Header lines (DEPARTMENT OF EDUCATION, REGION, DIVISION, SCHOOL, EXAM TITLE)
  html = html.replace(/^## (DEPARTMENT OF EDUCATION.*$)/gim, '<h2 class="print-inst-header" style="font-size: 11pt; font-weight: 800; text-align: center; margin-top: 2px; margin-bottom: 2px; text-transform: uppercase; color: #0f172a; border: none; padding: 0;">$1</h2>');
  html = html.replace(/^### (REGION.*|SCHOOLS DIVISION.*|LIMAY SENIOR HIGH SCHOOL.*)$/gim, '<h3 class="print-inst-subheader" style="font-size: 10pt; font-weight: bold; text-align: center; margin-top: 2px; margin-bottom: 2px; text-transform: uppercase; color: #1e293b;">$1</h3>');
  html = html.replace(/^#### (.*EXAMINATION.*|.*QUIZ.*|.*TEST.*|.*ASSESSMENT.*)$/gim, '<h4 class="print-inst-title" style="font-size: 11pt; font-weight: 900; text-align: center; margin-top: 6px; margin-bottom: 4px; text-transform: uppercase; color: #0f172a;">$1</h4>');

  // General Section Headers (TABLE OF SPECIFICATIONS, QUESTIONS SECTION, ANSWER KEY)
  html = html.replace(/^## (.*$)/gim, '<h2 class="print-section" style="font-size: 11pt; font-weight: bold; font-style: normal; border-bottom: 2px solid #0f172a; padding-bottom: 4px; margin-top: 20px; margin-bottom: 10px; text-transform: uppercase; color: #0f172a;">$1</h2>');
  html = html.replace(/^### (.*$)/gim, '<h3 class="print-subtitle" style="font-size: 10pt; font-weight: bold; font-style: normal; margin-top: 12px; margin-bottom: 4px; color: #0f172a;">$1</h3>');
  html = html.replace(/^#### (.*$)/gim, '<h4 class="print-subsubtitle" style="font-size: 9.5pt; font-weight: bold; font-style: normal; margin-top: 8px; margin-bottom: 2px;">$1</h4>');

  // Bold / Italic
  html = html.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  html = html.replace(/\*([^*]+)\*/g, '<em>$1</em>');
  html = html.replace(/__([^_]+)__/g, '<strong>$1</strong>');
  html = html.replace(/_([^_]+)_/g, '<em>$1</em>');

  // Response Gutter Replacement (___ 1. or ___ item #)
  html = html.replace(/___\s*(\d+\.)/g, '<span class="response-gutter" style="display: inline-block; min-width: 40px; border-bottom: 2px solid #0f172a; margin-right: 8px; text-align: center; font-family: monospace; font-weight: bold;">&nbsp;&nbsp;&nbsp;</span><strong style="color: #0f172a; font-style: normal;">$1</strong>');

  // 6. Format Option Lists (* A. Option stem)
  html = html.replace(/^\s*[-*+]\s+([A-D]\.\s+.*$)/gim, '<li class="option-item" style="list-style: none; margin-left: 24px; margin-bottom: 4px; font-size: 10pt; font-style: normal;"><strong style="color: #0f172a; font-style: normal;">$1</strong></li>');
  html = html.replace(/^\s*[-*+]\s+(.*$)/gim, '<li class="list-item-bullet" style="margin-left: 20px; margin-bottom: 4px; font-size: 10pt; font-style: normal;">$1</li>');

  // Forced page breaks before Answer Key
  html = html.replace(/(<h2[^>]*>.*?Answer Key.*?<\/h2>)/gi, '<div class="page-break-forced" style="break-before: page; page-break-before: always; margin-top: 20px;"></div>$1');

  // Page Breaks & Section Dividers
  html = html.replace(/---/g, '<hr class="section-divider" style="border: none; border-top: 1px solid #cbd5e1; margin: 14px 0;" />');

  // Paragraphs
  const paragraphLines = html.split('\n');
  const finalHtmlLines = paragraphLines.map((line) => {
    const trimmed = line.trim();
    if (!trimmed) return '';
    if (
      trimmed.startsWith('<h') ||
      trimmed.startsWith('<div') ||
      trimmed.startsWith('<table') ||
      trimmed.startsWith('<ul') ||
      trimmed.startsWith('<ol') ||
      trimmed.startsWith('<li') ||
      trimmed.startsWith('<pre') ||
      trimmed.startsWith('</ul') ||
      trimmed.startsWith('</ol') ||
      trimmed.startsWith('</tr') ||
      trimmed.startsWith('</td') ||
      trimmed.startsWith('</th')
    ) {
      return line;
    }
    return `<p class="print-p" style="margin-bottom: 6px; line-height: 1.4; font-size: 10pt; font-style: normal;">${line}</p>`;
  });
  html = finalHtmlLines.join('\n');

  return html;
}

function buildHtmlTable(rows: string[]): string {
  if (rows.length === 0) return '';

  // Check if this table is a Table of Specifications (TOS) table
  const allText = rows.join(' ').toLowerCase();
  const isTOSTable =
    (allText.includes('rem') && allText.includes('und') && allText.includes('app')) ||
    (allText.includes('remembering') && allText.includes('understanding')) ||
    (allText.includes('cognitive') && allText.includes('competency'));

  // Check if this table is a Student Metadata Table (Name, Date, Score, Grade)
  const isStudentMetaTable = allText.includes('student name') || allText.includes('grade & section');
  if (isStudentMetaTable) {
    let metaHtml = '<table class="student-meta-table" style="width: 100%; border-collapse: collapse; margin: 12px 0; font-size: 10pt; font-family: sans-serif; font-weight: bold; color: #0f172a;">';
    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      const cols = row.split('|').map(c => c.trim()).filter((_, idx, arr) => idx > 0 && idx < arr.length - 1);
      const isSeparator = cols.every(c => /^:-*:$/.test(c) || /^-+$/.test(c));
      if (isSeparator || cols.length === 0) continue;

      metaHtml += '<tr>';
      for (let j = 0; j < cols.length; j++) {
        const colText = cols[j];
        metaHtml += `<td style="padding: 4px 0; text-align: left; width: 50%; vertical-align: middle;">${colText}</td>`;
      }
      metaHtml += '</tr>';
    }
    metaHtml += '</table>';
    return metaHtml;
  }

  if (!isTOSTable) {
    // Standard Markdown Table renderer for non-TOS tables
    let tableHtml = '<table class="print-table" style="width: 100%; border-collapse: collapse; margin: 16px 0; font-size: 9.5pt; font-family: sans-serif;">';
    let headerProcessed = false;

    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      const cols = row.split('|').map(c => c.trim()).filter((_, idx, arr) => idx > 0 && idx < arr.length - 1);
      
      const isSeparator = cols.every(c => /^:-*:$/.test(c) || /^-+$/.test(c));
      if (isSeparator) continue;

      const isTotalRow = cols.some(c => c.toUpperCase().includes('TOTAL'));

      tableHtml += `<tr style="${isTotalRow ? 'background-color: #e2e8f0; font-weight: bold; border-top: 2px solid #0f172a; color: #0f172a;' : ''}">`;
      for (let j = 0; j < cols.length; j++) {
        const colText = cols[j];
        if (!headerProcessed) {
          tableHtml += `<th class="print-th" style="background-color: #f1f5f9; color: #0f172a; font-weight: bold; border: 1px solid #4a5568; padding: 8px 10px; text-align: center;">${colText}</th>`;
        } else {
          const isNumeric = /^\d+(\.\d+)?%?$/.test(colText);
          const alignStyle = isNumeric ? 'text-align: center;' : 'text-align: left;';
          tableHtml += `<td class="print-td" style="border: 1px solid #cbd5e1; padding: 6px 10px; ${alignStyle}">${colText}</td>`;
        }
      }
      tableHtml += '</tr>';

      if (cols.length > 0 && !isSeparator) {
        headerProcessed = true;
      }
    }

    tableHtml += '</table>';
    return tableHtml;
  }

  // DepEd Table of Specifications matrix renderer with double-layered split heading.
  const dataRows: string[][] = [];

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    const cols = row.split('|').map(c => c.trim()).filter((_, idx, arr) => idx > 0 && idx < arr.length - 1);
    const isSeparator = cols.every(c => /^:-*:$/.test(c) || /^-+$/.test(c));
    if (isSeparator || cols.length === 0) continue;

    const rowText = cols.join(' ').toUpperCase();
    const compText = (cols[0] || '').trim().toUpperCase();
    const secondCol = (cols[1] || '').trim().toUpperCase();

    // Skip all table header rows, sub-headers, and column label rows
    if (
      compText.includes('LEARNING COMPETENCY') ||
      compText.includes('COGNITIVE') ||
      compText.includes('BLOOM') ||
      compText.startsWith('---') ||
      compText.startsWith(':--') ||
      compText === 'REM' ||
      compText === 'UND' ||
      secondCol.includes('HOURS') ||
      secondCol.includes('WEIGHT') ||
      secondCol === 'UND' ||
      secondCol === 'APP' ||
      rowText.includes('COGNITIVE PROCESS DIMENSIONS')
    ) {
      continue;
    }

    if (!rowText.includes('TOTAL') && !rowText.includes('PERCENTAGE') && !rowText.includes('% PER COGNITIVE')) {
      dataRows.push(cols);
    }
  }

  // Compute sums
  let sumHours = 0;
  let sumWeight = 0;
  let sumRem = 0;
  let sumUnd = 0;
  let sumApp = 0;
  let sumAna = 0;
  let sumEva = 0;
  let sumCre = 0;
  let sumItems = 0;

  const formattedDataRows = dataRows.map(cols => {
    const comp = cols[0] || 'Learning Competency';
    const hours = parseFloat(cols[1]) || 0;
    const weightStr = cols[2] || '0%';
    const rem = parseInt(cols[3]) || 0;
    const und = parseInt(cols[4]) || 0;
    const app = parseInt(cols[5]) || 0;
    const ana = parseInt(cols[6]) || 0;
    const eva = parseInt(cols[7]) || 0;
    const cre = parseInt(cols[8]) || 0;
    const items = parseInt(cols[9]) || (rem + und + app + ana + eva + cre);
    const placement = cols[10] || '';

    sumHours += hours;
    sumRem += rem;
    sumUnd += und;
    sumApp += app;
    sumAna += ana;
    sumEva += eva;
    sumCre += cre;
    sumItems += items;

    return { comp, hours, weightStr, rem, und, app, ana, eva, cre, items, placement };
  });

  // Calculate weights & item placements if missing
  let cumulativeItem = 1;
  const processedRows = formattedDataRows.map(r => {
    const weight = sumHours > 0 ? (r.hours / sumHours) * 100 : parseFloat(r.weightStr) || 0;
    sumWeight += weight;

    let placement = r.placement;
    if (!placement && r.items > 0) {
      const start = cumulativeItem;
      const end = cumulativeItem + r.items - 1;
      placement = start === end ? `${start}` : `${start} - ${end}`;
      cumulativeItem += r.items;
    }
    return { ...r, weight, placement };
  });

  let tosHtml = `
  <div style="overflow-x: auto; margin: 20px 0; border: 1px solid #cbd5e1; border-radius: 8px; box-shadow: 0 1px 3px rgba(0,0,0,0.05);">
    <table class="print-table tos-matrix-table" style="width: 100%; border-collapse: collapse; font-size: 9pt; font-family: 'Segoe UI', Arial, sans-serif; background-color: white;">
      <thead style="background-color: #f1f5f9; color: #0f172a; text-transform: uppercase; font-size: 8.5pt; font-weight: bold;">
        <tr>
          <th rowspan="2" style="padding: 8px 10px; border: 1px solid #4a5568; text-align: left; min-width: 220px; background-color: #f1f5f9; color: #0f172a;">Learning Competency</th>
          <th rowspan="2" style="padding: 8px 6px; border: 1px solid #4a5568; text-align: center; width: 60px; background-color: #f1f5f9; color: #0f172a;">Hours Taught</th>
          <th rowspan="2" style="padding: 8px 6px; border: 1px solid #4a5568; text-align: center; width: 60px; background-color: #f1f5f9; color: #0f172a;">Weight (%)</th>
          <th colspan="6" style="padding: 6px; border: 1px solid #4a5568; text-align: center; background-color: #e2e8f0; color: #0f172a;">Cognitive Process Dimensions (Bloom's Revised Taxonomy)</th>
          <th rowspan="2" style="padding: 8px 6px; border: 1px solid #4a5568; text-align: center; width: 65px; background-color: #e2e8f0; color: #0f172a;">No. of Items</th>
          <th rowspan="2" style="padding: 8px 8px; border: 1px solid #4a5568; text-align: center; width: 85px; background-color: #f1f5f9; color: #0f172a;">Item Placement</th>
        </tr>
        <tr style="background-color: #e2e8f0; color: #0f172a; font-size: 8pt; text-align: center;">
          <th style="padding: 5px; border: 1px solid #4a5568; width: 36px;" title="Remembering">Rem</th>
          <th style="padding: 5px; border: 1px solid #4a5568; width: 36px;" title="Understanding">Und</th>
          <th style="padding: 5px; border: 1px solid #4a5568; width: 36px;" title="Applying">App</th>
          <th style="padding: 5px; border: 1px solid #4a5568; width: 36px;" title="Analyzing">Ana</th>
          <th style="padding: 5px; border: 1px solid #4a5568; width: 36px;" title="Evaluating">Eva</th>
          <th style="padding: 5px; border: 1px solid #4a5568; width: 36px;" title="Creating">Cre</th>
        </tr>
      </thead>
      <tbody style="color: #0f172a;">
  `;

  processedRows.forEach((r, idx) => {
    const bgStyle = idx % 2 === 0 ? 'background-color: #ffffff;' : 'background-color: #f8fafc;';
    
    const cellCog = (val: number) => {
      if (val > 0) {
        return `<td style="border: 1px solid #cbd5e1; padding: 6px; text-align: center; font-weight: 800; background-color: #f1f5f9; color: #0f172a;">${val}</td>`;
      }
      return `<td style="border: 1px solid #cbd5e1; padding: 6px; text-align: center; color: #64748b; font-weight: 500;">0</td>`;
    };

    tosHtml += `
      <tr style="${bgStyle}">
        <td style="border: 1px solid #cbd5e1; padding: 6px 10px; text-align: left; font-weight: 500;">${r.comp}</td>
        <td style="border: 1px solid #cbd5e1; padding: 6px; text-align: center; font-weight: 600;">${r.hours}</td>
        <td style="border: 1px solid #cbd5e1; padding: 6px; text-align: center; font-family: monospace; font-weight: 700;">${r.weight.toFixed(1)}%</td>
        ${cellCog(r.rem)}
        ${cellCog(r.und)}
        ${cellCog(r.app)}
        ${cellCog(r.ana)}
        ${cellCog(r.eva)}
        ${cellCog(r.cre)}
        <td style="border: 1px solid #cbd5e1; padding: 6px; text-align: center; font-weight: 900; background-color: #f1f5f9;">${r.items}</td>
        <td style="border: 1px solid #cbd5e1; padding: 6px; text-align: center; font-family: monospace; font-weight: 700; color: #0f172a;">${r.placement}</td>
      </tr>
    `;
  });

  // Footer Totals Row (#e2e8f0 tint)
  tosHtml += `
      <tr style="background-color: #e2e8f0; font-weight: bold; border-top: 2px solid #0f172a; color: #0f172a;">
        <td style="border: 1px solid #cbd5e1; padding: 8px 10px; text-align: right; text-transform: uppercase;"><strong>TOTAL</strong></td>
        <td style="border: 1px solid #cbd5e1; padding: 8px; text-align: center;">${sumHours}</td>
        <td style="border: 1px solid #cbd5e1; padding: 8px; text-align: center;">100%</td>
        <td style="border: 1px solid #cbd5e1; padding: 8px; text-align: center;">${sumRem}</td>
        <td style="border: 1px solid #cbd5e1; padding: 8px; text-align: center;">${sumUnd}</td>
        <td style="border: 1px solid #cbd5e1; padding: 8px; text-align: center;">${sumApp}</td>
        <td style="border: 1px solid #cbd5e1; padding: 8px; text-align: center;">${sumAna}</td>
        <td style="border: 1px solid #cbd5e1; padding: 8px; text-align: center;">${sumEva}</td>
        <td style="border: 1px solid #cbd5e1; padding: 8px; text-align: center;">${sumCre}</td>
        <td style="border: 1px solid #cbd5e1; padding: 8px; text-align: center; background-color: #e2e8f0;">${sumItems}</td>
        <td style="border: 1px solid #cbd5e1; padding: 8px; text-align: center;">1 - ${sumItems}</td>
      </tr>
  `;

  // Percentage Row per Cognitive Level
  const pctRem = sumItems > 0 ? ((sumRem / sumItems) * 100).toFixed(1) : '0';
  const pctUnd = sumItems > 0 ? ((sumUnd / sumItems) * 100).toFixed(1) : '0';
  const pctApp = sumItems > 0 ? ((sumApp / sumItems) * 100).toFixed(1) : '0';
  const pctAna = sumItems > 0 ? ((sumAna / sumItems) * 100).toFixed(1) : '0';
  const pctEva = sumItems > 0 ? ((sumEva / sumItems) * 100).toFixed(1) : '0';
  const pctCre = sumItems > 0 ? ((sumCre / sumItems) * 100).toFixed(1) : '0';

  tosHtml += `
      <tr style="background-color: #f8fafc; font-size: 8pt; color: #0f172a; border-top: 1px solid #cbd5e1;">
        <td style="border: 1px solid #cbd5e1; padding: 6px 10px; text-align: right; font-weight: bold; text-transform: uppercase;">% PER COGNITIVE LEVEL</td>
        <td style="border: 1px solid #cbd5e1; padding: 6px; text-align: center;">-</td>
        <td style="border: 1px solid #cbd5e1; padding: 6px; text-align: center;">-</td>
        <td style="border: 1px solid #cbd5e1; padding: 6px; text-align: center; font-weight: 700;">${pctRem}%</td>
        <td style="border: 1px solid #cbd5e1; padding: 6px; text-align: center; font-weight: 700;">${pctUnd}%</td>
        <td style="border: 1px solid #cbd5e1; padding: 6px; text-align: center; font-weight: 700;">${pctApp}%</td>
        <td style="border: 1px solid #cbd5e1; padding: 6px; text-align: center; font-weight: 700;">${pctAna}%</td>
        <td style="border: 1px solid #cbd5e1; padding: 6px; text-align: center; font-weight: 700;">${pctEva}%</td>
        <td style="border: 1px solid #cbd5e1; padding: 6px; text-align: center; font-weight: 700;">${pctCre}%</td>
        <td style="border: 1px solid #cbd5e1; padding: 6px; text-align: center; font-weight: 700; background-color: #e2e8f0;">100%</td>
        <td style="border: 1px solid #cbd5e1; padding: 6px; text-align: center;">-</td>
      </tr>
    </tbody>
  </table>
  </div>
  `;

  return tosHtml;
}
