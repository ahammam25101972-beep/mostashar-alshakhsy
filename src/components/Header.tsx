import { ShieldCheck, HelpCircle, Save, Sparkles } from "lucide-react";
import { promptCategories } from "../promptsData";

const logoImg = "/src/assets/images/platform_logo_1782650077743.jpg";

interface HeaderProps {
  onShowSaved: () => void;
  savedCount: number;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onShowInfo: () => void;
  onShowPricing: () => void;
}

const categoryStyles: Record<string, { active: string; inactive: string }> = {
  all: {
    active: "bg-gray-900 text-white shadow-sm",
    inactive: "bg-gray-50 text-gray-600 hover:bg-gray-100"
  },
  marketing: {
    active: "bg-indigo-600 text-white shadow-sm",
    inactive: "bg-indigo-50 text-indigo-600 hover:bg-indigo-100"
  },
  writing: {
    active: "bg-emerald-600 text-white shadow-sm",
    inactive: "bg-emerald-50 text-emerald-600 hover:bg-emerald-100"
  },
  design: {
    active: "bg-purple-600 text-white shadow-sm",
    inactive: "bg-purple-50 text-purple-600 hover:bg-purple-100"
  },
  languages: {
    active: "bg-blue-600 text-white shadow-sm",
    inactive: "bg-blue-50 text-blue-600 hover:bg-blue-100"
  },
  luxury: {
    active: "bg-amber-600 text-white shadow-sm",
    inactive: "bg-amber-50 text-amber-600 hover:bg-amber-100"
  },
  "other-prompts": {
    active: "bg-teal-600 text-white shadow-sm",
    inactive: "bg-teal-50 text-teal-600 hover:bg-teal-100"
  }
};

export default function Header({
  onShowSaved,
  savedCount,
  activeTab,
  setActiveTab,
  onShowInfo,
  onShowPricing
}: HeaderProps) {
  return (
    <header className="border-b border-gray-100 bg-white/80 backdrop-blur-md sticky top-0 z-40" id="app-header">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          {/* Logo & Branding */}
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-xl overflow-hidden shadow-md shadow-indigo-100/50 border border-gray-100 flex-shrink-0">
              <img 
                src={logoImg} 
                alt="مستشارك الشخصي" 
                className="h-full w-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900 tracking-tight font-sans">
                مستشارك <span className="text-indigo-600 font-sans">الشخصي</span>
              </h1>
              <p className="text-[11px] text-gray-500 font-sans">
                المنصة الذكية المتكاملة لحل المشكلات وتوليد الاستراتيجيات بالبرومبتات الاحترافية
              </p>
            </div>
          </div>

          {/* Navigation Controls */}
          <div className="flex items-center gap-2.5">
            <button
              onClick={onShowPricing}
              className="flex items-center gap-1.5 px-3.5 h-10 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-650 hover:from-indigo-700 hover:to-purple-750 text-white text-xs font-bold transition-all shadow-md shadow-indigo-100/50 cursor-pointer"
              title="عرض باقات الاشتراك ومزايا الترقية"
              id="pricing-btn"
            >
              <Sparkles className="h-3.5 w-3.5 fill-white text-white" />
              <span className="hidden xs:inline">باقات الاشتراك ⭐</span>
              <span className="xs:hidden">الاشتراكات ⭐</span>
            </button>

            <button
              onClick={onShowSaved}
              className="relative flex items-center gap-2 px-3 sm:px-4 h-10 rounded-xl bg-gray-50 hover:bg-gray-100 text-gray-700 text-sm font-medium transition-all"
              title="النتائج المحفوظة"
              id="saved-sessions-btn"
            >
              <Save className="h-4 w-4 text-gray-500" />
              <span className="hidden md:inline">أعمالي المحفوظة</span>
              {savedCount > 0 && (
                <span className="absolute -top-1 -right-1 h-5 w-5 bg-indigo-600 text-white rounded-full text-xs flex items-center justify-center font-bold">
                  {savedCount}
                </span>
              )}
            </button>

            <button
              onClick={onShowInfo}
              className="p-2 h-10 w-10 flex items-center justify-center rounded-xl bg-gray-50 hover:bg-gray-100 text-gray-500 hover:text-gray-700 transition-all"
              title="معلومات التطبيق"
              id="info-modal-btn"
            >
              <HelpCircle className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Tab Filters */}
        <div className="flex gap-2 pb-3 overflow-x-auto scrollbar-none" id="category-tabs">
          <button
            onClick={() => setActiveTab("all")}
            className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
              activeTab === "all"
                ? categoryStyles.all.active
                : categoryStyles.all.inactive
            }`}
          >
            الكل
          </button>
          {promptCategories.map((category) => {
            const styles = categoryStyles[category.id] || categoryStyles.all;
            return (
              <button
                key={category.id}
                onClick={() => setActiveTab(category.id)}
                className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                  activeTab === category.id ? styles.active : styles.inactive
                }`}
              >
                {category.label}
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
}
