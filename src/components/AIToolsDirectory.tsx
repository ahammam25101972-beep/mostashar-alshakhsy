import { useState } from "react";
import { Search, ExternalLink, Globe, Check, FileText } from "lucide-react";
import { aiToolsList, aiToolsCategories, AITool } from "../aiToolsData";

export default function AIToolsDirectory() {
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");

  // Category specific color maps
  const getCategoryBadgeStyle = (catId: string) => {
    switch (catId) {
      case "chat":
        return "bg-indigo-50 text-indigo-700 border-indigo-100";
      case "languages":
        return "bg-teal-50 text-teal-700 border-teal-100";
      case "design":
        return "bg-purple-50 text-purple-700 border-purple-100";
      case "video":
        return "bg-rose-50 text-rose-700 border-rose-100";
      case "audio":
        return "bg-amber-50 text-amber-700 border-amber-100";
      case "productivity":
        return "bg-emerald-50 text-emerald-700 border-emerald-100";
      case "marketing":
        return "bg-blue-50 text-blue-700 border-blue-100";
      case "research":
        return "bg-orange-50 text-research-700 border-orange-100";
      case "dev":
        return "bg-pink-50 text-pink-700 border-pink-100";
      default:
        return "bg-gray-50 text-gray-700 border-gray-100";
    }
  };

  // Filter tools based on category and search
  const filteredTools = aiToolsList.filter((tool) => {
    const matchesCategory = activeCategory === "all" || tool.category === activeCategory;
    const matchesSearch =
      !searchQuery.trim() ||
      tool.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tool.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tool.features.some((f) => f.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="space-y-8 animate-fade-in" id="ai-tools-directory-view">
      
      {/* Intro and Search Panel */}
      <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h3 className="text-lg font-bold text-gray-900 font-sans">
              دليل وموسوعة أدوات الذكاء الاصطناعي الشاملة 2026
            </h3>
            <p className="text-xs text-gray-500 font-sans mt-0.5">
              مكتبة متكاملة تضم 96 أداة مصنفة ومرتبة مباشرة من &quot;دليل أدوات ذكاء اصطناعي 2026 المرفق&quot;
            </p>
          </div>

          {/* Quick Search */}
          <div className="relative w-full sm:w-72" id="tools-search-container">
            <div className="absolute inset-y-0 right-3.5 flex items-center pointer-events-none text-gray-400">
              <Search className="h-4 w-4" />
            </div>
            <input
              type="text"
              placeholder="ابحث عن أداة بالاسم أو الميزة... (مثال: ChatGPT, Suno, Canva)"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pr-10 pl-4 py-2.5 border border-gray-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-gray-50/50"
            />
          </div>
        </div>

        {/* Category filtering tab bar */}
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none border-t border-gray-50 pt-4" id="ai-tools-categories-tabs">
          {aiToolsCategories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                activeCategory === cat.id
                  ? "bg-gray-900 text-white shadow-md shadow-gray-200"
                  : "bg-gray-50 text-gray-600 hover:bg-gray-100"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Directory Grid */}
      <div className="space-y-4">
        <h4 className="text-sm font-bold text-gray-800 px-1 font-sans">
          الأدوات المكتشفة ({filteredTools.length})
        </h4>

        {filteredTools.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-3xl border border-gray-100 shadow-sm max-w-md mx-auto space-y-4">
            <div className="h-14 w-16 bg-gray-50 text-gray-400 rounded-2xl flex items-center justify-center mx-auto">
              <Globe className="h-7 w-7" />
            </div>
            <div>
              <h5 className="text-sm font-bold text-gray-700">لم نعثر على أدوات تطابق بحثك</h5>
              <p className="text-xs text-gray-400 mt-1 max-w-xs mx-auto leading-relaxed">
                جرب البحث بكلمات أخرى أو اختر فئة مختلفة من شريط التصفح العلوي.
              </p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" id="ai-tools-list-grid">
            {filteredTools.map((tool) => {
              const badgeStyle = getCategoryBadgeStyle(tool.category);
              const catName = aiToolsCategories.find((c) => c.id === tool.category)?.label;
              
              return (
                <div
                  key={tool.id}
                  className="bg-white rounded-3xl border border-gray-100 p-6 flex flex-col justify-between hover:shadow-md transition-all hover:border-gray-200 shadow-sm"
                >
                  <div className="space-y-4">
                    {/* Card Header */}
                    <div className="flex justify-between items-center">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${badgeStyle} font-sans`}>
                        {catName}
                      </span>
                    </div>

                    <div className="space-y-1.5">
                      <h4 className="text-base font-extrabold text-gray-900 font-sans tracking-tight">
                        {tool.name}
                      </h4>
                      <p className="text-xs text-gray-500 leading-relaxed font-sans min-h-[50px]">
                        {tool.description}
                      </p>
                    </div>

                    {/* Features checklist */}
                    <div className="space-y-2 border-t border-gray-50 pt-3">
                      <h5 className="text-[11px] font-bold text-gray-400 font-sans">أبرز المزايا والخصائص:</h5>
                      <ul className="space-y-1.5">
                        {tool.features.map((feature, idx) => (
                          <li key={idx} className="flex items-start gap-1.5 text-xs text-gray-600 leading-relaxed">
                            <Check className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                            <span className="font-sans font-medium">{feature}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Visit action button */}
                  <div className="pt-6 border-t border-gray-50 mt-6">
                    <a
                      href={tool.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full py-2.5 px-4 rounded-xl bg-gray-50 hover:bg-gray-100 text-gray-700 font-bold text-xs flex items-center justify-center gap-1.5 transition-all border border-gray-200 cursor-pointer"
                    >
                      زيارة وتجربة الأداة
                      <ExternalLink className="h-3.5 w-3.5 text-gray-500" />
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

    </div>
  );
}
