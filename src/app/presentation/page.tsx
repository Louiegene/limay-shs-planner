'use client';

import { useState, useEffect } from 'react';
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

export default function PresentationPage() {
  const [savedPlans, setSavedPlans] = useState<SavedLessonPlan[]>([]);
  const [selectedPlanId, setSelectedPlanId] = useState<string>('');
  const [selectedPlan, setSelectedPlan] = useState<any>(null);
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [message, setMessage] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);
  const [generating, setGenerating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [statusText, setStatusText] = useState('');

  // API Config State
  const [apiKey, setApiKey] = useState('');
  const [showApiKey, setShowApiKey] = useState(false);
  const [selectedModel, setSelectedModel] = useState('gemini-2.5-flash-lite');

  // Slide Preview State
  const [generatedSlides, setGeneratedSlides] = useState<any[]>([]);
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);

  // Onboarding Context Selection
  const [gradeLevel, setGradeLevel] = useState<string>('Grade 11');
  const [trackPathway, setTrackPathway] = useState<string>('Academic Track');
  const [subjectArea, setSubjectArea] = useState<string>('General Mathematics');

  // Manual Input State
  const [entryMode, setEntryMode] = useState<'file' | 'manual'>('file');
  const [manualTitle, setManualTitle] = useState('');
  const [manualObjectives, setManualObjectives] = useState('');
  const [manualSubtopics, setManualSubtopics] = useState('');

  // Load saved plans and API configurations on mount
  useEffect(() => {
    fetchSavedPlans();
    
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

  const getCategoryImageUrl = (category: string) => {
    switch (category?.toUpperCase()) {
      case 'ICT':
        return 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=600&auto=format&fit=crop&q=80';
      case 'AFA':
        return 'https://images.unsplash.com/photo-1530595467537-0b5996c41f2d?w=600&auto=format&fit=crop&q=80';
      case 'FCS':
        return 'https://images.unsplash.com/photo-1556910103-1c02745aae4d?w=600&auto=format&fit=crop&q=80';
      case 'IND_ARTS':
        return 'https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?w=600&auto=format&fit=crop&q=80';
      case 'STEM':
        return 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=600&auto=format&fit=crop&q=80';
      case 'ABM':
        return 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=600&auto=format&fit=crop&q=80';
      case 'HUMSS':
        return 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=600&auto=format&fit=crop&q=80';
      case 'MATH':
        return 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=600&auto=format&fit=crop&q=80';
      case 'CORE':
      default:
        return 'https://images.unsplash.com/photo-1427504494785-3a9ca7044f45?w=600&auto=format&fit=crop&q=80';
    }
  };

  const fetchSavedPlans = () => {
    try {
      const savedPlansStr = localStorage.getItem('drafted_lesson_plans') || '[]';
      const plans = JSON.parse(savedPlansStr);
      // Sort plans chronologically descending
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
      setMessage(null);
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
      setMessage({ type: 'success', text: `Loaded PDF file: ${file.name}. Click 'Generate PowerPoint' to convert and build presentation.` });
      return;
    }

    if (!file.name.endsWith('.json')) {
      setMessage({ type: 'error', text: 'Please upload a valid lesson plan .json or .pdf file.' });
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
      setSelectedPlanId('uploaded');
      setMessage({ type: 'success', text: `Successfully loaded uploaded lesson plan: ${planData.header.lesson_title || 'Untitled'}` });
    } catch (err: any) {
      console.error(err);
      setMessage({ type: 'error', text: `Failed to parse uploaded file: ${err.message}` });
    }
  };

  const handleDeletePlan = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!window.confirm('Delete Lesson Plan Draft: Are you sure you want to permanently delete this lesson plan draft? This action cannot be undone.')) return;

    try {
      const savedPlansStr = localStorage.getItem('drafted_lesson_plans') || '[]';
      const plans = JSON.parse(savedPlansStr);
      const filtered = plans.filter((p: any) => p.id !== id);
      localStorage.setItem('drafted_lesson_plans', JSON.stringify(filtered));
      fetchSavedPlans();
      if (selectedPlanId === id) {
        setSelectedPlan(null);
        setSelectedPlanId('');
      }
      setMessage({ type: 'success', text: 'Saved lesson plan deleted successfully.' });
    } catch (err) {
      console.error(err);
    }
  };



  const handleGeneratePresentation = async () => {
    if (entryMode === 'file' && !selectedPlan && !pdfFile) return;
    if (entryMode === 'manual' && (!manualTitle.trim() || !manualObjectives.trim())) {
      setMessage({ type: 'error', text: 'Lesson Title and Objectives are required for manual generation.' });
      return;
    }

    setGenerating(true);
    setProgress(5);
    setStatusText('Reviewing input settings...');

    let activePlan = selectedPlan;

    try {
      let activeApiKey = apiKey || localStorage.getItem('gemini_api_key') || process.env.NEXT_PUBLIC_GEMINI_API_KEY;
      if (activeApiKey === 'placeholder-key') activeApiKey = '';
      
      if (entryMode === 'manual' || pdfFile) {
        if (!activeApiKey) {
          throw new Error('Gemini API Key is missing! Please configure it on this page to use AI.');
        }
      }

      const genAI = activeApiKey ? new GoogleGenerativeAI(activeApiKey) : null;
      const activeModelName = selectedModel || localStorage.getItem('gemini_model') || 'gemini-2.5-flash';
      const modelsToTry = getModelFallbackList(activeModelName);

      let topic = '';
      let contentStandard = 'Understand and apply the core concepts of the topic.';
      let performanceStandard = 'Demonstrate proficiency in practical applications of the topic.';
      let competency = '';
      let sessionObjectivesText = '';

      if (entryMode === 'manual') {
        setProgress(20);
        setStatusText('Reviewing manual entry fields...');
        topic = manualTitle;
        competency = manualObjectives;
        sessionObjectivesText = `Session 1: Introduction, fundamental concepts and objectives:\n${manualObjectives}\n\nSession 2: Mastering and applying the concepts:\n${manualSubtopics || 'Application and case-studies.'}`;
      } else {
        setProgress(15);
        setStatusText('Loading lesson plan details...');
        let activePlan = selectedPlan;

        if (pdfFile) {
          const pdfBase64 = await fileToBase64(pdfFile);
          const genAI = new GoogleGenerativeAI(activeApiKey || '');
          const activeModelName = selectedModel || localStorage.getItem('gemini_model') || 'gemini-2.5-flash';
          const modelsToTry = getModelFallbackList(activeModelName);

          const promptText = `
            You are an expert curriculum parser. Analyze the attached PDF lesson plan.
            Extract the daily lesson plan structure and return it strictly formatted in the following ILAW JSON format.
            Do not include markdown wrappers, notes, or comments. Output ONLY the JSON.
            
            Required JSON structure:
            {
              "header": {
                "lesson_title": "Lesson title from PDF",
                "learning_area": "Subject name from PDF",
                "grade_level_section": "Grade / Section from PDF",
                "teachers": "Teacher name from PDF",
                "no_of_sessions": 4
              },
              "intentions": {
                "curriculum_standards": {
                  "learning_competency": "Learning competency text",
                  "content_standard": "Content standard text",
                  "performance_standard": "Performance standard text"
                }
              },
              "session_matrix": {
                "session_1": {
                  "learning_objectives": "Objectives for session 1"
                },
                "session_2": { "learning_objectives": "..." },
                "session_3": { "learning_objectives": "..." },
                "session_4": { "learning_objectives": "..." }
              }
            }
          `;

          let resultText = '';
          let lastError = null;
          
          for (const mName of modelsToTry) {
            try {
              const apiModelName = mName === 'gemini-3-flash' ? 'gemini-3-flash-preview' : mName;
              const model = genAI.getGenerativeModel({ model: apiModelName });
              setStatusText(`Converting PDF using ${mName}...`);
              const res = await model.generateContent([
                promptText,
                {
                  inlineData: {
                    data: pdfBase64,
                    mimeType: 'application/pdf'
                  }
                }
              ]);
              resultText = res.response.text();
              break;
            } catch (err: any) {
              console.warn(`PDF conversion failed with model ${mName}, trying next...`, err);
              lastError = err;
            }
          }

          if (!resultText) {
            throw lastError || new Error('All models failed to parse the PDF.');
          }

          const jsonString = resultText.replace(/```json|```/g, '').trim();
          const parsedPlan = JSON.parse(jsonString);
          if (!parsedPlan.header || !parsedPlan.session_matrix) {
            throw new Error('Parsed data is missing required standard lesson plan keys.');
          }
          
          activePlan = parsedPlan;
          setSelectedPlan(parsedPlan);
          
          try {
            const savedPlansStr = localStorage.getItem('drafted_lesson_plans') || '[]';
            const savedPlans = JSON.parse(savedPlansStr);
            const newPlan = {
              id: crypto.randomUUID(),
              lesson_title: `${parsedPlan.header.lesson_title || 'Imported'} (From PDF)`,
              subject_name: parsedPlan.header.learning_area || 'General',
              created_at: new Date().toISOString(),
              lesson_data: parsedPlan
            };
            savedPlans.push(newPlan);
            localStorage.setItem('drafted_lesson_plans', JSON.stringify(savedPlans));
            fetchSavedPlans();
          } catch (e) {
            console.error('Failed to cache parsed PDF plan:', e);
          }
        }

        if (!activePlan) {
          throw new Error('Please select or upload a lesson plan first.');
        }

        topic = activePlan.header?.lesson_title || 'ILAW Lesson Plan';
        contentStandard = activePlan.intentions?.curriculum_standards?.content_standard || 'N/A';
        performanceStandard = activePlan.intentions?.curriculum_standards?.performance_standard || 'N/A';
        competency = activePlan.intentions?.curriculum_standards?.learning_competency || 'N/A';
        
        const sessionMatrix = activePlan.session_matrix || {};
        Object.entries(sessionMatrix).forEach(([sKey, sVal]: [string, any]) => {
          sessionObjectivesText += `- ${sKey.replace('_', ' ').toUpperCase()}: ${sVal.learning_objectives || 'N/A'}\n`;
        });
      }

      setProgress(50);
      setStatusText('Generating presentation slide layout using Gemini AI...');

      const slidePromptText = `
        You are an expert Senior High School (SHS) AI Presentation Agent fully trained on the Department of Education (DepEd) Strengthened SHS Curriculum and the MATATAG Instructional Design Framework (IDF).
        Your task is to generate highly integrated, outcome-driven classroom presentation slide outlines tailored to the selected pathway:
        
        Selected Teaching Context:
        - Grade Level: ${gradeLevel}
        - Track/Pathway: ${trackPathway}
        - Subject Area: ${subjectArea}
        
        Lesson Details:
        - Topic / Lesson Title: ${topic}
        - Content Standards: ${contentStandard}
        - Performance Standards: ${performanceStandard}
        - Learning Competencies: ${competency}
        - Day/Session Objectives:
          ${sessionObjectivesText}

        DYNAMIC SLIDE ARCHITECTURE & INSTRUCTIONAL FLOW:
        Dynamically scale the total slide count (usually 6 to 10 slides) based on the topic's breadth, depth, and cognitive load. The presentation must strictly map to the four pillars using this pedagogical flow:

        1. Phase 1: Alignment & Priming (Mandatory Foundation)
           - Welcome / Title & DepEd Curriculum Mapping Slide
             * Title slide (bg: "emerald") presenting Topic, Grade, Track, Subject, Content Standards, and Performance Standards.
           - Session Objectives & Learning Competencies Slide (bg: "light")
             * Learner-centered presentation of objectives (Knowledge, Skills, Attitudes).
           - Integrative Cross-Disciplinary Hook Slide (bg: "light")
             * Connects prior knowledge or links today's topic to other core/career domains.
             
        2. Phase 2: Guided Inquiry & Analytical Deep-Dive (Dynamic Expansion)
           - Complex Case Challenge / Collaborative Exploration Slide (bg: "light")
             * Real-world scenario or workplace problem matching the track (ABM business case, STEM logic problem, TechPro/TESDA workplace setup scenario).
           - Concept Breakdown & Synthesis Slides (bg: "light")
             * Generate 1 to 3 slides as needed to systematically unpack definitions, theories, or skills. Split concepts to avoid cognitive overload.

        3. Phase 3: Validation & Strategic Exit (Mandatory Closure)
           - Performance Standard Demonstration / Workplace Immersion Slide (bg: "light")
             * Connects the topic directly to actual Philippine industries, CHED collegiate readiness competencies, or TechPro/TESDA regulations based on the selected Track.
           - Integrated Competency Check (Formative Assessment) Slide (bg: "light")
             * Formative checkpoint questions (HOTS multiple-choice or short-answer scenario-based questions) checking the session objectives.
           - Workplace Application Plan (WAP) / Actionable Agreement Slide (bg: "light")
             * Localized, independent task serving as student competency verification.

        RULES FOR HIGH READABILITY & EXCELLENT PRESENTATION:
        1. Keep text short, readable, and clean. No bulk text dumps.
        2. Format all content on each slide into two clear comparative columns ("leftTitle", "leftContent" vs "rightTitle", "rightContent") with 3-4 bullet points maximum per column.
        3. Do not include markdown code block wrappers (like \`\`\`json) in your response. Output the raw JSON list only.

        For EVERY slide in the JSON list, you MUST populate these fields:
        - "bg": "emerald" or "light"
        - "title": Title of the slide
        - "subtitle": Subtitle of the slide (applicable for bg: "emerald")
        - "pedagogicalGoal": Short pedagogical description of what this slide aims to achieve under the MATATAG framework
        - "layout": Specific layout suggestion in brackets (e.g. "[Layout: Comparative split-screen, technical blueprint layout]")
        - "leftTitle": Header text of the left column (leave blank for bg: "emerald")
        - "leftContent": Bulleted content text for the left column (leave blank for bg: "emerald")
        - "rightTitle": Header text of the right column (leave blank for bg: "emerald")
        - "rightContent": Bulleted content text for the right column (leave blank for bg: "emerald")
        - "visualCategory": For content slides (bg: "light"), choose one of these topic categories to embed a relevant high-resolution photo on the right: "ICT", "AFA", "FCS", "IND_ARTS", "STEM", "ABM", "HUMSS", "MATH", or "CORE" (if it is a text-only comparison slide with no image, leave this key blank or omit it).
        - "teacherPrompt": A sharp, out-loud interactive prompt or guide question the teacher should ask the class during this slide

        Required JSON structure:
        [
          {
            "bg": "emerald",
            "title": "Title",
            "subtitle": "Subtitle",
            "pedagogicalGoal": "Goal text",
            "layout": "[Layout text]",
            "teacherPrompt": "Prompt text"
          },
          {
            "bg": "light",
            "title": "Slide Title",
            "pedagogicalGoal": "Goal text",
            "layout": "[Layout text]",
            "leftTitle": "Left Header",
            "leftContent": "- Point 1\\n- Point 2",
            "rightTitle": "Right Header",
            "rightContent": "- Point 1\\n- Point 2",
            "visualCategory": "ICT",
            "teacherPrompt": "Interactive prompt question text"
          }
        ]
      `;

      let slidesText = '';
      let slideError = null;

      const activeGenAI = genAI || new GoogleGenerativeAI(activeApiKey || '');
      for (const mName of modelsToTry) {
        try {
          const apiModelName = mName === 'gemini-3-flash' ? 'gemini-3-flash-preview' : mName;
          const model = activeGenAI.getGenerativeModel({ model: apiModelName });
          setStatusText(`Drafting polished presentation slides using ${mName}...`);
          const res = await model.generateContent(slidePromptText);
          slidesText = res.response.text();
          break;
        } catch (err: any) {
          console.warn(`Slides drafting failed with model ${mName}, trying next...`, err);
          slideError = err;
        }
      }

      if (!slidesText) {
        throw slideError || new Error('All models failed to draft slides.');
      }

      const slidesCleanJson = slidesText.replace(/```json|```/g, '').trim();
      const slidesArray = JSON.parse(slidesCleanJson);
      if (!Array.isArray(slidesArray)) {
        throw new Error('Drafted presentation is not a valid JSON slides list.');
      }

      setProgress(85);
      setStatusText('Loading interactive slide previews...');
      setGeneratedSlides(slidesArray);
      setCurrentSlideIndex(0);

      setProgress(100);
      setStatusText('Slide preview successfully generated!');
      setMessage({ type: 'success', text: 'Slide preview loaded successfully! Review the interactive slides below before downloading.' });
    } catch (err: any) {
      console.error(err);
      setMessage({ type: 'error', text: `Failed to generate slide preview: ${err.message}` });
    } finally {
      setGenerating(false);
    }
  };

  const handleDownloadPresentation = async () => {
    if (generatedSlides.length === 0) return;

    setGenerating(true);
    setProgress(15);
    setStatusText('Rebuilding slide deck layout...');

    try {
      const title = generatedSlides[0].title || 'ILAW_Presentation';
      const pptxgen = (await import('pptxgenjs')).default;
      const pptx = new pptxgen();
      pptx.layout = 'LAYOUT_16x9';

      setProgress(30);
      setStatusText('Formatting slide layout masters...');

      // Color Palette Definition matching Project L.I.G.H.T. & Limay SHS portal theme
      const emeraldBg = '004A83'; // Navy Blue Title slide bg (replaces emerald bg)
      const lightBg = 'F8FAFC'; // Light content slide bg
      const darkGreen = '003762'; // Header dark navy text (replaces dark green)
      const darkText = '334155'; // Slate dark gray body text
      const accentOrange = 'BCB47C'; // Gold accent (replaces amber/accent orange)
      
      // Helper function to create section header slides
      const addSectionHeaderSlide = (title: string, subtitle: string) => {
        const slide = pptx.addSlide();
        // Background color
        slide.background = { color: emeraldBg };
        
        // Large Center Title
        slide.addText(title, {
          x: 1.0,
          y: 2.2,
          w: 11.3,
          h: 1.5,
          fontSize: 40,
          bold: true,
          color: 'FFFFFF',
          fontFace: 'Arial',
          align: 'left',
          valign: 'middle'
        });

        // Subtitle line
        slide.addText(subtitle, {
          x: 1.0,
          y: 3.7,
          w: 11.3,
          h: 0.8,
          fontSize: 18,
          color: 'BCB47C', // Gold subtitle text (replaces light emerald)
          fontFace: 'Arial',
          align: 'left',
          valign: 'top'
        });

        // Footer note
        slide.addText('ILAW Lesson Presentation • DepEd Limay SHS', {
          x: 1.0,
          y: 6.5,
          w: 11.3,
          h: 0.4,
          fontSize: 10,
          color: 'E2E8F0',
          fontFace: 'Arial',
          align: 'left'
        });

        return slide;
      };
      
      // Loop through generatedSlides array dynamically to compile the PowerPoint!
      generatedSlides.forEach((slideItem) => {
        let slideInstance;
        if (slideItem.bg === 'emerald') {
          slideInstance = addSectionHeaderSlide(slideItem.title, slideItem.subtitle || '');
        } else {
          const slide = pptx.addSlide();
          slideInstance = slide;
          slide.background = { color: lightBg };

          // Title
          slide.addText(slideItem.title, {
            x: 0.8,
            y: 0.5,
            w: 11.7,
            h: 0.6,
            fontSize: 24,
            bold: true,
            color: darkGreen,
            fontFace: 'Arial'
          });

          // Horizontal decorative line
          slide.addShape('rect', {
            x: 0.8,
            y: 1.2,
            w: 11.7,
            h: 0.03,
            fill: { color: emeraldBg }
          });

          // Left Column
          slide.addText(slideItem.leftTitle || 'Details', {
            x: 0.8,
            y: 1.5,
            w: 5.5,
            h: 0.4,
            fontSize: 16,
            bold: true,
            color: darkGreen,
            fontFace: 'Arial'
          });
          slide.addText(slideItem.leftContent || '', {
            x: 0.8,
            y: 2.0,
            w: 5.5,
            h: 4.2,
            fontSize: slideItem.visualCategory ? 15 : 13, // Larger text for visual/image slides!
            color: darkText,
            fontFace: 'Arial',
            valign: 'top',
            lineSpacing: 18
          });

          // Right Column (Text or Topic-specific Illustration image)
          if (slideItem.visualCategory) {
            slide.addImage({
              path: getCategoryImageUrl(slideItem.visualCategory),
              x: 6.8,
              y: 1.5,
              w: 5.7,
              h: 4.2
            });
          } else {
            slide.addText(slideItem.rightTitle || 'Details', {
              x: 6.8,
              y: 1.5,
              w: 5.7,
              h: 0.4,
              fontSize: 16,
              bold: true,
              color: darkGreen,
              fontFace: 'Arial'
            });
            slide.addText(slideItem.rightContent || '', {
              x: 6.8,
              y: 2.0,
              w: 5.7,
              h: 4.2,
              fontSize: 13,
              color: darkText,
              fontFace: 'Arial',
              valign: 'top',
              lineSpacing: 18
            });
          }
        }

        // Add Speaker Notes (Pedagogical metadata notes)
        let notesText = '';
        if (slideItem.pedagogicalGoal) notesText += `Pedagogical Goal:\n${slideItem.pedagogicalGoal}\n\n`;
        if (slideItem.layout) notesText += `Visual Layout Guideline:\n${slideItem.layout}\n\n`;
        if (slideItem.teacherPrompt) notesText += `Teacher's Interactive Prompt:\n"${slideItem.teacherPrompt}"`;
        if (notesText.trim() && slideInstance) {
          slideInstance.addNotes(notesText);
        }
      });

      setProgress(95);
      setStatusText('Compiling PowerPoint file slides...');

      const fileName = `${title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_slides.pptx`;
      await pptx.writeFile({ fileName });

      setProgress(100);
      setStatusText('PowerPoint Presentation Generated!');
      setMessage({ type: 'success', text: `Successfully generated and downloaded slides file: ${fileName}` });
    } catch (err: any) {
      console.error(err);
      setMessage({ type: 'error', text: `Failed to generate PowerPoint: ${err.message}` });
    } finally {
      setGenerating(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 text-gray-900 pb-16">
      {/* Premium Header Banner */}
      <div className="bg-gradient-to-r from-[#004A83] via-[#003762] to-[#BCB47C] text-white shadow-md">
        <div className="max-w-[1600px] mx-auto px-8 py-2 flex items-center justify-between text-xs font-semibold">
          <div className="flex items-center gap-3">
            <img src="/assets/lshs-logo.png" alt="LSHS Logo" className="h-7 w-7 object-contain bg-white rounded-full p-0.5 border border-[#BCB47C]/50 shadow-sm" />
            <span className="ml-1">DepEd Limay SHS Portal</span>
          </div>
          <Link 
            href="/"
            className="bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs px-3 py-1.5 border border-slate-200 rounded-lg shadow-sm flex items-center gap-1.5 transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-3.5 h-3.5" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" />
            </svg>
            Back to Dashboard
          </Link>
        </div>
      </div>

      <div className="max-w-[1600px] mx-auto px-6 py-10 space-y-10">
        <header className="text-center space-y-3">
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#004A83] uppercase flex items-center justify-center gap-3">
            Project L.I.G.H.T. Presentation Creator
            <span className="bg-amber-100 text-amber-800 text-xs font-semibold px-2.5 py-1 rounded-full border border-amber-200 normal-case tracking-normal">Preview</span>
          </h1>
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider -mt-1">
            Lesson Innovation and Generative Hub for Teachers
          </p>
          <h2 className="text-sm font-semibold text-slate-700 max-w-2xl mx-auto leading-relaxed">
            An Automated Workflow Co-Pilot for Limay SHS Educators
          </h2>
          <div className="py-1">
            <span className="text-xs font-semibold italic text-[#5c5738] bg-[#BCB47C]/20 border border-[#BCB47C]/40 px-3 py-1 rounded-full shadow-sm">
              Less time prepping, more time teaching.
            </span>
          </div>
          <p className="text-sm text-slate-600 font-medium leading-relaxed max-w-2xl mx-auto">
            Mapping your curriculum targets to give you back your weekends. Select an active lesson plan to auto-generate styled presentation slide previews.
          </p>
          <div className="w-24 h-1 bg-[#004A83] mx-auto rounded-full mt-4"></div>
        </header>

        {/* New Features & Disclaimer Alert Box */}
        <div className="bg-[#004A83]/5 border border-[#004A83]/20 rounded-xl p-5 space-y-2 text-xs text-slate-700 animate-fadeIn">
          <div className="flex items-center gap-2 text-[#004A83] font-semibold uppercase tracking-wider text-xs">
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
            </span>
            New Feature: Direct PDF Processing & Live Slide Previews
          </div>
          <p className="leading-relaxed">
            <strong>What's New:</strong> You can now upload complete ILAW Lesson Plans in <strong>PDF format</strong> directly! The system will automatically extract and structure your lesson data.
          </p>
          <p className="leading-relaxed text-slate-500 italic">
            <strong>Disclaimer:</strong> This tool uses generative AI to structure presentations based on your lesson plan content. It summarises, reformats, and structures slides dynamically according to DepEd guidelines without copying raw bulk paragraphs directly. Please review generated previews prior to downloading.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          {/* Controls Column */}
          <div className="lg:col-span-1 bg-white p-6 rounded-xl border border-gray-200 shadow-sm space-y-6">
             <h2 className="text-lg font-bold text-gray-800 border-b pb-2">Generate Presentation</h2>

            {/* Grade Level Select */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wide">
                1. Grade Level
              </label>
              <div className="grid grid-cols-2 gap-2">
                {['Grade 11', 'Grade 12'].map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setGradeLevel(g)}
                    className={`py-2 text-xs font-bold rounded-lg border transition-all cursor-pointer ${
                      gradeLevel === g
                        ? 'bg-[#004A83] text-white border-[#004A83] shadow-sm'
                        : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>

            {/* Track/Pathway Selection */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wide">
                2. Track / Pathway
              </label>
              <div className="grid grid-cols-2 gap-2">
                {['Academic Track', 'TechPro Track'].map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => {
                      setTrackPathway(t);
                      // Reset subjectArea to a default corresponding to the track
                      if (t === 'Academic Track') {
                        setSubjectArea('General Mathematics');
                      } else {
                        setSubjectArea('ICT: Computer Systems Servicing (CSS)');
                      }
                    }}
                    className={`py-2 text-xs font-bold rounded-lg border transition-all cursor-pointer ${
                      trackPathway === t
                        ? 'bg-[#004A83] text-white border-[#004A83] shadow-sm'
                        : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            {/* Subject Area dropdown */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wide">
                3. Subject Area Menu
              </label>
              <select
                value={subjectArea}
                onChange={(e) => setSubjectArea(e.target.value)}
                className="w-full p-2.5 border border-gray-300 rounded-lg text-xs text-gray-800 font-bold bg-white focus:ring-2 focus:ring-[#004A83]/20 outline-none"
              >
                <optgroup label="Core Subjects (Both Tracks)">
                  <option value="Effective Communication / Mabisang Komunikasyon">Effective Communication / Mabisang Komunikasyon</option>
                  <option value="General Mathematics">General Mathematics</option>
                  <option value="General Science">General Science</option>
                  <option value="Life and Career Skills">Life and Career Skills</option>
                  <option value="Pag-aaral ng Kasaysayan at Lipunang Pilipino">Pag-aaral ng Kasaysayan at Lipunang Pilipino</option>
                </optgroup>

                {trackPathway === 'Academic Track' ? (
                  <optgroup label="Academic Track Electives">
                    <option value="STEM: Pre-Calculus">STEM: Pre-Calculus</option>
                    <option value="STEM: Basic Calculus">STEM: Basic Calculus</option>
                    <option value="STEM: General Physics 1 or 2">STEM: General Physics 1 or 2</option>
                    <option value="STEM: General Chemistry 1 or 2">STEM: General Chemistry 1 or 2</option>
                    <option value="STEM: General Biology 1 or 2">STEM: General Biology 1 or 2</option>
                    <option value="STEM: Disaster Readiness and Risk Reduction (DRRR)">STEM: Disaster Readiness and Risk Reduction (DRRR)</option>
                    <option value="ABM: Fundamentals of Accountancy, Business, and Management (FABM) 1 or 2">ABM: Fundamentals of Accountancy, Business, and Management (FABM) 1 or 2</option>
                    <option value="ABM: Business Finance">ABM: Business Finance</option>
                    <option value="ABM: Organization and Management">ABM: Organization and Management</option>
                    <option value="ABM: Principles of Marketing">ABM: Principles of Marketing</option>
                    <option value="ABM: Applied Economics">ABM: Applied Economics</option>
                    <option value="ABM: Business Ethics and Social Responsibility">ABM: Business Ethics and Social Responsibility</option>
                    <option value="HUMSS: Creative Writing / Malikhaing Pagsulat">HUMSS: Creative Writing / Malikhaing Pagsulat</option>
                    <option value="HUMSS: Introduction to World Religions and Belief Systems">HUMSS: Introduction to World Religions and Belief Systems</option>
                    <option value="HUMSS: Creative Nonfiction">HUMSS: Creative Nonfiction</option>
                    <option value="HUMSS: Trends, Networks, and Critical Thinking in the 21st Century Culture">HUMSS: Trends, Networks, and Critical Thinking in the 21st Century Culture</option>
                    <option value="HUMSS: Philippine Politics and Governance">HUMSS: Philippine Politics and Governance</option>
                    <option value="HUMSS: Community Engagement, Solidarity, and Citizenship">HUMSS: Community Engagement, Solidarity, and Citizenship</option>
                    <option value="HUMSS: Disciplines and Ideas in the Social Sciences / Applied Social Sciences">HUMSS: Disciplines and Ideas in the Social Sciences / Applied Social Sciences</option>
                  </optgroup>
                ) : (
                  <optgroup label="TechPro Track Electives">
                    <option value="ICT: Computer Systems Servicing (CSS)">ICT: Computer Systems Servicing (CSS)</option>
                    <option value="ICT: Contact Center Services">ICT: Contact Center Services</option>
                    <option value="ICT: Illustration and Animation">ICT: Illustration and Animation</option>
                    <option value="ICT: Medical Transcription">ICT: Medical Transcription</option>
                    <option value="ICT: Computer Programming Java">ICT: Computer Programming Java</option>
                    <option value="ICT: Computer Programming .NET Technology">ICT: Computer Programming .NET Technology</option>
                    <option value="ICT: Computer Programming Oracle Database">ICT: Computer Programming Oracle Database</option>
                    <option value="AFA: Agricultural Crops Production">AFA: Agricultural Crops Production</option>
                    <option value="AFA: Organic Agriculture Production">AFA: Organic Agriculture Production</option>
                    <option value="AFA: Animal Production (Poultry/Swine)">AFA: Animal Production (Poultry/Swine)</option>
                    <option value="AFA: Food Processing (Fish/Meat/Fruits)">AFA: Food Processing (Fish/Meat/Fruits)</option>
                    <option value="AFA: Aquaculture and Fish Capture">AFA: Aquaculture and Fish Capture</option>
                    <option value="Family & Consumer Science: Bakery and Pastry Production / Kitchen Operations">Family & Consumer Science: Bakery and Pastry Production / Kitchen Operations</option>
                    <option value="Family & Consumer Science: Food and Beverage Services (FBS)">Family & Consumer Science: Food and Beverage Services (FBS)</option>
                    <option value="Family & Consumer Science: Tour Guiding & Tourism Services">Family & Consumer Science: Tour Guiding & Tourism Services</option>
                    <option value="Family & Consumer Science: Housekeeping & Front Office Operations">Family & Consumer Science: Housekeeping & Front Office Operations</option>
                    <option value="Family & Consumer Science: Caregiving (Adult and Child Care)">Family & Consumer Science: Caregiving (Adult and Child Care)</option>
                    <option value="Family & Consumer Science: Dressmaking and Tailoring / Garment Artisanal">Family & Consumer Science: Dressmaking and Tailoring / Garment Artisanal</option>
                    <option value="Industrial Arts: Shielded Metal Arc Welding (SMAW) / Manual Metal Arc Welding">Industrial Arts: Shielded Metal Arc Welding (SMAW) / Manual Metal Arc Welding</option>
                    <option value="Industrial Arts: Electrical Installation and Maintenance (EIM)">Industrial Arts: Electrical Installation and Maintenance (EIM)</option>
                    <option value="Industrial Arts: Electronic Products Assembly and Servicing (EPAS)">Industrial Arts: Electronic Products Assembly and Servicing (EPAS)</option>
                    <option value="Industrial Arts: Automotive Servicing">Industrial Arts: Automotive Servicing</option>
                    <option value="Industrial Arts: Carpentry and Masonry">Industrial Arts: Carpentry and Masonry</option>
                  </optgroup>
                )}
              </select>
            </div>

            <div className="h-px bg-gray-200 my-2"></div>

            {/* Entry Mode Toggle */}
            <div className="flex bg-slate-100 p-1.5 rounded-xl border border-slate-200">
              <button
                type="button"
                onClick={() => setEntryMode('file')}
                className={`flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                  entryMode === 'file' 
                    ? 'bg-white text-[#004A83] shadow-sm' 
                    : 'text-slate-600 hover:text-slate-800'
                }`}
              >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12.75V12A2.25 2.25 0 0 1 4.5 9.75h15A2.25 2.25 0 0 1 21.75 12v.75m-8.69-6.44-2.12-2.12a1.5 1.5 0 0 0-1.061-.44H4.5A2.25 2.25 0 0 0 2.25 6v12a2.25 2.25 0 0 0 2.25 2.25h15A2.25 2.25 0 0 0 21.75 18V9a2.25 2.25 0 0 0-2.25-2.25h-5.379a1.5 1.5 0 0 1-1.06-.44Z" />
                </svg>
                Import ILAW Plan
              </button>
              <button
                type="button"
                onClick={() => setEntryMode('manual')}
                className={`flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                  entryMode === 'manual' 
                    ? 'bg-white text-[#004A83] shadow-sm' 
                    : 'text-slate-600 hover:text-slate-800'
                }`}
              >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0 1 15.75 21H5.25A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10" />
                </svg>
                Fast Manual Entry
              </button>
            </div>

            {entryMode === 'file' ? (
              <div className="space-y-4">
                {/* Option A: Dropdown from browser database */}
                <div className="space-y-2">
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wide">
                    Option A: Choose from Drafted Plans ({savedPlans.length})
                  </label>
                  <select
                    value={selectedPlanId}
                    onChange={(e) => handleSelectPlan(e.target.value)}
                    className="w-full p-2.5 border border-gray-300 rounded-lg text-sm text-gray-800 font-medium bg-white focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none"
                  >
                    <option value="">-- Choose saved plan --</option>
                    {savedPlans.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.lesson_title} ({p.subject_name})
                      </option>
                    ))}
                  </select>
                </div>

                {/* OR Separator */}
                <div className="flex items-center gap-3">
                  <div className="flex-1 h-px bg-gray-200"></div>
                  <span className="text-xs font-semibold text-slate-400 uppercase">OR</span>
                  <div className="flex-1 h-px bg-gray-200"></div>
                </div>

                {/* Option B: File uploader */}
                <div className="space-y-2">
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wide">
                    Option B: Upload Lesson Plan File (.JSON)
                  </label>
                  <input
                    type="file"
                    accept=".json,.pdf"
                    onChange={handleFileUpload}
                    className="w-full text-xs text-gray-500 file:mr-4 file:py-2.5 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100 cursor-pointer"
                  />
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Manual Lesson Title */}
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wide">
                    Title of the Lesson
                  </label>
                  <input
                    type="text"
                    value={manualTitle}
                    onChange={(e) => setManualTitle(e.target.value)}
                    placeholder="e.g. Introduction to Personal Finance"
                    className="w-full p-2.5 border border-gray-300 rounded-lg text-xs bg-white text-gray-800 outline-none focus:ring-1 focus:ring-emerald-500 font-medium"
                  />
                </div>

                {/* Manual Objectives */}
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wide">
                    Learning Objectives
                  </label>
                  <textarea
                    value={manualObjectives}
                    onChange={(e) => setManualObjectives(e.target.value)}
                    placeholder="e.g. Explain compound interest, compare budget models, and calculate simple interest formulas."
                    rows={3}
                    className="w-full p-2.5 border border-gray-300 rounded-lg text-xs bg-white text-gray-800 outline-none focus:ring-1 focus:ring-emerald-500 font-medium resize-none"
                  />
                </div>

                {/* Manual Subtopics */}
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wide">
                    Subtopics / Core Concepts (Optional)
                  </label>
                  <textarea
                    value={manualSubtopics}
                    onChange={(e) => setManualSubtopics(e.target.value)}
                    placeholder="e.g. Simple vs Compound interest, 50-30-20 budget plan, emergency fund creation."
                    rows={2}
                    className="w-full p-2.5 border border-gray-300 rounded-lg text-xs bg-white text-gray-800 outline-none focus:ring-1 focus:ring-emerald-500 font-medium resize-none"
                  />
                </div>
              </div>
            )}



            {(entryMode === 'manual' || selectedPlan || pdfFile) && (
              <button
                type="button"
                onClick={handleGeneratePresentation}
                disabled={generating}
                className="w-full bg-[#004A83] hover:bg-[#003762] text-white font-bold py-3 px-4 rounded-xl shadow-md transition-colors active:scale-95 text-sm flex items-center justify-center gap-2 cursor-pointer disabled:bg-slate-300 disabled:cursor-not-allowed"
              >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 20.25h12m-7.5-3v3m3-3v3m-10.125-3h17.25c.621 0 1.125-.504 1.125-1.125V4.875c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125Z" />
                </svg>
                {generating ? 'Drafting Presentation Slides...' : 'Generate Presentation Slides'}
              </button>
            )}

            {message && (
              <div className={`p-4 rounded-xl text-xs border ${
                message.type === 'success' ? 'bg-green-50 border-green-200 text-green-700 font-medium' : 
                message.type === 'error' ? 'bg-red-50 border-red-200 text-red-700 font-medium' :
                'bg-blue-50 border-blue-200 text-blue-700 animate-pulse'
              }`}>
                {message.text}
              </div>
            )}
          </div>

          {/* Details & List Column */}
          <div className="lg:col-span-2 space-y-6">
            {/* selected plan info card */}
            {selectedPlan && (
              <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm space-y-4">
                <h3 className="text-lg font-bold text-[#004A83] border-b pb-2">Active Plan Details</h3>
                <div className="text-xs space-y-2 text-gray-700">
                  <p><strong>Lesson Title:</strong> {selectedPlan.header?.lesson_title || 'Untitled'}</p>
                  <p><strong>Learning Area:</strong> {selectedPlan.header?.learning_area || 'General'}</p>
                  <p><strong>Grade Level & Section:</strong> {selectedPlan.header?.grade_level_section || 'N/A'}</p>
                  <p><strong>No. of Sessions:</strong> {selectedPlan.header?.no_of_sessions || 4} Session(s)</p>
                  <p><strong>Prepared by:</strong> {selectedPlan.header?.teachers || 'N/A'}</p>
                </div>
              </div>
            )}

            {pdfFile && (
              <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm space-y-4">
                <h3 className="text-lg font-bold text-[#004A83] border-b pb-2">Active PDF Details</h3>
                <div className="text-xs space-y-2 text-gray-700">
                  <p><strong>File Name:</strong> {pdfFile.name}</p>
                  <p><strong>File Size:</strong> {(pdfFile.size / 1024 / 1024).toFixed(2)} MB</p>
                  <p><strong>Status:</strong> Ready to convert & generate slides.</p>
                </div>
              </div>
            )}

            {/* List of saved plans in local storage */}
            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm space-y-4">
              <h3 className="text-lg font-bold text-gray-800 border-b pb-2">Drafted ILAW Plans Database</h3>
              {savedPlans.length === 0 ? (
                <p className="text-xs text-gray-400 italic py-4 text-center">No lesson plans drafted yet. Go to Lesson Planner page to draft.</p>
              ) : (
                <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2">
                  {savedPlans.map((p) => (
                    <div
                      key={p.id}
                      onClick={() => handleSelectPlan(p.id)}
                      className={`flex items-center justify-between p-3 rounded-lg border transition-all cursor-pointer ${
                        selectedPlanId === p.id 
                          ? 'border-[#004A83] bg-emerald-50/50 shadow-sm' 
                          : 'border-gray-150 bg-gray-50/50 hover:bg-gray-50'
                      }`}
                    >
                      <div className="min-w-0 flex-1 pr-2">
                        <h4 className="font-bold text-xs text-gray-800 truncate">{p.lesson_title}</h4>
                        <p className="text-xs text-slate-400 font-medium">
                          {p.subject_name} • {new Date(p.created_at).toLocaleDateString()}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => handleDeletePlan(p.id, e)}
                        className="text-gray-400 hover:text-red-500 p-1.5 rounded hover:bg-red-50 transition-colors shrink-0"
                        title="Delete saved plan"
                        aria-label="Delete saved plan"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor" className="w-4 h-4" aria-hidden="true">
                          <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
                        </svg>
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Widescreen Interactive Slide Preview Pane / Empty State */}
            {generatedSlides.length === 0 ? (
              <div className="bg-white p-12 rounded-xl border border-slate-200 shadow-sm text-center space-y-4">
                <div className="w-14 h-14 mx-auto rounded-full bg-slate-100 flex items-center justify-center text-slate-400">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-7 h-7" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 3v11.25A2.25 2.25 0 0 0 6 16.5h2.25M3.75 3h-1.5m1.5 0h16.5m0 0h1.5m-1.5 0v11.25A2.25 2.25 0 0 1 18 16.5h-2.25m-7.5 0h7.5m-7.5 0-1 3m8.5-3 1 3m0 0 .5 1.5m-.5-1.5h-9.5m0 0-.5 1.5m.75-9 3-3 2.143 2.143L15.75 6" />
                  </svg>
                </div>
                <div className="space-y-1 max-w-md mx-auto">
                  <h3 className="text-base font-semibold text-slate-800">
                    No Presentation Slides Generated Yet
                  </h3>
                  <p className="text-sm text-slate-500 leading-relaxed">
                    Select a saved lesson plan above or enter topics manually, then click &apos;Generate Presentation Slides&apos; to preview and download.
                  </p>
                </div>
              </div>
            ) : (
              <div className="bg-white p-8 rounded-xl border border-slate-200 shadow-sm space-y-6">
                <div className="flex items-center justify-between border-b border-slate-200 pb-4">
                  <div>
                    <h3 className="text-xl font-bold text-slate-800">Generated PowerPoint Slide Preview</h3>
                    <p className="text-xs text-slate-500">Widescreen 16:9 layout rendering (Interactive Preview)</p>
                  </div>
                  <button
                    type="button"
                    onClick={handleDownloadPresentation}
                    className="bg-[#004A83] hover:bg-[#003762] text-white font-semibold py-2.5 px-5 rounded-lg shadow-md text-xs flex items-center gap-1.5 transition-all cursor-pointer active:scale-95"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-4 h-4" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3" />
                    </svg>
                    Download PowerPoint Slides
                  </button>
                </div>

                {/* Slide Box (16:9 Ratio Container) */}
                <div className="relative aspect-[16/9] w-full max-w-4xl mx-auto rounded-xl shadow-lg overflow-hidden border border-slate-200 flex flex-col font-sans select-none transition-all duration-300">
                  {generatedSlides[currentSlideIndex].bg === 'emerald' ? (
                    // Section Header Slide
                    <div className="absolute inset-0 bg-[#004A83] text-white p-8 sm:p-12 flex flex-col justify-between">
                      <div className="space-y-4 my-auto">
                        <h2 className="text-xl sm:text-3xl font-semibold tracking-tight leading-tight">
                          {generatedSlides[currentSlideIndex].title}
                        </h2>
                        <p className="text-[#BCB47C] text-xs sm:text-sm font-semibold whitespace-pre-line leading-relaxed">
                          {generatedSlides[currentSlideIndex].subtitle}
                        </p>
                      </div>
                      <div className="text-xs text-slate-300/80 font-semibold border-t border-white/20 pt-3">
                        ILAW Lesson Presentation • DepEd Limay SHS
                      </div>
                    </div>
                  ) : (
                    // Light Content Slide
                    <div className="absolute inset-0 bg-slate-50 text-slate-800 p-6 sm:p-8 flex flex-col justify-between">
                      <div className="space-y-3 flex-1 flex flex-col">
                        {/* Header */}
                        <div className="space-y-1">
                          <h2 className="text-base sm:text-lg font-semibold text-[#004A83] tracking-tight">
                            {generatedSlides[currentSlideIndex].title}
                          </h2>
                          <div className="h-0.5 bg-[#004A83] w-full rounded-full"></div>
                        </div>

                        {/* Columns */}
                        <div className="grid grid-cols-2 gap-6 flex-1 items-start mt-2">
                          {/* Left Column */}
                          <div className="space-y-1.5 max-h-[180px] overflow-y-auto pr-1">
                            <h3 className="text-xs font-semibold text-[#004A83] uppercase tracking-wider">
                              {generatedSlides[currentSlideIndex].leftTitle}
                            </h3>
                            <p className={`text-slate-700 font-medium whitespace-pre-line leading-relaxed ${
                              generatedSlides[currentSlideIndex].visualCategory ? 'text-xs sm:text-sm font-semibold text-slate-800' : 'text-xs'
                            }`}>
                              {generatedSlides[currentSlideIndex].leftContent}
                            </p>
                          </div>

                          {/* Right Column: either Text or a gorgeous Unsplash Photo */}
                          {generatedSlides[currentSlideIndex].visualCategory ? (
                            <div className="relative h-full w-full rounded-lg overflow-hidden border border-slate-200 shadow-sm min-h-[140px] max-h-[175px]">
                              <img
                                src={getCategoryImageUrl(generatedSlides[currentSlideIndex].visualCategory)}
                                alt={generatedSlides[currentSlideIndex].visualCategory}
                                className="absolute inset-0 w-full h-full object-cover"
                              />
                              <div className="absolute bottom-2 right-2 bg-slate-900/80 text-white font-semibold text-xs px-2 py-0.5 rounded uppercase tracking-wider">
                                {generatedSlides[currentSlideIndex].visualCategory} Context Photo
                              </div>
                            </div>
                          ) : (
                            <div className="space-y-1.5 max-h-[180px] overflow-y-auto pr-1">
                              <h3 className="text-xs font-semibold text-[#004A83] uppercase tracking-wider">
                                {generatedSlides[currentSlideIndex].rightTitle}
                              </h3>
                              <p className="text-xs text-slate-700 font-medium whitespace-pre-line leading-relaxed">
                                {generatedSlides[currentSlideIndex].rightContent}
                              </p>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Footer */}
                      <div className="text-xs text-slate-500 font-medium border-t border-slate-200 pt-2 flex items-center justify-between">
                        <span>ILAW Lesson Presentation • DepEd Limay SHS</span>
                        <span>Slide {currentSlideIndex + 1} of {generatedSlides.length}</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Slider Controls */}
                <div className="flex items-center justify-between bg-slate-50 p-4 rounded-xl border border-slate-200">
                  <button
                    type="button"
                    onClick={() => setCurrentSlideIndex(prev => Math.max(0, prev - 1))}
                    disabled={currentSlideIndex === 0}
                    aria-label="Previous slide"
                    className="bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 font-semibold px-4 py-2 rounded-lg text-xs flex items-center gap-1.5 transition-colors cursor-pointer active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-3.5 h-3.5" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" />
                    </svg>
                    Previous Slide
                  </button>
                  <div className="text-xs font-semibold text-slate-600">
                    Slide {currentSlideIndex + 1} of {generatedSlides.length}
                  </div>
                  <button
                    type="button"
                    onClick={() => setCurrentSlideIndex(prev => Math.min(generatedSlides.length - 1, prev + 1))}
                    disabled={currentSlideIndex === generatedSlides.length - 1}
                    aria-label="Next slide"
                    className="bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 font-semibold px-4 py-2 rounded-lg text-xs flex items-center gap-1.5 transition-colors cursor-pointer active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Next Slide
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-3.5 h-3.5" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
                    </svg>
                  </button>
                </div>

                {/* Pedagogical metadata notes card */}
                {(generatedSlides[currentSlideIndex].pedagogicalGoal || 
                  generatedSlides[currentSlideIndex].layout || 
                  generatedSlides[currentSlideIndex].teacherPrompt) && (
                  <div className="bg-[#004A83]/5 border border-[#004A83]/20 rounded-xl p-5 space-y-4">
                    <h4 className="text-[#004A83] font-semibold text-xs uppercase tracking-wider">Pedagogical Presentation Meta-Guide</h4>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                      {generatedSlides[currentSlideIndex].pedagogicalGoal && (
                        <div className="space-y-1">
                          <span className="font-semibold text-slate-500 block uppercase text-xs">Pedagogical Goal</span>
                          <p className="text-slate-700 font-medium">{generatedSlides[currentSlideIndex].pedagogicalGoal}</p>
                        </div>
                      )}
                      {generatedSlides[currentSlideIndex].layout && (
                        <div className="space-y-1">
                          <span className="font-semibold text-slate-500 block uppercase text-xs">Visual Layout Guideline</span>
                          <p className="text-slate-700 font-medium">{generatedSlides[currentSlideIndex].layout}</p>
                        </div>
                      )}
                      {generatedSlides[currentSlideIndex].teacherPrompt && (
                        <div className="space-y-1">
                          <span className="font-semibold text-[#004A83] block uppercase text-xs">Teacher&apos;s Interactive Prompt</span>
                          <p className="text-slate-800 font-bold italic">&ldquo;{generatedSlides[currentSlideIndex].teacherPrompt}&rdquo;</p>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div> {/* Closes right column lg:col-span-2 */}
        </div> {/* Closes grid grid-cols-1 lg:grid-cols-3 */}
      </div> {/* Closes main container max-w-[1600px] */}

      {/* Generator Loading Modal */}
      {generating && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[9999] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-8 max-w-md w-full shadow-2xl border border-slate-100 flex flex-col items-center text-center space-y-6">
            <div className="relative flex items-center justify-center w-24 h-24">
              <div className="absolute inset-0 rounded-full bg-emerald-500/10 animate-ping"></div>
              <div className="absolute inset-2 rounded-full border-4 border-emerald-500/20"></div>
              <div className="absolute inset-2 rounded-full border-4 border-transparent border-t-[#004A83] animate-spin"></div>
              <div className="relative bg-emerald-100 text-emerald-700 p-4 rounded-full shadow-inner animate-pulse">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-8 h-8" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 20.25h12m-7.5-3v3m3-3v3m-10.125-3h17.25c.621 0 1.125-.504 1.125-1.125V4.875c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125Z" />
                </svg>
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="text-xl font-bold text-gray-800">Drafting with Project L.I.G.H.T.</h3>
              <p className="text-xs font-semibold text-[#004A83] animate-pulse">
                Less time prepping, more time teaching.
              </p>
              <p className="text-xs text-gray-500 min-h-[40px] px-2 leading-relaxed">
                {statusText}
              </p>
            </div>

            <div className="w-full space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-bold text-emerald-800">
                  <span>Progress</span>
                  <span>{progress}%</span>
                </div>
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                  <div 
                    className="bg-[#004A83] h-full rounded-full transition-all duration-300 ease-out" 
                    style={{ width: `${progress}%` }}
                  ></div>
                </div>
              </div>
            </div>
            
            <p className="text-xs text-slate-400 italic">
              ILAW Slide Deck Builder • Client-side Generation
            </p>
          </div>
        </div>
      )}
    </main>
  );
}
