import { NextRequest, NextResponse } from 'next/server';
import { getGeminiModel } from '@/lib/gemini';
import { supabase } from '@/lib/supabase';
export async function POST(req: NextRequest) {
  try {
    const { subject, term, week, signatories } = await req.json();

    // 1. Fetch the extracted curriculum context from Supabase
    const { data: curriculum, error: dbError } = await supabase
      .from('curriculums')
      .select('extracted_data')
      .eq('subject_name', subject)
      .single();

    if (dbError || !curriculum) {
      return NextResponse.json({ error: 'Curriculum guide not found for this subject' }, { status: 404 });
    }

    // 2. Find the specific competencies for the selected Term and Week
    const relevantWeek = curriculum.extracted_data.terms
      .find((t: any) => t.term === term)
      ?.weeks.find((w: any) => w.week === Number(week));

    if (!relevantWeek) {
      return NextResponse.json({ error: 'Competencies not found for selected week' }, { status: 404 });
    }

    // 3. Prompt Gemini to generate the lesson plan using this context
    const model = getGeminiModel();
    const prompt = `
      You are an expert Senior High School teacher at Limay SHS, strictly following the 2026 Lesson Plan format (DO 3 s.2026).
      Generate a detailed Session-Based Lesson Plan based on these Learning Competencies:

      Subject: ${subject}
      Term: ${term}
      Week: ${week}
      Target Competencies: ${relevantWeek.competencies.join(', ')}

      Return ONLY a JSON object with this exact structure based on the new DepEd 3-term template:
      {
        "header": {
          "teachers": "[Placeholder for Teacher Name]",
          "learning_area": "${subject}",
          "grade_level": "Senior High School",
          "section_and_time": "[Placeholder for Section/Time]"
        },
        "curriculum_alignment": {
          "learning_competencies": ${JSON.stringify(relevantWeek.competencies)},
          "instructional_matrix": {
            "session_1": { "smaller_knowledge_tasks": "...", "evidence_of_learning": "...", "applicable_standards": "..." },
            "session_2": { "smaller_knowledge_tasks": "...", "evidence_of_learning": "...", "applicable_standards": "..." },
            "session_3": { "smaller_knowledge_tasks": "...", "evidence_of_learning": "...", "applicable_standards": "..." },
            "session_4": { "smaller_knowledge_tasks": "Enrichment/Extension activity details", "evidence_of_learning": "...", "applicable_standards": "..." }
          }
        },
        "learning_resources": {
          "session_1": ["Resource 1", "Resource 2"],
          "session_2": ["Resource 1", "Resource 2"],
          "session_3": ["Resource 1", "Resource 2"],
          "session_4": ["Enrichment Resource"],
          "emergency_alternatives": "Alternative activities in case of power interruption or other emergencies"
        },
        "instructional_flow_session_1": {
          "pre_lesson": { "teacher_action": "...", "learner_readiness": "..." },
          "learning_experience": { "activity": "...", "objectives_clarity": "...", "guided_practice": "...", "mastery_check": "...", "collaboration_inclusion": "..." }
        },
        "instructional_flow_session_2": {
          "pre_lesson": { "teacher_action": "...", "learner_readiness": "..." },
          "learning_experience": { "activity": "...", "objectives_clarity": "...", "guided_practice": "...", "mastery_check": "...", "collaboration_inclusion": "..." }
        },
        "instructional_flow_session_3": {
          "pre_lesson": { "teacher_action": "...", "learner_readiness": "..." },
          "learning_experience": { "activity": "...", "objectives_clarity": "...", "guided_practice": "...", "mastery_check": "...", "collaboration_inclusion": "..." }
        },
        "integration_and_assessment": {
          "opportunities_for_integration": "...",
          "formative_assessment_tasks": "...",
          "extended_learning_opportunities": "...",
          "parent_guide_questions": "..."
        },
        "self_check_compliance": {
          "objectives_aligned": true,
          "learning_design_embedded": true,
          "assessment_strategies_met": true,
          "inclusion_present": true
        },
        "footer": {
          "declaration_of_ai_use": "AI was used in the formulation of this lesson plan. See DO 3 s.2026 Annex A.",
          "signatories": {
            "prepared_by": { "name": "", "title": "Teacher I" },
            "checked_by": { "name": "", "title": "Master Teacher I" },
            "reviewed_by": { "name": "", "title": "Head Teacher III" },
            "noted_by": { "name": "", "title": "School Principal II" }
          }
        }
      }
      
      Important:
      1. Ensure all 3 main sessions are fully detailed. Session 4 is for enrichment.
      2. Tone: Professional, pedagogical, and contextually relevant for Senior High School students in the Philippines.
      3. Return ONLY valid JSON. No markdown.
    `;

    const result = await model.generateContent(prompt);
    const responseText = result.response.text();
    const jsonString = responseText.replace(/```json|```/g, '').trim();
    const lessonPlan = JSON.parse(jsonString);

    // 4. Save to database
    const { data: savedPlan, error: saveError } = await supabase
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

    if (saveError) {
      console.error('Error saving lesson plan:', saveError);
      // We still return the lesson plan so the user can see it, even if save fails
    }

    return NextResponse.json({ success: true, lessonPlan, id: savedPlan?.id });

  } catch (error: any) {
    console.error('Generation error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
