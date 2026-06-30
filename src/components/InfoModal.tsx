import { X, BookOpen, AlertCircle, HelpCircle, CheckCircle2 } from "lucide-react";

interface InfoModalProps {
  onClose: () => void;
}

export default function InfoModal({ onClose }: InfoModalProps) {
  return (
    <div className="fixed inset-0 bg-gray-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200" id="info-modal-popup">
      <div className="bg-white w-full max-w-2xl rounded-2xl flex flex-col shadow-2xl overflow-hidden border border-gray-100 animate-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="px-6 py-5 border-b border-gray-100 flex justify-between items-center bg-indigo-50/20">
          <div className="flex items-center gap-2 text-indigo-600">
            <HelpCircle className="h-5 w-5" />
            <h2 className="text-base font-bold text-gray-900 font-sans">
              حول منصة مستشارك الشخصي الرقمية
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-all cursor-pointer"
            id="close-info-modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6 overflow-y-auto max-h-[70vh] text-right font-sans">
          
          <div className="space-y-2">
            <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-indigo-600 animate-pulse" />
              أقسام ورش العمل الذكية المضمنة:
            </h3>
            <p className="text-xs text-gray-500 leading-relaxed">
              تمت برمجة وهندسة كافة الأدوات والنماذج المتعددة الوظائف بدقة متناهية لتغطية 3 ورش عمل تفاعلية رئيسية تلبي كافة احتياجات مشاريعك التجارية والريادية:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
              <div className="p-3 rounded-xl bg-indigo-50/50 border border-indigo-100">
                <span className="text-xs font-bold text-indigo-700 block mb-1">ورشة التسويق الرقمي</span>
                <span className="text-[10px] text-gray-500 block">استخدام الذكاء الاصطناعي كمساعد شخصي لإعداد خطط مبيعات وحملات نمو متكاملة (20 نموذج استراتيجي).</span>
              </div>
              <div className="p-3 rounded-xl bg-emerald-50/50 border border-emerald-100">
                <span className="text-xs font-bold text-emerald-700 block mb-1">ورشة صناعة وتحرير المحتوى</span>
                <span className="text-[10px] text-gray-500 block">صياغة السيناريوهات الإعلانية، المنشورات التفاعلية، ورسائل التسويق المباشر (20 نموذج إبداعي).</span>
              </div>
              <div className="p-3 rounded-xl bg-purple-50/50 border border-purple-100">
                <span className="text-xs font-bold text-purple-700 block mb-1">المساعد الإبداعي والتصميم</span>
                <span className="text-[10px] text-gray-500 block">تنسيق وتحديد لوحات الألوان، الخطوط، صياغة بريف التصميم والأدلة الفنية للهويات (14 نموذج فني).</span>
              </div>
            </div>
          </div>

          <div className="space-y-2 border-t border-gray-100 pt-4">
            <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2">
              <AlertCircle className="h-4 w-4 text-indigo-600" />
              آلية العمل والتشخيص الذكي:
            </h3>
            <p className="text-xs text-gray-500 leading-relaxed">
              لتوفير أعلى مستويات الجودة الممكنة لمخرجاتك، قمنا بدعم وضعين للتوليد:
            </p>
            <ul className="space-y-2 text-xs text-gray-600 mt-2">
              <li className="flex gap-2 items-start">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 mt-0.5 shrink-0" />
                <div>
                  <strong>الوضع الاستشاري التفاعلي (موصى به):</strong> يتقمص الذكاء الاصطناعي دور المستشار المحترف، ويبدأ بطرح أسئلة استراتيجية مخصصة عليك واحداً تلو الآخر لتشخيص وضع مشروعك وعملائك بشكل حقيقي، وعند اكتمال تفاصيلك، يصيغ لك مخرجات متناهية الدقة والاحترافية.
                </div>
              </li>
              <li className="flex gap-2 items-start">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 mt-0.5 shrink-0" />
                <div>
                  <strong>الوضع الفوري السريع:</strong> مخصص للحالات المستعجلة، حيث تملأ استمارة سريعة للمعلومات الأساسية لنقوم بصياغة الاستراتيجية والمخرجات في ثوانٍ معدودة.
                </div>
              </li>
            </ul>
          </div>

          <div className="p-4 rounded-xl bg-gray-50 text-[10px] text-gray-400 text-center leading-relaxed">
            تم التطوير والصياغة الهندسية تماشياً مع معايير جودة الأعمال الاستراتيجية الحديثة. جميع أعمالك المحفوظة يتم تخزينها بأمان وسرية تامة على متصفحك بشكل محلي.
          </div>
        </div>
      </div>
    </div>
  );
}
