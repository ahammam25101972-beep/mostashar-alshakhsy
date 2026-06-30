/**
 * Utility to convert Markdown text to a well-formatted Microsoft Word (.doc) file
 * with perfect RTL support, font styling, and Arabic translation layout.
 */

export const convertMarkdownToHtml = (text: string): string => {
  if (!text) return "";
  const lines = text.split("\n");
  let inList = false;
  let html = "";

  lines.forEach((line) => {
    const trimmed = line.trim();
    if (!trimmed) {
      if (inList) {
        html += "</ul>\n";
        inList = false;
      }
      return;
    }

    // Heading 1
    if (trimmed.startsWith("# ")) {
      if (inList) { html += "</ul>\n"; inList = false; }
      html += `<h1>${trimmed.replace("# ", "").trim()}</h1>\n`;
    }
    // Heading 2
    else if (trimmed.startsWith("## ")) {
      if (inList) { html += "</ul>\n"; inList = false; }
      html += `<h2>${trimmed.replace("## ", "").trim()}</h2>\n`;
    }
    // Heading 3
    else if (trimmed.startsWith("### ")) {
      if (inList) { html += "</ul>\n"; inList = false; }
      html += `<h3>${trimmed.replace("### ", "").trim()}</h3>\n`;
    }
    // Bullet list
    else if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
      if (!inList) {
        html += "<ul>\n";
        inList = true;
      }
      const cleanItem = trimmed.substring(2).trim();
      html += `  <li>${parseInlineBoldHtml(cleanItem)}</li>\n`;
    }
    // Numbered list
    else if (/^\d+\.\s/.test(trimmed)) {
      if (inList) { html += "</ul>\n"; inList = false; }
      const cleanItem = trimmed.replace(/^\d+\.\s/, "").trim();
      html += `<p><b>${trimmed.match(/^\d+\./)?.[0] || ""}</b> ${parseInlineBoldHtml(cleanItem)}</p>\n`;
    }
    // Normal paragraph
    else {
      if (inList) { html += "</ul>\n"; inList = false; }
      html += `<p>${parseInlineBoldHtml(trimmed)}</p>\n`;
    }
  });

  if (inList) {
    html += "</ul>\n";
  }

  return html;
};

const parseInlineBoldHtml = (text: string): string => {
  return text.replace(/\*\*([\s\S]*?)\*\*/g, "<strong>$1</strong>");
};

export const exportToWord = (text: string, title: string) => {
  const renderedHtml = convertMarkdownToHtml(text);
  const isArabic = /[\u0600-\u06FF]/.test(text);
  const direction = isArabic ? "rtl" : "ltr";
  const textAlign = isArabic ? "right" : "left";
  const alignClass = isArabic ? "text-align: right; direction: rtl;" : "text-align: left; direction: ltr;";
  const footerText = isArabic 
    ? "تم إنشاء هذا المستند الاحترافي بواسطة منصة \"مستشارك الذكي\" المدعومة بالذكاء الاصطناعي" 
    : "This professional document was created by the AI-powered 'Smart Consultant' platform";
  const subtitleText = isArabic 
    ? `مستخرج عبر منصة مستشارك الذكي - ${new Date().toLocaleDateString("ar-EG")}`
    : `Exported via Smart Consultant Platform - ${new Date().toLocaleDateString("en-US")}`;

  const htmlDoc = `
    <html xmlns:o='urn:schemas-microsoft-com:office:office' 
          xmlns:w='urn:schemas-microsoft-com:office:word' 
          xmlns='http://www.w3.org/TR/REC-html40'>
    <head>
      <title>${title}</title>
      <meta charset="utf-8">
      <!--[if gte mso 9]>
      <xml>
        <w:WordDocument>
          <w:View>Print</w:View>
          <w:Zoom>100</w:Zoom>
          <w:DoNotOptimizeForBrowser/>
        </w:WordDocument>
      </xml>
      <![endif]-->
      <style>
        body {
          font-family: 'Segoe UI', Arial, sans-serif;
          direction: ${direction};
          unicode-bidi: embed;
          text-align: ${textAlign};
          padding: 30px;
          background-color: #ffffff;
        }
        h1 {
          color: #1e3a8a;
          font-size: 20pt;
          margin-top: 18pt;
          margin-bottom: 8pt;
          font-weight: bold;
          border-bottom: 2px solid #2563eb;
          padding-bottom: 6px;
          text-align: ${textAlign};
        }
        h2 {
          color: #2563eb;
          font-size: 15pt;
          margin-top: 14pt;
          margin-bottom: 6pt;
          font-weight: bold;
          border-${isArabic ? "right" : "left"}: 4px solid #4f46e5;
          padding-${isArabic ? "right" : "left"}: 8px;
          text-align: ${textAlign};
        }
        h3 {
          color: #4f46e5;
          font-size: 12pt;
          margin-top: 12pt;
          margin-bottom: 4pt;
          font-weight: bold;
          text-align: ${textAlign};
        }
        p {
          font-size: 11pt;
          line-height: 1.6;
          color: #1f2937;
          margin-bottom: 10pt;
          text-align: ${textAlign};
        }
        ul {
          margin-right: ${isArabic ? "20px" : "0"};
          margin-left: ${isArabic ? "0" : "20px"};
          padding-right: 0;
          list-style-type: square;
        }
        li {
          font-size: 11pt;
          line-height: 1.6;
          color: #374151;
          margin-bottom: 6pt;
          text-align: ${textAlign};
        }
        strong {
          color: #111827;
          font-weight: bold;
        }
        .footer {
          margin-top: 50pt;
          border-top: 1px solid #e5e7eb;
          padding-top: 12pt;
          font-size: 9pt;
          color: #6b7280;
          text-align: center;
        }
      </style>
    </head>
    <body>
      <div style="${alignClass}">
        <h1 style="text-align: center; color: #1e3a8a; font-size: 24pt; border: none; margin-bottom: 6pt;">${title}</h1>
        <p style="text-align: center; font-size: 10pt; color: #4f46e5; margin-bottom: 24pt;">${subtitleText}</p>
        
        ${renderedHtml}
        
        <div class="footer">
          ${footerText}
        </div>
      </div>
    </body>
    </html>
  `;

  // \ufeff enables proper Arabic UTF-8 text representation in MS Word
  const blob = new Blob(['\ufeff' + htmlDoc], {
    type: 'application/msword;charset=utf-8'
  });
  
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${title}-${new Date().toLocaleDateString("ar-EG")}.doc`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};
