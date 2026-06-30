import React, { useState, useRef } from "react";
import { 
  FileText, User, Briefcase, GraduationCap, Award, Palette, 
  Sparkles, Globe, Phone, Mail, MapPin, Sliders, Image as ImageIcon, 
  Trash2, Download, Save, Copy, Check, ChevronLeft, ChevronRight, 
  Loader2, RefreshCw, Layers
} from "lucide-react";
import { exportToWord } from "../utils/wordExport";

interface CVResumeMakerProps {
  onSaveResult: (title: string, content: string, toolId: string) => void;
}

export default function CVResumeMaker({ onSaveResult }: CVResumeMakerProps) {
  // Wizard steps: 1 = Personal Details, 2 = Experience & Education, 3 = Photo & Skills, 4 = Preview & Export
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [cvLanguage, setCvLanguage] = useState<"ar" | "en">("ar");

  // Form Fields
  const [fullName, setFullName] = useState<string>("");
  const [jobTitle, setJobTitle] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [phone, setPhone] = useState<string>("");
  const [location, setLocation] = useState<string>("");
  const [summary, setSummary] = useState<string>("");
  
  const [experience, setExperience] = useState<string>("");
  const [education, setEducation] = useState<string>("");
  const [skills, setSkills] = useState<string>("");
  const [languages, setLanguages] = useState<string>("");
  
  // Custom design parameters
  const [accentColor, setAccentColor] = useState<string>("indigo"); // indigo, amber, emerald, rose, slate, violet
  const [photoBase64, setPhotoBase64] = useState<string>("");
  const [photoName, setPhotoName] = useState<string>("");
  const [isDragging, setIsDragging] = useState<boolean>(false);
  
  // Generation output
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [generatedCvText, setGeneratedCvText] = useState<string>("");
  const [editedCvText, setEditedCvText] = useState<string>("");
  const [copySuccess, setCopySuccess] = useState<boolean>(false);
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>("");

  const fileInputRef = useRef<HTMLInputElement>(null);

  const colorsMap: Record<string, { bg: string; text: string; border: string; preview: string }> = {
    indigo: { bg: "bg-indigo-600", text: "text-indigo-600", border: "border-indigo-600", preview: "#4f46e5" },
    amber: { bg: "bg-amber-600", text: "text-amber-600", border: "border-amber-600", preview: "#d97706" },
    emerald: { bg: "bg-emerald-600", text: "text-emerald-600", border: "border-emerald-600", preview: "#059669" },
    rose: { bg: "bg-rose-600", text: "text-rose-600", border: "border-rose-600", preview: "#e11d48" },
    violet: { bg: "bg-violet-600", text: "text-violet-600", border: "border-violet-600", preview: "#7c3aed" },
    slate: { bg: "bg-slate-800", text: "text-slate-800", border: "border-slate-800", preview: "#1e293b" },
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processPhotoFile(file);
    }
  };

  const processPhotoFile = (file: File) => {
    if (!file.type.startsWith("image/")) {
      setErrorMsg(cvLanguage === "ar" ? "الرجاء رفع ملف صورة فقط." : "Please upload image files only.");
      return;
    }
    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        setPhotoBase64(event.target.result as string);
        setPhotoName(file.name);
      }
    };
    reader.readAsDataURL(file);
  };

  const removePhoto = () => {
    setPhotoBase64("");
    setPhotoName("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const generateCV = async () => {
    setIsLoading(true);
    setErrorMsg("");
    setSaveSuccess(false);

    const promptTemplate = `
أنت مصمم وخبير سيرة ذاتية (CV) ومستشار توظيف فذ. صمّم لي سيرة ذاتية (CV) احترافية متكاملة ومنسقة بدقة بناءً على البيانات التالية:
الاسم الكامل: ${fullName || "[الاسم الكامل]"}
المسمى الوظيفي المستهدف: ${jobTitle || "[المسمى الوظيفي]"}
البريد الإلكتروني: ${email || "[البريد الإلكتروني]"}
الهاتف: ${phone || "[الهاتف]"}
الموقع/العنوان: ${location || "[العنوان]"}
النبذة التعريفية: ${summary || "[نبذة شخصية احترافية]"}
الخبرات العملية: ${experience || "[الخبرات العملية والمهام والتواريخ]"}
التعليم والمؤهلات: ${education || "[المؤهلات التعليمية والجامعات والتواريخ]"}
المهارات: ${skills || "[المهارات التقنية والناعمة]"}
اللغات: ${languages || "[اللغات ومستويات الإتقان]"}
لغة السيرة الذاتية المفضلة: ${cvLanguage === "ar" ? "العربية الفصحى بالكامل" : "الإنجليزية المهنية بالكامل"}

المتطلبات الأساسية للهيكل والمحتوى:
1. صغ السيرة الذاتية كاملة باللغة المحددة (${cvLanguage === "ar" ? "العربية الفصحى" : "English"}) وبصيغة مهنية وبليغة للغاية تعتمد على الكلمات المفتاحية وأفعال الإنجاز القوية الملائمة لنظم تصفية السير الذاتية ATS.
2. نسق الإخراج بهيكل ثنائي الأعمدة بصرياً (رئيسي وجانبي) ليكون واضح التقسيم، كما يلي:
   - العنوان العام في الأعلى: الاسم بخط كبير، المسمى الوظيفي، ومعلومات التواصل الأساسية.
   - العمود الرئيسي (Main Content): نبذة شخصية قوية ومركزة، الخبرات المهنية والعملية بتسلسل زمني حديث (مع ذكر اسم الشركة، المسمى الوظيفي، الفترة، والمهام الرئيسية بنقاط واضحة)، والتعليم والمؤهلات الأكاديمية.
   - العمود الجانبي (Sidebar): المهارات مقسمة ومصنفة مع مؤشر رمزي لقوتها مثل [●●●●○] أو [★★★★☆]، اللغات، والشهادات الإضافية أو الاهتمامات.
3. التزم بتوفير إرشادات تنسيقية واضحة للون المميز المختار (${accentColor}) لإبراز العناوين وإعطاء طابع Minimal & Premium فخم ومريح للعين.
4. إذا تم الإشارة لصورة شخصية مرفقة، صف وضعيتها في الهيدر العلوي بإطار دائري متناسق مع الألوان.

صغ السيرة الذاتية بالكامل في صيغة Markdown أنيقة خالية من المقدمات أو الملاحظات الجانبية، لتبدأ مباشرة من الاسم، حتى تظهر كتحفة فنية جاهزة للنسخ أو التصدير الفوري.`;

    try {
      const res = await fetch("/api/quick-generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          promptText: promptTemplate,
          systemInstruction: cvLanguage === "ar" 
            ? "أنت مصمم ومستشار كتابة السيرة الذاتية الأكثر احترافية. هدفك هو صياغة محتوى سيرة ذاتية عالي القيمة وخالي من الأخطاء اللغوية بأسلوب فخم جداً."
            : "You are the most professional CV writer and resume designer. Your goal is to write high-impact resume contents formatted beautifully in Markdown with excellent keywords.",
          userInputs: {}
        })
      });

      const data = await res.json();
      if (data.success) {
        setGeneratedCvText(data.text);
        setEditedCvText(data.text);
        setCurrentStep(4); // Switch to preview step
      } else {
        throw new Error(data.error || "خطأ غير معروف");
      }
    } catch (err: any) {
      console.error(err);
      setErrorMsg(cvLanguage === "ar" ? "عذراً، فشل توليد السيرة الذاتية بالذكاء الاصطناعي. الرجاء التحقق من الاتصال وإعادة المحاولة." : "Failed to generate CV. Please check your connection and try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(editedCvText);
    setCopySuccess(true);
    setTimeout(() => setCopySuccess(false), 2000);
  };

  const handleSave = () => {
    onSaveResult(
      cvLanguage === "ar" ? `سيرة ذاتية - ${fullName || jobTitle || "بدون اسم"}` : `Resume - ${fullName || jobTitle || "Untitled"}`,
      editedCvText,
      "cv-resume-designer"
    );
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const handleExportWord = () => {
    const title = fullName ? `${fullName} - CV` : (cvLanguage === "ar" ? "سيرة ذاتية احترافية" : "Professional CV");
    exportToWord(editedCvText, title);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processPhotoFile(file);
    }
  };

  return (
    <div className="w-full bg-white rounded-3xl border border-gray-100 shadow-xl overflow-hidden animate-fade-in" id="cv-resume-maker-main">
      {/* Upper Color Strip Accent */}
      <div className={`h-2.5 w-full ${colorsMap[accentColor].bg}`} />

      {/* Header Panel */}
      <div className="p-6 sm:p-8 bg-gradient-to-b from-gray-50/50 to-white border-b border-gray-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="p-1.5 rounded-lg bg-indigo-50 text-indigo-600">
              <FileText className="h-5 w-5" />
            </span>
            <span className="text-xs font-bold text-indigo-600 bg-indigo-50/70 px-2.5 py-0.5 rounded-full font-sans">
              قسم خاص ومستقل
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-gray-900 tracking-tight font-sans">
            صانع ومصمم السيرة الذاتية الاحترافية <span className={colorsMap[accentColor].text}>A4 Premium</span>
          </h2>
          <p className="text-xs text-gray-500 mt-1 font-sans">
            أجب عن الأسئلة التشخيصية، ارفع صورتك (اختياري)، اختر الهوية البصرية، واحصل فوراً على سيرة ذاتية جاهزة للتعديل والتصدير المباشر لملف وينورد (MS Word) متوافق بالكامل.
          </p>
        </div>

        {/* Language & Color Theme Selection */}
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          {/* Language Toggle */}
          <div className="bg-gray-100 p-1 rounded-xl flex items-center gap-1 border border-gray-200/50">
            <button
              onClick={() => setCvLanguage("ar")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 cursor-pointer ${
                cvLanguage === "ar" ? "bg-white text-gray-800 shadow-sm" : "text-gray-500"
              }`}
            >
              <Globe className="h-3.5 w-3.5" />
              العربية (RTL)
            </button>
            <button
              onClick={() => setCvLanguage("en")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 cursor-pointer ${
                cvLanguage === "en" ? "bg-white text-gray-800 shadow-sm" : "text-gray-500"
              }`}
            >
              <Globe className="h-3.5 w-3.5" />
              English (LTR)
            </button>
          </div>

          {/* Color theme selectors */}
          <div className="flex items-center gap-1.5 bg-gray-50 px-2.5 py-2 rounded-xl border border-gray-200/30">
            <span className="text-[10px] font-bold text-gray-400 font-sans ml-1">الهوية:</span>
            {Object.keys(colorsMap).map((color) => (
              <button
                key={color}
                onClick={() => setAccentColor(color)}
                className={`w-4 h-4 rounded-full transition-transform cursor-pointer border ${
                  accentColor === color ? "scale-125 ring-2 ring-offset-1 ring-gray-300" : "hover:scale-110"
                }`}
                style={{ backgroundColor: colorsMap[color].preview }}
                title={color}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Main Grid: Form wizard or Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-0 min-h-[500px]">
        
        {/* Step Navigation Sidebar (Only shown if not on preview step) */}
        {currentStep < 4 && (
          <div className="lg:col-span-3 bg-gray-50/70 p-6 border-l lg:border-l border-gray-100 flex flex-col justify-between">
            <div className="space-y-6">
              <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider font-sans">خطوات التجهيز</h3>
              
              <div className="space-y-4">
                {/* Step 1 */}
                <button
                  onClick={() => setCurrentStep(1)}
                  className={`w-full text-right flex items-center gap-3 p-2.5 rounded-xl transition-all cursor-pointer ${
                    currentStep === 1 ? "bg-white text-indigo-700 font-bold shadow-sm border border-indigo-100" : "text-gray-500 hover:text-gray-800"
                  }`}
                >
                  <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-extrabold ${
                    currentStep === 1 ? "bg-indigo-600 text-white" : "bg-gray-200 text-gray-600"
                  }`}>1</span>
                  <div className="text-right">
                    <span className="text-xs block font-sans">البيانات الأساسية</span>
                    <span className="text-[9px] block text-gray-400">الاسم، التواصل والعنوان</span>
                  </div>
                </button>

                {/* Step 2 */}
                <button
                  onClick={() => setCurrentStep(2)}
                  className={`w-full text-right flex items-center gap-3 p-2.5 rounded-xl transition-all cursor-pointer ${
                    currentStep === 2 ? "bg-white text-indigo-700 font-bold shadow-sm border border-indigo-100" : "text-gray-500 hover:text-gray-800"
                  }`}
                >
                  <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-extrabold ${
                    currentStep === 2 ? "bg-indigo-600 text-white" : "bg-gray-200 text-gray-600"
                  }`}>2</span>
                  <div className="text-right">
                    <span className="text-xs block font-sans">المؤهلات والخبرات</span>
                    <span className="text-[9px] block text-gray-400">تاريخ العمل والدراسة بالتفصيل</span>
                  </div>
                </button>

                {/* Step 3 */}
                <button
                  onClick={() => setCurrentStep(3)}
                  className={`w-full text-right flex items-center gap-3 p-2.5 rounded-xl transition-all cursor-pointer ${
                    currentStep === 3 ? "bg-white text-indigo-700 font-bold shadow-sm border border-indigo-100" : "text-gray-500 hover:text-gray-800"
                  }`}
                >
                  <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-extrabold ${
                    currentStep === 3 ? "bg-indigo-600 text-white" : "bg-gray-200 text-gray-600"
                  }`}>3</span>
                  <div className="text-right">
                    <span className="text-xs block font-sans">المهارات والصورة</span>
                    <span className="text-[9px] block text-gray-400">اللغات والمهارات والصورة</span>
                  </div>
                </button>
              </div>
            </div>

            <div className="pt-6 border-t border-gray-200/50">
              <div className="bg-indigo-50/60 p-3 rounded-2xl border border-indigo-100/40 text-center">
                <Sparkles className="h-4 w-4 text-indigo-600 mx-auto mb-1.5" />
                <span className="text-[10px] font-bold text-indigo-900 block font-sans">معايير ATS لعام 2026</span>
                <span className="text-[9px] text-indigo-600 block mt-0.5 leading-relaxed font-sans">محتوى مُحسّن مئة بالمئة لاجتياز الفلترة الآلية بالشركات العالمية.</span>
              </div>
            </div>
          </div>
        )}

        {/* Wizard Form Panels (Steps 1 to 3) */}
        {currentStep < 4 && (
          <div className="lg:col-span-9 p-6 sm:p-8 flex flex-col justify-between">
            <div className="space-y-6">
              
              {/* Step 1: Personal & Contact */}
              {currentStep === 1 && (
                <div className="space-y-4 animate-fade-in">
                  <h4 className="text-sm font-bold text-gray-800 border-b border-gray-100 pb-2 flex items-center gap-1.5 font-sans">
                    <User className="h-4 w-4 text-indigo-600" />
                    المعلومات والبيانات الشخصية والاتصال
                  </h4>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-gray-600 block font-sans">الاسم الكامل</label>
                      <input
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="مثال: د. ماجد السعيد عبد الرحمن"
                        className="w-full p-3 border border-gray-200 rounded-xl text-xs font-sans focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                      />
                    </div>
                    
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-gray-600 block font-sans">المسمى الوظيفي المستهدف</label>
                      <input
                        type="text"
                        value={jobTitle}
                        onChange={(e) => setJobTitle(e.target.value)}
                        placeholder="مثال: مدير مشروعات أول أو مهندس نظم سحابية"
                        className="w-full p-3 border border-gray-200 rounded-xl text-xs font-sans focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-gray-600 block font-sans">البريد الإلكتروني</label>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="name@domain.com"
                        className="w-full p-3 border border-gray-200 rounded-xl text-xs font-sans focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white text-left"
                        dir="ltr"
                      />
                    </div>
                    
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-gray-600 block font-sans">الهاتف الجوال</label>
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+966 50 000 0000"
                        className="w-full p-3 border border-gray-200 rounded-xl text-xs font-sans focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white text-left"
                        dir="ltr"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-gray-600 block font-sans">العنوان والبلد</label>
                      <input
                        type="text"
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        placeholder="الرياض، المملكة العربية السعودية"
                        className="w-full p-3 border border-gray-200 rounded-xl text-xs font-sans focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-600 block font-sans">نبذة شخصية وتعريفية مختصرة عنك (About Me)</label>
                    <textarea
                      value={summary}
                      onChange={(e) => setSummary(e.target.value)}
                      rows={3}
                      placeholder="اكتب خلاصة مسارك المهني أو شغفك، أو اتركها فارغة ليقوم الذكاء الاصطناعي بصياغة نبذة احترافية ملهمة ومخصصة لك تماماً بناءً على مجالك..."
                      className="w-full p-3 border border-gray-200 rounded-xl text-xs font-sans focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                    />
                  </div>
                </div>
              )}

              {/* Step 2: Experience & Education */}
              {currentStep === 2 && (
                <div className="space-y-4 animate-fade-in">
                  <h4 className="text-sm font-bold text-gray-800 border-b border-gray-100 pb-2 flex items-center gap-1.5 font-sans">
                    <Briefcase className="h-4 w-4 text-indigo-600" />
                    المسار المهني والخبرات الأكاديمية والعملية
                  </h4>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-600 block font-sans">الخبرات المهنية السابقة بالتفصيل</label>
                    <textarea
                      value={experience}
                      onChange={(e) => setExperience(e.target.value)}
                      rows={5}
                      placeholder="اكتب مسمياتك الوظيفية، الشركات التي عملت بها، التواريخ، وأبرز المهام أو الإنجازات التي حققتها (لا تقلق بشأن الصياغة، سنقوم بتحويلها لنقاط قوية بالذكاء الاصطناعي)..."
                      className="w-full p-3 border border-gray-200 rounded-xl text-xs font-sans focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-600 block font-sans">التعليم والشهادات الأكاديمية</label>
                    <textarea
                      value={education}
                      onChange={(e) => setEducation(e.target.value)}
                      rows={3}
                      placeholder="مثال: بكالوريوس هندسة الحاسب - جامعة الملك سعود (2016 - 2020)، أو الماجستير والدورات التدريبية المعتمدة..."
                      className="w-full p-3 border border-gray-200 rounded-xl text-xs font-sans focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                    />
                  </div>
                </div>
              )}

              {/* Step 3: Photo & Skills */}
              {currentStep === 3 && (
                <div className="space-y-4 animate-fade-in">
                  <h4 className="text-sm font-bold text-gray-800 border-b border-gray-100 pb-2 flex items-center gap-1.5 font-sans">
                    <Sliders className="h-4 w-4 text-indigo-600" />
                    المهارات، اللغات، والصورة الشخصية (اختياري)
                  </h4>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-gray-600 block font-sans">أهم المهارات (تفصل بفاصلة)</label>
                      <textarea
                        value={skills}
                        onChange={(e) => setSkills(e.target.value)}
                        rows={3}
                        placeholder="مثال: قيادة الفرق، حل المشكلات، React, Node.js, إدارة الميزانيات، تخطيط استراتيجي..."
                        className="w-full p-3 border border-gray-200 rounded-xl text-xs font-sans focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-gray-600 block font-sans">اللغات التي تجيدها</label>
                      <textarea
                        value={languages}
                        onChange={(e) => setLanguages(e.target.value)}
                        rows={3}
                        placeholder="مثال: العربية (اللغة الأم)، الإنجليزية (طلاقة)، الفرنسية (مبتدئ)..."
                        className="w-full p-3 border border-gray-200 rounded-xl text-xs font-sans focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                      />
                    </div>
                  </div>

                  {/* Photo Drag & Drop Upload */}
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-600 block font-sans">الصورة الشخصية (اختياري)</label>
                    
                    {!photoBase64 ? (
                      <div
                        onDragOver={handleDragOver}
                        onDragLeave={handleDragLeave}
                        onDrop={handleDrop}
                        onClick={() => fileInputRef.current?.click()}
                        className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all ${
                          isDragging 
                            ? "border-indigo-500 bg-indigo-50/50" 
                            : "border-gray-200 hover:border-gray-300 bg-gray-50/30"
                        }`}
                      >
                        <input
                          type="file"
                          ref={fileInputRef}
                          onChange={handlePhotoUpload}
                          accept="image/*"
                          className="hidden"
                        />
                        <div className="h-10 w-10 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center mx-auto mb-2">
                          <ImageIcon className="h-5 w-5" />
                        </div>
                        <p className="text-xs font-bold text-gray-700 font-sans">اسحب صورتك الشخصية هنا أو انقر للتصفح</p>
                        <p className="text-[10px] text-gray-400 mt-1">يدعم ملفات JPG, PNG, WebP ومقاسات مربعة يفضل دقتها متوسطة</p>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between p-3.5 bg-indigo-50/50 rounded-2xl border border-indigo-100">
                        <div className="flex items-center gap-3">
                          <img
                            src={photoBase64}
                            alt="Uploaded CV face"
                            className="h-11 w-11 rounded-full object-cover border-2 border-indigo-400"
                          />
                          <div>
                            <span className="text-xs font-bold text-gray-800 block truncate max-w-[200px]">{photoName}</span>
                            <span className="text-[10px] text-indigo-600 font-semibold block">تم التحميل والتهيئة في الهيدر العلوي</span>
                          </div>
                        </div>
                        <button
                          onClick={removePhoto}
                          className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 transition-all cursor-pointer"
                          title="حذف الصورة"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {errorMsg && (
                <div className="p-3.5 bg-red-50 rounded-xl border border-red-100 text-red-700 text-xs font-sans">
                  {errorMsg}
                </div>
              )}
            </div>

            {/* Navigation Buttons for Wizard */}
            <div className="pt-8 border-t border-gray-100 flex justify-between items-center">
              <button
                disabled={currentStep === 1}
                onClick={() => setCurrentStep((prev) => prev - 1)}
                className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                  currentStep === 1 
                    ? "text-gray-300 cursor-not-allowed" 
                    : "text-gray-600 hover:bg-gray-50 border border-gray-200"
                }`}
              >
                <ChevronRight className="h-4 w-4" />
                السابق
              </button>

              {currentStep < 3 ? (
                <button
                  onClick={() => setCurrentStep((prev) => prev + 1)}
                  className="px-5 py-2.5 rounded-xl text-xs font-bold bg-gray-900 text-white hover:bg-black transition-all flex items-center gap-1.5 shadow-sm cursor-pointer"
                >
                  التالي
                  <ChevronLeft className="h-4 w-4" />
                </button>
              ) : (
                <button
                  onClick={generateCV}
                  disabled={isLoading}
                  className={`px-6 py-3 rounded-xl text-xs font-bold text-white shadow-md flex items-center gap-1.5 transition-all cursor-pointer ${
                    colorsMap[accentColor].bg
                  } hover:opacity-90 disabled:opacity-50`}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      جاري صياغة وتصميم سيرتك الذاتية الفخمة...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" />
                      توليد وتصميم السيرة الذاتية الذكية ✨
                    </>
                  )}
                </button>
              )}
            </div>

          </div>
        )}

        {/* Step 4: Preview, Edit and Export */}
        {currentStep === 4 && (
          <div className="lg:col-span-12 p-6 sm:p-8 space-y-6 animate-fade-in">
            {/* Upper Action Controls */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-100 pb-4">
              <div className="flex items-center gap-2">
                <span className="p-1.5 rounded-lg bg-emerald-50 text-emerald-600">
                  <Check className="h-4 w-4" />
                </span>
                <div>
                  <h3 className="text-sm font-bold text-gray-800 font-sans">سيرتك الذاتية الإبداعية جاهزة بالكامل!</h3>
                  <p className="text-[10px] text-gray-400 mt-0.5 font-sans">يمكنك مراجعة وتعديل السيرة الذاتية يميناً، ومشاهدة المعاينة المباشرة الفخمة يساراً.</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCurrentStep(1)}
                  className="px-3 py-2 text-xs font-bold rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50 transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  تعديل الأسئلة/البدء من جديد
                </button>
                <button
                  onClick={handleCopy}
                  className="px-3 py-2 text-xs font-bold rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50 transition-all cursor-pointer flex items-center gap-1.5"
                >
                  {copySuccess ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                      <span className="text-emerald-600">تم النسخ!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      نسخ النص
                    </>
                  )}
                </button>
                <button
                  onClick={handleSave}
                  className="px-3 py-2 text-xs font-bold rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50 transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <Save className="h-3.5 w-3.5" />
                  {saveSuccess ? "تم الحفظ!" : "حفظ في أعمالي"}
                </button>
                <button
                  onClick={handleExportWord}
                  className="px-4 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 shadow-sm shadow-emerald-100"
                >
                  <Download className="h-4 w-4" />
                  تصدير ملف Word (.doc)
                </button>
              </div>
            </div>

            {/* Split Screen View: Left is Real Preview, Right is Raw Text Editor */}
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
              
              {/* Text Editor Pane (Right Side on XL / Top on Mobile) */}
              <div className="xl:col-span-5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-gray-500 flex items-center gap-1">
                    <Sliders className="h-3.5 w-3.5" />
                    محرر النص ومحتوى السيرة الذاتية (Markdown)
                  </span>
                  <span className="text-[10px] text-gray-400">تعديلاتك هنا تظهر مباشرة في المعاينة</span>
                </div>
                <textarea
                  value={editedCvText}
                  onChange={(e) => setEditedCvText(e.target.value)}
                  rows={28}
                  className="w-full p-4 border border-gray-200 rounded-2xl text-xs font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-gray-50/50 leading-relaxed text-right"
                  dir={cvLanguage === "ar" ? "rtl" : "ltr"}
                />
              </div>

              {/* Graphical A4 Sheet Preview Pane (Left Side on XL / Bottom on Mobile) */}
              <div className="xl:col-span-7 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-gray-500 flex items-center gap-1">
                    <Layers className="h-3.5 w-3.5" />
                    معاينة السيرة الذاتية التفاعلية (A4 Layout)
                  </span>
                  <span className="text-[10px] text-gray-400">تصميم فخم ذو عمودين بمقاس A4 القياسي</span>
                </div>

                {/* Simulated Sheet of Paper */}
                <div 
                  className="w-full bg-white border border-gray-200 rounded-2xl shadow-lg p-6 sm:p-8 font-sans overflow-hidden relative"
                  style={{ minHeight: "800px", direction: cvLanguage === "ar" ? "rtl" : "ltr" }}
                >
                  {/* Styled Header in A4 */}
                  <div className="border-b-2 pb-5 mb-6 flex flex-col sm:flex-row justify-between items-center gap-4" style={{ borderColor: colorsMap[accentColor].preview }}>
                    <div className={`text-center sm:text-right flex-1 ${cvLanguage === "en" ? "sm:text-left" : "sm:text-right"}`}>
                      <h1 className="text-2xl font-extrabold text-gray-900 leading-tight">
                        {fullName || (cvLanguage === "ar" ? "أحمد عبد الله المحمد" : "Ahmad Abdullah")}
                      </h1>
                      <p className="text-xs font-bold mt-1.5" style={{ color: colorsMap[accentColor].preview }}>
                        {jobTitle || (cvLanguage === "ar" ? "مصمم واجهات مستخدم UI/UX سينير" : "Senior UI/UX Designer")}
                      </p>
                      
                      {/* Contact metadata */}
                      <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-4 gap-y-1 mt-3 text-[10px] text-gray-500">
                        {phone && (
                          <span className="flex items-center gap-1">
                            <Phone className="h-3 w-3 text-gray-400" />
                            {phone}
                          </span>
                        )}
                        {email && (
                          <span className="flex items-center gap-1">
                            <Mail className="h-3 w-3 text-gray-400" />
                            {email}
                          </span>
                        )}
                        {location && (
                          <span className="flex items-center gap-1">
                            <MapPin className="h-3 w-3 text-gray-400" />
                            {location}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Circular Personal Photo */}
                    {photoBase64 ? (
                      <div className="shrink-0">
                        <img 
                          src={photoBase64} 
                          alt="CV personal visual" 
                          className="h-20 w-20 rounded-full object-cover shadow-sm border-2"
                          style={{ borderColor: colorsMap[accentColor].preview }}
                        />
                      </div>
                    ) : (
                      <div className="shrink-0 h-20 w-20 rounded-full bg-gray-50 border border-gray-200/50 flex flex-col items-center justify-center text-gray-300">
                        <User className="h-8 w-8" />
                        <span className="text-[8px] text-gray-400 font-sans">بدون صورة</span>
                      </div>
                    )}
                  </div>

                  {/* Two Column Layout of the CV */}
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                    
                    {/* Main Column (8 of 12) */}
                    <div className="md:col-span-8 space-y-6">
                      {/* Summary Section */}
                      <div className="space-y-2">
                        <h2 className="text-xs font-bold uppercase tracking-wider border-b pb-1 flex items-center gap-1" style={{ color: colorsMap[accentColor].preview }}>
                          {cvLanguage === "ar" ? "النبذة المهنية" : "Professional Profile"}
                        </h2>
                        <p className="text-[11px] text-gray-600 leading-relaxed text-justify">
                          {summary || (cvLanguage === "ar" 
                            ? "مطور ومصمم شغوف بخبرة تمتد لسنوات في بناء الواجهات الرقمية المريحة وتجربة المستخدم الاستباقية مع الإجادة الكاملة لأحدث أدوات وتقنيات التصميم والتطوير."
                            : "Highly motivated professional dedicated to crafting pristine digital interfaces and stellar customer-centric solutions with absolute focus on efficiency and scalability.")}
                        </p>
                      </div>

                      {/* Work History Section */}
                      <div className="space-y-4">
                        <h2 className="text-xs font-bold uppercase tracking-wider border-b pb-1" style={{ color: colorsMap[accentColor].preview }}>
                          {cvLanguage === "ar" ? "الخبرات المهنية" : "Professional Experience"}
                        </h2>
                        <div className="space-y-4">
                          {experience ? (
                            <div className="text-[11px] text-gray-600 leading-relaxed whitespace-pre-wrap">
                              {experience}
                            </div>
                          ) : (
                            <div className="space-y-3">
                              <div className="border-r-2 pr-3" style={{ borderColor: colorsMap[accentColor].preview }}>
                                <div className="flex justify-between items-center">
                                  <span className="font-bold text-gray-800 block text-[11px]">مطور واجهات ومصمم أول</span>
                                  <span className="text-[9px] text-gray-400 font-mono">2022 - الحالي</span>
                                </div>
                                <span className="text-[10px] text-gray-500 block">شركة تقنيات الحلول المتقدمة - الرياض</span>
                                <p className="text-[10px] text-gray-500 mt-1">تطوير الهوية وتجربة الاستخدام للتطبيقات، وتحسين سرعة أداء المنتجات بنسبة 40%.</p>
                              </div>
                              <div className="border-r-2 pr-3" style={{ borderColor: colorsMap[accentColor].preview }}>
                                <div className="flex justify-between items-center">
                                  <span className="font-bold text-gray-800 block text-[11px]">مصمم جرافيك ومطور جونيور</span>
                                  <span className="text-[9px] text-gray-400 font-mono">2020 - 2022</span>
                                </div>
                                <span className="text-[10px] text-gray-500 block">مؤسسة الحلول الإبداعية للدعاية - جدة</span>
                                <p className="text-[10px] text-gray-500 mt-1">تنفيذ وتصميم حملات تسويقية لأكثر من 30 عميلاً إقليمياً وزيادة تفاعل المبيعات.</p>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Education Section */}
                      <div className="space-y-2">
                        <h2 className="text-xs font-bold uppercase tracking-wider border-b pb-1" style={{ color: colorsMap[accentColor].preview }}>
                          {cvLanguage === "ar" ? "التعليم والشهادات الأكاديمية" : "Education & Credentials"}
                        </h2>
                        <div className="text-[11px] text-gray-600 whitespace-pre-wrap leading-relaxed">
                          {education || (cvLanguage === "ar" 
                            ? "بكالوريوس في علوم الحاسب والمعلومات - جامعة الملك سعود (تقدير ممتاز مع مرتبة الشرف الثانية - 2020)" 
                            : "Bachelor of Science in Computer Science - King Saud University (2020)")}
                        </div>
                      </div>
                    </div>

                    {/* Sidebar Column (4 of 12) */}
                    <div className="md:col-span-4 bg-gray-50/50 p-4 rounded-xl border border-gray-100 space-y-5">
                      {/* Skills Section */}
                      <div className="space-y-3">
                        <h3 className="text-[11px] font-bold uppercase tracking-wider text-gray-800 border-b pb-1">
                          {cvLanguage === "ar" ? "المهارات والكفاءات" : "Key Skills"}
                        </h3>
                        {skills ? (
                          <div className="flex flex-wrap gap-1.5">
                            {skills.split(/[،,]/).map((sk, idx) => {
                              const trimmedSkill = sk.trim();
                              if (!trimmedSkill) return null;
                              return (
                                <span 
                                  key={idx} 
                                  className="text-[9px] font-bold px-2 py-1 rounded-lg bg-white border border-gray-200 text-gray-700 block"
                                >
                                  {trimmedSkill}
                                </span>
                              );
                            })}
                          </div>
                        ) : (
                          <div className="space-y-2">
                            <div>
                              <div className="flex justify-between text-[9px] text-gray-600 mb-0.5">
                                <span>برامج أدوبي الإبداعية (PS, AI)</span>
                                <span className="font-bold">●●●●○</span>
                              </div>
                              <div className="w-full bg-gray-200 h-1 rounded-full overflow-hidden">
                                <div className={`h-full ${colorsMap[accentColor].bg}`} style={{ width: "80%" }} />
                              </div>
                            </div>
                            <div>
                              <div className="flex justify-between text-[9px] text-gray-600 mb-0.5">
                                <span>تصميم واجهات المستخدم UI/UX</span>
                                <span className="font-bold">●●●●●</span>
                              </div>
                              <div className="w-full bg-gray-200 h-1 rounded-full overflow-hidden">
                                <div className={`h-full ${colorsMap[accentColor].bg}`} style={{ width: "100%" }} />
                              </div>
                            </div>
                            <div>
                              <div className="flex justify-between text-[9px] text-gray-600 mb-0.5">
                                <span>حل المشكلات والاتصال الفعال</span>
                                <span className="font-bold">●●●●○</span>
                              </div>
                              <div className="w-full bg-gray-200 h-1 rounded-full overflow-hidden">
                                <div className={`h-full ${colorsMap[accentColor].bg}`} style={{ width: "85%" }} />
                              </div>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Languages Section */}
                      <div className="space-y-2">
                        <h3 className="text-[11px] font-bold uppercase tracking-wider text-gray-800 border-b pb-1">
                          {cvLanguage === "ar" ? "اللغات" : "Languages"}
                        </h3>
                        <div className="text-[10px] text-gray-600 leading-relaxed whitespace-pre-wrap">
                          {languages || (cvLanguage === "ar" ? "• العربية (الأم)\n• الإنجليزية (بطلاقة مهنية)" : "• Arabic (Native)\n• English (Fluent)")}
                        </div>
                      </div>

                      {/* Decorative elements */}
                      <div className="pt-4 border-t border-gray-200/50 text-center">
                        <span className="text-[8px] text-gray-400 font-mono block">Professional ATS-Friendly standard CV</span>
                        <span className="text-[8px] text-gray-300 block mt-0.5">Created on Smart Consultant Platform</span>
                      </div>

                    </div>
                  </div>
                </div>

              </div>

            </div>

          </div>
        )}

      </div>
    </div>
  );
}
