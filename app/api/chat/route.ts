import { GoogleGenAI } from '@google/genai';
import { NextResponse } from 'next/server';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function POST(req: Request) {
  try {
    const { prompt, image } = await req.json();

    // التحقق مما إذا كان المستخدم يطلب رسم/توليد صورة
    const isImageRequest = /ارسم|توليد صورة|صمم صورة|generate image|draw/i.test(prompt);

    if (isImageRequest) {
      const imgResponse = await ai.models.generateImages({
        model: 'imagen-3.0-generate-002',
        prompt: prompt,
        config: { numberOfImages: 1, outputMimeType: 'image/jpeg' },
      });
      const base64Image = imgResponse.generatedImages[0].image.imageBytes;
      return NextResponse.json({
        reply: 'تفضل، هذه هي الصورة التي طلبتها:',
        generatedImage: `data:image/jpeg;base64,${base64Image}`,
      });
    }

    // تجهيز المحتوى (نص + صورة إن وجدت)
    const contents: any[] = [];
    if (image) {
      const base64Data = image.split(',')[1];
      const mimeType = image.split(';')[0].split(':')[1];
      contents.push({ inlineData: { data: base64Data, mimeType } });
    }
    if (prompt) contents.push(prompt);

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: contents,
    });

    return NextResponse.json({ reply: response.text });
  } catch (error: any) {
    return NextResponse.json({ reply: 'حدث خطأ: ' + error.message }, { status: 500 });
  }
}
