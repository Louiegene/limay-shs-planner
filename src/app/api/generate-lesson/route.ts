import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { getModelFallbackList } from '@/lib/gemini';
import { supabase } from '@/lib/supabase';
import { safeParseJson } from '@/lib/utils';
import { depEdLessonPlanSchema } from '@/lib/schemas';

export async function POST(req: NextRequest) {
  try {
    const { subject, term, week, signatories } = await req.json();

    let curriculumData: any = null;
    try {
      if (process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
        const { data } = await supabase
          .from('curriculums')
          .select('extracted_data')
          .eq('subject_name', subject)
          .single();
        if (data) curriculumData = data.extracted_data;
      }
    } catch (e) {
      console.warn('Supabase fetch skipped or failed:', e);
    }

    // 2. Find the specific competencies for the selected Term and Week
    const relevantWeek = curriculumData?.terms
      ?.find((t: any) => t.term === term)
      ?.weeks.find((w: any) => w.week === Number(week));

    const competencies = relevantWeek?.competencies || [`General topics for ${subject} ${term} Week ${week}`];

    // 3. Prompt Gemini to generate the lesson plan using this context
    const apiKey = process.env.GEMINI_API_KEY || process.env.NEXT_PUBLIC_GEMINI_API_KEY || 'placeholder-key';
    const genAI = new GoogleGenerativeAI(apiKey);
    const modelsToTry = getModelFallbackList('gemini-2.5-pro');

    const prompt = `
      You are an expert Senior High School teacher at Limay SHS, strictly following the 2026 Lesson Plan format (DO 3 s.2026).
      Generate a detailed Session-Based Lesson Plan based on these Learning Competencies:

      Subject: ${subject}
      Term: ${term}
      Week: ${week}
      Target Competencies: ${competencies.join(', ')}

      Return ONLY a JSON object with this exact structure based on the new DepEd 3-term template:
      {
        "header": {
          "subject_header": "LESSON PLAN IN ${subject.toUpperCase()}",
          "lesson_title": "[Placeholder for Lesson Title]",
          "learning_area": "${subject}",
          "teachers": "[Placeholder for Teacher Name]",
          "grade_level_section": "Senior High School",
          "no_of_sessions": 4,
          "references": ["DepEd Budget of Work", "MATATAG Curriculum Guide"],
          "declaration_of_ai_use": "I used AI to help organize the lesson sequence, polish wording, and align the DLL with the provided BOW, standards, and latest DLL template. I carefully reviewed and edited the content to ensure classroom safety, Philippine localization, learner needs, and DepEd guidelines."
        },
        "intentions": {
          "intentions_block": "Explicit overarching educational target that learners must master by the end of the lesson block. Keep definitions clear, simple, and aligned with competencies.",
          "learner_centric_context_reminder": "Designers must understand the learners' evolving local context and design around it to ensure lessons connect natively with their daily lived realities.",
          "curriculum_standards": {
            "learning_competency": ${JSON.stringify(competencies.join(', '))},
            "content_standard": "Aligned content standards expectations",
            "performance_standard": "Aligned performance standards expectations"
          }
        },
        "session_matrix": {
          "learner_context_summary": "Direct observations of current learner cohorts: recent performance trends, behavioral responses to learning, explicit strengths, cultural or vocational interests, and potential socio-economic or cognitive barriers to learning.",
          "session_1": {
            "learning_objectives": "Specify the smaller, discrete blocks of knowledge, practical skills, or actionable tasks derived from the competency that learners will work on and exhibit by the end of Session 1."
          },
          "session_2": {
            "learning_objectives": "..."
          },
          "session_3": {
            "learning_objectives": "..."
          },
          "session_4": {
            "learning_objectives": "Enrichment/Extension learning objectives"
          }
        },
        "learning_experience_journey": {
          "session_1": {
            "pre_lesson": "Detail a short, concise introductory routine or anticipatory set for Session 1. Crucial: This description MUST start with the words 'The teacher will...' and must be brief (1-2 sentences maximum).",
            "flow": {
              "activities": "Detailed, step-by-step description of the main learning activities for Session 1.",
              "design_principles_notes": "Specify how the 7 mandatory principles are integrated: 1) explicit objectives, 2) guided practice and scaffolds before independent work, 3) well-being and mastery checks, 4) past competency connections, 5) structured collaboration, 6) metacognitive reflection checkpoints, and 7) layout inclusion for diverse learner profiles."
            },
            "learning_resources": {
              "assets": ["Reference item or asset required for Session 1"],
              "contingency_clause": "Specify the adaptive alternative or option for Session 1 in case of emergencies or disruptions."
            },
            "integration_grid": {
              "entrepreneurship": "Linkage to business application, asset monetization, or local market solutions, or 'N/A' if not applicable.",
              "work_immersion": "Contextualization to industrial settings, on-the-job protocols, or 'N/A' if not applicable.",
              "mathematics": "Numeracy integrations: Applied quantitative tracking, logic gates, formula calculations, or 'N/A' if not applicable.",
              "science": "Technical theory, hardware physics, diagnostic methodology, or 'N/A' if not applicable.",
              "english": "Literacy integrations: Technical communication, documentation protocols, writing reports, or vocabulary development, or 'N/A' if not applicable."
            },
            "extended_learning_opportunities": "Concrete suggestions for extending the learning of the topic outside the school or classroom context (e.g., home projects, community applications, or self-directed exploration), not for remediation purposes, for Session 1."
          },
          "session_2": { "pre_lesson": "...", "flow": { "activities": "...", "design_principles_notes": "..." }, "learning_resources": { "assets": ["..."], "contingency_clause": "..." }, "integration_grid": { "entrepreneurship": "...", "work_immersion": "...", "mathematics": "...", "science": "..." }, "extended_learning_opportunities": "..." },
          "session_3": { "pre_lesson": "...", "flow": { "activities": "...", "design_principles_notes": "..." }, "learning_resources": { "assets": ["..."], "contingency_clause": "..." }, "integration_grid": { "entrepreneurship": "...", "work_immersion": "...", "mathematics": "...", "science": "..." }, "extended_learning_opportunities": "..." },
          "session_4": { "pre_lesson": "...", "flow": { "activities": "...", "design_principles_notes": "..." }, "learning_resources": { "assets": ["..."], "contingency_clause": "..." }, "integration_grid": { "entrepreneurship": "...", "work_immersion": "...", "mathematics": "...", "science": "..." }, "extended_learning_opportunities": "..." }
        },
        "continuous_evaluation": {
          "session_1": {
            "formative_assessment": "Detail specific diagnostic tasks, quizzes, or milestones for Session 1.",
            "feedback_system": "Actionable channels or feedback systems for Session 1."
          },
          "session_2": { "formative_assessment": "...", "feedback_system": "..." },
          "session_3": { "formative_assessment": "...", "feedback_system": "..." },
          "session_4": { "formative_assessment": "...", "feedback_system": "..." }
        },
        "ways_forward": {
          "reflections": {
            "session_1": "A detailed reflection on Session 1. Address all 3 areas: (1) What to change for the next session based on today, (2) Emerging interests learners want to explore, and (3) What coaching assistance you need.",
            "session_2": "A detailed reflection on Session 2. Address all 3 areas: (1) What to change for the next session based on today, (2) Emerging interests learners want to explore, and (3) What coaching assistance you need.",
            "session_3": "A detailed reflection on Session 3. Address all 3 areas: (1) What to change for the next session based on today, (2) Emerging interests learners want to explore, and (3) What coaching assistance you need.",
            "session_4": "A detailed reflection on Session 4 (enrichment/remediation). Address all 3 areas: (1) What to change for the next session based on today, (2) Emerging interests learners want to explore, and (3) What coaching assistance you need."
          }
        },
        "self_check_rubric": {
          "intentions_clearly_stated": { "state": "Yes", "justification": "Self-check statement" },
          "intentions_coherent": { "state": "Yes", "justification": "Self-check statement" },
          "learning_experience_clear": { "state": "Yes", "justification": "Self-check statement" },
          "learning_experience_embedded_principles": { "state": "Yes", "justification": "Self-check statement" },
          "learning_experience_integration": { "state": "Yes", "justification": "Self-check statement" },
          "learning_experience_inclusive": { "state": "Yes", "justification": "Self-check statement" },
          "assessment_strategies_integrated": { "state": "Yes", "justification": "Self-check statement" },
          "assessment_strategies_successful": { "state": "Yes", "justification": "Self-check statement" },
          "interventions_actionable": { "state": "Yes", "justification": "Self-check statement" },
          "coaching_session_notes": "A realistic, pedagogically-sound reflection or escalation note for Session 4 (enrichment/remediation) regarding support or guidance requested from the instructional coach."
        }
      }
      
      Important:
      1. Ensure all 3 main sessions are fully detailed. Session 4 is for enrichment.
      2. Tone: Professional, pedagogical, and contextually relevant for Senior High School students in the Philippines.
      3. Return ONLY valid JSON. No markdown.
      4. CRITICAL JSON SAFETY: Do NOT use double quotes (") inside any text values in the JSON. For dialogs, citations, or quotes, use single quotes (') to avoid JSON parsing errors.
    `;

    let result = null;
    let lastError = null;
    for (const mName of modelsToTry) {
      try {
        const model = genAI.getGenerativeModel({ model: mName });
        result = await model.generateContent(prompt);
        break;
      } catch (err: any) {
        console.warn(`API generate-lesson failed with model ${mName}, trying next fallback...`, err);
        lastError = err;
      }
    }

    if (!result) throw lastError || new Error('All models failed to generate lesson plan');

    const responseText = result.response.text();
    const lessonPlan = safeParseJson(responseText, depEdLessonPlanSchema);

    // 4. Save to database if configured
    let savedPlan: any = null;
    try {
      if (process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
        const { data } = await supabase
          .from('lesson_plans')
          .insert([
            {
              subject,
              term,
              week: Number(week),
              content: lessonPlan,
              signatories,
              status: 'draft'
            }
          ])
          .select()
          .single();
        savedPlan = data;
      }
    } catch (saveErr) {
      console.warn('Supabase plan save skipped or encountered error:', saveErr);
    }

    return NextResponse.json({ success: true, lessonPlan, id: savedPlan?.id });

  } catch (error: any) {
    console.error('Generation error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
