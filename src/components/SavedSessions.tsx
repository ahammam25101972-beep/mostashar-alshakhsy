import { useState } from "react";
import { X, Clipboard, Trash2, Calendar, FileText, Check } from "lucide-react";
import { exportToWord } from "../utils/wordExport";

export interface SavedItem {
  id: string;
  title: string;
  content: string;
  toolId: string;
  timestamp: string;
}

interface SavedSessionsProps {
  items: SavedItem[];
  onClose: () => void;
  onDeleteItem: (id: string) => void;
}

export default function SavedSessions({ items, onClose, onDeleteItem }: SavedSessionsProps) {
  const [selectedItem, setSelectedItem] = useState<SavedItem | null>(
    items.length > 0 ? items[0] : null
  );
  const [copyId, setCopyId] = useState<string | null>(null);

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopyId(id);
    setTimeout(() => setCopyId(null), 2000);
  };

  const handleDelete = (id: string) => {
    onDeleteItem(id);
    if (selectedItem?.id === id) {
      const remaining = items.filter((item) => item.id !== id);
      setSelectedItem(remaining.length > 0 ? remaining[0] : null);
    }
  };

  return (
    <div className="fixed inset-0 bg-gray-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200" id="saved-sessions-modal">
      <div className="bg-white w-full max-w-5xl h-[85vh] rounded-2xl flex flex-col shadow-2xl overflow-hidden border border-gray-100">
        
        {/* Header */}
        <div className="px-6 py-5 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
          <div className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-indigo-600" />
            <h2 className="text-lg font-bold text-gray-900 font-sans">
              أعمالي الاستراتيجية المحفوظة
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-all cursor-pointer"
            id="close-saved-sessions"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content Body */}
        {items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-12 text-center">
            <div className="h-16 w-16 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-600 mb-4">
              <FileText className="h-8 w-8" />
            </div>
            <h3 className="text-sm font-bold text-gray-700 font-sans">
              لا توجد أعمال محفوظة بعد
            </h3>
            <p className="text-xs text-gray-400 font-sans mt-1 max-w-xs">
              ابدأ تشغيل أي مستشار تسويق أو تصميم واحفظ المخرجات من داخل الجلسة لتظهر لك هنا في أي وقت لاحقاً.
            </p>
          </div>
        ) : (
          <div className="flex-1 flex overflow-hidden min-h-0">
            {/* Sidebar list */}
            <div className="w-80 border-l border-gray-100 overflow-y-auto bg-gray-50/50">
              <div className="p-4 space-y-2">
                {items.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setSelectedItem(item)}
                    className={`w-full text-right p-3.5 rounded-xl border transition-all text-xs font-sans block cursor-pointer ${
                      selectedItem?.id === item.id
                        ? "bg-white border-indigo-200 shadow-sm ring-1 ring-indigo-500/10 text-gray-900"
                        : "bg-transparent border-transparent hover:bg-white text-gray-600 hover:text-gray-900"
                    }`}
                  >
                    <div className="font-bold mb-1 truncate">{item.title}</div>
                    <div className="flex items-center gap-1.5 text-[10px] text-gray-400">
                      <Calendar className="h-3 w-3" />
                      {new Date(item.timestamp).toLocaleString("ar-EG", {
                        dateStyle: "short",
                        timeStyle: "short",
                      })}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Preview Document Area */}
            <div className="flex-1 flex flex-col overflow-hidden">
              {selectedItem ? (
                <div className="flex-1 flex flex-col overflow-hidden">
                  {/* Actions Header */}
                  <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-white shrink-0">
                    <div>
                      <h4 className="font-bold text-gray-900 text-sm">{selectedItem.title}</h4>
                      <p className="text-[10px] text-gray-400 mt-0.5">
                        تم الحفظ في: {new Date(selectedItem.timestamp).toLocaleString("ar-EG")}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleCopy(selectedItem.content, selectedItem.id)}
                        className="px-3 py-1.5 text-xs font-bold rounded-lg border border-gray-200 hover:bg-gray-50 text-gray-600 flex items-center gap-1.5 transition-all"
                        id="copy-saved-doc-btn"
                      >
                        {copyId === selectedItem.id ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-emerald-600" />
                            تم النسخ!
                          </>
                        ) : (
                          <>
                            <Clipboard className="h-3.5 w-3.5" />
                            نسخ النص كاملاً
                          </>
                        )}
                      </button>
                      <button
                        onClick={() => exportToWord(selectedItem.content, selectedItem.title)}
                        className="px-3 py-1.5 text-xs font-bold rounded-lg border border-emerald-150 bg-emerald-50/50 hover:bg-emerald-50 text-emerald-600 flex items-center gap-1.5 transition-all"
                        id="export-saved-doc-btn"
                      >
                        <FileText className="h-3.5 w-3.5" />
                        تصدير ملف Word
                      </button>
                      <button
                        onClick={() => handleDelete(selectedItem.id)}
                        className="px-3 py-1.5 text-xs font-bold rounded-lg border border-red-100 hover:bg-red-50 text-red-600 flex items-center gap-1.5 transition-all"
                        id="delete-saved-doc-btn"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        حذف
                      </button>
                    </div>
                  </div>

                  {/* Document Scroller */}
                  <div className="flex-1 overflow-y-auto p-6 bg-white">
                    <div className="prose max-w-none text-gray-800 font-sans leading-relaxed whitespace-pre-wrap text-sm bg-gray-50/30 p-6 rounded-2xl border border-gray-100">
                      {selectedItem.content}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex-1 flex items-center justify-center p-8 text-gray-400 text-xs">
                  اختر أحد المستندات المحفوظة من الجانب الأيمن لاستعراضها.
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
