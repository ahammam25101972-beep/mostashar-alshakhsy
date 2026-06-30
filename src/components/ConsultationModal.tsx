import React, { useState, useEffect, useRef, FormEvent } from "react";
import { 
  X, Send, Save, Share2, Clipboard, Loader2, Sparkles, AlertCircle,
  Mic, MicOff, Volume2, VolumeX, Paperclip, FileText, Trash2 
} from "lucide-react";
import { PromptTool } from "../promptsData";
import { exportToWord } from "../utils/wordExport";

interface ConsultationModalProps {
  tool: PromptTool;
  mode: "interactive" | "quick";
  onClose: () => void;
  onSaveResult: (title: string, content: string, toolId: string) => void;
}

interface Message {
  role: "user" | "model";
  content: string;
  attachment?: {
    name: string;
    type: string;
    data: string; // Base64 content
  };
  generatedImageUrl?: string;
  isGeneratingImage?: boolean;
}

export default function ConsultationModal({
  tool,
  mode,
  onClose,
  onSaveResult,
}: ConsultationModalProps) {
  // Input fields for Quick mode
  const [formInputs, setFormInputs] = useState<Record<string, string>>({});
  const [quickResult, setQuickResult] = useState<string>("");
  const [quickGeneratedImageUrl, setQuickGeneratedImageUrl] = useState<string>("");
  const [isGeneratingQuickImage, setIsGeneratingQuickImage] = useState<boolean>(false);

  // Chat message history for Interactive mode
  const [chatMessages, setChatMessages] = useState<Message[]>([]);
  const [userInput, setUserInput] = useState<string>("");

  // Attachment states
  const [selectedAttachment, setSelectedAttachment] = useState<{ name: string; type: string; data: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Audio/Voice states
  const [isListening, setIsListening] = useState<boolean>(false);
  const [speakingMsgIdx, setSpeakingMsgIdx] = useState<number | null>(null);
  const recognitionRef = useRef<any>(null);

  // Common states
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [copySuccess, setCopySuccess] = useState<boolean>(false);
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Cleanup synthesis on unmount
  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const startSpeechRecognition = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setErrorMessage("عذراً، متصفحك لا يدعم خاصية التعرف على الصوت أو أن الخدمة غير مفعلة في هذا الإطار.");
      return;
    }

    try {
      const rec = new SpeechRecognition();
      rec.lang = "ar-SA";
      rec.continuous = false;
      rec.interimResults = false;

      rec.onstart = () => {
        setIsListening(true);
      };

      rec.onresult = (event: any) => {
        const text = event.results[0][0].transcript;
        if (text) {
          setUserInput((prev) => prev + (prev ? " " : "") + text);
        }
      };

      rec.onerror = (event: any) => {
        console.error("Speech recognition error", event);
        setIsListening(false);
      };

      rec.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = rec;
      rec.start();
    } catch (err) {
      console.error(err);
      setIsListening(false);
    }
  };

  const stopSpeechRecognition = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    setIsListening(false);
  };

  const speakMessage = (text: string, idx: number) => {
    try {
      if (typeof window === "undefined" || !window.speechSynthesis) {
        setErrorMessage("عذراً، نظامك لا يدعم خاصية تحويل النص إلى كلام.");
        return;
      }

      if (speakingMsgIdx === idx) {
        window.speechSynthesis.cancel();
        setSpeakingMsgIdx(null);
        return;
      }

      window.speechSynthesis.cancel();

      // Clean text
      const cleanText = text
        .replace(/[#*`_-]/g, " ")
        .replace(/\s+/g, " ")
        .trim();

      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.lang = "ar";

      const voices = window.speechSynthesis.getVoices();
      const arabicVoice = voices.find((v) => v.lang.startsWith("ar"));
      if (arabicVoice) {
        utterance.voice = arabicVoice;
      }

      utterance.onend = () => {
        setSpeakingMsgIdx(null);
      };

      utterance.onerror = () => {
        setSpeakingMsgIdx(null);
      };

      setSpeakingMsgIdx(idx);
      window.speechSynthesis.speak(utterance);
    } catch (err: any) {
      console.error("Speech Synthesis Error:", err);
      setErrorMessage("عذراً، فشل تشغيل ميزة تحويل النص إلى كلام.");
    }
  };

  // Handle Attachment Selection
  const handleAttachmentChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setSelectedAttachment({
            name: file.name,
            type: file.type || "application/octet-stream",
            data: event.target.result as string,
          });
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Initialize modes
  useEffect(() => {
    if (mode === "quick") {
      // Set empty strings for inputs
      const initialInputs: Record<string, string> = {};
      if (tool && Array.isArray(tool.inputs)) {
        tool.inputs.forEach((input) => {
          if (input && input.key) {
            initialInputs[input.key] = "";
          }
        });
      }
      setFormInputs(initialInputs);
      setQuickResult("");
      setQuickGeneratedImageUrl("");
    } else {
      // Preload first prompt first diagnostic question
      setChatMessages([
        {
          role: "model",
          content: tool?.diagnosticFirstQuestion || "مرحباً بك! أنا مستشارك الشخصي الذكي. لكي نتمكن من إعداد خطة احترافية، يرجى إخباري بتفاصيل فكرتك أو منتجك.",
        },
      ]);
    }
    setErrorMessage("");
    setSaveSuccess(false);
  }, [tool?.id, mode]);

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages, isLoading]);

  // Handle Quick Submit
  const handleQuickSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMessage("");

    try {
      const response = await fetch("/api/quick-generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          promptText: tool.promptTemplate,
          systemInstruction: tool.systemInstruction,
          userInputs: formInputs,
          attachment: selectedAttachment || undefined,
        }),
      });

      const data = await response.json();
      if (data.success) {
        setQuickResult(data.text);
        setSelectedAttachment(null);
        if (tool.id === "cinematic-art-creator" || tool.category === "design") {
          // Auto-trigger image generation
          generateQuickImage(data.text);
        }
      } else {
        setErrorMessage(data.error || "حدث خطأ غير متوقع.");
      }
    } catch (err: any) {
      setErrorMessage("عذراً، فشل الاتصال بالخادم. تأكد من إعداد مفتاح API في Secrets.");
    } finally {
      setIsLoading(false);
    }
  };

  // Handle Send Chat message
  const handleSendChat = async (e: FormEvent) => {
    e.preventDefault();
    if ((!userInput.trim() && !selectedAttachment) || isLoading) return;

    const userMsg = userInput.trim();
    const userMessageObj = { 
      role: "user" as const, 
      content: userMsg || (selectedAttachment ? `[تم إرفاق ملف: ${selectedAttachment.name}]` : ""),
      attachment: selectedAttachment || undefined
    };
    const updatedMessages = [...chatMessages, userMessageObj];
    setChatMessages(updatedMessages);
    setUserInput("");
    setSelectedAttachment(null);
    setIsLoading(true);
    setErrorMessage("");

    try {
      // Combine prompt templates & system instructions to provide rich context to Gemini
      const customInstruction = `
        ${tool.systemInstruction}
        
        سياق العمل الحالي: أنت تنفذ حالياً خطوة بخطوة البرومبت المسمى: "${tool.title}".
        تفاصيل قالب البرومبت الأصلي الموصى به للتوجيه الاستراتيجي:
        "${tool.promptTemplate}"
        
        مهمتك:
        1. قم بتشخيص المشروع خطوة بخطوة عن طريق الأسئلة التفاعلية الموجهة.
        2. اسأل سؤالاً واحداً فقط في كل مرة حتى لا يتشتت العميل.
        3. بعد أن تكتمل لديك كافة التفاصيل الكافية من إجابات العميل، صمم له المخرج النهائي المتكامل المطلوب باحترافية وتفصيل فائق، متبوعاً بنصيحة عملية لتطبيق المخرجات بنجاح.
      `;

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: updatedMessages,
          systemInstruction: customInstruction,
        }),
      });

      if (!response.ok) {
        const errText = await response.text();
        let errMsg = "فشل إرسال الرسالة للذكاء الاصطناعي.";
        try {
          const parsed = JSON.parse(errText);
          errMsg = parsed.error || errMsg;
        } catch {
          if (response.status === 413) {
            errMsg = "حجم الصورة المرفقة كبير جداً. يرجى إرفاق صورة أصغر أو مضغوطة.";
          } else {
            errMsg = `خطأ في الاتصال بالخادم (${response.status}).`;
          }
        }
        setErrorMessage(errMsg);
        setIsLoading(false);
        return;
      }

      const data = await response.json();
      if (data.success) {
        setChatMessages((prev) => [...prev, { role: "model" as const, content: data.text }]);
      } else {
        setErrorMessage(data.error || "حدث خطأ أثناء الرد.");
      }
    } catch (err) {
      setErrorMessage("فشل إرسال الرسالة للذكاء الاصطناعي.");
    } finally {
      setIsLoading(false);
    }
  };

  // Find the latest image uploaded by the user in interactive chat
  const findLatestUploadedImage = (): { data: string; type: string } | null => {
    for (let i = chatMessages.length - 1; i >= 0; i--) {
      const msg = chatMessages[i];
      if (msg.attachment && msg.attachment.type.startsWith("image/")) {
        return { data: msg.attachment.data, type: msg.attachment.type };
      }
    }
    return null;
  };

  const renderErrorMessage = (err: string): React.ReactNode => {
    const errLower = err.toLowerCase();
    
    // Check if it's billing or quota related
    if (
      errLower.includes("billing") || 
      errLower.includes("quota") || 
      errLower.includes("limit") || 
      errLower.includes("credit") || 
      errLower.includes("plan") || 
      errLower.includes("not enabled") || 
      errLower.includes("pay-as-you-go") || 
      errLower.includes("key") ||
      errLower.includes("unsupported") ||
      errLower.includes("restricted") ||
      errLower.includes("free")
    ) {
      return (
        <div className="space-y-2">
          <p className="font-bold text-red-800">توليد الصور بالذكاء الاصطناعي يتطلب مفتاح API مدفوعاً (Pay-As-You-Go):</p>
          <p className="text-[11px] leading-relaxed text-red-600">
            توليد الصور الاحترافية عبر نماذج الذكاء الاصطناعي (مثل Imagen 3) هي ميزة تتطلب **حساب فوترة مفعل** في Google AI Studio. الفئة المجانية لا تدعم توليد الصور حالياً لتجنب الاستهلاك العالي لموارد الخادم.
          </p>
          <div className="pt-1.5 flex flex-wrap gap-2 items-center">
            <a
              href="https://aistudio.google.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-1 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl text-[10px] transition-all cursor-pointer inline-flex items-center gap-1"
            >
              تفعيل الفوترة في Google AI Studio 💳
            </a>
            <span className="text-[10px] text-gray-500">
              (يرجى التأكد من إضافة مفتاح API Key مفعل بالكامل في الإعدادات Settings &gt; Secrets)
            </span>
          </div>
        </div>
      );
    }
    
    // Check if it's safety related
    if (errLower.includes("safety") || errLower.includes("block") || errLower.includes("refusal") || errLower.includes("appropriate")) {
      return (
        <div className="space-y-1">
          <p className="font-bold text-red-800">تم حظر توليد الصورة بسبب قيود السلامة والأمان:</p>
          <p className="text-[11px] leading-relaxed text-red-600">
            تمنع معايير السلامة توليد صور لأسماء شخصيات حقيقية، أو مواضيع قد تصنف غير ملائمة. يرجى تعديل الطلب أو الوصف والمحاولة مجدداً بكلمات أكثر عمومية وملاءمة.
          </p>
        </div>
      );
    }
    
    return err;
  };

  // Generate Image in Quick Mode
  const generateQuickImage = async (promptText: string) => {
    setIsGeneratingQuickImage(true);
    setErrorMessage("");
    try {
      let cleanPrompt = promptText;
      // If prompt has code blocks, extract text inside
      const codeBlockMatch = promptText.match(/```(?:[a-zA-Z]+)?\n([\s\S]*?)\n```/);
      if (codeBlockMatch && codeBlockMatch[1]) {
        cleanPrompt = codeBlockMatch[1].trim();
      }

      const response = await fetch("/api/generate-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          promptText: cleanPrompt,
        }),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.success) {
        const serverError = data.error || "فشل توليد الصورة من الخادم.";
        throw new Error(serverError);
      }

      if (data.imageUrl) {
        setQuickGeneratedImageUrl(data.imageUrl);
      } else {
        throw new Error("لم نتمكن من الحصول على رابط الصورة.");
      }
    } catch (err: any) {
      setErrorMessage(err.message || "حدث خطأ أثناء محاولة توليد الصورة.");
    } finally {
      setIsGeneratingQuickImage(false);
    }
  };

  // Generate Image in Interactive/Chat Mode for a specific message index
  const generateImageForMessage = async (index: number, promptText: string) => {
    setChatMessages((prev) =>
      prev.map((msg, idx) =>
        idx === index ? { ...msg, isGeneratingImage: true } : msg
      )
    );
    setErrorMessage("");

    try {
      const uploadedImage = findLatestUploadedImage();
      let cleanPrompt = promptText;
      const codeBlockMatch = promptText.match(/```(?:[a-zA-Z]+)?\n([\s\S]*?)\n```/);
      if (codeBlockMatch && codeBlockMatch[1]) {
        cleanPrompt = codeBlockMatch[1].trim();
      }

      const response = await fetch("/api/generate-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          promptText: cleanPrompt,
          image: uploadedImage?.data || undefined,
          mimeType: uploadedImage?.type || undefined,
        }),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.success) {
        const serverError = data.error || "فشل توليد الصورة من الخادم.";
        throw new Error(serverError);
      }

      if (data.imageUrl) {
        setChatMessages((prev) =>
          prev.map((msg, idx) =>
            idx === index
              ? { ...msg, generatedImageUrl: data.imageUrl, isGeneratingImage: false }
              : msg
          )
        );
      } else {
        throw new Error("لم نتمكن من الحصول على رابط الصورة.");
      }
    } catch (err: any) {
      setChatMessages((prev) =>
        prev.map((msg, idx) =>
          idx === index ? { ...msg, isGeneratingImage: false } : msg
        )
      );
      setErrorMessage(err.message || "حدث خطأ أثناء محاولة توليد الصورة.");
    }
  };

  // Copy to clipboard helper
  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopySuccess(true);
    setTimeout(() => setCopySuccess(false), 2000);
  };

  // Save current result helper
  const handleSaveResultLocally = (text: string) => {
    onSaveResult(tool.title, text, tool.id);
    setSaveSuccess(true);
  };

  // Light-weight custom Arabic markdown parser to render headings, bullet points, and code blocks beautifully
  const renderTextContent = (text: string) => {
    if (!text) return null;

    const lines = text.split("\n");
    return lines.map((line, idx) => {
      const trimmed = line.trim();

      // Heading 3
      if (trimmed.startsWith("###")) {
        return (
          <h4 key={idx} className="text-base font-bold text-gray-900 mt-4 mb-2 border-r-4 border-indigo-500 pr-2">
            {trimmed.replace("###", "").trim()}
          </h4>
        );
      }
      // Heading 2
      if (trimmed.startsWith("##")) {
        return (
          <h3 key={idx} className="text-lg font-bold text-gray-900 mt-6 mb-3 border-r-4 border-indigo-600 pr-3">
            {trimmed.replace("##", "").trim()}
          </h3>
        );
      }
      // Heading 1
      if (trimmed.startsWith("#")) {
        return (
          <h2 key={idx} className="text-xl font-extrabold text-indigo-700 mt-8 mb-4 border-b pb-2">
            {trimmed.replace("#", "").trim()}
          </h2>
        );
      }
      // Bullet items
      if (trimmed.startsWith("-") || trimmed.startsWith("*")) {
        const cleanItem = trimmed.substring(1).trim();
        return (
          <ul key={idx} className="list-disc list-inside text-gray-700 text-sm mb-1.5 pr-4 space-y-1">
            <li className="leading-relaxed">
              {parseInlineBold(cleanItem)}
            </li>
          </ul>
        );
      }
      // Ordered items
      if (/^\d+\./.test(trimmed)) {
        return (
          <p key={idx} className="text-gray-700 text-sm mb-2 leading-relaxed pr-2 font-medium">
            {parseInlineBold(trimmed)}
          </p>
        );
      }

      // Default paragraph
      return (
        <p key={idx} className="text-gray-600 text-sm mb-3 leading-relaxed whitespace-pre-line">
          {parseInlineBold(trimmed)}
        </p>
      );
    });
  };

  // Helper to parse double asterisks **bold** in line
  const parseInlineBold = (line: string) => {
    const parts = line.split(/\*\*([\s\S]*?)\*\*/g);
    return parts.map((part, index) => {
      if (index % 2 === 1) {
        return <strong key={index} className="font-bold text-gray-950 bg-indigo-50/50 px-1 rounded">{part}</strong>;
      }
      return part;
    });
  };

  const isQuickMode = mode === "quick";

  return (
    <div className="fixed inset-0 bg-gray-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" id="consultation-modal">
      <div className="bg-white w-full max-w-4xl h-[90vh] rounded-2xl flex flex-col shadow-2xl overflow-hidden border border-gray-100 animate-in fade-in zoom-in-95 duration-200">
        
        {/* Modal Header */}
        <div className="px-6 py-5 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-100">
                {isQuickMode ? "توليد ذكي فوري" : "مستشار تفاعلي تشخيصي"}
              </span>
              <h2 className="text-lg font-bold text-gray-900 font-sans">
                {tool.title}
              </h2>
            </div>
            <p className="text-xs text-gray-500 font-sans mt-0.5">
              مستشار ذكي متخصص في {tool.categoryAr} وحلول الأعمال الاستراتيجية
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-all cursor-pointer"
            id="modal-close-btn"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Modal Workspace Split */}
        <div className="flex-1 flex overflow-hidden min-h-0">
          
          {isQuickMode ? (
            /* ================= FORM QUICK MODE ================= */
            <div className="flex-1 flex flex-col md:flex-row overflow-hidden min-h-0">
              {/* Form Input Side */}
              <div className="w-full md:w-5/12 border-l border-gray-100 p-6 overflow-y-auto bg-gray-50/30">
                <h3 className="text-sm font-bold text-gray-800 mb-4 flex items-center gap-1.5 font-sans">
                  <Sparkles className="h-4 w-4 text-indigo-600" />
                  أدخل تفاصيل مشروعك
                </h3>
                <form onSubmit={handleQuickSubmit} className="space-y-4">
                  {Array.isArray(tool.inputs) && tool.inputs.map((input) => (
                    <div key={input.key} className="space-y-1.5">
                      <label className="text-xs font-bold text-gray-700 block font-sans">
                        {input.label}
                      </label>
                      {input.type === "textarea" ? (
                        <textarea
                          rows={4}
                          value={formInputs[input.key] || ""}
                          onChange={(e) => setFormInputs({ ...formInputs, [input.key]: e.target.value })}
                          placeholder={input.placeholder}
                          className="w-full p-3 border border-gray-200 rounded-xl text-xs font-sans focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white"
                          required
                        />
                      ) : input.type === "select" ? (
                        <select
                          value={formInputs[input.key] || ""}
                          onChange={(e) => setFormInputs({ ...formInputs, [input.key]: e.target.value })}
                          className="w-full p-3 border border-gray-200 rounded-xl text-xs font-sans focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white"
                          required
                        >
                          <option value="">{input.placeholder}</option>
                          {input.options?.map((opt) => (
                            <option key={opt} value={opt}>{opt}</option>
                          ))}
                        </select>
                      ) : (
                        <input
                          type="text"
                          value={formInputs[input.key] || ""}
                          onChange={(e) => setFormInputs({ ...formInputs, [input.key]: e.target.value })}
                          placeholder={input.placeholder}
                          className="w-full p-3 border border-gray-200 rounded-xl text-xs font-sans focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white"
                          required
                        />
                      )}
                    </div>
                  ))}

                  {/* File Upload for Quick Mode */}
                  <div className="space-y-2 pt-2">
                    <label className="text-xs font-bold text-gray-700 block font-sans">
                      صورة مرجعية أو ملفات داعمة (اختياري)
                    </label>
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleAttachmentChange}
                      className="hidden"
                      accept="image/*,.pdf,.txt,.doc,.docx,.xls,.xlsx,.csv,.json"
                    />
                    
                    {selectedAttachment ? (
                      <div className="flex items-center justify-between p-2.5 bg-indigo-50 border border-indigo-100 rounded-xl text-xs text-indigo-800">
                        <div className="flex items-center gap-2 min-w-0">
                          <Paperclip className="h-4 w-4 text-indigo-500 shrink-0" />
                          <span className="font-bold truncate max-w-[180px]">{selectedAttachment.name}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setSelectedAttachment(null)}
                          className="p-1 rounded-full text-indigo-600 hover:bg-indigo-150 transition-colors"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={isLoading}
                        className="w-full py-2.5 px-4 border border-dashed border-gray-300 rounded-xl text-xs font-sans text-gray-500 hover:text-indigo-600 hover:border-indigo-500 hover:bg-indigo-50/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <Paperclip className="h-4 w-4" />
                        إرفاق ملف أو صورة مرجعية للمشروع
                      </button>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-bold text-xs flex items-center justify-center gap-2 cursor-pointer shadow-md transition-all mt-6"
                    id="quick-submit-btn"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        جاري إعداد وتحليل الاستراتيجية...
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-4 w-4" />
                        ابدأ التوليد الفوري
                      </>
                    )}
                  </button>
                </form>
              </div>

              {/* Output Result Side */}
              <div className="flex-1 flex flex-col p-6 overflow-y-auto">
                <div className="flex justify-between items-center mb-4 pb-3 border-b border-gray-100">
                  <h3 className="text-sm font-bold text-gray-800 font-sans">
                    الاستراتيجية والمخرجات المنتجة
                  </h3>
                  {quickResult && (
                    <div className="flex gap-2">
                      <button
                        onClick={() => copyToClipboard(quickResult)}
                        className="p-2 text-xs font-bold rounded-lg text-gray-600 hover:bg-gray-100 flex items-center gap-1 transition-all"
                        id="copy-quick-result"
                      >
                        <Clipboard className="h-3.5 w-3.5" />
                        {copySuccess ? "تم النسخ!" : "نسخ الكود"}
                      </button>
                      <button
                        onClick={() => handleSaveResultLocally(quickResult)}
                        className="p-2 text-xs font-bold rounded-lg text-indigo-600 hover:bg-indigo-50 flex items-center gap-1 transition-all"
                        id="save-quick-result"
                      >
                        <Save className="h-3.5 w-3.5" />
                        {saveSuccess ? "تم الحفظ!" : "حفظ العمل"}
                      </button>
                      <button
                        onClick={() => exportToWord(quickResult, tool.title)}
                        className="p-2 text-xs font-bold rounded-lg text-emerald-600 hover:bg-emerald-50 flex items-center gap-1 transition-all"
                        id="export-quick-result"
                      >
                        <FileText className="h-3.5 w-3.5" />
                        تصدير Word
                      </button>
                    </div>
                  )}
                </div>

                <div className="flex-1 overflow-y-auto">
                  {errorMessage && (
                    <div className="p-4 rounded-xl bg-red-50 border border-red-100 text-red-700 text-xs flex items-start gap-2 mb-4">
                      <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
                      <div className="flex-1">{renderErrorMessage(errorMessage)}</div>
                    </div>
                  )}

                  {quickResult ? (
                    <div className="space-y-4">
                      <div className="bg-gray-50/50 p-6 rounded-2xl border border-gray-100 font-sans">
                        {renderTextContent(quickResult)}
                      </div>

                      {/* Quick Mode Image generation loading state */}
                      {isGeneratingQuickImage && (
                        <div className="p-6 rounded-2xl bg-purple-50/50 border border-purple-100 flex flex-col items-center justify-center text-center">
                          <Loader2 className="h-8 w-8 text-purple-600 animate-spin mb-2" />
                          <p className="text-xs font-bold text-purple-800 font-sans">جاري تصميم ورسم اللوحة الفنية والسينمائية الفخمة...</p>
                          <p className="text-[10px] text-purple-500 font-sans mt-0.5">يرجى الانتظار ثوانٍ معدودة لرسم الصورة بدقة فائقة</p>
                        </div>
                      )}

                      {/* Quick Mode Image output */}
                      {quickGeneratedImageUrl && (
                        <div className="rounded-2xl overflow-hidden border border-gray-200 shadow-md relative group">
                          <img
                            src={quickGeneratedImageUrl}
                            alt="Generated Cinematic Art"
                            className="w-full h-auto object-cover max-h-[450px]"
                            referrerPolicy="no-referrer"
                          />
                          <div className="absolute top-3 left-3 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <a
                              href={quickGeneratedImageUrl}
                              download={`${tool.id}-quick.png`}
                              className="p-2 bg-black/60 hover:bg-black/80 rounded-xl text-white text-xs font-bold flex items-center gap-1 transition-all"
                            >
                              <Save className="h-4 w-4" />
                              حفظ الصورة
                            </a>
                          </div>
                        </div>
                      )}

                      {(tool.id === "cinematic-art-creator" || tool.category === "design") && !quickGeneratedImageUrl && !isGeneratingQuickImage && (
                        <button
                          type="button"
                          onClick={() => generateQuickImage(quickResult)}
                          className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-bold text-xs flex items-center justify-center gap-2 cursor-pointer shadow-md hover:opacity-95 transition-all"
                        >
                          <Sparkles className="h-4 w-4" />
                          توليد الصورة الفنية بالذكاء الاصطناعي فوراً 🎨
                        </button>
                      )}
                    </div>
                  ) : (
                    <div className="h-full flex flex-col items-center justify-center text-center p-8">
                      <div className="h-16 w-16 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600 mb-4 animate-bounce">
                        <Sparkles className="h-8 w-8" />
                      </div>
                      <h4 className="text-sm font-bold text-gray-700 font-sans">
                        بانتظار تفاصيل مشروعك
                      </h4>
                      <p className="text-xs text-gray-400 font-sans mt-1 max-w-sm">
                        املأ الحقول في الجانب الأيمن ثم اضغط زر التوليد الذكي لصياغة خطة تسويقية أو كتابية احترافية فوراً.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            /* ================= INTERACTIVE CHAT MODE ================= */
            <div className="flex-1 flex flex-col md:flex-row overflow-hidden min-h-0">
              
              {/* Chat Session Workspace */}
              <div className="flex-1 flex flex-col bg-gray-50/30 overflow-hidden">
                {/* Messages Box */}
                <div className="flex-1 overflow-y-auto p-6 space-y-4" id="chat-messages-container">
                  {chatMessages.map((msg, idx) => (
                    <div
                      key={idx}
                      className={`flex gap-3 max-w-[85%] ${
                        msg.role === "user" ? "mr-auto flex-row-reverse" : "ml-auto"
                      }`}
                    >
                      {/* Avatar */}
                      <div
                        className={`h-9 w-9 rounded-xl flex items-center justify-center text-xs font-bold shadow-sm shrink-0 ${
                          msg.role === "user"
                            ? "bg-indigo-100 text-indigo-800"
                            : "bg-gray-900 text-white"
                        }`}
                      >
                        {msg.role === "user" ? "أنا" : "ذكاء"}
                      </div>

                      {/* Content Bubble */}
                      <div
                        className={`p-4 rounded-2xl text-sm font-sans leading-relaxed shadow-sm ${
                          msg.role === "user"
                            ? "bg-indigo-600 text-white rounded-tr-none"
                            : "bg-white text-gray-800 rounded-tl-none border border-gray-100"
                        }`}
                      >
                        {msg.role === "user" ? (
                          <div className="space-y-2">
                            <p className="whitespace-pre-line text-sm">{msg.content}</p>
                            {msg.attachment && (
                              <div className="mt-2 p-2 rounded-xl bg-indigo-700/80 text-white text-xs flex items-center gap-2 border border-indigo-500/30">
                                <Paperclip className="h-3.5 w-3.5 shrink-0" />
                                <div className="min-w-0 flex-1">
                                  <p className="truncate font-semibold text-[11px]">{msg.attachment.name}</p>
                                  <p className="text-[9px] text-indigo-200 truncate">{msg.attachment.type}</p>
                                </div>
                              </div>
                            )}
                          </div>
                        ) : (
                          <div className="space-y-4">
                            <div className="prose max-w-none text-gray-800">
                              {renderTextContent(msg.content)}
                            </div>

                            {/* Message-specific image generation loading indicator */}
                            {msg.isGeneratingImage && (
                              <div className="p-4 rounded-xl bg-purple-50/50 border border-purple-100 flex flex-col items-center justify-center text-center">
                                <Loader2 className="h-6 w-6 text-purple-600 animate-spin mb-1.5" />
                                <p className="text-xs font-bold text-purple-800 font-sans">جاري تصميم ورسم اللوحة الفنية والسينمائية الفخمة...</p>
                                <p className="text-[10px] text-purple-500 font-sans mt-0.5">يرجى الانتظار ثوانٍ معدودة لرسم الصورة بدقة فائقة</p>
                              </div>
                            )}

                            {/* Message-specific generated image */}
                            {msg.generatedImageUrl && (
                              <div className="rounded-xl overflow-hidden border border-gray-200/80 shadow-md relative group">
                                <img
                                  src={msg.generatedImageUrl}
                                  alt="Generated Cinematic Art"
                                  className="w-full h-auto object-cover max-h-[350px]"
                                  referrerPolicy="no-referrer"
                                />
                                <div className="absolute top-2 left-2 flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                                  <a
                                    href={msg.generatedImageUrl}
                                    download={`${tool.id}-${idx}.png`}
                                    className="p-1.5 bg-black/60 hover:bg-black/80 rounded-lg text-white text-[10px] font-bold flex items-center gap-1 transition-all"
                                  >
                                    <Save className="h-3 w-3" />
                                    حفظ الصورة
                                  </a>
                                </div>
                              </div>
                            )}
                          </div>
                        )}

                        {/* Bubble Actions for AI generated outputs */}
                        {msg.role === "model" && (
                          <div className="mt-3 pt-3 border-t border-gray-50 flex flex-wrap gap-2 justify-end items-center">
                            {(tool.id === "cinematic-art-creator" || tool.category === "design") && idx > 0 && !msg.generatedImageUrl && !msg.isGeneratingImage && (
                              <button
                                type="button"
                                onClick={() => generateImageForMessage(idx, msg.content)}
                                className="text-[10px] font-bold text-white bg-gradient-to-r from-purple-600 to-indigo-600 hover:opacity-95 px-2.5 py-1 rounded-lg flex items-center gap-1.5 transition-all shadow-sm cursor-pointer"
                              >
                                <Sparkles className="h-3 w-3 animate-pulse" />
                                توليد الصورة الفنية 🎨
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => speakMessage(msg.content, idx)}
                              className={`text-[10px] font-bold flex items-center gap-1.5 px-2 py-1 rounded-lg transition-all ${
                                speakingMsgIdx === idx
                                  ? "text-red-600 bg-red-50 hover:bg-red-100 border border-red-200"
                                  : "text-gray-500 hover:text-indigo-600 hover:bg-gray-100 border border-transparent"
                              }`}
                            >
                              {speakingMsgIdx === idx ? (
                                <>
                                  <VolumeX className="h-3.5 w-3.5 text-red-500 animate-pulse" />
                                  إيقاف الصوت
                                </>
                              ) : (
                                <>
                                  <Volume2 className="h-3.5 w-3.5" />
                                  استمع للصوت
                                </>
                              )}
                            </button>
                            {idx > 0 && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => copyToClipboard(msg.content)}
                                  className="text-[10px] font-bold text-gray-500 hover:text-indigo-600 hover:bg-gray-100 px-2 py-1 rounded-lg flex items-center gap-1 transition-all"
                                >
                                  <Clipboard className="h-3 w-3" />
                                  نسخ المخرجات
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleSaveResultLocally(msg.content)}
                                  className="text-[10px] font-bold text-gray-500 hover:text-indigo-600 hover:bg-gray-100 px-2 py-1 rounded-lg flex items-center gap-1 transition-all"
                                >
                                  <Save className="h-3 w-3" />
                                  حفظ في أعمالي
                                </button>
                                <button
                                  type="button"
                                  onClick={() => exportToWord(msg.content, tool.title)}
                                  className="text-[10px] font-bold text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 px-2 py-1 rounded-lg flex items-center gap-1 transition-all"
                                >
                                  <FileText className="h-3 w-3" />
                                  تصدير Word
                                </button>
                              </>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}

                  {isLoading && (
                    <div className="flex gap-3 max-w-[80%] ml-auto">
                      <div className="h-9 w-9 rounded-xl bg-gray-900 text-white flex items-center justify-center text-xs font-bold animate-pulse">
                        ذكاء
                      </div>
                      <div className="p-4 rounded-2xl bg-white border border-gray-100 shadow-sm flex items-center gap-2">
                        <Loader2 className="h-4 w-4 animate-spin text-indigo-600" />
                        <span className="text-xs text-gray-500 font-sans font-medium animate-pulse">
                          جاري التفكير والتخطيط لمشروعك الآن...
                        </span>
                      </div>
                    </div>
                  )}

                  {errorMessage && (
                    <div className="p-4 rounded-xl bg-red-50 border border-red-100 text-red-700 text-xs flex items-start gap-2">
                      <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
                      <div className="flex-1">{renderErrorMessage(errorMessage)}</div>
                    </div>
                  )}

                  <div ref={messagesEndRef} />
                </div>

                {/* Input Text Form */}
                <div className="p-4 bg-white border-t border-gray-100">
                  {/* Quick Finish / Generate Final Result Action Button */}
                  {chatMessages.length > 1 && (
                    <div className="mb-3 flex justify-center animate-fade-in">
                      <button
                        type="button"
                        onClick={async () => {
                          if (isLoading) return;
                          setIsLoading(true);
                          setErrorMessage("");
                          
                          const finalMsg = "شكراً لك، هذه هي جميع البيانات والتفاصيل المتوفرة لدي. يرجى البدء فوراً في توليد وتصميم النتيجة والمخرجات النهائية الكاملة والمفصلة للبرومبت الآن باحترافية وتنسيق رائع وبدون طرح أي أسئلة أخرى!";
                          const userMessageObj = { 
                            role: "user" as const, 
                            content: finalMsg + (selectedAttachment ? ` [تم إرفاق ملف: ${selectedAttachment.name}]` : ""),
                            attachment: selectedAttachment || undefined
                          };
                          const updatedMessages = [...chatMessages, userMessageObj];
                          setChatMessages(updatedMessages);
                          setSelectedAttachment(null);
                          
                          try {
                            const customInstruction = `
                              ${tool.systemInstruction}
                              
                              سياق العمل الحالي: أنت تنفذ حالياً خطوة بخطوة البرومبت المسمى: "${tool.title}".
                              تفاصيل قالب البرومبت الأصلي الموصى به للتوجيه الاستراتيجي:
                              "${tool.promptTemplate}"
                              
                              مهمتك الحالية والملزمة:
                              العميل انتهى من الإجابة عن كافة تفاصيل مشروعه.
                              يجب عليك الآن فوراً تصميم وصياغة وعرض المخرج والنتيجة النهائية الكاملة والاحترافية للبرومبت بأسلوب متكامل وتفصيلي رائع، دون طرح أي أسئلة أو تساؤلات إضافية.
                            `;

                            const response = await fetch("/api/chat", {
                              method: "POST",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({
                                messages: updatedMessages,
                                systemInstruction: customInstruction,
                              }),
                            });

                            if (!response.ok) {
                              const errText = await response.text();
                              let errMsg = "فشل إرسال الرسالة للذكاء الاصطناعي.";
                              try {
                                const parsed = JSON.parse(errText);
                                errMsg = parsed.error || errMsg;
                              } catch {
                                if (response.status === 413) {
                                  errMsg = "حجم الصورة المرفقة كبير جداً. يرجى إرفاق صورة أصغر أو مضغوطة.";
                                } else {
                                  errMsg = `خطأ في الاتصال بالخادم (${response.status}).`;
                                }
                              }
                              setErrorMessage(errMsg);
                              setIsLoading(false);
                              return;
                            }

                            const data = await response.json();
                            if (data.success) {
                              const newMsgIdx = updatedMessages.length;
                              setChatMessages((prev) => [...prev, { role: "model" as const, content: data.text }]);
                              if (tool.id === "cinematic-art-creator" || tool.category === "design") {
                                setTimeout(() => {
                                  generateImageForMessage(newMsgIdx, data.text);
                                }, 100);
                              }
                            } else {
                              setErrorMessage(data.error || "حدث خطأ أثناء الرد.");
                            }
                          } catch (err) {
                            setErrorMessage("فشل إرسال الرسالة للذكاء الاصطناعي.");
                          } finally {
                            setIsLoading(false);
                          }
                        }}
                        disabled={isLoading}
                        className="px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-md hover:opacity-95 transition-all cursor-pointer border border-indigo-500/30"
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        هل انتهيت؟ اضغط هنا لتوليد النتيجة النهائية كاملة فوراً!
                      </button>
                    </div>
                  )}

                  {/* File Attachment Preview Badge */}
                  {selectedAttachment && (
                    <div className="flex items-center justify-between p-2.5 mb-3 bg-indigo-50 border border-indigo-100 rounded-xl text-xs text-indigo-800 animate-in slide-in-from-bottom-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <Paperclip className="h-4 w-4 text-indigo-500 shrink-0" />
                        <span className="font-bold truncate max-w-[250px]">{selectedAttachment.name}</span>
                        <span className="text-[10px] text-indigo-400 shrink-0">({selectedAttachment.type})</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelectedAttachment(null)}
                        className="p-1 rounded-full text-indigo-600 hover:bg-indigo-150 transition-colors"
                        title="إلغاء المرفق"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}

                  <form onSubmit={handleSendChat} className="flex gap-2">
                    {/* Hidden File Input */}
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleAttachmentChange}
                      className="hidden"
                      accept="image/*,.pdf,.txt,.doc,.docx,.xls,.xlsx,.csv,.json"
                    />

                    {/* Paperclip Button */}
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={isLoading}
                      className="p-3 text-gray-500 hover:text-indigo-600 hover:bg-gray-100 rounded-xl transition-all border border-gray-200 cursor-pointer flex items-center justify-center shrink-0"
                      title="إرفاق ملف أو مستند"
                    >
                      <Paperclip className="h-4 w-4" />
                    </button>

                    {/* Microphone Voice Button */}
                    <button
                      type="button"
                      onClick={isListening ? stopSpeechRecognition : startSpeechRecognition}
                      disabled={isLoading}
                      className={`p-3 rounded-xl transition-all border shrink-0 flex items-center justify-center cursor-pointer ${
                        isListening
                          ? "bg-red-50 text-red-600 border-red-200 animate-pulse"
                          : "text-gray-500 hover:text-indigo-600 hover:bg-gray-100 border-gray-200"
                      }`}
                      title={isListening ? "إيقاف الاستماع" : "تحدث بالصوت"}
                    >
                      {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                    </button>

                    <input
                      type="text"
                      value={userInput}
                      onChange={(e) => setUserInput(e.target.value)}
                      placeholder={isListening ? "جاري الاستماع لصوتك..." : "اكتب ردك الاستشاري أو تحدث بالصوت لكي يكمل المستشار الخطة..."}
                      className="flex-1 px-4 py-3 border border-gray-200 rounded-xl text-xs font-sans focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-gray-50/50"
                      disabled={isLoading}
                      required={!selectedAttachment}
                      id="chat-input-field"
                    />
                    <button
                      type="submit"
                      disabled={isLoading || (!userInput.trim() && !selectedAttachment)}
                      className="px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow-md cursor-pointer shrink-0"
                      id="chat-send-btn"
                    >
                      <Send className="h-4 w-4" />
                      إرسال
                    </button>
                  </form>
                  <p className="text-[10px] text-gray-400 text-center font-sans mt-2">
                    المستشار يسألك بشكل متتالي لضمان دقة خطتك. يمكنك التحدث بصوتك وإرفاق مستندات أو صور وسيقوم المستشار بقراءتها وتقديم التوصيات المثالية.
                  </p>
                </div>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
