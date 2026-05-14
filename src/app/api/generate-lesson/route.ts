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

      Return ONLY a JSON object with this exact structure based on the 2026 template:
      {
        "header": {
          "teacher": "[Placeholder for Teacher Name]",
          "learning_area": "${subject}",
          "grade_level": "Senior High School",
          "section_time": "[Placeholder for Section/Time]"
        },
        "curriculum_integration": {
          "learning_competencies": ${JSON.stringify(relevantWeek.competencies)},
          "objectives_per_session": [
            "Session 1 Objective: [Specific to week/competency]",
            "Session 2 Objective: [Specific to week/competency]",
            "Session 3 Objective: [Specific to week/competency]"
          ]
        },
        "learning_resources": {
          "session_1": ["Resource 1", "Resource 2"],
          "session_2": ["Resource 1", "Resource 2"],
          "session_3": ["Resource 1", "Resource 2"]
        },
        "instructional_flow": {
          "session_1": {
            "pre_lesson": "Activities like Guided Imagery or Drawing",
            "learning_experience": ["Activity 1", "Activity 2", "Discussion points"]
          }
        },
        "assessment_extension": {
          "integration": "Opportunities for cross-subject integration (e.g. Math, Literacy)",
          "formative_assessment": "How to check for understanding during the session",
          "extended_learning": "Home activities or parent involvement"
        },
        "reflection_disclosure": {
          "reflection": "Four-session grid placeholder for teacher notes",
          "ai_disclosure": "This lesson plan was developed with the assistance of AI (Gemini 2.0) in compliance with DO 3 s.2026 Annex A."
        }
      }
      
      Tone: Professional, pedagogical, and contextually relevant for Senior High School students in the Philippines.
      Return ONLY valid JSON. No markdown.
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
