import React, { useState } from "react";
import { X, Check, HelpCircle, Sparkles, Zap, Award, Flame, BadgeAlert, ArrowUpRight, Coins } from "lucide-react";

interface PricingModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function PricingModal({ isOpen, onClose }: PricingModalProps) {
  const [isYearly, setIsYearly] = useState(false);
  const [currency, setCurrency] = useState<"EGP" | "USD">("EGP");

  if (!isOpen) return null;

  const targetPhoneNumber = "201005892886";

  const handleSubscribe = (planName: string, price: string, selectedCurrency: string) => {
    const duration = isYearly ? "السنوي" : "الشهري";
    const msg = `السلام عليكم ورحمة الله وبركاته،\nأود الاستفسار والاشتراك في باقة: *[ ${planName} - بالاشتراك ${duration} ]* بسعر *[ ${price} ]* لمنصة "مستشارك الشخصي".\n\nيرجى تزويدي بطرق الدفع المتاحة وتفعيل الحساب بالعملة المحددة (${selectedCurrency === "EGP" ? "الجنيه المصري" : "الدولار الأمريكي"}). شكراً لكم!`;
    const whatsappUrl = `https://api.whatsapp.com/send?phone=${targetPhoneNumber}&text=${encodeURIComponent(msg)}`;
    window.open(whatsappUrl, "_blank");
  };

  const plans = [
    {
      name: "الباقة المجانية",
      desc: "لتجربة المنصة والاستفادة من الميزات الأساسية",
      priceUSD: { monthly: "$0", yearly: "$0" },
      priceEGP: { monthly: "0 ج.م", yearly: "0 ج.م" },
      badge: "البداية السريعة",
      badgeColor: "bg-gray-100 text-gray-700",
      buttonText: "أنت مشترك حالياً",
      isPopular: false,
      isFree: true,
      icon: <HelpCircle className="h-6 w-6 text-gray-400" />,
      features: [
        "الوصول إلى الأدوات الاستشارية الأساسية",
        "5 محادثات استشارية مجانية يومياً",
        "توليد نصوص وتقارير استراتيجية أساسية",
        "حفظ حتى 5 أعمال في حسابك المحلي",
        "دعم فني عام عبر البريد الإلكتروني"
      ],
      notIncluded: [
        "توليد الصور بالذكاء الاصطناعي (Imagen 3)",
        "الوصول غير المحدود للمحادثات اليومية",
        "مستشاري النخبة والبرومبتات الحصرية",
        "دعم فني فوري 24/7 عبر الواتساب"
      ]
    },
    {
      name: "الباقة الاحترافية (Pro)",
      desc: "الخيار الأمثل للمحترفين وصناع المحتوى والطلاب",
      priceUSD: { monthly: "$9.99", yearly: "$7.99" },
      priceEGP: { monthly: "499 ج.م", yearly: "399 ج.م" },
      periodSuffix: " / شهر",
      badge: "الأكثر طلباً 🔥",
      badgeColor: "bg-amber-100 text-amber-850 font-bold",
      buttonText: "اشترك الآن عبر واتساب",
      isPopular: true,
      isFree: false,
      icon: <Sparkles className="h-6 w-6 text-indigo-650" />,
      features: [
        "وصول كامل وغير محدود لجميع أدوات المنصة",
        "عدد غير محدود من الاستشارات والمحادثات يومياً",
        "توليد الصور بالذكاء الاصطناعي (Imagen 3) بدون قيود",
        "صانع ومحلل السير الذاتية (CV) الذكي غير المحدود",
        "حفظ عدد لا نهائي من الأعمال والاستشارات لاسترجاعها لاحقاً",
        "دعم فني سريع ومباشر عبر الواتساب 24/7"
      ],
      notIncluded: [
        "جلسات استشارية وتدريبية مباشرة زووم",
        "تحليلات مخصصة وتقارير أداء الشركات"
      ]
    },
    {
      name: "باقة النخبة والأعمال",
      desc: "للشركات ورواد الأعمال والباحثين عن أقصى تميز",
      priceUSD: { monthly: "$29.99", yearly: "$23.99" },
      priceEGP: { monthly: "1499 ج.م", yearly: "1199 ج.م" },
      periodSuffix: " / شهر",
      badge: "الذهبية 👑",
      badgeColor: "bg-indigo-100 text-indigo-800 font-bold",
      buttonText: "اشترك الآن عبر واتساب",
      isPopular: false,
      isFree: false,
      icon: <Award className="h-6 w-6 text-amber-500" />,
      features: [
        "كل مزايا الباقة الاحترافية (Pro)",
        "جلسة زووم تدريبية خاصة شهرياً (ساعة كاملة) مع خبير تقني",
        "تخصيص كامل وحصري للبرومبتات لتناسب عملك أو شركتك",
        "سيرفرات فائقة السرعة مع أولوية قصوى لمعالجة طلبات الذكاء الاصطناعي",
        "تصدير التقارير في صيغ ملفات متعددة ومتقدمة",
        "تحليلات أداء ومستوى متطور من الأمان وحفظ البيانات"
      ],
      notIncluded: []
    }
  ];

  const comparisonRows = [
    { name: "الوصول للأدوات والبرومبتات", free: "أساسي (محدد)", pro: "كامل وغير محدود", premium: "كامل مع تخصيص حصري" },
    { name: "عدد المحادثات اليومية", free: "5 محادثات فقط", pro: "غير محدود", premium: "غير محدود مع سيرفرات فائقة" },
    { name: "توليد الصور بالذكاء الاصطناعي", free: "❌ غير مدعوم", pro: "✅ غير محدود (Imagen 3)", premium: "✅ غير محدود (Imagen 3)" },
    { name: "صانع السيرة الذاتية (CV)", free: "نسخة مبسطة", pro: "✅ نسخة احترافية كاملة", premium: "✅ نسخة احترافية كاملة" },
    { name: "حفظ واسترجاع الجلسات", free: "بحد أقصى 5 جلسات", pro: "✅ غير محدود", premium: "✅ غير محدود" },
    { name: "الدعم الفني والمساندة", free: "بريد إلكتروني (بطيء)", pro: "✅ واتساب مباشر 24/7 (سريع)", premium: "✅ واتساب مخصص + مستشار هاتفي" },
    { name: "جلسات تدريبية وتطوير مباشر", free: "❌ لا تشمل", pro: "❌ لا تشمل", premium: "✅ جلسة زووم مخصصة شهرياً (ساعة)" }
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-sm overflow-y-auto" dir="rtl">
      <div 
        className="bg-white rounded-3xl w-full max-w-5xl shadow-2xl border border-gray-100 my-8 overflow-hidden relative transform transition-all scale-100 flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-indigo-900 via-indigo-950 to-purple-950 p-8 text-white relative text-center">
          <button 
            onClick={onClose}
            className="absolute top-5 left-5 p-2 rounded-full bg-white/10 hover:bg-white/20 transition-all text-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
          
          <div className="max-w-2xl mx-auto space-y-3">
            <span className="px-3 py-1 bg-indigo-500/30 text-indigo-300 rounded-full text-xs font-bold tracking-wide uppercase inline-flex items-center gap-1.5 font-sans">
              <Zap className="h-3.5 w-3.5 fill-indigo-300 text-indigo-300" /> خطط الاشتراك ومزايا الترقيات
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold font-sans leading-tight">
              اختر الباقة المثالية وضاعف إنتاجيتك وأرباحك 🚀
            </h2>
            <p className="text-xs sm:text-sm text-indigo-200/90 leading-relaxed font-sans max-w-lg mx-auto font-bold">
              قارن بين مزايا النسخة المجانية والنسخ المدفوعة، مع دعم كامل للدفع بالجنيه المصري والدولار الأمريكي.
            </p>

            {/* Currency Selector & Monthly/Yearly Toggle Controls */}
            <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-6 bg-white/5 p-4 rounded-2xl border border-white/15 max-w-xl mx-auto mt-2">
              {/* Currency Select */}
              <div className="flex items-center gap-2.5">
                <span className="text-xs font-bold text-indigo-200 flex items-center gap-1 font-sans">
                  <Coins className="h-3.5 w-3.5 text-amber-400" /> عملة العرض والدفع:
                </span>
                <div className="bg-black/30 p-1 rounded-xl flex items-center gap-1 border border-white/5">
                  <button
                    type="button"
                    onClick={() => setCurrency("EGP")}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      currency === "EGP" 
                        ? "bg-indigo-600 text-white shadow" 
                        : "text-indigo-200 hover:text-white hover:bg-white/5"
                    }`}
                  >
                    🇪🇬 الجنيه المصري
                  </button>
                  <button
                    type="button"
                    onClick={() => setCurrency("USD")}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      currency === "USD" 
                        ? "bg-indigo-600 text-white shadow" 
                        : "text-indigo-200 hover:text-white hover:bg-white/5"
                    }`}
                  >
                    🇺🇸 الدولار (USD)
                  </button>
                </div>
              </div>

              {/* Monthly / Yearly Toggle */}
              <div className="flex items-center gap-3 border-r sm:border-r border-white/10 pr-0 sm:pr-6">
                <span className={`text-xs font-bold transition-all ${!isYearly ? "text-white" : "text-indigo-300"}`}>شهرياً</span>
                <button 
                  type="button"
                  onClick={() => setIsYearly(!isYearly)}
                  className="w-12 h-6 bg-indigo-600 rounded-full p-0.5 transition-all duration-300 focus:outline-none flex items-center cursor-pointer"
                >
                  <div className={`w-5 h-5 bg-white rounded-full shadow-md transform transition-all duration-300 ${isYearly ? "translate-x-6" : "translate-x-0"}`}></div>
                </button>
                <span className={`text-xs font-bold transition-all flex items-center gap-1.5 ${isYearly ? "text-white" : "text-indigo-300"}`}>
                  سنوياً 
                  <span className="bg-emerald-500 text-white text-[9px] px-1.5 py-0.5 rounded-full font-bold animate-pulse">وفر 20% 🎉</span>
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="p-6 sm:p-8 overflow-y-auto max-h-[70vh] space-y-10">
          
          {/* Plan Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {plans.map((plan, index) => {
              // Extract pricing details
              const priceObj = currency === "EGP" ? plan.priceEGP : plan.priceUSD;
              const price = isYearly ? priceObj.yearly : priceObj.monthly;
              const isPro = plan.isPopular;
              
              return (
                <div 
                  key={index}
                  className={`rounded-2xl p-6 relative flex flex-col transition-all duration-300 ${
                    isPro 
                      ? "border-2 border-indigo-600 bg-indigo-50/10 shadow-lg shadow-indigo-150/30 scale-102" 
                      : "border border-gray-200 bg-white"
                  }`}
                >
                  {/* Plan Badge */}
                  <span className={`absolute top-4 left-4 px-3 py-1 rounded-full text-[10px] font-bold ${plan.badgeColor}`}>
                    {plan.badge}
                  </span>

                  {/* Icon & Title */}
                  <div className="flex items-center gap-3 mb-4">
                    <div className={`p-2.5 rounded-xl ${isPro ? "bg-indigo-100 text-indigo-700" : "bg-gray-100 text-gray-500"}`}>
                      {plan.icon}
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-gray-900 font-sans">{plan.name}</h3>
                      <p className="text-[11px] text-gray-500 mt-0.5 leading-relaxed font-sans">{plan.desc}</p>
                    </div>
                  </div>

                  {/* Price Area */}
                  <div className="my-5 flex items-baseline gap-1 bg-gray-50 p-4 rounded-xl">
                    <span className="text-2xl sm:text-3xl font-extrabold text-gray-900 font-sans tracking-tight">{price}</span>
                    {plan.periodSuffix && (
                      <span className="text-xs text-gray-500 font-sans font-bold">{plan.periodSuffix}</span>
                    )}
                    {isYearly && !plan.isFree && (
                      <span className="text-[10px] text-emerald-600 font-bold mr-auto bg-emerald-50 px-2 py-0.5 rounded-md">خصم سنوي</span>
                    )}
                  </div>

                  {/* Features List */}
                  <div className="space-y-3.5 flex-1 mb-6">
                    <span className="text-xs font-bold text-gray-700 block font-sans">المزايا المشمولة:</span>
                    <ul className="space-y-2.5">
                      {plan.features.map((feature, fIdx) => (
                        <li key={fIdx} className="flex items-start gap-2 text-xs font-semibold text-gray-700 leading-relaxed font-sans">
                          <Check className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                          <span>{feature}</span>
                        </li>
                      ))}
                      {plan.notIncluded.map((feature, fIdx) => (
                        <li key={fIdx} className="flex items-start gap-2 text-xs font-semibold text-gray-400 leading-relaxed font-sans line-through opacity-75">
                          <X className="h-4 w-4 text-gray-300 shrink-0 mt-0.5" />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Action Button */}
                  <button
                    onClick={() => {
                      if (plan.isFree) return;
                      handleSubscribe(plan.name, price, currency);
                    }}
                    disabled={plan.isFree}
                    className={`w-full py-3 px-4 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                      plan.isFree 
                        ? "bg-gray-100 text-gray-400 cursor-not-allowed" 
                        : isPro
                          ? "bg-indigo-650 hover:bg-indigo-750 text-white shadow-md shadow-indigo-100"
                          : "bg-gray-900 hover:bg-gray-800 text-white"
                    }`}
                  >
                    <span>{plan.buttonText}</span>
                    {!plan.isFree && <ArrowUpRight className="h-4 w-4" />}
                  </button>
                </div>
              );
            })}
          </div>

          {/* Pricing Explanatory Banner for user's goal */}
          <div className="bg-indigo-50 border border-indigo-100 rounded-2xl p-5 flex flex-col sm:flex-row items-center gap-4">
            <div className="p-3 bg-indigo-600 text-white rounded-2xl shrink-0">
              <Flame className="h-6 w-6" />
            </div>
            <div className="space-y-1 text-center sm:text-right">
              <h4 className="text-xs font-bold text-indigo-900 font-sans">💡 فكرة ذكية لبدء تحقيق أرباح فورا كطالب أو رائد أعمال:</h4>
              <p className="text-[11px] text-indigo-700 leading-relaxed font-sans">
                يمكنك استخدام هذه المنصة والبرومبتات الذكية المتاحة بها لتقديم خدمات مدفوعة لعملائك أو لأصدقائك أو لأصحاب المحلات التجارية المحلية (مثل: كتابة خطط تسويق، كتابة محتوى إعلاني، تصميم وتجهيز سير ذاتية CVs احترافية، أو توليد صور ومنشورات جذابة). قم بترقية حسابك إلى الباقة الاحترافية وحقق دخلاً ممتازاً مقابل هذه الخدمات!
              </p>
            </div>
          </div>

          {/* Detailed Comparison Table */}
          <div className="space-y-4">
            <h3 className="text-base font-bold text-gray-900 font-sans flex items-center gap-2">
              📊 مقارنة تفصيلية بين النسخة المجانية والمدفوعة
            </h3>
            <div className="border border-gray-100 rounded-2xl overflow-hidden bg-white shadow-sm overflow-x-auto">
              <table className="w-full text-right border-collapse min-w-[600px]">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100">
                    <th className="p-4 text-xs font-bold text-gray-700 font-sans w-2/5">الميزة / الأداة</th>
                    <th className="p-4 text-xs font-bold text-gray-500 font-sans text-center">النسخة المجانية</th>
                    <th className="p-4 text-xs font-bold text-indigo-700 font-sans text-center">باقة Pro الاحترافية</th>
                    <th className="p-4 text-xs font-bold text-amber-700 font-sans text-center">باقة النخبة والأعمال</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {comparisonRows.map((row, idx) => (
                    <tr key={idx} className="hover:bg-gray-50/50 transition-colors">
                      <td className="p-4 text-xs font-bold text-gray-800 font-sans">{row.name}</td>
                      <td className="p-4 text-xs text-gray-500 text-center font-semibold font-sans">{row.free}</td>
                      <td className="p-4 text-xs text-indigo-800 text-center font-bold font-sans">{row.pro}</td>
                      <td className="p-4 text-xs text-amber-800 text-center font-bold font-sans">{row.premium}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Payment Note Footer */}
          <div className="border-t border-gray-100 pt-6 text-center text-gray-400 space-y-1 text-[11px] font-sans">
            <p>🔒 جميع المعاملات تتم يدوياً وتأكيدها عبر الواتساب لضمان أقصى حماية وسهولة لكافة وسائل الدفع المحلية والدولية (فودافون كاش، إنستا باي، محافظ إلكترونية، بطاقات ائتمانية).</p>
            <p>تطبق شروط الاستخدام وسياسة الخصوصية لمنصة مستشارك الشخصي © 2026</p>
          </div>

        </div>
      </div>
    </div>
  );
}
