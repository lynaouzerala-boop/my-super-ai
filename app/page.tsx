"use client";
import React, { useState } from 'react';

export default function CustomAI() {
  const [messages, setMessages] = useState<{ role: string; text: string; image?: string }[]>([]);
  const [input, setInput] = useState('');
  const [isVoiceActive, setIsVoiceActive] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  // إرسال رسالة نصية أو صورة
  const handleSend = async () => {
    if (!input && !selectedImage) return;
    
    const newMsg = { role: 'user', text: input, image: selectedImage || undefined };
    setMessages((prev) => [...prev, newMsg]);
    setInput('');
    setSelectedImage(null);

    // استدعاء API الذكاء الاصطناعي (يجب ربطه بـ Backend Route)
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt: input, image: selectedImage }),
    });
    const data = await res.json();
    setMessages((prev) => [...prev, { role: 'ai', text: data.reply, image: data.generatedImage }]);
  };

  // رفع صورة من الجهاز
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setSelectedImage(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  // تفعيل/إيقاف المكالمة الصوتية المباشرة
  const toggleVoiceCall = () => {
    setIsVoiceActive(!isVoiceActive);
    // هنا يتم ربط WebRTC / WebSockets مع Gemini Live API للصوت المباشر
  };

  return (
    <div className="min-h-screen flex flex-col text-white bg-gradient-to-br from-[#4A0E17] via-[#1E1E24] to-[#2E1A47]">
      {/* الشريط العلوي */}
      <header className="p-4 border-b border-white/10 flex justify-between items-center backdrop-blur-md bg-black/20">
        <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-rose-400 to-indigo-400">
          مساعدي الذكي AI
        </h1>
        <button
          onClick={toggleVoiceCall}
          className={`px-4 py-2 rounded-full font-medium transition ${
            isVoiceActive ? 'bg-red-600 animate-pulse' : 'bg-[#4F46E5] hover:bg-indigo-500'
          }`}
        >
          {isVoiceActive ? '🔴 إنهاء المكالمة الصوتية' : '🎙️ بدء مكالمة صوتية'}
        </button>
      </header>

      {/* منطقة المحادثة */}
      <main className="flex-1 overflow-y-auto p-6 space-y-4">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-lg p-4 rounded-2xl ${
              msg.role === 'user' ? 'bg-[#4F46E5] text-white' : 'bg-[#2A2A32] border border-white/10'
            }`}>
              {msg.image && <img src={msg.image} alt="uploaded" className="rounded-lg mb-2 max-h-60" />}
              <p className="whitespace-pre-wrap">{msg.text}</p>
            </div>
          </div>
        ))}
      </main>

      {/* شريط الإدخال */}
      <footer className="p-4 bg-black/30 border-t border-white/10">
        {selectedImage && (
          <div className="mb-2 flex items-center gap-2">
            <span className="text-xs text-gray-300">تم إرفاق صورة جاهزة للإرسال</span>
            <button onClick={() => setSelectedImage(null)} className="text-xs text-red-400">حذف</button>
          </div>
        )}
        <div className="flex gap-2 max-w-4xl mx-auto">
          <label className="cursor-pointer p-3 rounded-xl bg-[#2A2A32] hover:bg-white/10 transition">
            📷
            <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
          </label>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="اطلب أي شيء، أو اطلب رسم صورة..."
            className="flex-1 bg-[#2A2A32] rounded-xl px-4 focus:outline-none focus:ring-2 focus:ring-[#4F46E5]"
          />
          <button
            onClick={handleSend}
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#801828] to-[#4F46E5] font-bold hover:opacity-90 transition"
          >
            إرسال
          </button>
        </div>
      </footer>
    </div>
  );
}
