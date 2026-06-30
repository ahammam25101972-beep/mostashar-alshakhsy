import React, { useState, useEffect } from "react";
import { 
  Search, Sparkles, Megaphone, PenTool, Palette, ArrowLeft, RefreshCw, 
  FileText, Bookmark, BookOpen, Languages, Gem, UserCheck, 
  CheckSquare, Calendar, MessageSquare, Award, Users, TrendingUp, User, Clock
} from "lucide-react";
import Header from "./components/Header";
import ToolCard from "./components/ToolCard";
import ConsultationModal from "./components/ConsultationModal";
import SavedSessions, { SavedItem } from "./components/SavedSessions";
import InfoModal from "./components/InfoModal";
import { promptTools, PromptTool, promptCategories } from "./promptsData";
import AIToolsDirectory from "./components/AIToolsDirectory";
import UploadedPromptsHub from "./components/UploadedPromptsHub";
import CVResumeMaker from "./components/CVResumeMaker";
import FeedbackWhatsAppModal from "./components/FeedbackWhatsAppModal";
import PricingModal from "./components/PricingModal";

const categoryIcons: Record<string, React.ComponentType<any>> = {
  marketing: Megaphone,
  writing: PenTool,
  design: Palette,
  languages: Languages,
  luxury: Gem,
  "other-prompts": UserCheck
};

const categoryDescriptions: Record<string, string> = {
  marketing: "تأسيس الخطط وإعلانات بيعية",
  writing: "كتابة الإعلانات والسيناريوهات",
  design: "لوحات الألوان، الخطوط والبريف",
  languages: "إتقان اللغات بنهج تفاعلي ذكي",
  luxury: "تخاطب النخبة وسيكولوجية الندرة",
  "other-prompts": "العمل الحر وتطوير الذات"
};

const categoryColorStyles: Record<string, {
  active: string;
  inactive: string;
  iconActive: string;
  iconInactive: string;
  subActive: string;
  subInactive: string;
}> = {
  marketing: {
    active: "bg-indigo-600 text-white border-indigo-700 shadow-lg shadow-indigo-100",
    inactive: "bg-white border-gray-100 hover:border-gray-200 text-gray-700",
    iconActive: "bg-white/20 text-white",
    iconInactive: "bg-indigo-50 text-indigo-700",
    subActive: "text-white/80",
    subInactive: "text-gray-400"
  },
  writing: {
    active: "bg-emerald-600 text-white border-emerald-700 shadow-lg shadow-emerald-100",
    inactive: "bg-white border-gray-100 hover:border-gray-200 text-gray-700",
    iconActive: "bg-white/20 text-white",
    iconInactive: "bg-emerald-50 text-emerald-700",
    subActive: "text-white/80",
    subInactive: "text-gray-400"
  },
  design: {
    active: "bg-purple-600 text-white border-purple-700 shadow-lg shadow-purple-100",
    inactive: "bg-white border-gray-100 hover:border-gray-200 text-gray-700",
    iconActive: "bg-white/20 text-white",
    iconInactive: "bg-purple-50 text-purple-700",
    subActive: "text-white/80",
    subInactive: "text-gray-400"
  },
  languages: {
    active: "bg-blue-600 text-white border-blue-700 shadow-lg shadow-blue-100",
    inactive: "bg-white border-gray-100 hover:border-gray-200 text-gray-700",
    iconActive: "bg-white/20 text-white",
    iconInactive: "bg-blue-50 text-blue-700",
    subActive: "text-white/80",
    subInactive: "text-gray-400"
  },
  luxury: {
    active: "bg-amber-600 text-white border-amber-700 shadow-lg shadow-amber-100",
    inactive: "bg-white border-gray-100 hover:border-gray-200 text-gray-700",
    iconActive: "bg-white/20 text-white",
    iconInactive: "bg-amber-50 text-amber-700",
    subActive: "text-white/80",
    subInactive: "text-gray-400"
  },
  "other-prompts": {
    active: "bg-teal-600 text-white border-teal-700 shadow-lg shadow-teal-100",
    inactive: "bg-white border-gray-100 hover:border-gray-200 text-gray-700",
    iconActive: "bg-white/20 text-white",
    iconInactive: "bg-teal-50 text-teal-700",
    subActive: "text-white/80",
    subInactive: "text-gray-400"
  }
};

export default function App() {
  // Main Section Navigation ("problem-solver" | "ai-tools-directory" | "uploaded-prompts" | "cv-maker")
  const [activeSection, setActiveSection] = useState<"problem-solver" | "ai-tools-directory" | "uploaded-prompts" | "cv-maker">("problem-solver");

  // Navigation & Filtering
  const [activeTab, setActiveTab] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("_all"); // "_all" is default to show all
  const [isRealSearch, setIsRealSearch] = useState<string>("");

  // Modals visibility
  const [selectedTool, setSelectedTool] = useState<PromptTool | null>(null);
  const [modalMode, setModalMode] = useState<"interactive" | "quick">("interactive");
  const [showSavedSessions, setShowSavedSessions] = useState<boolean>(false);
  const [showInfoModal, setShowInfoModal] = useState<boolean>(false);
  const [showFeedbackModal, setShowFeedbackModal] = useState<boolean>(false);
  const [showPricingModal, setShowPricingModal] = useState<boolean>(false);

  // Saved Results Storage
  const [savedItems, setSavedItems] = useState<SavedItem[]>([]);

  // Load saved documents on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem("problem_solver_saved_items");
      if (stored) {
        setSavedItems(JSON.parse(stored));
      }
    } catch (e) {
      console.error("Failed to load saved items from localStorage", e);
    }
  }, []);

  // Smooth scroll to tools section when a category is selected
  useEffect(() => {
    if (activeTab !== "all") {
      const element = document.getElementById("tools-grid-section");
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
  }, [activeTab]);

  // Filter tools based on tab & search query
  const filteredTools = promptTools.filter((tool) => {
    const matchesTab = activeTab === "all" || tool.category === activeTab;
    const matchesSearch =
      !isRealSearch.trim() ||
      tool.title.toLowerCase().includes(isRealSearch.toLowerCase()) ||
      tool.description.toLowerCase().includes(isRealSearch.toLowerCase()) ||
      tool.categoryAr.toLowerCase().includes(isRealSearch.toLowerCase());
    return matchesTab && matchesSearch;
  });

  // Save new result handler
  const handleSaveResult = (title: string, content: string, toolId: string) => {
    const newItem: SavedItem = {
      id: `saved-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      title: `${title} - ${new Date().toLocaleDateString("ar-EG")}`,
      content,
      toolId,
      timestamp: new Date().toISOString(),
    };

    const updated = [newItem, ...savedItems];
    setSavedItems(updated);
    localStorage.setItem("problem_solver_saved_items", JSON.stringify(updated));
  };

  // Delete saved result handler
  const handleDeleteResult = (id: string) => {
    const updated = savedItems.filter((item) => item.id !== id);
    setSavedItems(updated);
    localStorage.setItem("problem_solver_saved_items", JSON.stringify(updated));
  };

  return (
    <div className="min-h-screen bg-[#fafbfc] text-gray-800 flex flex-col font-sans" dir="rtl">
      
      {/* Dynamic Navigation Header */}
      <Header
        onShowSaved={() => setShowSavedSessions(true)}
        savedCount={savedItems.length}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onShowInfo={() => setShowInfoModal(true)}
        onShowPricing={() => setShowPricingModal(true)}
      />

      {/* Main Workspace Dashboard */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Navigation Section Selector */}
        <div className="flex justify-center mb-10" id="section-selector-container">
          <div className="bg-gray-100 p-1 rounded-2xl inline-flex flex-wrap gap-1 justify-center shadow-inner border border-gray-200/40">
            <button
              onClick={() => setActiveSection("problem-solver")}
              className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                activeSection === "problem-solver"
                  ? "bg-white text-indigo-600 shadow-md shadow-gray-200/60"
                  : "text-gray-500 hover:text-gray-800"
              }`}
            >
              <Sparkles className="h-4 w-4" />
              مستشار تشخيص المشكلات
            </button>
            <button
              onClick={() => setActiveSection("cv-maker")}
              className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                activeSection === "cv-maker"
                  ? "bg-white text-indigo-600 shadow-md shadow-gray-200/60"
                  : "text-gray-500 hover:text-gray-800"
              }`}
              id="cv-maker-section-btn"
            >
              <FileText className="h-4 w-4 text-emerald-600" />
              صانع السيرة الذاتية (CV)
            </button>
            <button
              onClick={() => setActiveSection("uploaded-prompts")}
              className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                activeSection === "uploaded-prompts"
                  ? "bg-white text-indigo-600 shadow-md shadow-gray-200/60"
                  : "text-gray-500 hover:text-gray-800"
              }`}
            >
              <Bookmark className="h-4 w-4" />
              حقيبة البرومبتات المتكاملة
            </button>
            <button
              onClick={() => setActiveSection("ai-tools-directory")}
              className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                activeSection === "ai-tools-directory"
                  ? "bg-white text-indigo-600 shadow-md shadow-gray-200/60"
                  : "text-gray-500 hover:text-gray-800"
              }`}
            >
              <BookOpen className="h-4 w-4" />
              دليل أدوات الذكاء الاصطناعي 2026
            </button>
          </div>
        </div>

        {activeSection === "problem-solver" && (
          <div className="space-y-8 animate-fade-in">
            {/* Intro Hero Section */}
            <section className="text-center py-6 max-w-3xl mx-auto space-y-4" id="hero-section">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-700 text-xs font-bold font-sans">
                <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
                تفعيل 54 نموذجاً ومستشاراً ذكياً متعدد المهام
              </div>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 tracking-tight leading-tight font-sans">
                مستشار تشخيص المشكلات <span className="text-indigo-600">وصناعة الاستراتيجيات</span>
              </h2>
              <p className="text-sm text-gray-500 max-w-xl mx-auto leading-relaxed font-sans">
                المنصة التفاعلية المخصصة لتطبيق ومحاكاة ورش العمل الاحترافية لتسريع وتطوير أعمال التسويق، وصناعة المحتوى الإعلاني المتميز، وتنسيق الألوان والهويات البصرية بذكاء واحترافية.
              </p>

              {/* Search bar inside Hero */}
              <div className="max-w-xl mx-auto pt-3 relative" id="search-bar-container">
                <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none text-gray-400">
                  <Search className="h-4 w-4" />
                </div>
                <input
                  type="text"
                  placeholder="ابحث بمشكلتك أو البرومبت... (مثال: محتوى UGC، خطة مبيعات، ألوان، لوجو، سيو)"
                  value={isRealSearch}
                  onChange={(e) => setIsRealSearch(e.target.value)}
                  className="w-full pr-11 pl-4 py-3 border border-gray-200 rounded-2xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white shadow-sm placeholder:text-gray-400 transition-all text-right"
                  id="dashboard-search-input"
                />
              </div>
            </section>

            {/* Categories Analytics Summary (Quick look) */}
            <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8 max-w-5xl mx-auto" id="categories-summary">
              {promptCategories.map((category) => {
                const styles = categoryColorStyles[category.id] || categoryColorStyles.marketing;
                const IconComponent = categoryIcons[category.id] || Megaphone;
                const isSelected = activeTab === category.id;
                const count = promptTools.filter((t) => t.category === category.id).length;

                return (
                  <div
                    key={category.id}
                    onClick={() => setActiveTab(isSelected ? "all" : category.id)}
                    className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between ${
                      isSelected ? styles.active : styles.inactive
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`p-2.5 rounded-xl ${isSelected ? styles.iconActive : styles.iconInactive}`}>
                        <IconComponent className="h-5 w-5" />
                      </div>
                      <div>
                        <span className="text-xs font-bold block font-sans">{category.label}</span>
                        <span className={`text-[10px] block ${isSelected ? styles.subActive : styles.subInactive}`}>
                          {categoryDescriptions[category.id] || ""}
                        </span>
                      </div>
                    </div>
                    <span className="text-sm font-extrabold font-mono">{count} أداة</span>
                  </div>
                );
              })}
            </section>

            {/* Tools Dynamic Grid */}
            <section className="space-y-6" id="tools-grid-section">
              <div className="flex justify-between items-center">
                <h3 className="text-base font-bold text-gray-800 font-sans">
                  الأدوات والمستشارين المتاحين ({filteredTools.length})
                </h3>
                {isRealSearch && (
                  <button
                    onClick={() => setIsRealSearch("")}
                    className="text-xs text-indigo-600 hover:text-indigo-800 font-semibold cursor-pointer"
                  >
                    إعادة تعيين البحث
                  </button>
                )}
              </div>

              {filteredTools.length === 0 ? (
                <div className="text-center py-16 bg-white rounded-2xl border border-gray-100 shadow-sm max-w-md mx-auto">
                  <div className="h-12 w-12 bg-gray-50 rounded-full flex items-center justify-center text-gray-400 mx-auto mb-3">
                    <Search className="h-5 w-5" />
                  </div>
                  <h4 className="text-sm font-bold text-gray-700">لم نجد أدوات تطابق بحثك</h4>
                  <p className="text-xs text-gray-400 mt-1">
                    جرب البحث بكلمة أخرى مثل &quot;لوجو&quot;، &quot;ألوان&quot;، &quot;إعلان&quot;، &quot;توعية&quot;.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredTools.map((tool) => (
                    <ToolCard
                      key={tool.id}
                      tool={tool}
                      onSelectInteractive={(t) => {
                        setSelectedTool(t);
                        setModalMode("interactive");
                      }}
                      onSelectQuick={(t) => {
                        setSelectedTool(t);
                        setModalMode("quick");
                      }}
                    />
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        {activeSection === "cv-maker" && (
          <CVResumeMaker onSaveResult={handleSaveResult} />
        )}

        {activeSection === "uploaded-prompts" && (
          <UploadedPromptsHub
            onSelectTool={(tool, mode) => {
              setSelectedTool(tool);
              setModalMode(mode);
            }}
          />
        )}

        {activeSection === "ai-tools-directory" && (
          <AIToolsDirectory />
        )}
      </main>

      {/* Global Consultation Modal (Quick/Interactive Chat) */}
      {selectedTool && (
        <ConsultationModal
          tool={selectedTool}
          mode={modalMode}
          onClose={() => setSelectedTool(null)}
          onSaveResult={handleSaveResult}
        />
      )}

      {/* Saved Sessions Side-Drawer Modal */}
      {showSavedSessions && (
        <SavedSessions
          items={savedItems}
          onClose={() => setShowSavedSessions(false)}
          onDeleteItem={handleDeleteResult}
        />
      )}

      {/* Info / Explanation Guidance Modal */}
      {showInfoModal && (
        <InfoModal onClose={() => setShowInfoModal(false)} />
      )}

      {/* WhatsApp Feedback Modal */}
      <FeedbackWhatsAppModal
        isOpen={showFeedbackModal}
        onClose={() => setShowFeedbackModal(false)}
      />

      {/* Pricing and Plans Modal */}
      <PricingModal
        isOpen={showPricingModal}
        onClose={() => setShowPricingModal(false)}
      />

      {/* Floating WhatsApp Feedback Button */}
      <div className="fixed bottom-6 left-6 z-40 hidden sm:block">
        <button
          onClick={() => setShowFeedbackModal(true)}
          className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-750 text-white font-sans font-bold px-4 py-3 rounded-2xl shadow-lg hover:shadow-emerald-200 hover:scale-105 transition-all group cursor-pointer"
          title="أرسل تعليقاتك واقتراحاتك مباشرة عبر واتساب"
        >
          <span className="relative flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
          </span>
          💡 أرسل اقتراحاتك عبر واتساب
        </button>
      </div>

      {/* Mobile Floating Feedback Button */}
      <div className="fixed bottom-4 left-4 z-40 sm:hidden">
        <button
          onClick={() => setShowFeedbackModal(true)}
          className="flex items-center justify-center bg-emerald-600 hover:bg-emerald-700 text-white h-12 w-12 rounded-full shadow-lg hover:scale-105 transition-all cursor-pointer"
          title="أرسل تعليقاتك واقتراحاتك مباشرة عبر واتساب"
        >
          <span className="relative flex h-2 w-2 absolute top-1 right-1">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
          💡
        </button>
      </div>

      {/* Modern Simple Footer */}
      <footer className="bg-white border-t border-gray-100 py-6 shrink-0" id="app-footer">
        <div className="max-w-7xl mx-auto px-4 text-center space-y-1">
          <div className="pb-3 flex flex-wrap justify-center gap-2">
            <button
              onClick={() => setShowFeedbackModal(true)}
              className="px-4 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-100 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer font-sans"
            >
              <MessageSquare className="h-3.5 w-3.5 shrink-0" />
              أرسل تعليقاتك وأفكارك لتطوير المنصة عبر الوتساب 💬
            </button>
            <button
              onClick={() => setShowPricingModal(true)}
              className="px-4 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-100 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer font-sans"
            >
              <Sparkles className="h-3.5 w-3.5 shrink-0 text-indigo-600 fill-indigo-100 animate-pulse" />
              عرض باقات الاشتراك ومزايا الترقية المدفوعة ⭐
            </button>
          </div>
          <p className="text-xs text-gray-400 font-mono">
            مستشارك الشخصي © 2026. جميع الحقوق محفوظة لـ كود البناء الذكي.
          </p>
          <p className="text-[10px] text-gray-300">
            تمت البرمجة والصياغة الاستراتيجية تزامناً مع دليلك الإعلاني والتصميمي المعتمد.
          </p>
        </div>
      </footer>
    </div>
  );
}
