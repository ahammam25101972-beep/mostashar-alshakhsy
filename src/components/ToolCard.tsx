import React from "react";
import * as Icons from "lucide-react";
import { PromptTool } from "../promptsData";

interface ToolCardProps {
  key?: string | number;
  tool: PromptTool;
  onSelectInteractive: (tool: PromptTool) => void;
  onSelectQuick: (tool: PromptTool) => void;
}

export default function ToolCard({ tool, onSelectInteractive, onSelectQuick }: ToolCardProps) {
  // Dynamically resolve lucide icon or fallback to Sparkles
  const IconComponent = (Icons as any)[tool.icon] || Icons.Sparkles;

  // Category specific coloring
  const badgeColors = {
    marketing: "bg-indigo-50 text-indigo-700 border-indigo-100",
    writing: "bg-emerald-50 text-emerald-700 border-emerald-100",
    design: "bg-purple-50 text-purple-700 border-purple-100",
    languages: "bg-blue-50 text-blue-700 border-blue-100",
    luxury: "bg-amber-50 text-amber-700 border-amber-100",
    "other-prompts": "bg-teal-50 text-teal-700 border-teal-100",
  }[tool.category] || "bg-indigo-50 text-indigo-700 border-indigo-100";

  const primaryBtnColors = {
    marketing: "bg-indigo-600 hover:bg-indigo-700 focus:ring-indigo-500",
    writing: "bg-emerald-600 hover:bg-emerald-700 focus:ring-emerald-500",
    design: "bg-purple-600 hover:bg-purple-700 focus:ring-purple-500",
    languages: "bg-blue-600 hover:bg-blue-700 focus:ring-blue-500",
    luxury: "bg-amber-600 hover:bg-amber-700 focus:ring-amber-500",
    "other-prompts": "bg-teal-600 hover:bg-teal-700 focus:ring-teal-500",
  }[tool.category] || "bg-indigo-600 hover:bg-indigo-700 focus:ring-indigo-500";

  return (
    <div
      className="flex flex-col h-full bg-white rounded-2xl border border-gray-100 p-6 shadow-sm hover:shadow-xl hover:border-gray-200 transition-all group duration-300"
      id={`tool-card-${tool.id}`}
    >
      {/* Header Info */}
      <div className="flex justify-between items-start gap-3 mb-4">
        <div className={`p-3 rounded-2xl ${badgeColors} border shadow-inner`}>
          <IconComponent className="h-6 w-6" />
        </div>
        <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full border ${badgeColors}`}>
          {tool.categoryAr}
        </span>
      </div>

      {/* Title & Description */}
      <div className="flex-1">
        <h3 className="text-lg font-bold text-gray-900 group-hover:text-indigo-600 transition-colors font-sans mb-2">
          {tool.title}
        </h3>
        <p className="text-gray-500 text-xs leading-relaxed font-sans line-clamp-3">
          {tool.description}
        </p>
      </div>

      {/* Custom Action Buttons */}
      <div className="mt-6 pt-4 border-t border-gray-50 flex flex-col gap-2">
        <button
          onClick={() => onSelectInteractive(tool)}
          className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold text-white shadow-md shadow-indigo-100/50 flex items-center justify-center gap-2 cursor-pointer transition-all ${primaryBtnColors}`}
          id={`interactive-btn-${tool.id}`}
        >
          <Icons.MessageSquare className="h-4 w-4" />
          جلسة استشارية تفاعلية (موصى بها)
        </button>

        <button
          onClick={() => onSelectQuick(tool)}
          className="w-full py-2 px-4 rounded-xl text-xs font-semibold text-gray-700 bg-gray-50 hover:bg-gray-100 hover:text-gray-900 flex items-center justify-center gap-2 cursor-pointer transition-all border border-gray-100"
          id={`quick-btn-${tool.id}`}
        >
          <Icons.Zap className="h-3.5 w-3.5" />
          توليد فوري سريع
        </button>
      </div>
    </div>
  );
}
