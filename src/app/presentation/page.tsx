'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { GoogleGenerativeAI } from '@google/generative-ai';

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
    if (!confirm('Are you sure you want to delete this saved lesson plan?')) return;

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

  const buildSlidesList = (activePlan: any) => {
    const title = activePlan.header?.lesson_title || 'ILAW Lesson Plan';
    const subject = activePlan.header?.learning_area || 'General Subject';
    const grade = activePlan.header?.grade_level_section || 'SHS';
    const teacher = activePlan.header?.teachers || 'DepEd Teacher';
    
    const list: any[] = [];
    
    list.push({
      bg: 'emerald',
      title: title,
      subtitle: `Subject: ${subject} | Grade Level & Section: ${grade}\nPrepared by: ${teacher}`
    });

    list.push({
      bg: 'light',
      title: 'Curriculum Intentions & Standards',
      leftTitle: 'Learning Competency',
      leftContent: activePlan.intentions?.curriculum_standards?.learning_competency || 'Competencies not specified.',
      rightTitle: 'Content & Performance Standards',
      rightContent: `Content Standard:\n${activePlan.intentions?.curriculum_standards?.content_standard || 'N/A'}\n\nPerformance Standard:\n${activePlan.intentions?.curriculum_standards?.performance_standard || 'N/A'}`
    });

    const sessionMatrix = activePlan.session_matrix || {};
    const learningJourney = activePlan.learning_experience_journey || {};
    const sessionsToRender = ['session_1', 'session_2', 'session_3', 'session_4'];
    const noOfSessions = activePlan.header?.no_of_sessions || 4;

    for (let idx = 0; idx < noOfSessions; idx++) {
      const sKey = sessionsToRender[idx];
      const sessionLabel = `Session ${idx + 1}`;
      const sessionData = sessionMatrix[sKey] || {};
      const journeyData = learningJourney[sKey] || {};

      list.push({
        bg: 'light',
        title: `${sessionLabel}: Pre-Lesson & Objectives`,
        leftTitle: 'Learning Objectives',
        leftContent: sessionData.learning_objectives || 'Objectives not specified.',
        rightTitle: 'Pre-Lesson Tasks',
        rightContent: journeyData.pre_lesson || 'No pre-lesson tasks.'
      });

      list.push({
        bg: 'light',
        title: `${sessionLabel}: Activities Flow`,
        leftTitle: 'Instructional Activities & Steps',
        leftContent: journeyData.flow?.activities || 'No activities detailed.',
        rightTitle: 'Design Principles & Notes',
        rightContent: journeyData.flow?.design_principles_notes || 'No design notes.'
      });

      list.push({
        bg: 'light',
        title: `${sessionLabel}: Learning Resources & Contingency`,
        leftTitle: 'Materials & Assets',
        leftContent: Array.isArray(journeyData.learning_resources?.assets)
          ? journeyData.learning_resources.assets.join('\n')
          : journeyData.learning_resources?.assets || 'No resources specified.',
        rightTitle: 'Contingency Clause',
        rightContent: journeyData.learning_resources?.contingency_clause || 'No contingency clause.'
      });

      list.push({
        bg: 'light',
        title: `${sessionLabel}: Interdisciplinary Integrations`,
        leftTitle: 'DepEd Linkages',
        leftContent: `Entrepreneurship Link:\n${journeyData.integration_grid?.entrepreneurship || 'N/A'}\n\nWork Immersion Link:\n${journeyData.integration_grid?.work_immersion || 'N/A'}`,
        rightTitle: 'Academic Integrations',
        rightContent: `English Link:\n${journeyData.integration_grid?.english || 'N/A'}\n\nMath Link:\n${journeyData.integration_grid?.mathematics || 'N/A'}\n\nScience Link:\n${journeyData.integration_grid?.science || 'N/A'}`
      });

      list.push({
        bg: 'light',
        title: `${sessionLabel}: Extended Learning & Assessment`,
        leftTitle: 'Extended Opportunities',
        leftContent: journeyData.extended_learning_opportunities || 'No extended opportunities.',
        rightTitle: 'Formative Assessment',
        rightContent: activePlan.continuous_evaluation?.[sKey]?.formative_assessment || 'No formative assessment.'
      });
    }

    const refs = activePlan.ways_forward?.reflections || {};
    const refNotes: string[] = [];
    if (refs.session_1) refNotes.push(`Session 1:\n${refs.session_1}`);
    if (refs.session_2) refNotes.push(`Session 2:\n${refs.session_2}`);
    if (refs.session_3) refNotes.push(`Session 3:\n${refs.session_3}`);
    if (refs.session_4) refNotes.push(`Session 4:\n${refs.session_4}`);
    else if (activePlan.self_check_rubric?.coaching_session_notes) refNotes.push(`Session 4 (Remediation Notes):\n${activePlan.self_check_rubric.coaching_session_notes}`);

    list.push({
      bg: 'light',
      title: 'ILAW Continuous Evaluation & Reflections',
      leftTitle: 'Feedback Systems',
      leftContent: activePlan.continuous_evaluation?.session_1?.feedback_system || 'Feedback systems not specified.',
      rightTitle: 'Self-Check & Coaching Notes',
      rightContent: refNotes.join('\n\n') || 'No coaching notes.'
    });

    return list;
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
      const activeModelName = selectedModel || localStorage.getItem('gemini_model') || 'gemini-1.5-flash';
      const modelsToTry = Array.from(new Set([
        activeModelName,
        'gemini-2.5-flash',
        'gemini-1.5-flash',
        'gemini-2.0-flash',
        'gemini-1.5-pro'
      ]));

      if (entryMode === 'manual') {
        setProgress(20);
        setStatusText('Drafting lesson slides layout using Gemini AI...');

        const promptText = `
          You are an expert learning designer. Based on the following presentation outline, create a detailed, highly structured slide deck.
          Outline Details:
          - Lesson Title: ${manualTitle}
          - Learning Objectives: ${manualObjectives}
          - Subtopics/Core Concepts: ${manualSubtopics || 'Not specified'}

          Generate a structured presentation outline in JSON format.
          Required JSON format:
          {
            "header": {
              "lesson_title": "${manualTitle}",
              "learning_area": "General",
              "grade_level_section": "Senior High School",
              "teachers": "Teacher",
              "no_of_sessions": 2
            },
            "intentions": {
              "curriculum_standards": {
                "learning_competency": "${manualObjectives}",
                "content_standard": "Understand and demonstrate the core competencies of ${manualTitle}.",
                "performance_standard": "Apply the principles of ${manualTitle} in practical contexts."
              }
            },
            "session_matrix": {
              "session_1": {
                "learning_objectives": "${manualObjectives}"
              },
              "session_2": {
                "learning_objectives": "Apply and master: ${manualSubtopics || 'related concepts'}"
              }
            },
            "learning_experience_journey": {
              "session_1": {
                "pre_lesson": "Review background notes about the lesson topic.",
                "flow": {
                  "activities": "1. Direct instruction introducing key terms.\\n2. Guided group discussion and core brainstorming.",
                  "design_principles_notes": "Promote active learning and constructivist learning theory."
                },
                "learning_resources": {
                  "assets": ["Lesson handouts", "Presentation slides"],
                  "contingency_clause": "Use printed handouts if slide viewing is unavailable."
                },
                "integration_grid": {
                  "entrepreneurship": "Understand the value of this topic in commercial/business operations.",
                  "work_immersion": "Link to direct tasks observed in industrial workspaces.",
                  "english": "Incorporate key descriptive vocabulary during peer presentations.",
                  "mathematics": "Analyze and structure quantitative ratios where appropriate.",
                  "science": "Utilize empirical observation and logical deduction methods."
                },
                "extended_learning_opportunities": "Draft a summary or home application project."
              },
              "session_2": {
                "pre_lesson": "Review session 1 slides and notes.",
                "flow": {
                  "activities": "1. Review subtopics: ${manualSubtopics || 'Core concepts'}.\\n2. Direct hands-on task and application exercises.",
                  "design_principles_notes": "Experiential learning through practical execution."
                },
                "learning_resources": {
                  "assets": ["Handouts", "Practice exercises sheet"],
                  "contingency_clause": "Provide alternative paper worksheets."
                },
                "integration_grid": {
                  "entrepreneurship": "Identify potential commercial opportunities of the subtopics.",
                  "work_immersion": "Link practice steps directly to professional task procedures.",
                  "english": "Formulate a cohesive concluding argument or presentation summary.",
                  "mathematics": "Construct logical frameworks.",
                  "science": "Conduct systematic troubleshooting."
                },
                "extended_learning_opportunities": "Share findings or practice questions with peers."
              }
            },
            "continuous_evaluation": {
              "session_1": {
                "formative_assessment": "Short quiz or concept check questions.",
                "feedback_system": "Peer sharing and collective review of student responses."
              },
              "session_2": {
                "formative_assessment": "Application exercise rubrics and summary checks.",
                "feedback_system": "One-on-one guide and teacher-led diagnostics."
              }
            },
            "ways_forward": {
              "reflections": {
                "session_1": "Self-evaluate the delivery and response rate of student activities.",
                "session_2": "Note coaching opportunities and adjust instruction speed."
              }
            }
          }

          Important constraints:
          - Return ONLY valid JSON representation matching this schema.
          - Do not include markdown code block wrappers (like \`\`\`json) or note text.
          - Do not copy-paste the lesson plan directly onto the slides. Summarize the content, outline key bullet points, and structure the layout professionally across slides.
        `;

        let resultText = '';
        let lastError = null;
        
        if (genAI) {
          for (const mName of modelsToTry) {
            try {
              const apiModelName = mName === 'gemini-3-flash' ? 'gemini-3-flash-preview' : mName;
              const model = genAI.getGenerativeModel({ model: apiModelName });
              setStatusText(`Drafting slides structure using ${mName}...`);
              const res = await model.generateContent(promptText);
              resultText = res.response.text();
              break;
            } catch (err: any) {
              console.warn(`Drafting failed with model ${mName}, trying next...`, err);
              lastError = err;
            }
          }
        }

        if (!resultText) {
          throw lastError || new Error('All models failed to generate manual presentation.');
        }

        const jsonString = resultText.replace(/```json|```/g, '').trim();
        const parsedPlan = JSON.parse(jsonString);
        activePlan = parsedPlan;
        setSelectedPlan(parsedPlan);
      } else if (pdfFile) {
        setProgress(15);
        setStatusText('Reading PDF file and preparing Gemini API request...');
        
        const pdfBase64 = await fileToBase64(pdfFile);
        const genAI = new GoogleGenerativeAI(activeApiKey || '');
        const activeModelName = selectedModel || localStorage.getItem('gemini_model') || 'gemini-1.5-flash';
        const modelsToTry = Array.from(new Set([
          activeModelName,
          'gemini-2.5-flash',
          'gemini-1.5-flash',
          'gemini-2.0-flash',
          'gemini-1.5-pro'
        ]));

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
            },
            "learning_experience_journey": {
              "session_1": {
                "pre_lesson": "Pre-lesson details",
                "flow": {
                  "activities": "Activities details",
                  "design_principles_notes": "Pedagogical design principles notes"
                },
                "learning_resources": {
                  "assets": ["Resource list item 1", "Resource list item 2"],
                  "contingency_clause": "Contingency options"
                },
                "integration_grid": {
                  "entrepreneurship": "Business linkage",
                  "work_immersion": "Industry linkages",
                  "mathematics": "Math linkage",
                  "science": "Science linkage",
                  "english": "English linkage"
                },
                "extended_learning_opportunities": "Out of school extensions"
              },
              "session_2": { "pre_lesson": "...", "flow": { "activities": "...", "design_principles_notes": "..." }, "learning_resources": { "assets": ["..."], "contingency_clause": "..." }, "integration_grid": { "entrepreneurship": "...", "work_immersion": "...", "mathematics": "...", "science": "...", "english": "..." }, "extended_learning_opportunities": "..." },
              "session_3": { "pre_lesson": "...", "flow": { "activities": "...", "design_principles_notes": "..." }, "learning_resources": { "assets": ["..."], "contingency_clause": "..." }, "integration_grid": { "entrepreneurship": "...", "work_immersion": "...", "mathematics": "...", "science": "...", "english": "..." }, "extended_learning_opportunities": "..." },
              "session_4": { "pre_lesson": "...", "flow": { "activities": "...", "design_principles_notes": "..." }, "learning_resources": { "assets": ["..."], "contingency_clause": "..." }, "integration_grid": { "entrepreneurship": "...", "work_immersion": "...", "mathematics": "...", "science": "...", "english": "..." }, "extended_learning_opportunities": "..." }
            },
            "continuous_evaluation": {
              "session_1": { "formative_assessment": "Assessment details", "feedback_system": "Feedback details" },
              "session_2": { "formative_assessment": "...", "feedback_system": "..." },
              "session_3": { "formative_assessment": "...", "feedback_system": "..." },
              "session_4": { "formative_assessment": "...", "feedback_system": "..." }
            },
            "ways_forward": {
              "reflections": {
                "session_1": "Self-evaluation, learner interest, and coach support reflection notes",
                "session_2": "...",
                "session_3": "...",
                "session_4": "..."
              }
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

      setProgress(60);
      setStatusText('Drafting slide previews in memory...');

      const list = buildSlidesList(activePlan);
      setGeneratedSlides(list);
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
    if (!selectedPlan) return;

    setGenerating(true);
    setProgress(15);
    setStatusText('Rebuilding slide deck layout...');

    try {
      const activePlan = selectedPlan;
      const pptxgen = (await import('pptxgenjs')).default;
      const pptx = new pptxgen();
      pptx.layout = 'LAYOUT_16x9';

      setProgress(30);
      setStatusText('Formatting slide layout masters...');

      // Color Palette Definition
      const emeraldBg = '1E7E34'; // Emerald Green Title slide bg
      const lightBg = 'F8FAFC'; // Light content slide bg
      const darkGreen = '1A5235'; // Header green text
      const darkText = '334155'; // Slate dark gray body text
      const accentOrange = 'D97706'; // Amber accent
      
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
          color: 'A7F3D0', // light emerald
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
      };

      // Slide 1: Welcome / Title Slide
      const title = activePlan.header?.lesson_title || 'ILAW Lesson Plan';
      const subject = activePlan.header?.learning_area || 'General Subject';
      const grade = activePlan.header?.grade_level_section || 'SHS';
      const teacher = activePlan.header?.teachers || 'DepEd Teacher';
      
      addSectionHeaderSlide(
        title,
        `Subject: ${subject} | Grade Level & Section: ${grade}\nPrepared by: ${teacher}`
      );

      setProgress(40);
      setStatusText('Writing Intentions and Curriculum Standards slides...');

      // Slide 2: Curriculum Intentions (Widescreen layout)
      const slide2 = pptx.addSlide();
      slide2.background = { color: lightBg };

      // Header block
      slide2.addText('Curriculum Intentions & Standards', {
        x: 0.8,
        y: 0.5,
        w: 11.7,
        h: 0.6,
        fontSize: 24,
        bold: true,
        color: darkGreen,
        fontFace: 'Arial'
      });
      // Header line
      slide2.addShape('rect', {
        x: 0.8,
        y: 1.2,
        w: 11.7,
        h: 0.03,
        fill: { color: emeraldBg }
      });

      // Left Column: Learning Competency
      slide2.addText('Learning Competency', {
        x: 0.8,
        y: 1.5,
        w: 5.5,
        h: 0.4,
        fontSize: 16,
        bold: true,
        color: darkGreen,
        fontFace: 'Arial'
      });
      slide2.addText(activePlan.intentions?.curriculum_standards?.learning_competency || 'Competencies not specified.', {
        x: 0.8,
        y: 2.0,
        w: 5.5,
        h: 4.2,
        fontSize: 13,
        color: darkText,
        fontFace: 'Arial',
        valign: 'top',
        lineSpacing: 20
      });

      // Right Column: Content and Performance Standards
      slide2.addText('Content & Performance Standards', {
        x: 6.8,
        y: 1.5,
        w: 5.7,
        h: 0.4,
        fontSize: 16,
        bold: true,
        color: darkGreen,
        fontFace: 'Arial'
      });

      // Content Standard box
      slide2.addText('Content Standard:', {
        x: 6.8,
        y: 2.0,
        w: 5.7,
        h: 0.3,
        fontSize: 12,
        bold: true,
        color: accentOrange,
        fontFace: 'Arial'
      });
      slide2.addText(activePlan.intentions?.curriculum_standards?.content_standard || 'Content standards not specified.', {
        x: 6.8,
        y: 2.3,
        w: 5.7,
        h: 1.8,
        fontSize: 12,
        color: darkText,
        fontFace: 'Arial',
        valign: 'top'
      });

      // Performance Standard box
      slide2.addText('Performance Standard:', {
        x: 6.8,
        y: 4.3,
        w: 5.7,
        h: 0.3,
        fontSize: 12,
        bold: true,
        color: accentOrange,
        fontFace: 'Arial'
      });
      slide2.addText(activePlan.intentions?.curriculum_standards?.performance_standard || 'Performance standards not specified.', {
        x: 6.8,
        y: 4.6,
        w: 5.7,
        h: 1.8,
        fontSize: 12,
        color: darkText,
        fontFace: 'Arial',
        valign: 'top'
      });

      // Sessions Loop
      const sessionMatrix = activePlan.session_matrix || {};
      const learningJourney = activePlan.learning_experience_journey || {};
      const sessionsToRender = ['session_1', 'session_2', 'session_3', 'session_4'];
      const noOfSessions = activePlan.header?.no_of_sessions || 4;

      setProgress(60);
      setStatusText('Processing sessions flow maps...');

      for (let idx = 0; idx < noOfSessions; idx++) {
        const sKey = sessionsToRender[idx];
        const sessionLabel = `Session ${idx + 1}`;
        const sessionData = sessionMatrix[sKey] || {};
        const journeyData = learningJourney[sKey] || {};

        // Section header slide for the session
        addSectionHeaderSlide(
          `${sessionLabel}: Learning Design`,
          `Topic focus and learning experience flow for the session.`
        );

        // Slide 3.1: Objectives & Pre-lesson
        const slideO = pptx.addSlide();
        slideO.background = { color: lightBg };

        slideO.addText(`${sessionLabel}: Pre-Lesson & Objectives`, {
          x: 0.8,
          y: 0.5,
          w: 11.7,
          h: 0.6,
          fontSize: 24,
          bold: true,
          color: darkGreen,
          fontFace: 'Arial'
        });
        slideO.addShape('rect', {
          x: 0.8,
          y: 1.2,
          w: 11.7,
          h: 0.03,
          fill: { color: emeraldBg }
        });

        // Left column: Learning Objectives
        slideO.addText('Session Objectives', {
          x: 0.8,
          y: 1.5,
          w: 5.5,
          h: 0.4,
          fontSize: 16,
          bold: true,
          color: darkGreen,
          fontFace: 'Arial'
        });
        slideO.addText(sessionData.learning_objectives || 'Objectives not specified.', {
          x: 0.8,
          y: 2.0,
          w: 5.5,
          h: 4.2,
          fontSize: 13,
          color: darkText,
          fontFace: 'Arial',
          valign: 'top',
          lineSpacing: 18
        });

        // Right column: Learner Context & Pre-lesson activity
        slideO.addText('Learner Context & Pre-Lesson', {
          x: 6.8,
          y: 1.5,
          w: 5.7,
          h: 0.4,
          fontSize: 16,
          bold: true,
          color: darkGreen,
          fontFace: 'Arial'
        });

        // Learner context summary
        slideO.addText('Learner Profile / Context:', {
          x: 6.8,
          y: 2.0,
          w: 5.7,
          h: 0.3,
          fontSize: 12,
          bold: true,
          color: accentOrange,
          fontFace: 'Arial'
        });
        slideO.addText(sessionMatrix.learner_context_summary || 'Learners context not specified.', {
          x: 6.8,
          y: 2.3,
          w: 5.7,
          h: 1.5,
          fontSize: 12,
          color: darkText,
          fontFace: 'Arial',
          valign: 'top'
        });

        // Pre-lesson activities
        slideO.addText('Pre-Lesson Activity:', {
          x: 6.8,
          y: 4.0,
          w: 5.7,
          h: 0.3,
          fontSize: 12,
          bold: true,
          color: accentOrange,
          fontFace: 'Arial'
        });
        slideO.addText(journeyData.pre_lesson || 'Pre-lesson activities not specified.', {
          x: 6.8,
          y: 4.3,
          w: 5.7,
          h: 2.0,
          fontSize: 12,
          color: darkText,
          fontFace: 'Arial',
          valign: 'top'
        });

        // Slide 3.2: Lesson Flow (Activities)
        const slideF = pptx.addSlide();
        slideF.background = { color: lightBg };

        slideF.addText(`${sessionLabel}: Active Learning Flow`, {
          x: 0.8,
          y: 0.5,
          w: 11.7,
          h: 0.6,
          fontSize: 24,
          bold: true,
          color: darkGreen,
          fontFace: 'Arial'
        });
        slideF.addShape('rect', {
          x: 0.8,
          y: 1.2,
          w: 11.7,
          h: 0.03,
          fill: { color: emeraldBg }
        });

        // Left Column: Interactive Activities
        slideF.addText('Instructional Activities & Procedures', {
          x: 0.8,
          y: 1.5,
          w: 6.8,
          h: 0.4,
          fontSize: 16,
          bold: true,
          color: darkGreen,
          fontFace: 'Arial'
        });
        slideF.addText(journeyData.flow?.activities || 'Flow activities not specified.', {
          x: 0.8,
          y: 2.0,
          w: 6.8,
          h: 4.2,
          fontSize: 11,
          color: darkText,
          fontFace: 'Arial',
          valign: 'top',
          lineSpacing: 16
        });

        // Right Column: Design Principles & Resources
        slideF.addText('Design Principles & Resources', {
          x: 8.0,
          y: 1.5,
          w: 4.5,
          h: 0.4,
          fontSize: 16,
          bold: true,
          color: darkGreen,
          fontFace: 'Arial'
        });

        // Design principles note
        slideF.addText('DepEd Design Principles:', {
          x: 8.0,
          y: 2.0,
          w: 4.5,
          h: 0.3,
          fontSize: 12,
          bold: true,
          color: accentOrange,
          fontFace: 'Arial'
        });
        slideF.addText(journeyData.flow?.design_principles_notes || 'Design principles notes not specified.', {
          x: 8.0,
          y: 2.3,
          w: 4.5,
          h: 1.8,
          fontSize: 11,
          color: darkText,
          fontFace: 'Arial',
          valign: 'top'
        });

        // Resources Assets
        const assetsList = journeyData.learning_resources?.assets || [];
        slideF.addText('Resources & Assets:', {
          x: 8.0,
          y: 4.3,
          w: 4.5,
          h: 0.3,
          fontSize: 12,
          bold: true,
          color: accentOrange,
          fontFace: 'Arial'
        });
        slideF.addText(assetsList.length > 0 ? assetsList.map((a: string) => `• ${a}`).join('\n') : '• General classroom resources', {
          x: 8.0,
          y: 4.6,
          w: 4.5,
          h: 1.8,
          fontSize: 11,
          color: darkText,
          fontFace: 'Arial',
          valign: 'top'
        });

        // Slide 3.3: Integrations & Extended Learning
        const slideI = pptx.addSlide();
        slideI.background = { color: lightBg };

        slideI.addText(`${sessionLabel}: Integrations & Extended Learning`, {
          x: 0.8,
          y: 0.5,
          w: 11.7,
          h: 0.6,
          fontSize: 24,
          bold: true,
          color: darkGreen,
          fontFace: 'Arial'
        });
        slideI.addShape('rect', {
          x: 0.8,
          y: 1.2,
          w: 11.7,
          h: 0.03,
          fill: { color: emeraldBg }
        });

        // Left Column: Integration Grid
        slideI.addText('Cross-Curricular Connections', {
          x: 0.8,
          y: 1.5,
          w: 5.5,
          h: 0.4,
          fontSize: 16,
          bold: true,
          color: darkGreen,
          fontFace: 'Arial'
        });

        const intGrid = journeyData.integration_grid || {};
        const integrations = [];
        if (intGrid.entrepreneurship && intGrid.entrepreneurship !== 'N/A') integrations.push(`Entrepreneurship: ${intGrid.entrepreneurship}`);
        if (intGrid.work_immersion && intGrid.work_immersion !== 'N/A') integrations.push(`Work Immersion: ${intGrid.work_immersion}`);
        if (intGrid.mathematics && intGrid.mathematics !== 'N/A') integrations.push(`Numeracy (Math): ${intGrid.mathematics}`);
        if (intGrid.science && intGrid.science !== 'N/A') integrations.push(`Science Integration: ${intGrid.science}`);
        if (intGrid.english && intGrid.english !== 'N/A') integrations.push(`Literacy (English): ${intGrid.english}`);

        slideI.addText(integrations.length > 0 ? integrations.join('\n\n') : 'No specific integrations declared for this session.', {
          x: 0.8,
          y: 2.0,
          w: 5.5,
          h: 4.2,
          fontSize: 11,
          color: darkText,
          fontFace: 'Arial',
          valign: 'top',
          lineSpacing: 14
        });

        // Right Column: Extended Learning Opportunities (outside class hours)
        slideI.addText('Extended Learning Opportunities', {
          x: 6.8,
          y: 1.5,
          w: 5.7,
          h: 0.4,
          fontSize: 16,
          bold: true,
          color: darkGreen,
          fontFace: 'Arial'
        });
        slideI.addText(journeyData.extended_learning_opportunities || 'No out-of-school extension suggestions.', {
          x: 6.8,
          y: 2.0,
          w: 5.7,
          h: 2.0,
          fontSize: 12,
          color: darkText,
          fontFace: 'Arial',
          valign: 'top'
        });

        // Contingency Clause
        slideI.addText('Contingency / Emergency Plan', {
          x: 6.8,
          y: 4.2,
          w: 5.7,
          h: 0.4,
          fontSize: 16,
          bold: true,
          color: darkGreen,
          fontFace: 'Arial'
        });
        slideI.addText(journeyData.learning_resources?.contingency_clause || 'General offline backup activity.', {
          x: 6.8,
          y: 4.7,
          w: 5.7,
          h: 1.5,
          fontSize: 12,
          color: darkText,
          fontFace: 'Arial',
          valign: 'top'
        });
      }

      setProgress(85);
      setStatusText('Writing reflections and evaluations slides...');

      // Slide 4: Reflections & Evaluations
      const slideR = pptx.addSlide();
      slideR.background = { color: lightBg };

      slideR.addText('Continuous Evaluations & Reflections', {
        x: 0.8,
        y: 0.5,
        w: 11.7,
        h: 0.6,
        fontSize: 24,
        bold: true,
        color: darkGreen,
        fontFace: 'Arial'
      });
      slideR.addShape('rect', {
        x: 0.8,
        y: 1.2,
        w: 11.7,
        h: 0.03,
        fill: { color: emeraldBg }
      });

      // Left Column: Evaluations
      slideR.addText('Formative Assessments & Feedback', {
        x: 0.8,
        y: 1.5,
        w: 5.5,
        h: 0.4,
        fontSize: 16,
        bold: true,
        color: darkGreen,
        fontFace: 'Arial'
      });

      const evaluations = activePlan.continuous_evaluation || {};
      const evalTextList = [];
      for (let idx = 0; idx < noOfSessions; idx++) {
        const sKey = sessionsToRender[idx];
        const sEval = evaluations[sKey] || {};
        if (sEval.formative_assessment) {
          evalTextList.push(`Session ${idx + 1}:\n• Assessment: ${sEval.formative_assessment}\n• Feedback: ${sEval.feedback_system || 'Standard channels'}`);
        }
      }
      slideR.addText(evalTextList.length > 0 ? evalTextList.join('\n\n') : 'Standard continuous formative assessment procedures.', {
        x: 0.8,
        y: 2.0,
        w: 5.5,
        h: 4.2,
        fontSize: 11,
        color: darkText,
        fontFace: 'Arial',
        valign: 'top'
      });

      // Right Column: Teacher Reflections (anwers to the 3 questions)
      slideR.addText('Ways Forward: Session Reflections', {
        x: 6.8,
        y: 1.5,
        w: 5.7,
        h: 0.4,
        fontSize: 16,
        bold: true,
        color: darkGreen,
        fontFace: 'Arial'
      });

      const refs = activePlan.ways_forward?.reflections || {};
      const refNotes = [];
      if (refs.session_1) refNotes.push(`Session 1:\n${refs.session_1}`);
      else if (refs.self_evaluation) refNotes.push(`Session 1 (Self-Evaluation):\n${refs.self_evaluation}`);

      if (refs.session_2) refNotes.push(`Session 2:\n${refs.session_2}`);
      else if (refs.emerging_interests) refNotes.push(`Session 2 (Interests):\n${refs.emerging_interests}`);

      if (refs.session_3) refNotes.push(`Session 3:\n${refs.session_3}`);
      else if (refs.coaching_escalation) refNotes.push(`Session 3 (Coaching Help):\n${refs.coaching_escalation}`);

      if (refs.session_4) refNotes.push(`Session 4:\n${refs.session_4}`);
      else if (activePlan.self_check_rubric?.coaching_session_notes) refNotes.push(`Session 4 (Remediation Notes):\n${activePlan.self_check_rubric.coaching_session_notes}`);

      slideR.addText(refNotes.length > 0 ? refNotes.join('\n\n') : 'Comprehensive reflections answering self-evaluation, learner interest exploration, and coach guidance requirements are stored in the main lesson design database.', {
        x: 6.8,
        y: 2.0,
        w: 5.7,
        h: 4.2,
        fontSize: 10,
        color: darkText,
        fontFace: 'Arial',
        valign: 'top'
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
            <img src="/assets/deped-logo.png" alt="DepEd Logo" className="h-7 w-7 object-contain" />
            <span className="ml-1">DepEd Limay SHS Portal</span>
          </div>
          <Link 
            href="/"
            className="hover:text-amber-200 transition-colors flex items-center gap-1 py-1 px-2 rounded bg-[#004A83]/40 hover:bg-[#004A83]/80"
          >
            ← Back to Dashboard
          </Link>
        </div>
      </div>

      <div className="max-w-[1600px] mx-auto px-6 py-10 space-y-10">
        <header className="text-center space-y-3">
          <h1 className="text-4xl font-extrabold tracking-tight text-[#004A83] uppercase drop-shadow-sm sm:text-5xl flex items-center justify-center gap-3">
            Create PowerPoint Deck
            <span className="bg-amber-100 text-amber-800 text-xs font-bold px-2.5 py-1 rounded-full border border-amber-250 normal-case tracking-normal">Preview</span>
          </h1>
          <p className="text-sm sm:text-base text-gray-600 font-medium leading-relaxed">
            Upload a generated ILAW lesson plan JSON file or select a drafted plan from your browser database to auto-generate fully formatted slides. <span className="text-amber-700/80 font-medium italic block mt-1">(Under development: this feature may generate inaccurate output)</span>
          </p>
          <div className="w-24 h-1 bg-[#004A83] mx-auto rounded-full mt-4"></div>
        </header>

        {/* New Features & Disclaimer Alert Box */}
        <div className="bg-[#004A83]/5 border border-[#004A83]/20 rounded-xl p-5 space-y-2 text-xs text-gray-700 animate-fadeIn">
          <div className="flex items-center gap-2 text-[#004A83] font-bold uppercase tracking-wider text-[11px]">
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
            </span>
            🚀 New Feature: Direct PDF Processing & Live Slide Previews
          </div>
          <p className="leading-relaxed">
            <strong>What's New:</strong> You can now upload complete ILAW Lesson Plans in <strong>PDF format</strong> directly! The system will automatically extract and structure your lesson data.
          </p>
          <p className="leading-relaxed text-gray-500 italic">
            <strong>Disclaimer:</strong> This tool uses generative AI to structure presentations based on your lesson plan content. It summarises, reformats, and structures slides dynamically according to DepEd guidelines without copying raw bulk paragraphs directly. Please review generated previews prior to downloading.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          {/* Controls Column */}
          <div className="lg:col-span-1 bg-white p-6 rounded-xl border border-gray-200 shadow-sm space-y-6">
            <h2 className="text-lg font-bold text-gray-800 border-b pb-2">Generate Presentation</h2>

            {/* Entry Mode Toggle */}
            <div className="flex bg-gray-100 p-1.5 rounded-xl border border-gray-200">
              <button
                type="button"
                onClick={() => setEntryMode('file')}
                className={`flex-1 text-center py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                  entryMode === 'file' 
                    ? 'bg-white text-emerald-800 shadow-sm' 
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                📁 Import ILAW Plan
              </button>
              <button
                type="button"
                onClick={() => setEntryMode('manual')}
                className={`flex-1 text-center py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                  entryMode === 'manual' 
                    ? 'bg-white text-emerald-800 shadow-sm' 
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                ✏️ Fast Manual Entry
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
                  <span className="text-[10px] font-bold text-gray-400 uppercase">OR</span>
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

            {/* Gemini API Configuration Block */}
            <div className="space-y-4 border-t pt-4">
              <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wide border-b pb-2">Gemini API Configuration</h3>
              
              <div className="space-y-1">
                <div className="flex justify-between items-center">
                  <label className="block text-[11px] font-semibold text-gray-600">Gemini API Key</label>
                  <a
                    href="https://aistudio.google.com/app/apikey"
                    target="_blank"
                    rel="noreferrer"
                    className="text-[9px] font-bold text-emerald-600 hover:text-emerald-700 underline"
                  >
                    Get Free Key
                  </a>
                </div>
                <div className="relative">
                  <input
                    type={showApiKey ? 'text' : 'password'}
                    value={apiKey}
                    onChange={(e) => {
                      setApiKey(e.target.value);
                      localStorage.setItem('gemini_api_key', e.target.value);
                    }}
                    placeholder="Enter your Gemini API Key"
                    className="w-full p-2 border border-gray-300 rounded-lg text-xs bg-white pr-10 outline-none focus:ring-1 focus:ring-emerald-500 focus:border-transparent font-medium"
                  />
                  <button
                    type="button"
                    onClick={() => setShowApiKey(!showApiKey)}
                    className="absolute right-2 top-2 text-gray-400 hover:text-gray-600 text-[10px] font-bold cursor-pointer"
                  >
                    {showApiKey ? 'Hide' : 'Show'}
                  </button>
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-[11px] font-semibold text-gray-600">Gemini Model</label>
                <select
                  value={selectedModel}
                  onChange={(e) => {
                    setSelectedModel(e.target.value);
                    localStorage.setItem('gemini_model', e.target.value);
                  }}
                  className="w-full p-2 border border-gray-300 rounded-lg text-xs text-gray-800 bg-white focus:ring-1 focus:ring-emerald-500 focus:border-transparent outline-none"
                >
                  <option value="gemini-2.5-flash-lite">gemini-2.5-flash-lite (Default / Fast)</option>
                  <option value="gemini-2.5-flash">gemini-2.5-flash</option>
                  <option value="gemini-1.5-flash">gemini-1.5-flash</option>
                  <option value="gemini-2.0-flash">gemini-2.0-flash</option>
                  <option value="gemini-1.5-pro">gemini-1.5-pro (Creative / Broad)</option>
                  <option value="gemini-3-flash-preview">gemini-3-flash-preview</option>
                </select>
              </div>
            </div>

            {(entryMode === 'manual' || selectedPlan || pdfFile) && (
              <button
                type="button"
                onClick={handleGeneratePresentation}
                disabled={generating}
                className="w-full bg-[#004A83] hover:bg-[#003762] text-white font-bold py-3 px-4 rounded-xl shadow-md transition-colors active:scale-95 text-sm flex items-center justify-center gap-2 cursor-pointer disabled:bg-slate-300 disabled:cursor-not-allowed"
              >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 20.25h12m-7.5-3v3m3-3v3m-10.125-3h17.25c.621 0 1.125-.504 1.125-1.125V4.875c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125Z" />
                </svg>
                {generating ? 'Drafting Previews...' : 'Generate Slide Preview'}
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
                        <p className="text-[10px] text-gray-400 font-medium">
                          {p.subject_name} • {new Date(p.created_at).toLocaleDateString()}
                        </p>
                      </div>
                      <button
                        onClick={(e) => handleDeletePlan(p.id, e)}
                        className="text-gray-400 hover:text-red-500 p-1 rounded hover:bg-red-50 transition-colors shrink-0"
                        title="Delete saved plan"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor" className="w-4 h-4">
                          <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
                        </svg>
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

        {/* Widescreen Interactive Slide Preview Pane */}
        {generatedSlides.length > 0 && (
          <div className="bg-white p-8 rounded-xl border border-gray-200 shadow-sm space-y-6">
            <div className="flex items-center justify-between border-b pb-4">
              <div>
                <h3 className="text-xl font-bold text-gray-800">Generated PowerPoint Slide Preview</h3>
                <p className="text-xs text-gray-500">Widescreen 16:9 layout rendering (Interactive Preview)</p>
              </div>
              <button
                onClick={handleDownloadPresentation}
                className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold py-2.5 px-5 rounded-lg shadow-md text-xs flex items-center gap-1.5 transition-all cursor-pointer active:scale-95"
              >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-4 h-4">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3" />
                </svg>
                Download PowerPoint (.pptx)
              </button>
            </div>

            {/* Slide Box (16:9 Ratio Container) */}
            <div className="relative aspect-video w-full rounded-xl overflow-hidden border border-gray-300 shadow-lg flex flex-col font-sans select-none transition-all duration-300">
              {generatedSlides[currentSlideIndex].bg === 'emerald' ? (
                // Emerald/Section slide
                <div className="absolute inset-0 bg-[#004A83] text-white p-12 flex flex-col justify-between">
                  <div className="space-y-4 my-auto">
                    <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight">
                      {generatedSlides[currentSlideIndex].title}
                    </h2>
                    <p className="text-emerald-100 text-xs sm:text-sm font-medium whitespace-pre-line leading-relaxed">
                      {generatedSlides[currentSlideIndex].subtitle}
                    </p>
                  </div>
                  <div className="text-[10px] text-emerald-200/60 font-semibold border-t border-emerald-500/30 pt-3">
                    ILAW Lesson Presentation • DepEd Limay SHS
                  </div>
                </div>
              ) : (
                // Light Content Slide
                <div className="absolute inset-0 bg-slate-50 text-slate-800 p-8 flex flex-col justify-between">
                  <div className="space-y-3 flex-1 flex flex-col">
                    {/* Header */}
                    <div className="space-y-1">
                      <h2 className="text-lg font-bold text-[#004A83] tracking-tight">
                        {generatedSlides[currentSlideIndex].title}
                      </h2>
                      <div className="h-0.5 bg-[#004A83] w-full rounded-full"></div>
                    </div>

                    {/* Columns */}
                    <div className="grid grid-cols-2 gap-6 flex-1 items-start mt-2">
                      {/* Left Column */}
                      <div className="space-y-1.5 max-h-[180px] overflow-y-auto pr-1">
                        <h3 className="text-[10px] font-bold text-[#004A83] uppercase tracking-wider">
                          {generatedSlides[currentSlideIndex].leftTitle}
                        </h3>
                        <p className="text-[11px] text-slate-650 font-medium whitespace-pre-line leading-relaxed">
                          {generatedSlides[currentSlideIndex].leftContent}
                        </p>
                      </div>

                      {/* Right Column */}
                      <div className="space-y-1.5 max-h-[180px] overflow-y-auto pr-1">
                        <h3 className="text-[10px] font-bold text-[#004A83] uppercase tracking-wider">
                          {generatedSlides[currentSlideIndex].rightTitle}
                        </h3>
                        <p className="text-[11px] text-slate-650 font-medium whitespace-pre-line leading-relaxed">
                          {generatedSlides[currentSlideIndex].rightContent}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Footer */}
                  <div className="text-[9px] text-slate-400 font-medium border-t pt-2 flex items-center justify-between">
                    <span>ILAW Lesson Presentation • DepEd Limay SHS</span>
                    <span>Slide {currentSlideIndex + 1} of {generatedSlides.length}</span>
                  </div>
                </div>
              )}
            </div>

            {/* Slider Controls */}
            <div className="flex items-center justify-between bg-slate-50 p-4 rounded-xl border border-gray-200">
              <button
                type="button"
                onClick={() => setCurrentSlideIndex(prev => Math.max(0, prev - 1))}
                disabled={currentSlideIndex === 0}
                className="bg-white hover:bg-gray-50 border border-gray-300 text-gray-700 font-bold px-4 py-2 rounded-lg text-xs transition-colors cursor-pointer active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                ← Prev Slide
              </button>
              <div className="text-xs font-bold text-gray-600">
                Slide {currentSlideIndex + 1} of {generatedSlides.length}
              </div>
              <button
                type="button"
                onClick={() => setCurrentSlideIndex(prev => Math.min(generatedSlides.length - 1, prev + 1))}
                disabled={currentSlideIndex === generatedSlides.length - 1}
                className="bg-white hover:bg-gray-50 border border-gray-300 text-gray-700 font-bold px-4 py-2 rounded-lg text-xs transition-colors cursor-pointer active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next Slide →
              </button>
            </div>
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
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-8 h-8">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 20.25h12m-7.5-3v3m3-3v3m-10.125-3h17.25c.621 0 1.125-.504 1.125-1.125V4.875c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125Z" />
                </svg>
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="text-xl font-bold text-gray-800">Generating PowerPoint Presentation</h3>
              <p className="text-sm text-gray-500 min-h-[40px] px-2 leading-relaxed animate-pulse">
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
            
            <p className="text-[10px] text-gray-400 italic">
              ILAW Slide Deck Builder • Client-side Generation
            </p>
          </div>
        </div>
      )}
    </main>
  );
}
