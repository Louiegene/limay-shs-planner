import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { getModelFallbackList } from '@/lib/gemini';
import { supabase } from '@/lib/supabase';
import { safeParseJson } from '@/lib/utils';
import { curriculumExtractionSchema } from '@/lib/schemas';

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get('file') as File;
    const subject = formData.get('subject') as string;

    if (!file || !subject) {
      return NextResponse.json({ error: 'Missing file or subject' }, { status: 400 });
    }

    // Convert File to Buffer/Base64 for Gemini
    const arrayBuffer = await file.arrayBuffer();
    const base64Data = Buffer.from(arrayBuffer).toString('base64');

    const apiKey = process.env.GEMINI_API_KEY || process.env.NEXT_PUBLIC_GEMINI_API_KEY || 'placeholder-key';
    const genAI = new GoogleGenerativeAI(apiKey);
    const modelsToTry = getModelFallbackList('gemini-2.5-pro');

    const prompt = `
      You are an expert DepEd curriculum analyst for Senior High School. 
      Attached is the complete Curriculum Guide for the subject: ${subject}.
      
      Your task is to extract ALL Learning Competencies for the ENTIRE duration of the subject (typically 2 semesters or 3 terms).
      
      Requirements:
      1. Group the competencies by Term: "Term 1", "Term 2", and "Term 3".
      2. If the document uses "Quarters" instead of "Terms", map them accordingly (e.g., Quarter 1 & early Quarter 2 to Term 1, etc.), ensuring all weeks are accounted for.
      3. For each Term, list the competencies by Week (Week 1, Week 2, etc.).
      4. Ensure NO weeks or competencies are skipped. Process the document from start to finish.
      
      Return the data strictly as a JSON object with this structure:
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
      - Only return valid JSON. No markdown backticks or preamble.
      - If a week has many competencies, include them all in the array.
      - Focus on high accuracy and completeness.
    `;

    const contents = [
      {
        inlineData: {
          data: base64Data,
          mimeType: file.type
        }
      },
      { text: prompt }
    ];

    let result = null;
    let lastError = null;
    for (const mName of modelsToTry) {
      try {
        const model = genAI.getGenerativeModel({ model: mName });
        result = await model.generateContent(contents);
        break;
      } catch (err: any) {
        console.warn(`API extract-curriculum failed with model ${mName}, falling back...`, err);
        lastError = err;
      }
    }

    if (!result) throw lastError || new Error('All models failed to extract curriculum');

    const responseText = result.response.text();
    const extractedData = safeParseJson(responseText, curriculumExtractionSchema);

    // Save to Supabase if configured
    try {
      if (process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
        await supabase
          .from('curriculums')
          .upsert(
            { 
              subject_name: subject, 
              extracted_data: extractedData 
            }, 
            { onConflict: 'subject_name' }
          );
      }
    } catch (dbError) {
      console.warn('Supabase save skipped or encountered error:', dbError);
    }

    return NextResponse.json({ success: true, data: extractedData });

  } catch (error: any) {
    console.error('Extraction error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
