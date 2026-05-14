import { NextRequest, NextResponse } from 'next/server';
import { getGeminiModel } from '@/lib/gemini';
import { supabase } from '@/lib/supabase';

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

    const model = getGeminiModel();

    const prompt = `
      You are an expert DepEd curriculum analyst. 
      Attached is the Curriculum Guide for the subject: ${subject}.
      
      Extract the Learning Competencies and group them by Term (e.g., Term 1, Term 2, Term 3) and Week.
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
      1. Only return valid JSON. No markdown formatting or extra text.
      2. If a week spans multiple competencies, list them all.
      3. Focus on accurate extraction from the text in the PDF.
    `;

    const result = await model.generateContent([
      {
        inlineData: {
          data: base64Data,
          mimeType: file.type
        }
      },
      { text: prompt }
    ]);

    const responseText = result.response.text();
    
    // Clean JSON response (Gemini sometimes adds markdown backticks)
    const jsonString = responseText.replace(/```json|```/g, '').trim();
    const extractedData = JSON.parse(jsonString);

    // Save to Supabase
    const { error: dbError } = await supabase
      .from('curriculums')
      .upsert(
        { 
          subject_name: subject, 
          extracted_data: extractedData 
        }, 
        { onConflict: 'subject_name' }
      );

    if (dbError) throw dbError;

    return NextResponse.json({ success: true, data: extractedData });

  } catch (error: any) {
    console.error('Extraction error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
