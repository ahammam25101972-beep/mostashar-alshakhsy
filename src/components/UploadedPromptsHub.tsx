import React, { useState, useRef, useEffect } from "react";
import { 
  UploadCloud, FileText, CheckCircle, Trash2, ArrowRight, 
  Languages, BookOpen, Award, User, Users, Clock, 
  Activity, Sparkles, TrendingUp, Megaphone, PenTool, 
  Palette, Search, HelpCircle, Loader2 
} from "lucide-react";
import { uploadedPromptPacks, uploadedPromptTools, UploadedPromptTool } from "../uploadedPromptsData";
import { PromptTool } from "../promptsData";

interface UploadedPromptsHubProps {
  onSelectTool: (tool: PromptTool, mode: "interactive" | "quick") => void;
}

export default function UploadedPromptsHub({ onSelectTool }: UploadedPromptsHubProps) {
  const [selectedPackId, setSelectedPackId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [dragActive, setDragActive] = useState(false);
  const [uploadLoading, setUploadLoading] = useState(false);
  const [uploadMessage, setUploadMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [customTools, setCustomTools] = useState<UploadedPromptTool[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Smooth scroll to prompts section when a pack is selected
  useEffect(() => {
    if (selectedPackId) {
      const element = document.getElementById("filtered-prompts-section");
      if (element) {
        const headerOffset = 110; // offset for sticky header
        const elementPosition = element.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.scrollY - headerOffset;
        
        window.scrollTo({
          top: offsetPosition,
          behavior: "smooth"
        });
      }
    }
  }, [selectedPackId]);

  // Dynamic icon mapper for categories/packs
  const renderPackIcon = (iconName: string, className: string = "h-5 w-5") => {
    switch (iconName) {
      case "Languages": return <Languages className={className} />;
      case "BookOpen": return <BookOpen className={className} />;
      case "Award": return <Award className={className} />;
      case "User": return <User className={className} />;
      case "Users": return <Users className={className} />;
      case "Clock": return <Clock className={className} />;
      case "Activity": return <Activity className={className} />;
      case "Sparkles": return <Sparkles className={className} />;
      case "TrendingUp": return <TrendingUp className={className} />;
      case "Megaphone": return <Megaphone className={className} />;
      case "PenTool": return <PenTool className={className} />;
      case "Palette": return <Palette className={className} />;
      default: return <FileText className={className} />;
    }
  };

  // Merge static preloaded tools with dynamically uploaded custom tools
  const allTools = [...uploadedPromptTools, ...customTools];

  // Drag and drop events
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      await processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      await processFile(e.target.files[0]);
    }
  };

  // AI-Powered Document Parsing Client Logic
  const processFile = async (file: File) => {
    setUploadLoading(true);
    setUploadMessage(null);

    try {
      // 1. Read file as text
      const text = await file.text();
      if (!text.trim()) {
        throw new Error("الملف المرفوع فارغ تماماً.");
      }

      // 2. Contact Gemini parsing API endpoint
      const systemInstruction = `أنت خبير ذكاء اصطناعي متخصص في تفكيك وترجمة وصياغة البرومبتات وهندسة الأوامر (Prompt Engineering). 
مهمتك هي قراءة النص العربي المرسل واستخراج أي برومبتات أو أدوات ذكاء اصطناعي بداخلها، ثم صياغتها بالكامل في هيكل كود JSON متوافق تماماً مع الواجهة البرمجية التالية:
{
  "id": "معرف فريد بالإنجليزية، مثال: custom-seo-crafter",
  "title": "عنوان البرومبت أو الأداة باللغة العربية، مثال: كاتب مقالات السيو الذكي",
  "description": "وصف جذاب ومختصر لوظيفة البرومبت باللغة العربية",
  "systemInstruction": "التعليمات التوجيهية للذكاء الاصطناعي (System Prompt) ليتقمص الشخصية المطلوبة بدقة بالغة وبأعلى احترافية",
  "promptTemplate": "نص البرومبت الفعلي والقالب المعتمد مع وضع حقول الإدخال بين أقواس مربعة هكذا [inputKey] ليقوم العميل باستبدالها لاحقاً بالبيانات",
  "inputs": [
    {
      "key": "inputKey",
      "label": "عنوان الحقل بالعربية ليظهر للمستخدم، مثال: الكلمات المفتاحية",
      "placeholder": "مثال توضيحي للمستخدم داخل صندوق النص",
      "type": "text" (أو "textarea")
    }
  ],
  "diagnosticFirstQuestion": "السؤال الافتتاحي الودي والتشخيصي الذي يبدأ به المستشار للتفاعل مع المستخدم ومساعدته خطوة بخطوة"
}
تأكد من إرجاع قائمة JSON صالحة (Array of Objects) فقط كـ text، بدون أي شرح جانبي أو كتابة خارج أقواس الـ JSON لتجنب أخطاء التحليل البرمجي.`;

      const response = await fetch("/api/quick-generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          promptText: `الرجاء تفكيك النص التالي واستخراج كافة البرومبتات الموجودة داخله وصياغتها في مصفوفة JSON متكاملة:\n\n${text.substring(0, 15000)}`,
          systemInstruction,
        }),
      });

      const data = await response.json();
      if (!data.success) {
        throw new Error(data.error || "فشل الذكاء الاصطناعي في تحليل وتفكيك الملف.");
      }

      // Try parsing JSON out of response
      let cleanedText = data.text.trim();
      // Remove potential markdown code blocks
      if (cleanedText.startsWith("```json")) {
        cleanedText = cleanedText.substring(7);
      } else if (cleanedText.startsWith("```")) {
        cleanedText = cleanedText.substring(3);
      }
      if (cleanedText.endsWith("```")) {
        cleanedText = cleanedText.substring(0, cleanedText.length - 3);
      }
      cleanedText = cleanedText.trim();

      const parsedTools = JSON.parse(cleanedText);
      if (!Array.isArray(parsedTools)) {
        throw new Error("صيغة الاستجابة ليست مصفوفة برومبتات صالحة.");
      }

      // Map parsed tools to fit the UploadedPromptTool structure
      const formattedTools: UploadedPromptTool[] = parsedTools.map((t: any, idx: number) => ({
        id: t.id || `custom-${Date.now()}-${idx}`,
        packId: "uploaded-custom-pack",
        packName: "البرومبتات المرفوعة مخصصة",
        title: t.title || "برومبت مخصص جديد",
        description: t.description || "برومبت مخصص تم تفكيكه وتحليله من ملفك المرفوع.",
        icon: "FileText",
        systemInstruction: t.systemInstruction || "أنت مستشار ذكي ومساعد خبير.",
        promptTemplate: t.promptTemplate || t.promptText || "برومبت مخصص: [input]",
        inputs: Array.isArray(t.inputs) ? t.inputs : [{ key: "input", label: "المدخلات", placeholder: "اكتب المدخلات هنا...", type: "textarea" }],
        diagnosticFirstQuestion: t.diagnosticFirstQuestion || "أهلاً بك في مستشارك المخصص! كيف يمكنني مساعدتك اليوم؟"
      }));

      setCustomTools((prev) => [...formattedTools, ...prev]);
      setUploadMessage({
        type: "success",
        text: `تم بنجاح تحليل وتفكيك الملف واستخراج ${formattedTools.length} برومبت تفاعلي جديد وإضافتهم لحقيبتك الخاصة!`
      });
    } catch (err: any) {
      console.error(err);
      setUploadMessage({
        type: "error",
        text: err.message || "حدث خطأ غير متوقع أثناء تفكيك وقراءة محتويات ملف البرومبتات."
      });
    } finally {
      setUploadLoading(false);
    }
  };

  // Handler to open tool in parent modal
  const handleOpenTool = (tool: UploadedPromptTool, mode: "interactive" | "quick") => {
    // Cast to general PromptTool
    const casted: PromptTool = {
      id: tool.id,
      category: tool.packId as any,
      categoryAr: tool.packName,
      title: tool.title,
      description: tool.description,
      icon: tool.icon,
      systemInstruction: tool.systemInstruction,
      promptTemplate: tool.promptTemplate,
      inputs: tool.inputs,
      diagnosticFirstQuestion: tool.diagnosticFirstQuestion
    };
    onSelectTool(casted, mode);
  };

  const currentPack = uploadedPromptPacks.find((p) => p.id === selectedPackId);
  
  // Filter tools based on selected pack and search query
  const displayedTools = allTools.filter((tool) => {
    const matchesPack = selectedPackId ? tool.packId === selectedPackId : true;
    const matchesSearch = 
      !searchQuery.trim() ||
      tool.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tool.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tool.packName.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesPack && matchesSearch;
  });

  return (
    <div className="space-y-8 animate-fade-in" id="uploaded-prompts-view">
      
      {/* 1. Header Hero / Info */}
      <div className="bg-gradient-to-br from-indigo-900 via-slate-900 to-indigo-950 p-8 rounded-3xl text-white relative overflow-hidden shadow-xl border border-indigo-800/20">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px]"></div>
        
        <div className="relative z-10 max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs font-bold font-sans">
            <Sparkles className="h-3.5 w-3.5" />
            حقيبة البرومبتات المتكاملة والمساعد الذكي
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight">
            حقيبة البرومبتات المتكاملة والمساعد الذكي
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
            تصفح واستخدم جميع البرومبتات التفاعلية في مجالات: تعلم اللغات، المذاكرة، تطوير الذات، زيادة الإنتاجية، العناية بالمظهر، كتابة المحتوى، والتسويق الإلكتروني.
          </p>
        </div>
      </div>

      {/* 3. Browse Packages Panel */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h3 className="text-base font-bold text-gray-900">
              {selectedPackId ? `حزمة برومبتات: ${currentPack?.label}` : "تصفح الحقيبة الكاملة حسب المجالات"}
            </h3>
            <p className="text-xs text-gray-500 mt-1">
              اختر حزمة برومبتات مخصصة لاستكشاف محتوياتها وتشغيل مستشارها التشخيصي التفاعلي.
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <input
              type="text"
              placeholder="ابحث داخل برومبتات الحقيبة..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pr-10 pl-4 py-2 border border-gray-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
            />
            <Search className="absolute right-3.5 top-2.5 h-4 w-4 text-gray-400" />
          </div>
        </div>

        {/* Selected pack back-button and description */}
        {selectedPackId ? (
          <div className="bg-indigo-50/50 p-4 rounded-2xl flex items-center justify-between border border-indigo-100/30">
            <div>
              <p className="text-xs font-bold text-indigo-900 flex items-center gap-1.5">
                {renderPackIcon(currentPack?.icon || "", "h-4 w-4 text-indigo-600")}
                {currentPack?.label}
              </p>
              <p className="text-[11px] text-indigo-700/80 mt-1">{currentPack?.desc}</p>
            </div>
            <button 
              onClick={() => setSelectedPackId(null)}
              className="px-3 py-1.5 bg-white border border-gray-200 rounded-xl text-[11px] font-bold text-gray-700 hover:bg-gray-50 transition-all flex items-center gap-1 cursor-pointer"
            >
              <ArrowRight className="h-3.5 w-3.5" />
              الرجوع لكافة الحزم
            </button>
          </div>
        ) : (
          /* Packs Grid */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" id="prompts-packs-grid">
            {uploadedPromptPacks.map((pack) => {
              const packCount = allTools.filter(t => t.packId === pack.id).length;
              if (packCount === 0 && pack.id === "uploaded-custom-pack") return null;

              return (
                <div 
                  key={pack.id}
                  onClick={() => setSelectedPackId(pack.id)}
                  className="bg-white p-5 rounded-2xl border border-gray-100 hover:border-indigo-100 hover:shadow-md hover:shadow-indigo-50/20 transition-all cursor-pointer space-y-3 group"
                >
                  <div className="flex justify-between items-start">
                    <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-xl group-hover:bg-indigo-600 group-hover:text-white transition-all">
                      {renderPackIcon(pack.icon)}
                    </div>
                    <span className="text-[10px] font-bold bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-full">
                      {packCount} برومبت تفاعلي
                    </span>
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-gray-800 group-hover:text-indigo-600 transition-colors">
                      {pack.label}
                    </h4>
                    <p className="text-[10px] text-gray-400 mt-1 line-clamp-2 leading-relaxed">
                      {pack.desc}
                    </p>
                  </div>
                </div>
              );
            })}

            {/* Render dynamically created Custom Upload Pack separately if it exists */}
            {customTools.length > 0 && !selectedPackId && (
              <div 
                onClick={() => setSelectedPackId("uploaded-custom-pack")}
                className="bg-emerald-50/30 p-5 rounded-2xl border border-emerald-100 hover:border-emerald-300 hover:shadow-md transition-all cursor-pointer space-y-3 group"
              >
                <div className="flex justify-between items-start">
                  <div className="p-2.5 bg-emerald-500 text-white rounded-xl">
                    <CheckCircle className="h-5 w-5" />
                  </div>
                  <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">
                    {customTools.length} برومبت مستورد
                  </span>
                </div>
                <div>
                  <h4 className="text-xs font-bold text-emerald-950">
                    البرومبتات المستوردة المخصصة
                  </h4>
                  <p className="text-[10px] text-emerald-700 mt-1 leading-relaxed">
                    مجموعة البرومبتات المستخرجة والمفرغة بنجاح من ملفاتك الشخصية.
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* 4. Filtered Prompts List */}
        <div className="space-y-4 pt-4" id="filtered-prompts-section">
          <h4 className="text-xs font-bold text-gray-700 px-1">
            البرومبتات التفاعلية المتاحة ({displayedTools.length})
          </h4>

          {displayedTools.length === 0 ? (
            <div className="bg-white border border-gray-100 rounded-2xl p-12 text-center space-y-3">
              <HelpCircle className="h-10 w-10 text-gray-300 mx-auto" />
              <p className="text-xs font-bold text-gray-600">لا توجد برومبتات مطابقة لبحثك في هذه الحزمة.</p>
              <p className="text-[10px] text-gray-400">جرب كتابة كلمات مختلفة أو الغاء الفلترة لعرض كافة الخيارات.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {displayedTools.map((tool) => (
                <div 
                  key={tool.id}
                  className="bg-white p-6 rounded-2xl border border-gray-100 hover:border-indigo-100/50 hover:shadow-lg hover:shadow-gray-100/40 transition-all flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex justify-between items-start">
                      <div className="p-2 bg-indigo-50/70 text-indigo-600 rounded-lg">
                        {renderPackIcon(tool.icon, "h-4 w-4")}
                      </div>
                      <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-slate-50 border border-gray-100 text-gray-500">
                        {tool.packName}
                      </span>
                    </div>

                    <div className="space-y-1">
                      <h4 className="text-xs font-bold text-gray-800 leading-snug">
                        {tool.title}
                      </h4>
                      <p className="text-[10px] text-gray-400 leading-relaxed line-clamp-2">
                        {tool.description}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 mt-6 border-t border-gray-50 pt-4">
                    <button
                      onClick={() => handleOpenTool(tool, "interactive")}
                      className="px-3 py-2 bg-indigo-600 text-white rounded-xl text-[10px] font-bold hover:bg-indigo-700 active:scale-95 transition-all flex items-center justify-center gap-1 shadow-sm shadow-indigo-100 cursor-pointer"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      مستشار تفاعلي
                    </button>
                    <button
                      onClick={() => handleOpenTool(tool, "quick")}
                      className="px-3 py-2 bg-gray-50 hover:bg-gray-100 border border-gray-100 text-gray-700 rounded-xl text-[10px] font-bold active:scale-95 transition-all flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <FileText className="h-3.5 w-3.5 text-gray-400" />
                      توليد سريع
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
