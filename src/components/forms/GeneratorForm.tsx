'use client';

import { useState, useEffect, useRef } from 'react';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { safeParseJson } from '@/lib/utils';
import { getModelFallbackList, detectBestGeminiModel, MODEL_OPTIONS } from '@/lib/gemini';

interface Curriculum {
  subject_name: string;
  extracted_data: {
    terms: {
      term: string;
      weeks: {
        week: number;
        competencies: string[];
        is_opening_block?: boolean;
        dates?: string;
        is_exam?: boolean;
        exam_type?: string;
        content_standard?: string;
        performance_standard?: string;
      }[];
    }[];
  };
}

export const COT_CYCLE_DEFS = {
  'Cycle A': {
    cycleKey: 'Cycle A',
    focus: 'Core pedagogy, classroom structures, and baseline assessment designs',
    indicators: [
      { code: 'Indicator 1.1.2', full: 'Indicator 1.1.2: Apply knowledge of content within and across curriculum teaching areas', title: 'Content Knowledge & Integration' },
      { code: 'Indicator 1.4.2', full: 'Indicator 1.4.2: Use a range of teaching strategies that enhance learner achievement in literacy and numeracy skills', title: 'Literacy & Numeracy Strategies' },
      { code: 'Indicator 1.5.2', full: 'Indicator 1.5.2: Apply a range of teaching strategies to develop critical and creative thinking, as well as HOTS', title: 'Critical & Creative Thinking (HOTS)' },
      { code: 'Indicator 2.3.2', full: 'Indicator 2.3.2: Manage classroom structure to engage learners in meaningful exploration, discovery and hands-on activities', title: 'Classroom Structure & Engagement' },
      { code: 'Indicator 2.6.2', full: 'Indicator 2.6.2: Manage learner behavior constructively by applying positive and non-violent discipline', title: 'Positive Discipline & Behavior Management' },
      { code: 'Indicator 3.1.2', full: 'Indicator 3.1.2: Use differentiated, developmentally appropriate learning experiences to address learners gender, needs, and interests', title: 'Differentiated Learning Experiences' },
      { code: 'Indicator 4.1.2', full: 'Indicator 4.1.2: Plan, manage and implement developmentally sequenced teaching and learning process', title: 'Developmentally Sequenced Process' },
      { code: 'Indicator 4.5.2', full: 'Indicator 4.5.2: Select, develop, organize and use appropriate teaching and learning resources, including ICT', title: 'Resources & ICT Utility' },
      { code: 'Indicator 5.1.2', full: 'Indicator 5.1.2: Design, select, organize and use diagnostic, formative and summative assessment strategies', title: 'Diagnostic/Formative/Summative Assessment' }
    ]
  },
  'Cycle B': {
    cycleKey: 'Cycle B',
    focus: 'Socio-linguistic contexts, environment security, diversity inclusion, and active feedback loops',
    indicators: [
      { code: 'Indicator 1.1.2', full: 'Indicator 1.1.2: Apply knowledge of content within and across curriculum teaching areas', title: 'Content Knowledge & Integration' },
      { code: 'Indicator 1.4.2', full: 'Indicator 1.4.2: Use a range of teaching strategies that enhance learner achievement in literacy and numeracy skills', title: 'Literacy & Numeracy Strategies' },
      { code: 'Indicator 1.5.2', full: 'Indicator 1.5.2: Apply a range of teaching strategies to develop critical and creative thinking, as well as HOTS', title: 'Critical & Creative Thinking (HOTS)' },
      { code: 'Indicator 1.6.2', full: 'Indicator 1.6.2: Display proficient use of Mother Tongue, Filipino and English to facilitate teaching and learning', title: 'Socio-Linguistic Medium & Language Use' },
      { code: 'Indicator 2.1.2', full: 'Indicator 2.1.2: Establish safe and secure learning environments through consistent implementation of policies', title: 'Safe & Secure Learning Environment' },
      { code: 'Indicator 2.2.2', full: 'Indicator 2.2.2: Maintain learning environments that promote fairness, respect and care to encourage learning', title: 'Fairness, Respect & Care' },
      { code: 'Indicator 3.2.2', full: 'Indicator 3.2.2: Establish a learner-centered culture responding to linguistic, cultural, socio-economic, and religious backgrounds', title: 'Learner-Centered Diversity Culture' },
      { code: 'Indicator 3.5.2', full: 'Indicator 3.5.2: Adapt and use culturally appropriate teaching strategies to address the needs of learners from indigenous groups', title: 'Indigenous Group Culturally Appropriate Strategies' },
      { code: 'Indicator 5.3.2', full: 'Indicator 5.3.2: Use strategies for providing timely, accurate and constructive feedback to improve learner performance', title: 'Timely & Constructive Feedback Loops' }
    ]
  },
  'Cycle C': {
    cycleKey: 'Cycle C',
    focus: 'Advanced ICT utility, communicative engagement, independent learning optimization, and extreme vulnerabilities',
    indicators: [
      { code: 'Indicator 1.1.2', full: 'Indicator 1.1.2: Apply knowledge of content within and across curriculum teaching areas', title: 'Content Knowledge & Integration' },
      { code: 'Indicator 1.4.2', full: 'Indicator 1.4.2: Use a range of teaching strategies that enhance learner achievement in literacy and numeracy skills', title: 'Literacy & Numeracy Strategies' },
      { code: 'Indicator 1.3.2', full: 'Indicator 1.3.2: Ensure the positive use of ICT to facilitate the teaching and learning process', title: 'Positive & Advanced Use of ICT' },
      { code: 'Indicator 1.7.2', full: 'Indicator 1.7.2: Use effective verbal and non-verbal classroom communication strategies to support learner participation', title: 'Verbal & Non-Verbal Communication' },
      { code: 'Indicator 2.4.2', full: 'Indicator 2.4.2: Maintain supportive learning environments that nurture and inspire learners to cooperate and collaborate', title: 'Supportive & Collaborative Environment' },
      { code: 'Indicator 2.5.2', full: 'Indicator 2.5.2: Apply successful strategies that motivate learners to work productively by assuming responsibility for learning', title: 'Autonomous & Independent Learner Motivation' },
      { code: 'Indicator 3.3.2', full: 'Indicator 3.3.2: Design, adapt and implement teaching strategies responsive to learners with disabilities, giftedness and talents', title: 'Learners with Disabilities & Giftedness' },
      { code: 'Indicator 3.4.2', full: 'Indicator 3.4.2: Plan and deliver teaching strategies responsive to special educational needs of learners in difficult circumstances', title: 'Learners in Difficult Circumstances' }
    ]
  }
};

export function getCOTCycleForYear(startYear: number) {
  // Base year for Cycle A is 2025 (SY 2025-2026)
  const offset = ((startYear - 2025) % 3 + 3) % 3;
  const cycleKey = offset === 0 ? 'Cycle A' : offset === 1 ? 'Cycle B' : 'Cycle C';
  const def = COT_CYCLE_DEFS[cycleKey];
  const syLabel = `SY ${startYear}-${startYear + 1}`;
  return {
    startYear,
    syLabel,
    cycleKey,
    name: `${cycleKey}: School Year ${startYear}-${startYear + 1}`,
    focus: def.focus,
    indicators: def.indicators
  };
}

export const CAREER_STAGES = {
  'Beginning': {
    code: 'Beginning',
    track: 'Beginning towards Proficient',
    ranks: 'Teacher I - III',
    scoreRange: '2 to 6',
    noDefaultRating: '2',
    description: 'Entry level / Early career stage (Ratings 2 to 6 | Not Observed Default: 2)'
  },
  'Proficient': {
    code: 'Proficient',
    track: 'Proficient Teacher',
    ranks: 'Teacher IV - VII',
    scoreRange: '3 to 7',
    noDefaultRating: '3',
    description: 'Proficient career baseline (Ratings 3 to 7 | Not Observed Default: 3)'
  },
  'Highly Proficient': {
    code: 'Highly Proficient',
    track: 'Highly Proficient',
    ranks: 'Master Teacher I - II',
    scoreRange: '4 to 8',
    noDefaultRating: '4',
    description: 'Master Teacher I-II stage (Ratings 4 to 8 | Not Observed Default: 4)'
  },
  'Distinguished': {
    code: 'Distinguished',
    track: 'Distinguished Teacher',
    ranks: 'Master Teacher III - V',
    scoreRange: '5 to 9',
    noDefaultRating: '5',
    description: 'Master Teacher III-V stage (Ratings 5 to 9 | Not Observed Default: 5)'
  }
};

interface GeneratorFormProps {
  onGenerate: (data: any) => void;
}

export default function GeneratorForm({ onGenerate }: GeneratorFormProps) {
  // State for Block A: API Configuration
  const [apiKey, setApiKey] = useState('');
  const [showApiKey, setShowApiKey] = useState(false);
  const [selectedModel, setSelectedModel] = useState('gemini-2.5-flash-lite');

  // State for Block B: Weekly Lesson Details & Intentions
  // Part 1: Administrative Information Matrix
  const [nameOfLesson, setNameOfLesson] = useState('');
  const [learningArea, setLearningArea] = useState('');
  const [designedByTeacher, setDesignedByTeacher] = useState('');
  const [gradeLevel, setGradeLevel] = useState('');
  const [noOfSessions, setNoOfSessions] = useState<number>(4);
  const [mediumOfInstruction, setMediumOfInstruction] = useState('English (Default)');
  const [lessonFormat, setLessonFormat] = useState<'ilaw_standard' | 'cot_observation'>('ilaw_standard');
  const [pedagogicalModel, setPedagogicalModel] = useState<string>('Standard DepEd Guidelines');

  // COT Multi-Year Indicator Rotations & Career Stages (3 Cycles at a time)
  const [trienniumBaseYear, setTrienniumBaseYear] = useState<number>(2025);
  const [cotStartYear, setCotStartYear] = useState<number>(2025);
  const [careerStage, setCareerStage] = useState<'Beginning' | 'Proficient' | 'Highly Proficient' | 'Distinguished'>('Beginning');

  const activeCOTCycle = getCOTCycleForYear(cotStartYear);

  const [selectedPPST, setSelectedPPST] = useState<string[]>(
    activeCOTCycle.indicators.map(i => i.full)
  );

  // Part 2: Curriculum Ingestion & Intentions (Central Area)
  // BOW Extraction inputs
  const [bowFile, setBowFile] = useState<File | null>(null);
  const [bowTerm, setBowTerm] = useState('Term 1');
  const [bowWeek, setBowWeek] = useState('1');
  
  // Actual Intentions fields
  const [learningCompetency, setLearningCompetency] = useState('');
  const [contentStandards, setContentStandards] = useState('');
  const [performanceStandards, setPerformanceStandards] = useState('');
  const [generalObjectives, setGeneralObjectives] = useState('');
  const [learnerContext, setLearnerContext] = useState("Mixed readiness levels; visual & hands-on");
  const [contextSelection, setContextSelection] = useState("Mixed readiness levels; visual & hands-on");
  const [customContext, setCustomContext] = useState("");
  const [additionalInstructions, setAdditionalInstructions] = useState('');

  // Part 3: Learning Resources Matrix (Checkboxes)
  const [resources, setResources] = useState({
    laptop: false,
    projector: false,
    slide: false,
    visualAids: false,
    manipulatives: false,
    worksheets: false,
    chalkboard: false,
    craftMaterials: false,
    audio: false,
    realia: false,
    other: false,
    otherText: '',
  });

  const [references, setReferences] = useState({
    exemplar: false,
    activitySheets: false,
    matatag: false,
    teachersGuide: false,
    learnersMaterial: false,
    textbooks: false,
    lrPortal: false,
    educationalVideo: false,
    interactiveApps: false,
    other: false,
    otherText: '',
  });

  const [additionalFiles, setAdditionalFiles] = useState<File[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Local Storage Subjects list
  const [subjects, setSubjects] = useState<Curriculum[]>([]);
  const [selectedDbSubject, setSelectedDbSubject] = useState<Curriculum | null>(null);
  const [dbTerm, setDbTerm] = useState('');
  const [dbWeek, setDbWeek] = useState<number | ''>('');

  // UI state variables
  const [generatorModalState, setGeneratorModalState] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const loading = generatorModalState === 'loading';
  const [tempGeneratedPlan, setTempGeneratedPlan] = useState<any>(null);
  const [generationError, setGenerationError] = useState<string>('');
  const [progressPercentage, setProgressPercentage] = useState(0);
  const isCancelledRef = useRef(false);

  const handleCancelGeneration = () => {
    isCancelledRef.current = true;
    setGeneratorModalState('idle');
    setProgressPercentage(0);
    setStatusMsg({ type: 'error', text: 'Generation was cancelled by user.' });
  };
  const [loadingText, setLoadingText] = useState('Initiating lesson planner generator...');
  const [extracting, setExtracting] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);

  // Rotate loading texts while generation is in progress and update progress percentage
  useEffect(() => {
    let textInterval: any;
    let progressInterval: any;

    if (loading) {
      const loadingTexts = [
        'Reading curriculum guide and weekly requirements...',
        'Aligning intentions with DepEd Order 3 s.2026 guidelines...',
        'Crafting Smaller Knowledge Tasks (Intentions) for each session...',
        'Selecting appropriate learning resources (L) for Limay SHS...',
        'Structuring active learning activities (A) session-by-session...',
        'Formulating formative assessments (Way of Assessment) and rubrics...',
        'Generating emergency alternative offline tasks...',
        'Verifying self-check compliance checklists...',
        'Polishing lesson layouts and finalizing details...'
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
          const increment = prev < 40 ? 4 : prev < 75 ? 2 : 1;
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

  const [isDetecting, setIsDetecting] = useState(false);

  const detectBestModel = async (key: string) => {
    if (!key || key === 'placeholder-key') return;
    setIsDetecting(true);
    try {
      const best = await detectBestGeminiModel(key);
      setSelectedModel(best);
      localStorage.setItem('gemini_model', best);
    } catch (err) {
      console.error('Error auto-detecting model:', err);
    } finally {
      setIsDetecting(false);
    }
  };

  // Load API Key, Model, and Local Storage objects on mount
  useEffect(() => {
    const savedKey = localStorage.getItem('gemini_api_key');
    const defaultKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY;
    let activeKey = '';
    if (savedKey) {
      activeKey = savedKey;
      setApiKey(savedKey);
    } else if (defaultKey && defaultKey !== 'placeholder-key') {
      activeKey = defaultKey;
      setApiKey(defaultKey);
    }

    const savedModel = localStorage.getItem('gemini_model');
    if (savedModel) {
      setSelectedModel(savedModel);
    } else if (activeKey) {
      detectBestModel(activeKey);
    }

    // Load background-saved form fields
    const savedName = localStorage.getItem('form_nameOfLesson');
    if (savedName) setNameOfLesson(savedName);
    const savedArea = localStorage.getItem('form_learningArea');
    if (savedArea) setLearningArea(savedArea);
    const savedTeacher = localStorage.getItem('form_designedByTeacher');
    if (savedTeacher) setDesignedByTeacher(savedTeacher);
    const savedGrade = localStorage.getItem('form_gradeLevel');
    if (savedGrade) setGradeLevel(savedGrade);
    const savedSessions = localStorage.getItem('form_noOfSessions');
    if (savedSessions) setNoOfSessions(Number(savedSessions));
    const savedMedium = localStorage.getItem('form_mediumOfInstruction');
    if (savedMedium) setMediumOfInstruction(savedMedium);
    const savedCompetency = localStorage.getItem('form_learningCompetency');
    if (savedCompetency) setLearningCompetency(savedCompetency);
    const savedContent = localStorage.getItem('form_contentStandards');
    if (savedContent) setContentStandards(savedContent);
    const savedPerf = localStorage.getItem('form_performanceStandards');
    if (savedPerf) setPerformanceStandards(savedPerf);
    const savedGenObj = localStorage.getItem('form_generalObjectives');
    if (savedGenObj) setGeneralObjectives(savedGenObj);
    const savedContext = localStorage.getItem('form_learnerContext');
    if (savedContext) {
      setLearnerContext(savedContext);
      const predefined = [
        "Mixed readiness levels; visual & hands-on",
        "Highly engaged/Fast learners",
        "Requires scaffolding/Struggles with reading",
        "Active/Social learners (Group-oriented)",
        "Inclusive/Diverse learning needs",
        "Short attention spans (Needs chunking)",
        "Tech-savvy/Motivated by multimedia",
        "Quiet/Reserved (Needs encouragement)"
      ];
      if (predefined.includes(savedContext)) {
        setContextSelection(savedContext);
        setCustomContext("");
      } else {
        setContextSelection("other");
        setCustomContext(savedContext);
      }
    }
    const savedInstructions = localStorage.getItem('form_additionalInstructions');
    if (savedInstructions) setAdditionalInstructions(savedInstructions);

    // Load extracted curriculums from localStorage and migrate legacy Term 4 data if found
    const savedCurriculums = localStorage.getItem('extracted_curriculums');
    if (savedCurriculums) {
      try {
        const parsed = JSON.parse(savedCurriculums);
        let modified = false;
        const migrated = parsed.map((curriculum: any) => {
          if (curriculum.extracted_data && curriculum.extracted_data.terms) {
            const terms = curriculum.extracted_data.terms;
            const term4Index = terms.findIndex((t: any) => t.term === 'Term 4' || t.term === 'Term 4 (Enrichment)');
            if (term4Index !== -1) {
              const term4Data = terms[term4Index];
              let term3 = terms.find((t: any) => t.term === 'Term 3');
              if (!term3) {
                term3 = { term: 'Term 3', weeks: [] };
                terms.push(term3);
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

              curriculum.extracted_data.terms = terms.filter((t: any) => t.term !== 'Term 4' && t.term !== 'Term 4 (Enrichment)');
              modified = true;
            }
          }
          return curriculum;
        });

        if (modified) {
          localStorage.setItem('extracted_curriculums', JSON.stringify(migrated));
          setSubjects(migrated);
        } else {
          setSubjects(parsed);
        }
      } catch (err) {
        console.error('Error parsing and migrating saved curriculums:', err);
      }
    }
  }, []);

  // Background save hooks on field state changes
  useEffect(() => {
    localStorage.setItem('form_nameOfLesson', nameOfLesson);
  }, [nameOfLesson]);

  useEffect(() => {
    localStorage.setItem('form_learningArea', learningArea);
  }, [learningArea]);

  useEffect(() => {
    localStorage.setItem('form_designedByTeacher', designedByTeacher);
  }, [designedByTeacher]);

  useEffect(() => {
    localStorage.setItem('form_gradeLevel', gradeLevel);
  }, [gradeLevel]);

  useEffect(() => {
    localStorage.setItem('form_noOfSessions', String(noOfSessions));
  }, [noOfSessions]);

  useEffect(() => {
    localStorage.setItem('form_mediumOfInstruction', mediumOfInstruction);
  }, [mediumOfInstruction]);

  useEffect(() => {
    localStorage.setItem('form_learningCompetency', learningCompetency);
  }, [learningCompetency]);

  useEffect(() => {
    localStorage.setItem('form_contentStandards', contentStandards);
  }, [contentStandards]);

  useEffect(() => {
    localStorage.setItem('form_performanceStandards', performanceStandards);
  }, [performanceStandards]);

  useEffect(() => {
    localStorage.setItem('form_generalObjectives', generalObjectives);
  }, [generalObjectives]);

  useEffect(() => {
    if (contextSelection === 'other') {
      setLearnerContext(customContext);
    } else {
      setLearnerContext(contextSelection);
    }
  }, [contextSelection, customContext]);

  useEffect(() => {
    localStorage.setItem('form_learnerContext', learnerContext);
  }, [learnerContext]);

  useEffect(() => {
    localStorage.setItem('form_additionalInstructions', additionalInstructions);
  }, [additionalInstructions]);

  // Save API Key to Local Storage on change
  const handleApiKeyChange = (val: string) => {
    setApiKey(val);
    localStorage.setItem('gemini_api_key', val);
    detectBestModel(val);
  };

  // Save Model to Local Storage on change
  const handleModelChange = (val: string) => {
    setSelectedModel(val);
    localStorage.setItem('gemini_model', val);
  };

  const handleSubjectChange = (name: string) => {
    const subject = subjects.find(s => s.subject_name === name) || null;
    setSelectedDbSubject(subject);
    setDbTerm('');
    setDbWeek('');
  };

  // Read uploaded files as base64 inline data for Gemini.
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

  // Load Competencies from Saved Curriculum
  const handleLoadFromDb = () => {
    if (!selectedDbSubject || !dbTerm || !dbWeek) {
      setStatusMsg({ type: 'error', text: 'Please select a Subject, Term, and Week first.' });
      return;
    }

    const termData = selectedDbSubject.extracted_data.terms.find(t => t.term === dbTerm);
    const weekData = termData?.weeks.find(w => w.week === Number(dbWeek));

    if (weekData && weekData.competencies && weekData.competencies.length > 0) {
      setLearningCompetency(weekData.competencies.join('\n'));
      setContentStandards(weekData.content_standard || '');
      setPerformanceStandards(weekData.performance_standard || '');
      setStatusMsg({ type: 'success', text: `Loaded competencies and standards from curriculum for ${selectedDbSubject.subject_name}!` });
    } else {
      setStatusMsg({ type: 'error', text: 'No competencies found for the selected term and week.' });
    }
  };

  // Extract from uploaded BOW File using Gemini client-side or parse backup file locally
  const handleExtractBOW = async () => {
    if (!bowFile) {
      setStatusMsg({ type: 'error', text: 'Please choose a Budget of Work file (.pdf, .csv, .txt, or backup file).' });
      return;
    }

    // Check if it is a backup file to load client-side directly
    if (bowFile.name.endsWith('.json')) {
      setExtracting(true);
      setStatusMsg({ type: 'info', text: 'Loading week data from curriculum backup file...' });
      try {
        const text = await fileToText(bowFile);
        const data = JSON.parse(text);
        const termData = data.terms?.find((t: any) => t.term === bowTerm);
        const weekData = termData?.weeks?.find((w: any) => w.week === Number(bowWeek));
        
        if (weekData && weekData.competencies && weekData.competencies.length > 0) {
          setLearningCompetency(weekData.competencies.join('\n'));
          setContentStandards(weekData.content_standard || `Standards aligned with the learning competency: ${weekData.competencies[0]}`);
          setPerformanceStandards(weekData.performance_standard || `Performance expectations for: ${weekData.competencies.join(', ')}`);
          setStatusMsg({ type: 'success', text: `Successfully loaded data from curriculum backup file!` });
        } else {
          throw new Error(`No competencies found for ${bowTerm} Week ${bowWeek} inside the uploaded curriculum file.`);
        }
        return;
      } catch (err: any) {
        setStatusMsg({ type: 'error', text: `Failed to load curriculum file: ${err.message}` });
        return;
      } finally {
        setExtracting(false);
      }
    }

    if (!apiKey) {
      setStatusMsg({ type: 'error', text: 'Gemini API Key is required. Please set it in Block A.' });
      return;
    }

    setExtracting(true);
    setStatusMsg({ type: 'info', text: 'Parsing Budget of Work with Gemini AI...' });

    try {
      let fileArg: any = null;
      if (bowFile.type === 'application/pdf' || bowFile.type.startsWith('image/')) {
        fileArg = await fileToGenerativePart(bowFile);
      } else {
        const text = await fileToText(bowFile);
        fileArg = { text };
      }

      const promptText = `
        You are an expert DepEd curriculum analyst.
        Analyze the attached Budget of Work (BOW) or Curriculum Guide.
        
        We are extracting content for:
        - Target Term: ${bowTerm} (Strictly one of Term 1, Term 2, or Term 3)
        - Target Week: ${bowWeek}
        
        Academic Calendar Rules:
        1. **Term 1 Week 1 (Opening Block)**: Strictly return:
           - learningCompetency: "Orientation, Course Overview, and Pre-Test"
           - contentStandards: "Orientation on subject syllabus, classroom policies, grading system, and assessment of prior knowledge."
           - performanceStandards: "Demonstrate understanding of course structure and complete the diagnostic pre-test."
        2. **Term 1 Week 2**: This is the start of the lessons (Instructional Block). Map the first set of academic competencies from the curriculum guide here.
        3. **Term 2 and Term 3 Week 1**: This is the start of the lessons (Instructional Block). Map the academic competencies for the beginning of these terms immediately on Week 1.
        4. **Exam Weeks/Entries**: If the target week falls on an exam date/week (e.g. Summative Exam 1/2 or Term Exam), return standard exam descriptors (e.g. "Teacher-made testing", "Assessment of competencies learned").
        
        Mapping Rules (If the uploaded document contains 4 Quarters/Terms instead of 3 Terms):
        - If the user asks for "Term 1", look at Quarter 1 and the first half of Quarter 2.
        - If the user asks for "Term 2", look at the second half of Quarter 2 and Quarter 3.
        - If the user asks for "Term 3", look at Quarter 4 (and any final weeks of the document).
        - Translate the target week of the term chronologically to find the corresponding week in the document (e.g. Term 3 Week 1 is Quarter 4 Week 1; Term 2 Week 1 is roughly Quarter 2 Week 6).
        
        Return a JSON object with this exact structure:
        {
          "learningCompetency": "A clear description of the learning competency or lesson target for this week",
          "contentStandards": "The standard of content knowledge aligned with this lesson",
          "performanceStandards": "The performance standards aligned with this lesson"
        }
        
        Notes:
        - Ensure standard, high-quality pedagogy texts. If the document has brief snippets, expand them slightly to be detailed content and performance standards.
        - Return ONLY raw JSON. No markdown code blocks, no text outside the JSON.
      `;

      let contents: any[] = [];
      if (fileArg.inlineData) {
        contents.push(fileArg);
      } else {
        contents.push({ text: `Uploaded File Content (${bowFile.name}):\n${fileArg.text}` });
      }
      contents.push({ text: promptText });

      const genAI = new GoogleGenerativeAI(apiKey);
      const modelsToTry = getModelFallbackList(selectedModel);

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
          console.warn(`Extraction failed with model ${mName}, trying next...`, err);
          lastError = err;
        }
      }
      if (!result) throw lastError || new Error('All models failed');

      const responseText = result.response.text();
      const extracted = safeParseJson(responseText);

      if (extracted.learningCompetency) setLearningCompetency(extracted.learningCompetency);
      if (extracted.contentStandards) setContentStandards(extracted.contentStandards);
      if (extracted.performanceStandards) setPerformanceStandards(extracted.performanceStandards);

      setStatusMsg({ type: 'success', text: 'Successfully parsed and populated BOW entries into form!' });
    } catch (error: any) {
      console.error('BOW Extraction error:', error);
      setStatusMsg({ type: 'error', text: `Extraction failed: ${error.message}. Try changing the Gemini model in Block A.` });
    } finally {
      setExtracting(false);
    }
  };

  // Drag and Drop event handlers for learning resources
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const droppedFiles = Array.from(e.dataTransfer.files);
      setAdditionalFiles(prev => [...prev, ...droppedFiles]);
    }
  };

  const handleZoneClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const selectedFiles = Array.from(e.target.files);
      setAdditionalFiles(prev => [...prev, ...selectedFiles]);
    }
  };

  // Submit form for AI Lesson Plan Drafting
  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!apiKey) {
      setStatusMsg({ type: 'error', text: 'Gemini API Key is required. Please check Block A.' });
      return;
    }
    if (!learningArea || !designedByTeacher || !gradeLevel) {
      setStatusMsg({ type: 'error', text: 'Please fill in all required administrative fields.' });
      return;
    }
    if (!learningCompetency || !contentStandards || !performanceStandards) {
      setStatusMsg({ type: 'error', text: 'Learning Competency, Content Standards, and Performance Standards are required.' });
      return;
    }

    isCancelledRef.current = false;
    setTempGeneratedPlan(null);
    setGenerationError('');
    setGeneratorModalState('loading');
    setStatusMsg({ type: 'info', text: 'Drafting structured ILAW Matrix...' });

    try {
      // 1. Gather Resource checkmarks
      const resourceList: string[] = [];
      if (resources.laptop) resourceList.push('Laptop/Computer');
      if (resources.projector) resourceList.push('Projector/Smart TV');
      if (resources.slide) resourceList.push('Slide Presentation');
      if (resources.visualAids) resourceList.push('Visual Aids');
      if (resources.manipulatives) resourceList.push('Manipulatives/Models');
      if (resources.worksheets) resourceList.push('Printed Worksheets');
      if (resources.chalkboard) resourceList.push('Chalkboard/Whiteboard');
      if (resources.craftMaterials) resourceList.push('Art/Craft Materials');
      if (resources.audio) resourceList.push('Audio/Speakers');
      if (resources.realia) resourceList.push('Realia (Real objects)');
      if (resources.other && resources.otherText) resourceList.push(`Other: ${resources.otherText}`);

      // 2. Gather References checkmarks
      const referenceList: string[] = [];
      if (references.exemplar) referenceList.push('Lesson Exemplar (LE)');
      if (references.activitySheets) referenceList.push('Learning Activity Sheets (LAS)');
      if (references.matatag) referenceList.push('MATATAG Curriculum Guide');
      if (references.teachersGuide) referenceList.push("Teacher's Guide (TG)");
      if (references.learnersMaterial) referenceList.push("Learner's Material (LM)");
      if (references.textbooks) referenceList.push('Approved Textbooks');
      if (references.lrPortal) referenceList.push('DepEd LR Portal / LRMDS');
      if (references.educationalVideo) referenceList.push('Educational Video (DepEd TV, etc.)');
      if (references.interactiveApps) referenceList.push('Interactive Web Apps');
      if (references.other && references.otherText) referenceList.push(`Other: ${references.otherText}`);

      // 3. Process additional files
      const fileContents: any[] = [];
      const inlineParts: any[] = [];
      
      for (const file of additionalFiles) {
        if (file.type === 'application/pdf' || file.type.startsWith('image/')) {
          const part = await fileToGenerativePart(file);
          inlineParts.push(part);
        } else {
          const text = await fileToText(file);
          fileContents.push({ name: file.name, text });
        }
      }

      // 4. Build prompt optimized for DepEd DO 3 s.2026 and ILAW Matrix

      let promptText = `
        You are an expert Senior High School teacher at Limay SHS, strictly following the DepEd Lesson Plan policy (DO 3 s.2026) and the structured **ILAW (Intentions, Learning Resources, Activities, Way of Assessment) Matrix** template.
        Your task is to generate a comprehensive, context-specific, session-by-session learning design.
        
        The lesson plan must contain EXACTLY ${noOfSessions} sessions, labeled "session_1" to "session_${noOfSessions}". Do not skip or omit any session details.
        
        --- PEDAGOGICAL POLICY & ILAW ALIGNMENT ---
        - **Intentions (I)**: Clearly state the alignment of competencies, content standards, performance standards, and smaller knowledge tasks.
        - **Learning Resources (L)**: List realistic resources matching the teacher's profile and classroom limits.
        - **Activities (A)**: Map the instructional flow session-by-session with active, collaborative, inclusive learning experiences. Ensure there is clear progression in difficulty across sessions.
        - **Way of Assessment (W)**: Specify formative assessment tasks to verify evidence of learning, interdisciplinary integrations, and parent guidance.

        --- ADMINISTRATIVE DETAILS ---
        Lesson Title: ${nameOfLesson || 'Auto-generated'}
        Subject / Learning Area: ${learningArea}
        Designed by Teacher: ${designedByTeacher}
        Grade Level & Section: ${gradeLevel}
        Number of Sessions: ${noOfSessions}
        Medium of Instruction: ${mediumOfInstruction}

        --- CURRICULUM INTENTIONS & PEDAGOGICAL MODEL ---
        Target Pedagogical Model / Instructional Strategy: ${pedagogicalModel}
        Learning Competency: ${learningCompetency}
        Content Standards: ${contentStandards}
        Performance Standards: ${performanceStandards}
        General Objectives: ${generalObjectives || 'Auto-generate based on learning competency'}
        Learner Context: ${learnerContext}
        Additional Prompt Details: ${additionalInstructions || 'None'}

        --- LEARNING RESOURCES AVAILABLE ---
        ${resourceList.join('; ')}

        --- REFERENCES MATRIX ---
        ${referenceList.join('; ')}
      `;

      if (fileContents.length > 0) {
        promptText += `\n\n--- ADDITIONAL REFERENCE DOCUMENTS UPLOADED ---\n`;
        fileContents.forEach(f => {
          promptText += `File "${f.name}":\n${f.text}\n\n`;
        });
      }

      promptText += `
        Return ONLY a JSON object matching this exact structure:
        {
          "header": {
            "subject_header": "LESSON PLAN IN ${learningArea.toUpperCase()}",
            "lesson_title": "${nameOfLesson || 'Auto-generated Lesson'}",
            "learning_area": "${learningArea}",
            "teachers": "${designedByTeacher}",
            "grade_level_section": "${gradeLevel}",
            "no_of_sessions": ${noOfSessions},
            "references": ${JSON.stringify(referenceList)},
            "declaration_of_ai_use": "I used AI to help organize the lesson sequence, polish wording, and align the DLL with the provided BOW, standards, and latest DLL template. I carefully reviewed and edited the content to ensure classroom safety, Philippine localization, learner needs, and DepEd guidelines."
          },
          "intentions": {
            "intentions_block": "Explicit overarching educational target that learners must master by the end of the lesson block. Keep definitions clear, simple, and aligned with the General Objectives: ${generalObjectives || 'Auto-generate based on competencies'}.",
            "learner_centric_context_reminder": "Designers must understand the learners' evolving local context and design around it to ensure lessons connect natively with their daily lived realities. Cohort profile: ${learnerContext}.",
            "curriculum_standards": {
              "learning_competency": ${JSON.stringify(learningCompetency)},
              "content_standard": ${JSON.stringify(contentStandards)},
              "performance_standard": ${JSON.stringify(performanceStandards)}
            }
          },
          "session_matrix": {
            "learner_context_summary": "Write this in the FIRST-PERSON point of view (POV) of the teacher (e.g., 'I observe...', 'My students...', 'I have noticed...'). You must write observations of your learners, how they have been performing or responding to learning experiences recently, including strengths, interests, and possible barriers to learning. Ground it on the user input context: ${learnerContext}.",
            ${Array.from({ length: noOfSessions }, (_, idx) => {
              const s = `session_${idx + 1}`;
              return `"${s}": {
                "learning_objectives": "Specify the smaller, discrete blocks of knowledge, practical skills, or actionable tasks derived from the competency that learners will work on and exhibit by the end of Session ${idx + 1}."
              }`;
            }).join(',\n')}
          },
          "learning_experience_journey": {
            ${Array.from({ length: noOfSessions }, (_, idx) => {
              const s = `session_${idx + 1}`;
              return `"${s}": {
                "pre_lesson": "Detail a short, concise introductory routine or anticipatory set for Session ${idx + 1}. Crucial: This description MUST start with the words 'The teacher will...' and must be brief (1-2 sentences maximum).",
                "flow": {
                  "activities": "Detailed, step-by-step description of the main learning activities for Session ${idx + 1}, illustrating the sequential instructional pathway to achieve the session's specific objectives.",
                  "design_principles_notes": "Specify how the 7 mandatory principles are integrated: 1) explicit objectives, 2) guided practice and scaffolds before independent work, 3) well-being and mastery checks, 4) past competency connections, 5) structured collaboration, 6) metacognitive reflection checkpoints, and 7) layout inclusion for diverse learner profiles."
                },
                "learning_resources": {
                  "assets": ["Specific reference item or asset required for Session ${idx + 1}"],
                  "contingency_clause": "Specify the adaptive alternative or option for Session ${idx + 1} in case of emergencies, infrastructure failure (power cuts, tool shortages), or sudden disruptions."
                },
                "integration_grid": {
                  "entrepreneurship": "Linkage to business application, asset monetization, or local market solutions, or 'N/A' if not applicable.",
                  "work_immersion": "Contextualization to industrial settings, on-the-job protocols, or 'N/A' if not applicable.",
                  "mathematics": "Numeracy integrations: Applied quantitative tracking, logic gates, formula calculations, or 'N/A' if not applicable.",
                  "science": "Technical theory, hardware physics, diagnostic methodology, or 'N/A' if not applicable.",
                  "english": "Literacy integrations: Technical communication, documentation protocols, writing reports, or vocabulary development, or 'N/A' if not applicable."
                },
                "extended_learning_opportunities": "Concrete suggestions for extending the learning of the topic outside the school or classroom context (e.g., home projects, community applications, or self-directed exploration), not for remediation purposes, for Session ${idx + 1}."
              }`;
            }).join(',\n')}
          },
          "continuous_evaluation": {
            ${Array.from({ length: noOfSessions }, (_, idx) => {
              const s = `session_${idx + 1}`;
              return `"${s}": {
                "formative_assessment": "Detail specific diagnostic tasks, ongoing processing questions, synchronous quizzes, or performance-based verification milestones for Session ${idx + 1} to reveal active progress.",
                "feedback_system": "Specify the actionable channels or feedback systems where learners can safely ask for real-time guidance or support during Session ${idx + 1}."
              }`;
            }).join(',\n')}
          },
          "ways_forward": {
            "reflections": {
              ${Array.from({ length: noOfSessions }, (_, idx) => {
                const s = `session_${idx + 1}`;
                return `"${s}": "Draft a concise, highly meaningful reflection paragraph for Session ${idx + 1} written in the first person (POV of the teacher). The reflection should be short (1-2 sentences maximum) but pack high pedagogical value, summarizing: 1) what worked well or needs adjusting, and 2) what concepts learners were most engaged in. (e.g., 'The hands-on simulation worked best today, showing me that visual learners need more scaffolding; I will ask my coach for tips on checking understanding during lab exercises.')."`;
              }).join(',\n')}
            }
          },
          "self_check_rubric": {
            "intentions_clearly_stated": { "state": "Yes", "justification": "Self-check: Intentions are clearly stated, with appropriate learning competencies articulated." },
            "intentions_coherent": { "state": "Yes", "justification": "Self-check: Intentions are evident across all sections, there is coherence." },
            "learning_experience_clear": { "state": "Yes", "justification": "Self-check: Learning experience is clear - another teacher can implement this lesson without additional explanation." },
            "learning_experience_embedded_principles": { "state": "Yes", "justification": "Self-check: Learning experience is well-designed, with intentionally embedded Learning Design Principles." },
            "learning_experience_integration": { "state": "Yes", "justification": "Self-check: Learning experience maximizes available opportunities for integration." },
            "learning_experience_inclusive": { "state": "Yes", "justification": "Self-check: Learning experience is inclusive, provides opportunities to support learners with disabilities, barriers, and unique contexts." },
            "assessment_strategies_integrated": { "state": "Yes", "justification": "Self-check: Assessment strategies are integrated throughout the session to see learners' progress or if they need support." },
            "assessment_strategies_successful": { "state": "Yes", "justification": "Self-check: Assessment strategies generate evidence if learning is successful." },
            "interventions_actionable": { "state": "Yes", "justification": "Self-check: The following interventions are actionable, providing ways to extend or adjust learning based on reflections." },
            "coaching_session_notes": "Must be an empty string (leave blank/empty for the teacher to write manually later)."
          }${lessonFormat === 'cot_observation' ? `,
          "cot_data": {
            "is_cot": true,
            "administrative_metadata": {
              "lesson_title": "${nameOfLesson || 'Auto-generated COT Lesson'}",
              "learning_area": "${learningArea}",
              "teacher": "${designedByTeacher}",
              "grade_level_section": "${gradeLevel}",
              "duration": "${noOfSessions} Session(s) - 60 Minutes",
              "references": ${JSON.stringify(referenceList.join('; '))},
              "declaration_of_ai_use": "AI was used to structurally organize this layout, optimize differentiated instruction stems, and map out target PPST indicator gutters based on ${activeCOTCycle.name} rotation for ${CAREER_STAGES[careerStage].track}.",
              "school_year_cycle": "${activeCOTCycle.name}",
              "career_stage_rank": "${CAREER_STAGES[careerStage].track} (${CAREER_STAGES[careerStage].ranks})",
              "rating_score_range": "Rating Range: ${CAREER_STAGES[careerStage].scoreRange} (Not Observed Default: ${CAREER_STAGES[careerStage].noDefaultRating})"
            },
            "part1_standards_and_context": {
              "competencies_and_standards": {
                "learning_competency": ${JSON.stringify(learningCompetency)},
                "content_standard": ${JSON.stringify(contentStandards)},
                "performance_standard": ${JSON.stringify(performanceStandards)},
                "baseline_mapping": "Aligns the core competencies directly with the requirements of the chosen Senior High School track and specialization."
              },
              "learning_objectives": {
                "knowledge": "Detail explicit cognitive target derived from learning competency",
                "skills": "Detail practical psychomotor execution derived from learning competency",
                "attitudes": "Detail affective core values derived from learning competency",
                "target_context": "Balances cognitive, psychomotor, and affective domains per DepEd Order No. 42, s. 2016 guidelines."
              },
              "learner_context": {
                "profile_description": "Describe classroom profile at Limay SHS based on context: ${learnerContext}",
                "learner_diversity_strategy": "Addresses varied learning speeds, track variations, and socio-contextual realities of the local Bataan learner profile."
              }
            },
            "part2_instructional_delivery": {
              "pre_lesson": {
                "review": "Teacher leads a brief recall of prior knowledge or foundational prerequisite concepts.",
                "motivation_hook": "Teacher introduces an engaging localized problem, visual prompt, or real-world situational hook to catch student interest.",
                "ppst_annotations": ${JSON.stringify(selectedPPST.slice(0, 2))}
              },
              "main_flow": {
                "engage": "1. Engage: Teacher presents the core problem or primary inquiry question.",
                "explore": "2. Explore: Students collaborate in track-specific groups to investigate data, examine cases, or run experiments.",
                "explain": "3. Explain: Teacher synthesizes group findings, clears up misconceptions, and lectures on key concepts.",
                "ppst_annotations": ${JSON.stringify(selectedPPST.slice(2, 5))}
              },
              "differentiation_flow": {
                "elaborate_stem": "STEM Track: Advanced technical problem solving and quantitative calculations.",
                "elaborate_abm": "ABM Track: Business case applications and financial ratio analysis.",
                "elaborate_humss": "HUMSS Track: Qualitative analysis, policy reflection, or conceptual essay.",
                "elaborate_tvl": "TVL Track: Hands-on workshop execution, diagnostic troubleshooting, or assembly.",
                "elaborate_general": "4. Elaborate: Students apply the new concepts to advanced track-differentiated tasks across Limay SHS pathways.",
                "ppst_annotations": ${JSON.stringify(selectedPPST.slice(5))}
              }
            },
            "part3_evaluation_and_signoff": {
              "formative_assessment": {
                "item_1_recall": "1. [Item assessing core content recall]",
                "item_2_procedural": "2. [Item evaluating procedural application]",
                "item_3_latex_or_complex": "3. [Item using LaTeX equation or complex notation where applicable e.g. f(x) = x^2 + 2x]",
                "item_4_hots_analysis": "4. [Evaluation question tracking higher-order analysis]",
                "ppst_annotations": [
                  "PPST 1.4.2: Formative check tracking computational numeracy or conceptual literacy.",
                  "Mastery Check: Mapped directly to evaluate the performance standard of the lesson."
                ]
              },
              "ways_forward": {
                "extended_learning_assignment": "Extended Learning / Assignment: Remediation activity, independent research, or specialized laboratory extension task.",
                "extend_phase_annotation": "Extend Phase Challenge: Encourages autonomous study and track-related skill cultivation outside the regular class hour."
              },
              "reflections": {
                "preplanned_prompt": "Pre-planned Reflection Prompt: Which instructional strategy worked best? What student challenges require immediate remediation or a modified approach in the upcoming session?",
                "instructional_improvement_annotation": "Instructional Improvement: Formative tracking space designed to adjust pedagogical delivery and refine lesson planning for the next cycle."
              }
            }
          }` : ''}
        }

        Important details:
        1. Be contextually precise. Incorporate local Senior High School realities in the Philippines.
        2. Make sure the lesson plan is highly detailed, pedagogically sound, and directly usable by the teacher.
        3. Return ONLY valid JSON. No markdown wrapper blocks.
        4. CRITICAL JSON SAFETY: Do NOT write double quotes (") inside any string property values in the JSON (such as pre-lesson, flow activities, or assessments). If you need to cite, dialog, or quote text, use single quotes (') instead. This avoids JSON syntax crashes.
      `;

      const contents = [...inlineParts, { text: promptText }];
      
      const genAI = new GoogleGenerativeAI(apiKey);
      const modelsToTry = getModelFallbackList(selectedModel);

      let result = null;
      let lastError = null;
      for (const mName of modelsToTry) {
        if (isCancelledRef.current) return;
        const apiModelName = mName === 'gemini-3-flash' ? 'gemini-3-flash-preview' : mName;
        try {
          const model = genAI.getGenerativeModel({
            model: apiModelName,
            generationConfig: {
              responseMimeType: 'application/json',
            },
          });
          result = await model.generateContent(contents);
          if (isCancelledRef.current) return;
          break;
        } catch (err: any) {
          if (isCancelledRef.current) return;
          console.warn(`Generation failed with model ${mName}, trying next...`, err);
          lastError = err;
        }
      }
      if (isCancelledRef.current) return;
      if (!result) throw lastError || new Error('All models failed');

      const responseText = result.response.text();
      const lessonPlan = safeParseJson(responseText);

      setProgressPercentage(100);
      
      setTimeout(() => {
        if (isCancelledRef.current) return;
        setTempGeneratedPlan(lessonPlan);
        setGeneratorModalState('success');
        setStatusMsg({ type: 'success', text: 'Lesson plan generated successfully! Copy-paste ready.' });
      }, 800);
    } catch (error: any) {
      if (isCancelledRef.current) return;
      console.error('Generation failed:', error);
      setGenerationError(error.message || 'An unknown error occurred');
      setGeneratorModalState('error');
      setStatusMsg({ type: 'error', text: `Generation failed: ${error.message}. Try changing the Gemini model in Block A.` });
    }
  };

  return (
    <div className="space-y-6">
      {statusMsg && (
        <div className={`p-4 rounded-lg flex items-center justify-between text-sm shadow-xs transition-all border ${
          statusMsg.type === 'success' ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200' :
          statusMsg.type === 'error' ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200' :
          'bg-blue-50 dark:bg-blue-950/40 border-blue-200 dark:border-blue-800 text-blue-800 dark:text-blue-200'
        }`}>
          <div className="flex items-center gap-2">
            <span className="font-bold">
              {statusMsg.type === 'success' && 'Status:'}
              {statusMsg.type === 'error' && 'Notice:'}
              {statusMsg.type === 'info' && 'Info:'}
            </span>
            <p>{statusMsg.text}</p>
          </div>
          <button onClick={() => setStatusMsg(null)} className="hover:opacity-70 text-slate-500 font-bold ml-2 cursor-pointer">✕</button>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xs p-6 space-y-6">
          <div className="border-b border-slate-100 dark:border-slate-800 pb-3 flex items-center justify-between">
            <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wide">
              Weekly Lesson Details & Intentions
            </h2>
            <span className="text-[10px] bg-blue-50 dark:bg-blue-950/50 text-[#004A83] dark:text-blue-300 px-2.5 py-0.5 rounded font-bold border border-blue-100 dark:border-blue-900/50 uppercase">
              DepEd ILAW Design
            </span>
          </div>
          <div className="space-y-4">
            <h3 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider border-b border-slate-100 dark:border-slate-800 pb-1">
              Part 1: Administrative Information Matrix
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                  Name of Lesson <span className="text-slate-400 font-normal">(Optional)</span>
                </label>
                <input
                  type="text"
                  value={nameOfLesson}
                  onChange={(e) => setNameOfLesson(e.target.value)}
                  placeholder="e.g. Fundamental Concepts of Java"
                  className="w-full text-xs p-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-md focus:ring-2 focus:ring-[#004A83] focus:border-[#004A83] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 font-medium"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                  Learning Area / Subject <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={learningArea}
                  onChange={(e) => setLearningArea(e.target.value)}
                  placeholder="e.g. Computer Programming NC III Java"
                  className="w-full text-xs p-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-md focus:ring-2 focus:ring-[#004A83] focus:border-[#004A83] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 font-medium"
                  required
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                  Designed by Teacher <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={designedByTeacher}
                  onChange={(e) => setDesignedByTeacher(e.target.value)}
                  placeholder="e.g. Louiegene T. Donato"
                  className="w-full text-xs p-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-md focus:ring-2 focus:ring-[#004A83] focus:border-[#004A83] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 font-medium"
                  required
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                  Grade Level and Section <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={gradeLevel}
                  onChange={(e) => setGradeLevel(e.target.value)}
                  placeholder="e.g. 11/12"
                  className="w-full text-xs p-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-md focus:ring-2 focus:ring-[#004A83] focus:border-[#004A83] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 font-medium"
                  required
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                  No. of Sessions <span className="text-red-500">*</span>
                </label>
                <select
                  value={noOfSessions}
                  onChange={(e) => setNoOfSessions(Number(e.target.value))}
                  className="w-full text-xs p-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-md focus:ring-2 focus:ring-[#004A83] focus:border-[#004A83] text-slate-800 dark:text-slate-100 font-medium cursor-pointer"
                  required
                >
                  <option value="2">2 Sessions</option>
                  <option value="3">3 Sessions</option>
                  <option value="4">4 Sessions (1 Week)</option>
                  <option value="5">5 Sessions</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                  Medium of Instruction <span className="text-red-500">*</span>
                </label>
                <select
                  value={mediumOfInstruction}
                  onChange={(e) => setMediumOfInstruction(e.target.value)}
                  className="w-full text-xs p-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-md focus:ring-2 focus:ring-[#004A83] focus:border-[#004A83] text-slate-800 dark:text-slate-100 font-medium cursor-pointer"
                  required
                >
                  <option value="English (Default)">English (Default)</option>
                  <option value="Filipino">Filipino</option>
                  <option value="Bilingual (Taglish)">Bilingual (Taglish)</option>
                </select>
              </div>

              <div className="md:col-span-2 lg:col-span-3">
                <label className="block text-[10px] font-bold text-[#004A83] dark:text-blue-300 uppercase mb-1 flex items-center gap-1.5">
                  <span>Pedagogical Model & Instructional Strategy</span>
                </label>
                <select
                  value={pedagogicalModel}
                  onChange={(e) => setPedagogicalModel(e.target.value)}
                  className="w-full text-xs p-2.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-md focus:ring-2 focus:ring-[#004A83] text-slate-900 dark:text-slate-100 font-bold shadow-xs cursor-pointer"
                >
                  <option value="Standard DepEd Guidelines">Standard DepEd Guidelines (Default DLL / ILAW Matrix)</option>
                  <option value="4A's Approach">4A's Approach (Activity, Analysis, Abstraction, Application)</option>
                  <option value="5E's Model">5E's Model (Engage, Explore, Explain, Elaborate, Evaluate)</option>
                  <option value="7E's Model">7E's Model (Elicit, Engage, Explore, Explain, Elaborate, Evaluate, Extend)</option>
                  <option value="Explicit Instruction">Explicit Instruction (Direct Instruction / Teacher Modeling)</option>
                  <option value="Inquiry-Based Learning">Inquiry-Based Learning (Questioning & Student Investigation)</option>
                  <option value="Cooperative Learning">Cooperative Learning (Structured Peer Collaboration)</option>
                  <option value="Differentiated Instruction">Differentiated Instruction (Tiered Content, Process & Product)</option>
                  <option value="Problem-Based Learning">Problem-Based Learning (PBL - Real-World Scenarios)</option>
                  <option value="Project-Based Learning">Project-Based Learning (PjBL - Sustained Hands-on Artifact)</option>
                  <option value="I Do, We Do, You Do">I Do, We Do, You Do (Gradual Release of Responsibility)</option>
                </select>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 italic">
                  Selected strategy: <strong className="text-[#004A83] dark:text-blue-400">{pedagogicalModel}</strong>. The lesson delivery flow will structure around this specific pedagogical model.
                </p>
              </div>
            </div>
            <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 p-4 rounded-xl space-y-2 mt-4">
              <label className="block text-xs font-bold text-[#004A83] dark:text-blue-300 uppercase tracking-wide flex items-center gap-2">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4 text-[#004A83] dark:text-blue-400">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9z" />
                </svg>
                Target Lesson Plan Format
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setLessonFormat('ilaw_standard')}
                  className={`p-3 rounded-lg border text-left transition-all cursor-pointer ${
                    lessonFormat === 'ilaw_standard'
                      ? 'bg-[#004A83] text-white border-[#004A83] shadow-xs font-bold'
                      : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-[#004A83] dark:hover:border-blue-400 hover:bg-slate-50 dark:hover:bg-slate-700/60'
                  }`}
                >
                  <div className="text-xs uppercase font-extrabold">1. Standard ILAW Matrix DLP</div>
                  <div className="text-[10px] opacity-80 font-normal mt-0.5">DepEd Order No. 3 s.2026 Session-by-Session Matrix</div>
                </button>

                <button
                  type="button"
                  onClick={() => setLessonFormat('cot_observation')}
                  className={`p-3 rounded-lg border text-left transition-all cursor-pointer ${
                    lessonFormat === 'cot_observation'
                      ? 'bg-[#004A83] text-white border-[#004A83] shadow-xs font-bold'
                      : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-[#004A83] dark:hover:border-blue-400 hover:bg-slate-50 dark:hover:bg-slate-700/60'
                  }`}
                >
                  <div className="text-xs uppercase font-extrabold flex items-center justify-between">
                    <span>2. Classroom Observation (COT) DLP</span>
                    <span className={`text-[9px] px-1.5 py-0.5 rounded font-mono font-bold ${
                      lessonFormat === 'cot_observation' ? 'bg-amber-400 text-amber-950' : 'bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-200 border border-amber-300 dark:border-amber-800'
                    }`}>COT FORMAT</span>
                  </div>
                  <div className="text-[10px] opacity-80 font-normal mt-0.5">3-Column Delivery Flow + PPST Indicators Alignment</div>
                </button>
              </div>
              {lessonFormat === 'cot_observation' && (
                <div className="bg-amber-50/70 dark:bg-slate-800/70 border border-amber-200 dark:border-slate-700 rounded-xl p-4 space-y-4 mt-3">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-b border-amber-200/80 dark:border-slate-700 pb-3">
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="block text-[10px] font-bold text-amber-950 dark:text-amber-300 uppercase tracking-wide">
                          <span>COT School Year Cycle</span>
                        </label>
                        <div className="flex items-center gap-1 text-[9px]">
                          <button
                            type="button"
                            onClick={() => {
                              const nextBase = Math.max(2025, trienniumBaseYear - 3);
                              setTrienniumBaseYear(nextBase);
                              setCotStartYear(nextBase);
                              const newCycle = getCOTCycleForYear(nextBase);
                              setSelectedPPST(newCycle.indicators.map(i => i.full));
                            }}
                            disabled={trienniumBaseYear <= 2025}
                            className="px-2 py-0.5 rounded bg-amber-200/80 dark:bg-amber-900/40 hover:bg-amber-300 dark:hover:bg-amber-900/70 disabled:opacity-40 disabled:cursor-not-allowed font-bold text-amber-950 dark:text-amber-200 cursor-pointer transition-all"
                            title="Previous 3 Cycles"
                          >
                            Prev 3
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const nextBase = trienniumBaseYear + 3;
                              setTrienniumBaseYear(nextBase);
                              setCotStartYear(nextBase);
                              const newCycle = getCOTCycleForYear(nextBase);
                              setSelectedPPST(newCycle.indicators.map(i => i.full));
                            }}
                            className="px-2 py-0.5 rounded bg-amber-200/80 dark:bg-amber-900/40 hover:bg-amber-300 dark:hover:bg-amber-900/70 font-bold text-amber-950 dark:text-amber-200 cursor-pointer transition-all"
                            title="Next 3 Cycles"
                          >
                            Next 3
                          </button>
                        </div>
                      </div>
                      <select
                        value={cotStartYear}
                        onChange={(e) => {
                          const newYear = Number(e.target.value);
                          setCotStartYear(newYear);
                          const newCycle = getCOTCycleForYear(newYear);
                          setSelectedPPST(newCycle.indicators.map(i => i.full));
                        }}
                        className="w-full text-xs p-2 bg-white dark:bg-slate-900 border border-amber-300 dark:border-slate-700 rounded-lg font-bold text-amber-950 dark:text-amber-200 shadow-xs focus:ring-2 focus:ring-[#004A83] cursor-pointer"
                      >
                        {[trienniumBaseYear, trienniumBaseYear + 1, trienniumBaseYear + 2].map((year) => {
                          const cyc = getCOTCycleForYear(year);
                          return (
                            <option key={year} value={year}>
                              {cyc.syLabel} : {cyc.cycleKey} {year >= 2028 ? '(Adaptive Loop)' : ''}
                            </option>
                          );
                        })}
                      </select>
                      <p className="text-[10px] text-amber-800 dark:text-amber-300/80 italic mt-1 leading-tight">
                        <strong>Active Rotation:</strong> <span className="font-bold text-amber-950 dark:text-amber-200">{activeCOTCycle.name}</span><br />
                        <strong>Focus:</strong> {activeCOTCycle.focus}
                      </p>
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-amber-950 dark:text-amber-300 uppercase tracking-wide mb-1">
                        <span>Teacher Career Stage Track & DepEd Rank</span>
                      </label>
                      <select
                        value={careerStage}
                        onChange={(e) => setCareerStage(e.target.value as any)}
                        className="w-full text-xs p-2 bg-white dark:bg-slate-900 border border-amber-300 dark:border-slate-700 rounded-lg font-bold text-amber-950 dark:text-amber-200 shadow-xs focus:ring-2 focus:ring-[#004A83] cursor-pointer"
                      >
                        <option value="Beginning">Beginning towards Proficient (Teacher I - III)</option>
                        <option value="Proficient">Proficient Teacher (Teacher IV - VII)</option>
                        <option value="Highly Proficient">Highly Proficient (Master Teacher I - II)</option>
                        <option value="Distinguished">Distinguished Teacher (Master Teacher III - V)</option>
                      </select>
                      <div className="flex items-center gap-2 mt-1.5 flex-wrap text-[10px]">
                        <span className="bg-amber-200/90 dark:bg-amber-900/50 text-amber-950 dark:text-amber-200 px-2 py-0.5 rounded font-mono font-bold">
                          Rating Spectrum: {CAREER_STAGES[careerStage].scoreRange}
                        </span>
                        <span className="bg-amber-200/90 dark:bg-amber-900/50 text-amber-950 dark:text-amber-200 px-2 py-0.5 rounded font-mono font-bold">
                          "Not Observed" Default: {CAREER_STAGES[careerStage].noDefaultRating}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-amber-200/80 dark:border-slate-700 pb-2">
                    <div>
                      <h4 className="text-xs font-bold text-amber-950 dark:text-amber-200 uppercase tracking-wide">
                        <span>Active {activeCOTCycle.cycleKey} Indicators for {activeCOTCycle.syLabel} ({selectedPPST.length} Selected)</span>
                      </h4>
                      <p className="text-[10px] text-amber-800 dark:text-amber-300/80 leading-tight">
                        DepEd COT multi-year rotation automatically calculates Cycle A → Cycle B → Cycle C → Cycle A adaptively across school years.
                      </p>
                    </div>
                    <div className="flex items-center gap-2 self-start shrink-0">
                      <button
                        type="button"
                        onClick={() => setSelectedPPST(activeCOTCycle.indicators.map(i => i.full))}
                        className="text-[9px] font-bold text-amber-900 dark:text-amber-200 bg-amber-200/80 dark:bg-amber-900/50 hover:bg-amber-300 dark:hover:bg-amber-800 px-2.5 py-1 rounded cursor-pointer transition-all"
                      >
                        Select All Active
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedPPST([])}
                        className="text-[9px] font-bold text-slate-600 dark:text-slate-300 bg-slate-200/80 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 px-2.5 py-1 rounded cursor-pointer transition-all"
                      >
                        Clear All
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 pt-1">
                    {activeCOTCycle.indicators.map((opt) => {
                      const isChecked = selectedPPST.includes(opt.full);
                      return (
                        <label
                          key={opt.code}
                          className={`flex items-start gap-2 p-2.5 rounded-lg border text-xs cursor-pointer transition-all ${
                            isChecked
                              ? 'bg-amber-100/90 dark:bg-amber-950/40 border-amber-400 dark:border-amber-700 text-amber-950 dark:text-amber-200 shadow-xs font-bold'
                              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-amber-300 dark:hover:border-amber-700'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setSelectedPPST(prev => [...prev, opt.full]);
                              } else {
                                setSelectedPPST(prev => prev.filter(item => item !== opt.full));
                              }
                            }}
                            className="mt-0.5 rounded text-[#004A83] focus:ring-[#004A83]"
                          />
                          <div>
                            <span className="font-bold text-[11px] block text-amber-950 dark:text-amber-200">{opt.code}</span>
                            <span className="text-[10px] leading-tight block text-slate-700 dark:text-slate-300 font-normal">{opt.title}</span>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
          <div className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-1">
              <h3 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                Part 2: Curriculum Ingestion & Intentions
              </h3>
            </div>
            <div className="p-4 border border-slate-200 dark:border-slate-700/80 rounded-lg bg-slate-50 dark:bg-slate-800/60 space-y-3">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-1 border-b border-slate-200 dark:border-slate-700 pb-2">
                <div>
                  <h4 className="text-xs font-bold text-slate-800 dark:text-slate-100">Extract from Budget of Work (BOW)</h4>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400">Allows automated parsing of curriculum schedules directly using Gemini.</p>
                </div>
                <span className="text-[9px] bg-blue-50 dark:bg-blue-950/50 text-[#004A83] dark:text-blue-300 border border-blue-100 dark:border-blue-900/50 px-2 py-0.5 rounded font-bold self-start uppercase">
                  Curriculum Parser
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 items-end">
                <div>
                  <label className="block text-[9px] font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">Budget of Work File (.pdf, .txt, .csv, or backup file)</label>
                  <input
                    type="file"
                    accept=".pdf,.csv,.txt,.png,.jpg,.jpeg,.json"
                    onChange={(e) => setBowFile(e.target.files?.[0] || null)}
                    className="w-full text-[10px] text-slate-500 dark:text-slate-400 file:mr-2 file:py-1 file:px-2 file:rounded file:border-0 file:text-[10px] file:font-semibold file:bg-slate-200 dark:file:bg-slate-700 file:text-slate-700 dark:file:text-slate-200 hover:file:bg-slate-300 dark:hover:file:bg-slate-600 cursor-pointer"
                  />
                </div>

                <div>
                  <label className="block text-[9px] font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">Select Term</label>
                  <select
                    value={bowTerm}
                    onChange={(e) => setBowTerm(e.target.value)}
                    className="w-full text-xs p-1.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded focus:ring-2 focus:ring-[#004A83] text-slate-800 dark:text-slate-100"
                  >
                    <option value="Term 1">Term 1</option>
                    <option value="Term 2">Term 2</option>
                    <option value="Term 3">Term 3</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[9px] font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">Select Week</label>
                  <select
                    value={bowWeek}
                    onChange={(e) => setBowWeek(e.target.value)}
                    className="w-full text-xs p-1.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded focus:ring-2 focus:ring-[#004A83] text-slate-800 dark:text-slate-100"
                  >
                    {Array.from({ length: 12 }, (_, i) => (
                      <option key={i + 1} value={i + 1}>Week {i + 1}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <button
                    type="button"
                    onClick={handleExtractBOW}
                    disabled={extracting || !bowFile}
                    className="w-full bg-[#004A83] hover:bg-[#003762] text-white font-bold py-1.5 px-3 rounded text-xs transition-all disabled:bg-slate-300 dark:disabled:bg-slate-800 disabled:text-slate-500 disabled:cursor-not-allowed cursor-pointer"
                  >
                    {extracting ? 'Parsing...' : 'Load Entries'}
                  </button>
                </div>
              </div>
              {subjects.length > 0 && (
                <div className="pt-3 border-t border-slate-200/60 dark:border-slate-700 mt-2 space-y-2">
                  <p className="text-[10px] text-slate-600 dark:text-slate-400 font-semibold italic">Or pull saved Curriculum Guide:</p>
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
                    <div className="sm:col-span-2">
                      <select
                        className="w-full text-xs p-1.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded focus:ring-2 focus:ring-[#004A83] text-slate-800 dark:text-slate-100"
                        value={selectedDbSubject?.subject_name || ''}
                        onChange={(e) => handleSubjectChange(e.target.value)}
                      >
                        <option value="">-- Choose Saved Subject --</option>
                        {subjects.map(s => (
                          <option key={s.subject_name} value={s.subject_name}>{s.subject_name}</option>
                        ))}
                      </select>
                    </div>

                    {selectedDbSubject && (
                      <>
                        <div>
                          <select
                            className="w-full text-xs p-1.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded focus:ring-2 focus:ring-[#004A83] text-slate-800 dark:text-slate-100"
                            value={dbTerm}
                            onChange={(e) => setDbTerm(e.target.value)}
                          >
                            <option value="">Select Term</option>
                            {selectedDbSubject.extracted_data.terms?.map(t => (
                              <option key={t.term} value={t.term}>{t.term}</option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <select
                            className="w-full text-xs p-1.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded focus:ring-2 focus:ring-[#004A83] text-slate-800 dark:text-slate-100"
                            value={dbWeek}
                            onChange={(e) => setDbWeek(e.target.value ? Number(e.target.value) : '')}
                          >
                            <option value="">Select Week</option>
                            {selectedDbSubject.extracted_data.terms
                              ?.find(t => t.term === dbTerm)
                              ?.weeks?.map(w => (
                                <option key={w.week} value={w.week}>
                                  {w.is_opening_block 
                                    ? `Opening Block (${w.dates || ''})` 
                                    : w.is_exam 
                                      ? `${w.exam_type || 'Exam'}${w.dates ? ` (${w.dates})` : ''}`
                                      : `Week ${w.week}${w.dates ? ` (${w.dates})` : ''}`}
                                </option>
                              ))
                            }
                          </select>
                        </div>
                      </>
                    )}

                    {selectedDbSubject && dbTerm && dbWeek && (
                      <div className="sm:col-span-4 flex justify-end">
                        <button
                          type="button"
                          onClick={handleLoadFromDb}
                          className="bg-[#004A83] hover:bg-[#003762] text-white font-semibold py-1 px-3 rounded text-xs transition-colors cursor-pointer"
                        >
                          Load Competencies & Standards
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                  Learning Competency <span className="text-red-500">*</span>
                </label>
                <textarea
                  value={learningCompetency}
                  onChange={(e) => setLearningCompetency(e.target.value)}
                  placeholder="e.g., discuss the fundamental concepts of java"
                  rows={3}
                  className="w-full text-xs p-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-md focus:ring-2 focus:ring-[#004A83] focus:border-[#004A83] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 font-medium"
                  required
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                  Content Standards <span className="text-red-500">*</span>
                </label>
                <textarea
                  value={contentStandards}
                  onChange={(e) => setContentStandards(e.target.value)}
                  placeholder="e.g., structure, syntax, data types, variables, and comments..."
                  rows={3}
                  className="w-full text-xs p-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-md focus:ring-2 focus:ring-[#004A83] focus:border-[#004A83] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 font-medium"
                  required
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                  Performance Standards <span className="text-red-500">*</span>
                </label>
                <textarea
                  value={performanceStandards}
                  onChange={(e) => setPerformanceStandards(e.target.value)}
                  placeholder="e.g., The learners performs procedures in setting up the Integrated Development Environment (IDE)..."
                  rows={3}
                  className="w-full text-xs p-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-md focus:ring-2 focus:ring-[#004A83] focus:border-[#004A83] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 font-medium"
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                    General Learning Objectives <span className="text-slate-400 font-normal">(Optional)</span>
                  </label>
                  <textarea
                    value={generalObjectives}
                    onChange={(e) => setGeneralObjectives(e.target.value)}
                    placeholder="Leave blank to auto-generate, or type specific objectives here..."
                    rows={3}
                    className="w-full text-xs p-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-md focus:ring-2 focus:ring-[#004A83] focus:border-[#004A83] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 font-medium"
                  />
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                      Learner Context <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={contextSelection}
                      onChange={(e) => setContextSelection(e.target.value)}
                      className="w-full text-xs p-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-md focus:ring-2 focus:ring-[#004A83] focus:border-[#004A83] text-slate-800 dark:text-slate-100 font-medium cursor-pointer"
                      required
                    >
                      <option value="Mixed readiness levels; visual & hands-on">Mixed readiness levels; visual & hands-on</option>
                      <option value="Highly engaged/Fast learners">Highly engaged/Fast learners</option>
                      <option value="Requires scaffolding/Struggles with reading">Requires scaffolding/Struggles with reading</option>
                      <option value="Active/Social learners (Group-oriented)">Active/Social learners (Group-oriented)</option>
                      <option value="Inclusive/Diverse learning needs">Inclusive/Diverse learning needs</option>
                      <option value="Short attention spans (Needs chunking)">Short attention spans (Needs chunking)</option>
                      <option value="Tech-savvy/Motivated by multimedia">Tech-savvy/Motivated by multimedia</option>
                      <option value="Quiet/Reserved (Needs encouragement)">Quiet/Reserved (Needs encouragement)</option>
                      <option value="other">Other (Please specify)</option>
                    </select>
                  </div>

                  {contextSelection === 'other' && (
                    <div>
                      <label className="block text-[9px] font-bold text-[#004A83] dark:text-blue-300 uppercase mb-1">
                        Custom Learner Context
                      </label>
                      <textarea
                        value={customContext}
                        onChange={(e) => setCustomContext(e.target.value)}
                        placeholder="Write your custom observations of your learners (POV teacher: performance, strengths, interests, barriers)..."
                        rows={2}
                        className="w-full text-xs p-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-md focus:ring-2 focus:ring-[#004A83] focus:border-[#004A83] text-slate-800 dark:text-slate-100 font-medium leading-normal"
                        required
                      />
                    </div>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                  Additional Instructions / Prompts <span className="text-slate-400 font-normal">(Optional)</span>
                </label>
                <textarea
                  value={additionalInstructions}
                  onChange={(e) => setAdditionalInstructions(e.target.value)}
                  placeholder="Add specific pedagogical instructions, thematic focus, or localized adaptations for drafting this lesson plan."
                  rows={2}
                  className="w-full text-xs p-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-md focus:ring-2 focus:ring-[#004A83] focus:border-[#004A83] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 font-medium"
                />
              </div>
            </div>
          </div>
          <div className="space-y-6 pt-6 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-2">
              <span className="px-2 py-0.5 bg-blue-50 dark:bg-blue-950/50 text-[#004A83] dark:text-blue-300 border border-blue-100 dark:border-blue-900/50 rounded text-[10px] font-bold">
                Part 3
              </span>
              <h3 className="text-xs font-bold text-slate-800 dark:text-slate-100 uppercase tracking-wider">
                Learning Resources Matrix
              </h3>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4 flex flex-col">
                <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-2">
                  <h4 className="text-xs font-bold text-slate-800 dark:text-slate-100 uppercase tracking-wider flex items-center gap-1.5">
                    1. Resources Available
                  </h4>
                  <span className="text-[9px] bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-bold px-2 py-0.5 rounded-md">
                    {Object.values(resources).filter(v => v === true).length} Selected
                  </span>
                </div>
                
                <div className="flex-1 space-y-2 max-h-[300px] overflow-y-auto pr-1">
                  <div className="grid grid-cols-1 gap-2">
                    {[
                      { key: 'laptop', label: 'Laptop/Computer' },
                      { key: 'projector', label: 'Projector/Smart TV' },
                      { key: 'slide', label: 'Slide Presentation' },
                      { key: 'visualAids', label: 'Visual Aids' },
                      { key: 'manipulatives', label: 'Manipulatives/Models' },
                      { key: 'worksheets', label: 'Printed Worksheets' },
                      { key: 'chalkboard', label: 'Chalkboard/Whiteboard' },
                      { key: 'craftMaterials', label: 'Art/Craft Materials' },
                      { key: 'audio', label: 'Audio/Speakers' },
                      { key: 'realia', label: 'Realia (Real objects)' },
                    ].map((item) => {
                      const isSelected = resources[item.key as keyof typeof resources] === true;
                      return (
                        <button
                          key={item.key}
                          type="button"
                          onClick={() => setResources(prev => ({ ...prev, [item.key as keyof typeof resources]: !prev[item.key as keyof typeof resources] }))}
                          className={`flex items-center justify-between p-2.5 rounded-xl border text-xs text-left cursor-pointer transition-all select-none ${
                            isSelected
                              ? 'bg-blue-50 dark:bg-blue-950/50 border-[#004A83] dark:border-blue-600 text-[#004A83] dark:text-blue-200 font-semibold shadow-xs'
                              : 'bg-white dark:bg-slate-800/80 hover:bg-slate-50 dark:hover:bg-slate-700/60 hover:border-slate-300 dark:hover:border-slate-600 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          <span className="flex items-center gap-2">
                            <span>{item.label}</span>
                          </span>
                          {isSelected && <span className="text-[#004A83] dark:text-blue-400 font-bold text-[11px]">✓</span>}
                        </button>
                      );
                    })}
                  </div>
                  <div className="border-t border-slate-100 dark:border-slate-800 pt-2 space-y-2">
                    <button
                      type="button"
                      onClick={() => setResources(prev => ({ ...prev, other: !prev.other }))}
                      className={`flex items-center justify-between w-full p-2.5 rounded-xl border text-xs text-left cursor-pointer transition-all select-none ${
                        resources.other
                          ? 'bg-blue-50 dark:bg-blue-950/50 border-[#004A83] dark:border-blue-600 text-[#004A83] dark:text-blue-200 font-semibold shadow-xs'
                          : 'bg-white dark:bg-slate-800/80 hover:bg-slate-50 dark:hover:bg-slate-700/60 hover:border-slate-300 dark:hover:border-slate-600 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <span>Other Resource</span>
                      </span>
                      {resources.other && <span className="text-[#004A83] dark:text-blue-400 font-bold text-[11px]">✓</span>}
                    </button>

                    {resources.other && (
                      <input
                        type="text"
                        value={resources.otherText}
                        onChange={(e) => setResources(prev => ({ ...prev, otherText: e.target.value }))}
                        placeholder="Specify other resources..."
                        className="w-full text-xs p-2 border border-slate-300 dark:border-slate-700 focus:border-transparent focus:ring-2 focus:ring-[#004A83] dark:focus:ring-blue-500 rounded-lg outline-none font-medium transition-all bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 placeholder:text-slate-400"
                      />
                    )}
                  </div>
                </div>
              </div>
              <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4 flex flex-col">
                <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-2">
                  <h4 className="text-xs font-bold text-slate-800 dark:text-slate-100 uppercase tracking-wider flex items-center gap-1.5">
                    2. References Matrix
                  </h4>
                  <span className="text-[9px] bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-bold px-2 py-0.5 rounded-md">
                    {Object.values(references).filter(v => v === true).length} Selected
                  </span>
                </div>
                
                <div className="flex-1 space-y-2 max-h-[300px] overflow-y-auto pr-1">
                  <div className="grid grid-cols-1 gap-2">
                    {[
                      { key: 'exemplar', label: 'Lesson Exemplar (LE)' },
                      { key: 'activitySheets', label: 'Activity Sheets (LAS)' },
                      { key: 'matatag', label: 'MATATAG Curriculum Guide' },
                      { key: 'teachersGuide', label: 'Teacher\'s Guide (TG)' },
                      { key: 'learnersMaterial', label: 'Learner\'s Material (LM)' },
                      { key: 'textbooks', label: 'Approved Textbooks' },
                      { key: 'lrPortal', label: 'DepEd LR Portal / LRMDS' },
                      { key: 'educationalVideo', label: 'Educational Video' },
                      { key: 'interactiveApps', label: 'Interactive Web Apps' },
                    ].map((item) => {
                      const isSelected = references[item.key as keyof typeof references] === true;
                      return (
                        <button
                          key={item.key}
                          type="button"
                          onClick={() => setReferences(prev => ({ ...prev, [item.key as keyof typeof references]: !prev[item.key as keyof typeof references] }))}
                          className={`flex items-center justify-between p-2.5 rounded-xl border text-xs text-left cursor-pointer transition-all select-none ${
                            isSelected
                              ? 'bg-blue-50 dark:bg-blue-950/50 border-[#004A83] dark:border-blue-600 text-[#004A83] dark:text-blue-200 font-semibold shadow-xs'
                              : 'bg-white dark:bg-slate-800/80 hover:bg-slate-50 dark:hover:bg-slate-700/60 hover:border-slate-300 dark:hover:border-slate-600 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          <span className="flex items-center gap-2">
                            <span>{item.label}</span>
                          </span>
                          {isSelected && <span className="text-[#004A83] dark:text-blue-400 font-bold text-[11px]">✓</span>}
                        </button>
                      );
                    })}
                  </div>
                  <div className="border-t border-slate-100 dark:border-slate-800 pt-2 space-y-2">
                    <button
                      type="button"
                      onClick={() => setReferences(prev => ({ ...prev, other: !prev.other }))}
                      className={`flex items-center justify-between w-full p-2.5 rounded-xl border text-xs text-left cursor-pointer transition-all select-none ${
                        references.other
                          ? 'bg-blue-50 dark:bg-blue-950/50 border-[#004A83] dark:border-blue-600 text-[#004A83] dark:text-blue-200 font-semibold shadow-xs'
                          : 'bg-white dark:bg-slate-800/80 hover:bg-slate-50 dark:hover:bg-slate-700/60 hover:border-slate-300 dark:hover:border-slate-600 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <span>Other Reference</span>
                      </span>
                      {references.other && <span className="text-[#004A83] dark:text-blue-400 font-bold text-[11px]">✓</span>}
                    </button>
                    {references.other && (
                      <input
                        type="text"
                        value={references.otherText}
                        onChange={(e) => setReferences(prev => ({ ...prev, otherText: e.target.value }))}
                        placeholder="Specify other reference source..."
                        className="w-full text-xs p-2 border border-slate-300 dark:border-slate-700 focus:border-transparent focus:ring-2 focus:ring-[#004A83] dark:focus:ring-blue-500 rounded-lg outline-none font-medium transition-all bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 placeholder:text-slate-400"
                      />
                    )}
                  </div>
                </div>
              </div>
              <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4 flex flex-col">
                <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-2">
                  <h4 className="text-xs font-bold text-slate-800 dark:text-slate-100 uppercase tracking-wider flex items-center gap-1.5">
                    3. Additional Reference Files
                  </h4>
                  <span className="text-[9px] bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-bold px-2 py-0.5 rounded-md">
                    {additionalFiles.length} Loaded
                  </span>
                </div>
                <div
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  onClick={handleZoneClick}
                  className={`group border-2 border-dashed rounded-2xl p-6 flex flex-col items-center justify-center text-center cursor-pointer transition-all duration-200 select-none ${
                    isDragging
                      ? 'border-[#004A83] dark:border-blue-400 bg-blue-50/80 dark:bg-blue-950/40 shadow-sm scale-[1.01]'
                      : 'border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/40 hover:border-[#004A83] dark:hover:border-blue-400 hover:bg-blue-50/40 dark:hover:bg-blue-950/20 shadow-2xs hover:shadow-sm active:scale-[0.99]'
                  }`}
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={1.5}
                    stroke="currentColor"
                    className={`w-10 h-10 mb-2 transition-all duration-200 ${
                      isDragging
                        ? 'text-[#004A83] dark:text-blue-400 scale-110'
                        : 'text-slate-400 dark:text-slate-500 group-hover:text-[#004A83] dark:group-hover:text-blue-400 group-hover:scale-110'
                    }`}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M12 16.5V9.75m0 0l3 3m-3-3l-3 3M6.75 19.5a4.5 4.5 0 01-1.41-8.775 5.25 5.25 0 0110.233-2.33 3 3 0 013.758 3.848A3.752 3.752 0 0118 19.5H6.75z"
                    />
                  </svg>
                  
                  <span className={`text-[11px] font-bold transition-colors ${
                    isDragging
                      ? 'text-[#004A83] dark:text-blue-300'
                      : 'text-slate-700 dark:text-slate-200 group-hover:text-[#004A83] dark:group-hover:text-blue-300'
                  }`}>
                    {isDragging ? 'Release to upload files' : 'Drag & Drop files here'}
                  </span>
                  <p className="text-[9px] text-slate-500 dark:text-slate-400 font-semibold mt-1 group-hover:text-slate-700 dark:group-hover:text-slate-200 transition-colors">
                    or click to browse your computer
                  </p>
                  <p className="text-[8px] text-slate-400 dark:text-slate-500 font-medium mt-1">
                    Supports PDF, DOC, CSV, TXT, Images
                  </p>

                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    multiple
                    accept=".pdf,.csv,.txt,.png,.jpg,.jpeg,.doc,.docx"
                    className="hidden"
                  />
                </div>
                {additionalFiles.length > 0 && (
                  <div className="space-y-2 mt-2 flex-1 flex flex-col justify-start">
                    <div className="flex justify-between items-center text-[10px] text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider px-1">
                      <span>Files Queue ({additionalFiles.length})</span>
                      <button
                        type="button"
                        onClick={() => setAdditionalFiles([])}
                        className="text-red-500 hover:text-red-700 hover:underline cursor-pointer"
                      >
                        Clear All
                      </button>
                    </div>
                    
                    <div className="space-y-2 max-h-[160px] overflow-y-auto pr-1">
                      {additionalFiles.map((file, idx) => {
                        let ext = 'file';
                        if (file.name.endsWith('.pdf')) ext = 'pdf';
                        else if (file.name.endsWith('.csv')) ext = 'csv';
                        else if (file.name.endsWith('.txt')) ext = 'txt';
                        else if (file.name.endsWith('.png') || file.name.endsWith('.jpg') || file.name.endsWith('.jpeg')) ext = 'img';
                        else if (file.name.endsWith('.doc') || file.name.endsWith('.docx')) ext = 'doc';

                        const sizeMB = (file.size / (1024 * 1024)).toFixed(2);

                        return (
                          <div
                            key={idx}
                            className="flex items-center justify-between p-2.5 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50/60 dark:bg-slate-800 hover:bg-slate-100/70 dark:hover:bg-slate-700/60 hover:border-slate-300 dark:hover:border-slate-600 transition-all shadow-2xs group"
                          >
                            <div className="flex items-center gap-2 truncate pr-2">
                              <span className="text-[8px] bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 font-bold px-1.5 py-0.5 rounded uppercase tracking-wider shrink-0 border border-slate-200 dark:border-slate-600">
                                {ext}
                              </span>
                              <div className="truncate text-left">
                                <p className="text-[10px] font-bold text-slate-700 dark:text-slate-200 truncate max-w-[130px]" title={file.name}>
                                  {file.name}
                                </p>
                                <p className="text-[8px] text-slate-400 dark:text-slate-500 font-semibold">{sizeMB} MB</p>
                              </div>
                            </div>
                            
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setAdditionalFiles(prev => prev.filter((_, i) => i !== idx));
                              }}
                              className="text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 p-1.5 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/40 active:scale-95 transition-all cursor-pointer"
                              title="Delete file"
                              aria-label="Delete file"
                            >
                              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-3.5 h-3.5">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                              </svg>
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
        <button
          type="submit"
          disabled={loading || !apiKey}
          className="w-full bg-[#004A83] hover:bg-[#003762] text-white font-bold py-3.5 px-6 rounded-xl transition-colors shadow-xs active:scale-[0.99] flex items-center justify-center gap-2 hover:shadow-md disabled:bg-slate-200 dark:disabled:bg-slate-800 disabled:text-slate-400 dark:disabled:text-slate-600 disabled:cursor-not-allowed text-sm tracking-wide cursor-pointer"
        >
          {loading ? (
            <>
              <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <span>Formulating Lesson Matrix...</span>
            </>
          ) : (
            <>
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
              </svg>
              <span>Generate Lesson Plan Matrix</span>
            </>
          )}
        </button>
      </form>
      {generatorModalState !== 'idle' && (
        <div className="fixed inset-0 bg-slate-900/60 dark:bg-slate-950/80 backdrop-blur-xs z-[9999] flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-xl p-8 max-w-md w-full shadow-2xl border border-slate-200 dark:border-slate-800 flex flex-col items-center text-center space-y-6">
            {generatorModalState === 'loading' && (
              <>
                <div className="relative flex items-center justify-center w-20 h-20">
                  <div className="absolute inset-0 rounded-full border-4 border-slate-100 dark:border-slate-800"></div>
                  <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-[#004A83] animate-spin"></div>
                  <div className="relative bg-blue-50 dark:bg-blue-950/50 text-[#004A83] dark:text-blue-400 p-3.5 rounded-full">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor" className="w-7 h-7">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 0 0 6 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 0 1 6 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 0 1 6-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0 0 18 18a8.967 8.967 0 0 0-6 2.292m0-14.25v14.25" />
                    </svg>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 tracking-tight">Formulating DepEd Lesson Matrix</h3>
                  <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    DepEd Order No. 003, s. 2026 Standards
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-400 min-h-[40px] px-2 leading-relaxed pt-1">
                    {loadingText}
                  </p>
                </div>

                <div className="w-full space-y-4">
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
                      <span>Formulation Progress</span>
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
                    onClick={handleCancelGeneration}
                    className="w-full bg-slate-100 dark:bg-slate-800 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-slate-600 dark:text-slate-300 hover:text-rose-700 dark:hover:text-rose-400 border border-slate-200 dark:border-slate-700 hover:border-rose-200 dark:hover:border-rose-800 transition-colors font-semibold text-xs py-2.5 px-4 rounded-lg cursor-pointer"
                  >
                    Cancel Formulation
                  </button>
                </div>
              </>
            )}

            {generatorModalState === 'success' && (
              <>
                <div className="relative flex items-center justify-center w-20 h-20">
                  <div className="relative bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 p-4 rounded-full border border-emerald-200 dark:border-emerald-800">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-8 h-8">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                    </svg>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">Lesson Matrix Formulated</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 px-4 leading-relaxed">
                    The daily instructional matrix has been successfully compiled and saved to your browser registry.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    if (tempGeneratedPlan) {
                      onGenerate(tempGeneratedPlan);
                    }
                    setGeneratorModalState('idle');
                  }}
                  className="w-full bg-[#004A83] hover:bg-[#003762] text-white transition-colors font-semibold text-xs py-3 px-6 rounded-lg shadow-xs cursor-pointer flex items-center justify-center gap-2"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  <span>Open Printable Document</span>
                </button>
              </>
            )}

            {generatorModalState === 'error' && (
              <>
                <div className="relative flex items-center justify-center w-20 h-20">
                  <div className="relative bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-400 p-4 rounded-full border border-rose-200 dark:border-rose-800">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-8 h-8">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
                    </svg>
                  </div>
                </div>

                <div className="space-y-2 w-full">
                  <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">Formulation Notice</h3>
                  <div className="bg-rose-50 dark:bg-rose-950/40 border border-rose-100 dark:border-rose-800 text-rose-800 dark:text-rose-300 text-xs p-3 rounded-lg text-left max-h-[120px] overflow-y-auto font-mono whitespace-pre-wrap leading-relaxed">
                    {generationError}
                  </div>
                </div>

                <div className="w-full flex gap-3">
                  <button
                    type="button"
                    onClick={() => setGeneratorModalState('idle')}
                    className="flex-1 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-colors font-bold text-xs py-2.5 px-4 rounded-lg active:scale-95 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSubmit()}
                    className="flex-1 bg-[#004A83] hover:bg-[#003762] text-white transition-colors font-bold text-xs py-2.5 px-4 rounded-lg active:scale-95 shadow-sm cursor-pointer"
                  >
                    Retry
                  </button>
                </div>
              </>
            )}

            <p className="text-[10px] text-slate-400 dark:text-slate-500 italic">
              Limay SHS Lesson Planner • Processing with Gemini
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
