import React, { useState } from "react";
import { X, Send, MessageSquare, Star, MessageCircle, AlertCircle, Lightbulb, User } from "lucide-react";

interface FeedbackWhatsAppModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function FeedbackWhatsAppModal({ isOpen, onClose }: FeedbackWhatsAppModalProps) {
  const [name, setName] = useState("");
  const [feedbackType, setFeedbackType] = useState("suggestion");
  const [comment, setComment] = useState("");
  const [rating, setRating] = useState<number>(5);

  if (!isOpen) return null;

  const handleSendWhatsApp = (e: React.FormEvent) => {
    e.preventDefault();

    if (!comment.trim()) {
      alert("الرجاء كتابة تعليقاتك أو أفكارك قبل الإرسال.");
      return;
    }

    const typeLabels: Record<string, string> = {
      suggestion: "💡 اقتراح ميزة جديدة أو فكرة تطويرية",
      bug: "🐞 إبلاغ عن مشكلة تقنية أو خطأ في المنصة",
      rating: "⭐ تقييم عام ورأي انطباعي",
      other: "💬 استفسار أو تعليق عام"
    };

    // Construct the formatted message
    const greeting = "السلام عليكم ورحمة الله وبركاته،\nأود مشاركة رأيي ومقترحاتي لتطوير منصة \"مستشارك الشخصي\":\n\n";
    const namePart = name.trim() ? `👤 الاسم: ${name.trim()}\n` : `👤 الاسم: زائر كريم\n`;
    const typePart = `📌 نوع المشاركة: ${typeLabels[feedbackType] || feedbackType}\n`;
    const ratingPart = feedbackType === "rating" ? `⭐ التقييم: ${"★".repeat(rating)}${"☆".repeat(5 - rating)}\n` : "";
    const commentPart = `✍️ التفاصيل والأفكار:\n${comment.trim()}\n\n`;
    const footer = "شكراً لكم على هذه المنصة الرائعة وأتمنى لكم مزيداً من التوفيق والنجاح! 🚀";

    const fullMessage = `${greeting}${namePart}${typePart}${ratingPart}${commentPart}${footer}`;
    
    // WhatsApp Send Link with specified target phone number
    const targetPhoneNumber = "201005892886";
    const whatsappUrl = `https://api.whatsapp.com/send?phone=${targetPhoneNumber}&text=${encodeURIComponent(fullMessage)}`;
    
    // Open in a new tab
    window.open(whatsappUrl, "_blank");
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-sm animate-fade-in" dir="rtl">
      <div 
        className="bg-white rounded-3xl w-full max-w-lg shadow-2xl border border-gray-100 overflow-hidden relative transform transition-all scale-100 flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header decoration pattern */}
        <div className="bg-gradient-to-r from-emerald-500 to-teal-600 p-6 text-white relative">
          <button 
            onClick={onClose}
            className="absolute top-4 left-4 p-2 rounded-full bg-white/15 hover:bg-white/25 transition-colors text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
          <div className="flex items-center gap-3.5">
            <div className="p-3 bg-white/20 rounded-2xl">
              <MessageSquare className="h-6 w-6 text-white" />
            </div>
            <div>
              <h3 className="text-lg font-bold font-sans">شاركنا تعليقاتك وأفكارك 💡</h3>
              <p className="text-xs text-white/80 mt-1 font-sans">أرسل رأيك واقتراحاتك مباشرة إلى فريق العمل عبر الوتساب لتطوير المنصة</p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSendWhatsApp} className="p-6 space-y-5 overflow-y-auto max-h-[75vh]">
          {/* Name input */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-gray-700 block font-sans">الاسم (اختياري)</label>
            <div className="relative">
              <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none text-gray-400">
                <User className="h-4 w-4" />
              </div>
              <input
                type="text"
                placeholder="مثال: أحمد محمد"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full pr-10 pl-4 py-2.5 border border-gray-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 bg-gray-50/50"
              />
            </div>
          </div>

          {/* Feedback Type */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-gray-700 block font-sans">نوع المشاركة</label>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setFeedbackType("suggestion")}
                className={`p-3 rounded-xl border text-right text-xs transition-all flex items-center gap-2 font-sans font-bold cursor-pointer ${
                  feedbackType === "suggestion"
                    ? "border-emerald-500 bg-emerald-50/30 text-emerald-800 ring-1 ring-emerald-500"
                    : "border-gray-200 hover:border-gray-300 text-gray-600 bg-white"
                }`}
              >
                <Lightbulb className="h-4 w-4 text-amber-500 shrink-0" />
                اقتراح ميزة أو فكرة
              </button>
              <button
                type="button"
                onClick={() => setFeedbackType("bug")}
                className={`p-3 rounded-xl border text-right text-xs transition-all flex items-center gap-2 font-sans font-bold cursor-pointer ${
                  feedbackType === "bug"
                    ? "border-emerald-500 bg-emerald-50/30 text-emerald-800 ring-1 ring-emerald-500"
                    : "border-gray-200 hover:border-gray-300 text-gray-600 bg-white"
                }`}
              >
                <AlertCircle className="h-4 w-4 text-red-500 shrink-0" />
                إبلاغ عن مشكلة
              </button>
              <button
                type="button"
                onClick={() => setFeedbackType("rating")}
                className={`p-3 rounded-xl border text-right text-xs transition-all flex items-center gap-2 font-sans font-bold cursor-pointer ${
                  feedbackType === "rating"
                    ? "border-emerald-500 bg-emerald-50/30 text-emerald-800 ring-1 ring-emerald-500"
                    : "border-gray-200 hover:border-gray-300 text-gray-600 bg-white"
                }`}
              >
                <Star className="h-4 w-4 text-yellow-500 shrink-0" />
                تقييم عام ورأي
              </button>
              <button
                type="button"
                onClick={() => setFeedbackType("other")}
                className={`p-3 rounded-xl border text-right text-xs transition-all flex items-center gap-2 font-sans font-bold cursor-pointer ${
                  feedbackType === "other"
                    ? "border-emerald-500 bg-emerald-50/30 text-emerald-800 ring-1 ring-emerald-500"
                    : "border-gray-200 hover:border-gray-300 text-gray-600 bg-white"
                }`}
              >
                <MessageCircle className="h-4 w-4 text-blue-500 shrink-0" />
                استفسار أو تعليق
              </button>
            </div>
          </div>

          {/* Rating Stars (only shown if type is rating) */}
          {feedbackType === "rating" && (
            <div className="space-y-2 bg-yellow-50/30 border border-yellow-100/50 p-4 rounded-xl text-center">
              <span className="text-xs font-bold text-gray-700 block font-sans mb-1">ما هو تقييمك العام للمنصة؟</span>
              <div className="flex justify-center gap-1.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className="p-1 hover:scale-110 transition-transform cursor-pointer"
                  >
                    <Star 
                      className={`h-7 w-7 ${
                        star <= rating ? "fill-yellow-400 text-yellow-400" : "text-gray-300"
                      }`} 
                    />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Text Area for Comment */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-gray-700 block font-sans">
              اكتب تعليقاتك، مقترحاتك أو المشكلة بالتفصيل
            </label>
            <textarea
              required
              rows={4}
              placeholder="اكتب أفكارك الإبداعية هنا... رأيك يساعدنا على الارتقاء بالمنصة لتلبي احتياجاتك الاحترافية تماماً."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className="w-full p-3.5 border border-gray-200 rounded-xl text-xs font-sans focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 bg-gray-50/50 resize-none leading-relaxed placeholder:text-gray-400"
            />
          </div>

          {/* Note */}
          <div className="bg-emerald-50/30 border border-emerald-100 rounded-xl p-3 text-[10.5px] text-emerald-800 leading-relaxed font-sans">
            📌 <strong>كيف تعمل هذه الميزة؟</strong> عند النقر على إرسال، سيتم فتح تطبيق الوتساب تلقائياً وتجهيز رسالتك المنسقة والاحترافية لتُرسل مباشرة إلى رقم إدارة المنصة (01005892886).
          </div>

          {/* Actions */}
          <div className="flex items-center gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 border border-gray-200 rounded-xl text-xs font-bold text-gray-500 hover:bg-gray-50 transition-colors cursor-pointer text-center font-sans"
            >
              إلغاء
            </button>
            <button
              type="submit"
              className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-emerald-100 flex items-center justify-center gap-2 cursor-pointer font-sans"
            >
              <Send className="h-4 w-4" />
              إرسال عبر واتساب 💬
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
