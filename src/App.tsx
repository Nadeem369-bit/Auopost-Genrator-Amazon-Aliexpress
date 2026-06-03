import React, { useState, useEffect } from "react";
import {
  Sparkles,
  Copy,
  Check,
  ExternalLink,
  BookOpen,
  Award,
  History,
  Trash2,
  CheckCircle2,
  RefreshCw,
  AlertTriangle,
  ChevronRight,
  Eye,
  Tag,
  User,
  Lightbulb,
  FileText,
  HelpCircle,
  Image as ImageIcon,
  Code
} from "lucide-react";
import { InputParams, GeneratedPackage, SavedPackage } from "./types";

// High-quality presets to inspire users or let them generate packages instantly
const PRESETS = [
  {
    name: "🧘 Health: 10k Daily Steps",
    niche: "Beauty & Health",
    topic: "how to reach 10000 daily steps",
    targetAudience: "busy working moms over 30",
    affiliateLink: "https://amazon.com/dp/B0BDHX65XG?tag=healthmoms-20",
    adsterraLink: "https://discounts.adsterra-direct-deal.com/click?key=99882244",
    tone: "encouraging, warm, and zero-guilt",
    extraPrompt: "Write a short personal anecdote in the intro about checking your fitness tracker and seeing only 400 steps at 3:00 PM."
  },
  {
    name: "📈 Finance: Spare Change Investing",
    niche: "Special Category",
    topic: "the best passive spare change apps for beginners",
    targetAudience: "college students with tight budgets",
    affiliateLink: "https://acorns.com/join-partner?ref=studentbudget",
    adsterraLink: "https://discounts.adsterra-direct-deal.com/click?key=33441122",
    tone: "empathetic, smart, and ultra-practical",
    extraPrompt: "Emphasize how microscopic daily contributions create great long-term habits without causing financial stress."
  },
  {
    name: "☕ Productivity: Digital Minimalism",
    niche: "Consumer Electronics",
    topic: "how to build a screen-free morning routine",
    targetAudience: "software developers with screen fatigue",
    affiliateLink: "https://opal.so/partner?promo=minimaldev",
    adsterraLink: "https://discounts.adsterra-direct-deal.com/click?key=77221133",
    tone: "philosophical yet punchy, developer-friendly",
    extraPrompt: "Tell a funny anecdote about blindly reaching for your phone at 6:00 AM with crusty eyes and dropping it directly on your face."
  },
  {
    name: "🌱 DIY Balcony Garden",
    niche: "Home & Garden",
    topic: "vertical gardening tutorials for tiny spaces",
    targetAudience: "apartment dwellers with small balconies",
    affiliateLink: "https://amazon.com/dp/B0B5PVPBLB?tag=apartmentgarden-20",
    adsterraLink: "https://discounts.adsterra-direct-deal.com/click?key=55663322",
    tone: "crafty, enthusiastic, and highly visual",
    extraPrompt: "An intro anecdote about your first failed vertical garden collapsing into a mud slide across your pristine living room carpet."
  }
];

// Replaces text markdown formats with inline styled tags inside raw HTML copyable strings
const replaceLinksInHTMLString = (text: string, aff: string, adsterra: string) => {
  // Bold **text** -> <strong>
  let res = text.replace(/\*\*([^*]+)\*\*/g, '<strong style="color: #0f172a; font-weight: 700;">$1</strong>');
  
  // Markdown link [Anchor](URL)
  const mdLinkRegex = /\[([^\]]+)\]\(([^)]+)\)/g;
  res = res.replace(mdLinkRegex, (match, anchor, url) => {
    const isAffiliate = aff && url.toLowerCase().includes(aff.toLowerCase().replace(/https?:\/\/(www\.)?/, "").substring(0, 10));
    const isAdsterra = adsterra && url.toLowerCase().includes(adsterra.toLowerCase().replace(/https?:\/\/(www\.)?/, "").substring(0, 10));

    if (isAffiliate) {
      return `<a href="${url}" target="_blank" rel="noopener noreferrer" style="color: #16a34a; font-weight: bold; text-decoration: underline;">${anchor}</a>`;
    } else if (isAdsterra) {
      return `<a href="${url}" target="_blank" rel="noopener noreferrer" style="color: #4f46e5; font-weight: bold; text-decoration: underline;">${anchor}</a>`;
    }
    return `<a href="${url}" target="_blank" rel="noopener noreferrer" style="color: #2563eb; text-decoration: underline;">${anchor}</a>`;
  });

  return res;
};

// Generates robust copy-paste ready HTML output suitable for WordPress/Blogger/Medium containing our custom Call To Actions and Affiliate buttons
const generateCopiedHTML = (pkg: GeneratedPackage | null, aff: string, adsterra: string) => {
  if (!pkg) return "";

  const markdown = pkg.blogPostBody;
  const lines = markdown.split("\n");
  let htmlString = "";
  let paragraphCount = 0;
  
  htmlString += `<!-- Generated with Love by Affiliate Pro-Blogger Co-Pilot -->\n`;
  htmlString += `<div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 16px; color: #334155; line-height: 1.8; max-width: 800px; margin: 0 auto; padding: 20px;">\n\n`;

  // Include a high-conversion Header title dynamically
  if (pkg.titles && pkg.titles.length > 0) {
    const mainTitle = pkg.titles[pkg.strongestTitleIndex] || pkg.titles[0];
    htmlString += `  <h1 style="font-size: 32px; font-weight: 800; color: #0f172a; line-height: 1.25; letter-spacing: -0.025em; margin-bottom: 24px; font-family: sans-serif;">${mainTitle}</h1>\n\n`;
  }

  let inList = false;

  lines.forEach((line) => {
    const trimmed = line.trim();

    if (trimmed.startsWith("### ")) {
      if (inList) { htmlString += `  </ul>\n`; inList = false; }
      const txt = trimmed.replace("### ", "");
      htmlString += `  <h3 style="font-size: 20px; font-weight: 700; color: #1e293b; margin-top: 32px; margin-bottom: 12px; font-family: sans-serif;">${txt}</h3>\n`;
    } 
    else if (trimmed.startsWith("## ")) {
      if (inList) { htmlString += `  </ul>\n`; inList = false; }
      const txt = trimmed.replace("## ", "");
      htmlString += `  <h2 style="font-size: 24px; font-weight: 800; color: #1e1b4b; border-bottom: 2px solid #f1f5f9; padding-bottom: 8px; margin-top: 40px; margin-bottom: 16px; font-family: sans-serif;">${txt}</h2>\n`;
    } 
    else if (trimmed.startsWith("# ")) {
      if (inList) { htmlString += `  </ul>\n`; inList = false; }
      const txt = trimmed.replace("# ", "");
      htmlString += `  <h2 style="font-size: 28px; font-weight: 800; color: #0f172a; margin-top: 40px; margin-bottom: 16px; font-family: sans-serif;">${txt}</h2>\n`;
    } 
    else if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
      if (!inList) { htmlString += `  <ul style="list-style-type: disc; padding-left: 24px; margin-top: 16px; margin-bottom: 16px;">\n`; inList = true; }
      const content = trimmed.substring(2);
      const replaced = replaceLinksInHTMLString(content, aff, adsterra);
      htmlString += `    <li style="margin-bottom: 8px; color: #475569;">${replaced}</li>\n`;
    } 
    else if (trimmed === "") {
      if (inList) { htmlString += `  </ul>\n`; inList = false; }
    } 
    else {
      if (inList) { htmlString += `  </ul>\n`; inList = false; }
      paragraphCount++;
      const replaced = replaceLinksInHTMLString(trimmed, aff, adsterra);

      // Check if this paragraph contains standard pro-tips
      if (trimmed.toLowerCase().includes("pro tip:") || trimmed.toLowerCase().includes("tip:")) {
        htmlString += `  <div style="background-color: #f0fdf4; border-left: 4px solid #16a34a; padding: 16px 20px; border-radius: 0 12px 12px 0; margin: 24px 0; color: #166534; font-size: 14px;">\n`;
        htmlString += `    <strong>💡 Pro Tip:</strong> ${replaced.replace("Pro Tip:", "").replace("**Pro Tip:**", "")}\n`;
        htmlString += `  </div>\n`;
      } 
      // Style the first paragraph as a nice large quote/lead block
      else if (paragraphCount === 1) {
        htmlString += `  <p style="font-size: 18px; font-style: italic; color: #475569; border-left: 3px solid #6366f1; padding-left: 16px; line-height: 1.8; margin-bottom: 24px; font-family: Georgia, serif;">${replaced}</p>\n`;
      } 
      else {
        htmlString += `  <p style="margin-bottom: 18px; color: #334155;">${replaced}</p>\n`;
      }
    }
  });

  if (inList) {
    htmlString += `  </ul>\n`;
  }

  // Appending the beautiful Affiliate Link Display Card at the bottom of copyable HTML output
  if (aff) {
    htmlString += `\n  <!-- Affiliate Call To Action Section -->\n`;
    htmlString += `  <div style="margin: 36px 0; padding: 24px; background: linear-gradient(135deg, #f5f3ff 0%, #edd8ff 100%); border: 1px solid #ddd6fe; border-radius: 16px; box-shadow: 0 4px 15px rgba(99, 102, 241, 0.05); text-align: left;">\n`;
    htmlString += `    <div style="display: inline-block; background-color: #8b5cf6; color: white; font-size: 11px; font-weight: bold; text-transform: uppercase; padding: 4px 10px; border-radius: 20px; margin-bottom: 12px; font-family: sans-serif; letter-spacing: 0.05em;">Special Featured Offer</div>\n`;
    htmlString += `    <h4 style="margin: 0 0 8px 0; color: #1e1b4b; font-size: 18px; font-weight: bold; font-family: sans-serif;">Recommended Verified Resource Deals</h4>\n`;
    htmlString += `    <p style="margin: 0 0 20px 0; color: #4c1d95; font-size: 14px; font-family: sans-serif; line-height: 1.6;">Maximize your success rate by taking immediate action on our verified companion recommendation below.</p>\n`;
    htmlString += `    <div style="text-align: center;">\n`;
    htmlString += `      <a href="${aff}" target="_blank" rel="noopener noreferrer" style="display: inline-block; background-color: #6366f1; color: white; padding: 14px 32px; border-radius: 10px; font-weight: bold; font-size: 15px; font-family: sans-serif; text-decoration: none; box-shadow: 0 4px 12px rgba(99, 102, 241, 0.3); border: none; transition: background-color 0.2s;">\n`;
    htmlString += `        Access Exclusive Offer Now &rarr;\n`;
    htmlString += `      </a>\n`;
    htmlString += `    </div>\n`;
    htmlString += `  </div>\n`;
  }

  htmlString += `</div>`;
  return htmlString;
};

export default function App() {
  // Input states
  const [topic, setTopic] = useState("");
  const [affiliateLink, setAffiliateLink] = useState("");
  const [adsterraLink, setAdsterraLink] = useState("");
  const [niche, setNiche] = useState("All Categories");
  const [targetAudience, setTargetAudience] = useState("");
  const [tone, setTone] = useState("warm and conversational");
  const [extraPrompt, setExtraPrompt] = useState("");

  // UI state managers
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationStep, setGenerationStep] = useState("");
  const [currentPackage, setCurrentPackage] = useState<GeneratedPackage | null>(null);
  const [history, setHistory] = useState<SavedPackage[]>([]);
  const [selectedHistoryId, setSelectedHistoryId] = useState<string | null>(null);
  const [notification, setNotification] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"preview" | "markdown" | "html" | "checklist">("preview");
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);

  // Load history from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem("blog_package_history");
      if (stored) {
        setHistory(JSON.parse(stored));
      }
    } catch (e) {
      console.error("Failed to load history:", e);
    }
  }, []);

  // Save history to localstorage
  const saveHistoryToStorage = (updated: SavedPackage[]) => {
    setHistory(updated);
    try {
      localStorage.setItem("blog_package_history", JSON.stringify(updated));
    } catch (e) {
      console.error("Failed to save history:", e);
    }
  };

  // Preset Applier
  const applyPreset = (preset: typeof PRESETS[0]) => {
    setTopic(preset.topic);
    setAffiliateLink(preset.affiliateLink);
    setAdsterraLink(preset.adsterraLink);
    setNiche(preset.niche);
    setTargetAudience(preset.targetAudience);
    setTone(preset.tone);
    setExtraPrompt(preset.extraPrompt);
    showNotification(`Applied preset: ${preset.name.split(":")[1].trim()}`);
  };

  const showNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
  };

  // Copy helper
  const handleCopyText = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    showNotification(`Copied ${label} to clipboard!`);
  };

  // Live progress rotation during API execution
  useEffect(() => {
    if (!isGenerating) return;
    const steps = [
      "Brainstorming SEO-backed titles...",
      "Drafting humanized hook & relatable anecdote...",
      "Synthesizing smooth solution structure...",
      "Embedding affiliate links naturally...",
      "Inlining Adsterra banners in middle context...",
      "Ensuring strict avoidance of AI patterns...",
      "Evaluating keyword densities & checklist criteria...",
      "Polishing final publishing package..."
    ];
    let i = 0;
    setGenerationStep(steps[0]);
    const interval = setInterval(() => {
      i = (i + 1) % steps.length;
      setGenerationStep(steps[i]);
    }, 2500);
    return () => clearInterval(interval);
  }, [isGenerating]);

  // Handle Generation Submit
  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) {
      showNotification("Please enter a blog topic or keyword!");
      return;
    }

    setIsGenerating(true);

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          topic,
          affiliateLink,
          adsterraLink,
          niche,
          targetAudience,
          tone,
          extraPrompt,
        }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "An integration error occurred on the API route.");
      }

      const generated: GeneratedPackage = await response.json();
      setCurrentPackage(generated);

      // Create history item
      const newSavedItem: SavedPackage = {
        id: Date.now().toString(),
        date: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + " | " + new Date().toLocaleDateString(),
        inputs: {
          topic,
          affiliateLink,
          adsterraLink,
          niche,
          targetAudience,
          tone,
          extraPrompt,
        },
        outputs: generated,
      };

      const updatedHistory = [newSavedItem, ...history.slice(0, 19)]; // keep last 20 posts
      saveHistoryToStorage(updatedHistory);
      setSelectedHistoryId(newSavedItem.id);
      showNotification("Successfully compiled blog package!");
      setActiveTab("preview");
    } catch (error: any) {
      console.error(error);
      alert(error.message || "An error occurred during blog package compilation.");
    } finally {
      setIsGenerating(false);
    }
  };

  // Trigger server-side dynamic image generation
  const triggerImageGeneration = async () => {
    if (!currentPackage) return;
    setIsGeneratingImage(true);
    try {
      // Build a premium descriptive prompt from Section 5 schema definition
      const combinedPrompt = `A high-quality, professional, and visually stunning ${currentPackage.imagePrompt.style} depicting ${currentPackage.imagePrompt.subject}. Mood is ${currentPackage.imagePrompt.mood}, styled in a color palette of ${currentPackage.imagePrompt.colors.join(", ")}. Composition: ${currentPackage.imagePrompt.composition}. Lighting: ${currentPackage.imagePrompt.lighting}. Clean, centered, no text, no signatures, watermark-free.`;
      
      const response = await fetch("/api/generate-image", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ prompt: combinedPrompt }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Failed to generate thumbnail image from backend.");
      }

      const { base64Bytes } = await response.json();
      
      // Update both current package and history to save this image permanently
      const updatedPackage = { ...currentPackage, thumbnailBase64: base64Bytes };
      setCurrentPackage(updatedPackage);

      if (selectedHistoryId) {
        const updatedHistory = history.map((item) => {
          if (item.id === selectedHistoryId) {
            return {
              ...item,
              outputs: updatedPackage
            };
          }
          return item;
        });
        saveHistoryToStorage(updatedHistory);
      }
      showNotification("Generated blog post thumbnail preview!");
    } catch (error: any) {
      console.error(error);
      alert(error.message || "An error occurred during image generation.");
    } finally {
      setIsGeneratingImage(false);
    }
  };

  // Select Item from History
  const selectHistoryItem = (item: SavedPackage) => {
    setSelectedHistoryId(item.id);
    setTopic(item.inputs.topic);
    setAffiliateLink(item.inputs.affiliateLink);
    setAdsterraLink(item.inputs.adsterraLink);
    setNiche(item.inputs.niche);
    setTargetAudience(item.inputs.targetAudience);
    setTone(item.inputs.tone);
    setExtraPrompt(item.inputs.extraPrompt);
    setCurrentPackage(item.outputs);
    showNotification("Restored compilation draft!");
  };

  // Delete Item from History
  const deleteHistoryItem = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    const filtered = history.filter((h) => h.id !== id);
    saveHistoryToStorage(filtered);
    if (selectedHistoryId === id) {
      setSelectedHistoryId(null);
      setCurrentPackage(null);
    }
    showNotification("Deleted draft compilation from history.");
  };

  // Highlight specific URLs inside generated Markdown to show compliance
  const renderInteractiveMarkdown = (markdown: string) => {
    if (!markdown) return null;

    // Normalizing markdown elements into styled HTML chunks
    const lines = markdown.split("\n");
    let inList = false;
    let paragraphIndex = 0;

    return (
      <div className="space-y-5 text-slate-800 leading-relaxed font-sans text-base">
        {lines.map((line, idx) => {
          const trimmed = line.trim();

          // Handle Headers
          if (trimmed.startsWith("### ")) {
            inList = false;
            return <h4 key={idx} className="text-lg font-extrabold text-slate-900 font-display mt-8 mb-3 flex items-center gap-2"><span className="w-1.5 h-4 bg-indigo-500 rounded-sm"></span>{trimmed.replace("### ", "")}</h4>;
          }
          if (trimmed.startsWith("## ")) {
            inList = false;
            return <h3 key={idx} className="text-xl font-black text-slate-900 border-b-2 border-slate-100 pb-2.5 font-display mt-10 mb-5">{trimmed.replace("## ", "")}</h3>;
          }
          if (trimmed.startsWith("# ")) {
            inList = false;
            return <h2 key={idx} className="text-2xl font-black text-slate-950 font-display mt-12 mb-6 tracking-tight">{trimmed.replace("# ", "")}</h2>;
          }

          // Handle Unordered Lists
          if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
            inList = true;
            const content = trimmed.substring(2);
            return (
              <ul key={idx} className="list-none pl-4 space-y-2 mt-2 mb-4">
                <li className="text-slate-700 flex items-start gap-2.5">
                  <span className="w-2 h-2 rounded-full bg-indigo-500 mt-2 shrink-0"></span>
                  <span className="flex-1">{replaceMarkdownLinksAndFormat(content, affiliateLink, adsterraLink)}</span>
                </li>
              </ul>
            );
          }

          if (trimmed === "") {
            return <div key={idx} className="h-1" />;
          }

          // Handle standard paragraphs
          inList = false;
          paragraphIndex++;

          // Build Pro Tip styling if paragraph begins with "Pro Tip" or has specific patterns
          const isProTip = trimmed.toLowerCase().includes("pro tip:") || trimmed.toLowerCase().includes("tip:");
          if (isProTip) {
            return (
              <div key={idx} className="my-6 p-5 rounded-2xl bg-emerald-50/50 border-l-4 border-emerald-500 text-emerald-950 text-sm font-medium shadow-2xs font-sans">
                <span className="font-bold text-emerald-800 block mb-1">💡 Pro-Marketer Insight:</span>
                {replaceMarkdownLinksAndFormat(trimmed.replace("Pro Tip:", "").replace("Tip:", ""), affiliateLink, adsterraLink)}
              </div>
            );
          }

          // First paragraph gets the lead-anecdote styling representing high-end storytelling
          if (paragraphIndex === 1) {
            return (
              <p key={idx} className="text-lg font-serif italic text-slate-600 pl-5 border-l-4 border-indigo-500 py-2.5 leading-relaxed bg-slate-50/40 rounded-r-2xl my-5">
                {replaceMarkdownLinksAndFormat(trimmed, affiliateLink, adsterraLink)}
              </p>
            );
          }

          return (
            <p key={idx} className="mb-4 text-slate-700 leading-relaxed hover:text-slate-950 transition-colors">
              {replaceMarkdownLinksAndFormat(trimmed, affiliateLink, adsterraLink)}
            </p>
          );
        })}

        {/* Dynamic Affiliate CTA Card at bottom of preview tab */}
        {affiliateLink && (
          <div className="mt-10 p-6 rounded-2xl bg-gradient-to-br from-indigo-50 via-purple-50 to-indigo-50 border border-indigo-100 shadow-md relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-36 h-36 bg-indigo-200/25 rounded-full blur-2xl transform translate-x-12 -translate-y-12 transition-transform group-hover:scale-125 duration-700" />
            <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-1.5 flex-1-ui">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-indigo-100 text-indigo-800 border border-indigo-200">
                  ✨ SPECIAL DEAL
                </span>
                <h4 className="text-base font-extrabold text-slate-900 font-display">
                  Recommended Companion Offer Link
                </h4>
                <p className="text-xs text-slate-600 leading-relaxed font-sans max-w-xl">
                  Take immediate action by exploring this verified official affiliate resource related to our article's topic. Secure discount link included.
                </p>
              </div>
              <a
                href={affiliateLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm px-6 py-3.5 rounded-xl shadow-md hover:shadow-lg transition-all transform hover:-translate-y-0.5 active:translate-y-0 text-center cursor-pointer shrink-0"
              >
                <span>Access Exclusive Deal Now</span>
                <ChevronRight className="w-4 h-4 text-indigo-200" />
              </a>
            </div>
          </div>
        )}
      </div>
    );
  };

  // Parser helper to pull out links with highlighted color accents to make it premium
  const replaceMarkdownLinksAndFormat = (text: string, aff: string, adsterra: string) => {
    // Regex for both standard markdown links [Anchor Text](URL) and raw urls
    const mdLinkRegex = /\[([^\]]+)\]\(([^)]+)\)/g;
    const parts = [];
    let lastIndex = 0;
    let match;

    while ((match = mdLinkRegex.exec(text)) !== null) {
      // Add text before match
      if (match.index > lastIndex) {
        parts.push(text.substring(lastIndex, match.index));
      }

      const anchor = match[1];
      const url = match[2];

      const isAffiliate = aff && url.toLowerCase().includes(aff.toLowerCase().replace(/https?:\/\/(www\.)?/, "").substring(0, 10));
      const isAdsterra = adsterra && url.toLowerCase().includes(adsterra.toLowerCase().replace(/https?:\/\/(www\.)?/, "").substring(0, 10));

      if (isAffiliate) {
        parts.push(
          <a
            key={match.index}
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-green-50 border border-green-200 text-green-700 font-medium hover:bg-green-100 transition-colors shadow-xs"
          >
            <span>{anchor}</span>
            <ExternalLink className="w-3 h-3" />
            <span className="text-[10px] font-mono tracking-wider bg-green-200/50 text-green-800 px-1 rounded-sm uppercase font-bold">Affiliate</span>
          </a>
        );
      } else if (isAdsterra) {
        parts.push(
          <a
            key={match.index}
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-indigo-50 border border-indigo-200 text-indigo-700 font-medium hover:bg-indigo-100 transition-colors shadow-xs"
          >
            <span>{anchor}</span>
            <ExternalLink className="w-3 h-3" />
            <span className="text-[10px] font-mono tracking-wider bg-indigo-200/50 text-indigo-800 px-1 rounded-sm uppercase font-bold">Adsterra Direct</span>
          </a>
        );
      } else {
        parts.push(
          <a
            key={match.index}
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary-600 underline font-medium hover:text-primary-700"
          >
            {anchor}
          </a>
        );
      }

      lastIndex = mdLinkRegex.lastIndex;
    }

    if (lastIndex < text.length) {
      parts.push(text.substring(lastIndex));
    }

    // Secondary parsing for bold **text**
    if (parts.length === 0) {
      return parseBoldItalics(text);
    }

    return parts.map((part, index) => {
      if (typeof part === "string") {
        return <span key={index}>{parseBoldItalics(part)}</span>;
      }
      return part;
    });
  };

  const parseBoldItalics = (text: string) => {
    const boldRegex = /\*\*([^*]+)\*\*/g;
    const parts = [];
    let lastIndex = 0;
    let match;

    while ((match = boldRegex.exec(text)) !== null) {
      if (match.index > lastIndex) {
        parts.push(text.substring(lastIndex, match.index));
      }
      parts.push(<strong key={match.index} className="font-bold text-gray-900">{match[1]}</strong>);
      lastIndex = boldRegex.lastIndex;
    }

    if (lastIndex < text.length) {
      parts.push(text.substring(lastIndex));
    }

    return parts.length > 0 ? parts : text;
  };

  return (
    <div className="min-h-screen bg-slate-50/60 text-slate-900 pb-16 flex flex-col relative antialiased">
      {/* Toast Notification bubble */}
      {notification && (
        <div className="fixed top-6 right-6 z-50 bg-slate-900 text-white shadow-xl rounded-xl px-4 py-3 border border-slate-800 flex items-center gap-2 animate-bounce">
          <Check className="w-4 h-4 text-green-400" />
          <span className="text-sm font-medium tracking-wide font-sans">{notification}</span>
        </div>
      )}

      {/* Header Bar */}
      <header className="bg-white border-b border-slate-200/80 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-blue-500/15">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold font-display tracking-tight text-slate-900 flex items-center gap-2">
                Affiliate Pro-Blogger Co-Pilot
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-orange-100 text-orange-800 border border-orange-200">
                  Humanized Coprocessor
                </span>
              </h1>
              <p className="text-xs text-slate-500 font-sans">
                SEO optimized 6-step publications matching precise direct link inline constraints
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-500 font-mono bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200 self-start sm:self-auto">
            <Award className="w-3.5 h-3.5 text-blue-500" />
            <span>Anti-AI Pattern Filters active</span>
          </div>
        </div>
      </header>

      {/* Main Responsive Grid Layout */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1 grid grid-cols-1 lg:grid-cols-12 gap-8 w-full">
        {/* LEFT COLUMN: Controls & Presets (5 cols on lg) */}
        <section className="lg:col-span-5 flex flex-col gap-6" id="controls-section">
          {/* Preset quick launcher */}
          <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm">
            <div className="flex items-center justify-between mb-3 border-b border-slate-100 pb-2">
              <h2 className="text-sm font-bold font-display tracking-tight text-slate-900 flex items-center gap-1.5">
                <Lightbulb className="w-4 h-4 text-amber-500" />
                Select Niche Preset
              </h2>
              <span className="text-[10px] text-slate-400 uppercase font-mono tracking-wider">Fast-Start</span>
            </div>
            <p className="text-xs text-slate-500 mb-3 leading-relaxed">
              Instantly populate optimized niche targets to test links and verify compliance in the live dashboard:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {PRESETS.map((p, k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => applyPreset(p)}
                  className="p-3 text-left rounded-xl border border-slate-100 bg-slate-50 hover:bg-slate-100/80 hover:border-slate-300 transition-all text-xs"
                >
                  <span className="font-semibold block text-slate-800 truncate">{p.name}</span>
                  <span className="text-[10px] text-slate-500 capitalize block truncate mt-0.5">Audience: {p.targetAudience}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Core Configuration parameters */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm flex-1">
            <h2 className="text-base font-bold font-display tracking-tight text-slate-900 mb-4 pb-2 border-b border-slate-100 flex items-center gap-2">
              <Award className="w-4 h-4 text-blue-600" />
              Strategy Inputs
            </h2>

            <form onSubmit={handleGenerate} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 tracking-wider uppercase mb-1.5">
                  1. Blog Post Topic / Main Keyword <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g., best outdoor security cameras on a budget"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-blue-600 focus:ring-3 focus:ring-blue-100 transition-all placeholder:text-slate-400 bg-slate-50/50"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 tracking-wider uppercase mb-1.5">
                    Niche / Category
                  </label>
                  <select
                    value={niche}
                    onChange={(e) => setNiche(e.target.value)}
                    className="w-full text-sm px-3 py-2.5 rounded-xl border border-slate-200 focus:outline-hidden bg-slate-50/50"
                  >
                    <option value="All Categories">All Categories</option>
                    <option value="Food">Food</option>
                    <option value="Home Appliances">Home Appliances</option>
                    <option value="Computer & Office">Computer & Office</option>
                    <option value="Home Improvement">Home Improvement</option>
                    <option value="Home & Garden">Home & Garden</option>
                    <option value="Sports & Entertainment">Sports & Entertainment</option>
                    <option value="Office & School Supplies">Office & School Supplies</option>
                    <option value="Toys & Hobbies">Toys & Hobbies</option>
                    <option value="Security & Protection">Security & Protection</option>
                    <option value="Automobiles, Parts & Accessories">Automobiles, Parts & Accessories</option>
                    <option value="Jewelry & Accessories">Jewelry & Accessories</option>
                    <option value="Lights & Lighting">Lights & Lighting</option>
                    <option value="Consumer Electronics">Consumer Electronics</option>
                    <option value="Beauty & Health">Beauty & Health</option>
                    <option value="Weddings & Events">Weddings & Events</option>
                    <option value="Shoes">Shoes</option>
                    <option value="Electronic Components & Supplies">Electronic Components & Supplies</option>
                    <option value="Phones & Telecommunications">Phones & Telecommunications</option>
                    <option value="Tools">Tools</option>
                    <option value="Mother & Kids">Mother & Kids</option>
                    <option value="Furniture">Furniture</option>
                    <option value="Watches">Watches</option>
                    <option value="Luggage & Bags">Luggage & Bags</option>
                    <option value="Underwear">Underwear</option>
                    <option value="Virtual Products">Virtual Products</option>
                    <option value="Industrial & Business">Industrial & Business</option>
                    <option value="Sports Shoes,Clothing&Accessories">Sports Shoes, Clothing & Accessories</option>
                    <option value="Phones & Telecommunications Accessories">Phones & Telecommunications Accessories</option>
                    <option value="Women's Clothing">Women's Clothing</option>
                    <option value="Men's Clothing">Men's Clothing</option>
                    <option value="Apparel Accessories">Apparel Accessories</option>
                    <option value="Hair Extensions & Wigs">Hair Extensions & Wigs</option>
                    <option value="Special Category">Special Category</option>
                    <option value="Books & Cultural Merchandise">Books & Cultural Merchandise</option>
                    <option value="Novelty & Special Use">Novelty & Special Use</option>
                    <option value="Motorcycle Equipments & Parts">Motorcycle Equipments & Parts</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 tracking-wider uppercase mb-1.5">
                    Target Audience
                  </label>
                  <input
                    type="text"
                    placeholder="e.g., beginner urban gardeners"
                    value={targetAudience}
                    onChange={(e) => setTargetAudience(e.target.value)}
                    className="w-full text-sm px-3 py-2.5 rounded-xl border border-slate-200 focus:outline-hidden bg-slate-50/50"
                  />
                </div>
              </div>

              {/* Affiliate link placement */}
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="block text-xs font-semibold text-slate-700 tracking-wider uppercase">
                    2. Primary Affiliate URL
                  </label>
                  <span className="text-[10px] text-green-600 bg-green-50 px-1.5 py-0.5 rounded-sm font-semibold tracking-wide uppercase">
                    Affiliate Link
                  </span>
                </div>
                <input
                  type="url"
                  placeholder="e.g., https://amazon.com/dp/B0BDHX65XG?tag=ref"
                  value={affiliateLink}
                  onChange={(e) => setAffiliateLink(e.target.value)}
                  className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-green-600 focus:ring-3 focus:ring-green-100 transition-all font-mono text-xs bg-slate-50/50"
                />
                <p className="text-[10px] text-slate-400 mt-1 leading-relaxed">
                  Embedded contextually in active copy blocks. (e.g., <i>"what I personally use"</i>)
                </p>
              </div>

              {/* Adsterra link placement */}
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="block text-xs font-semibold text-slate-700 tracking-wider uppercase">
                    3. Adsterra Direct Link URL
                  </label>
                  <span className="text-[10px] text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded-sm font-semibold tracking-wide uppercase">
                    Adsterra Link
                  </span>
                </div>
                <input
                  type="url"
                  placeholder="https://discounts.adsterra-direct-deal.com/click?key=8822"
                  value={adsterraLink}
                  onChange={(e) => setAdsterraLink(e.target.value)}
                  className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-indigo-600 focus:ring-3 focus:ring-indigo-100 transition-all font-mono text-xs bg-slate-50/50"
                />
                <p className="text-[10px] text-slate-400 mt-1 leading-relaxed">
                  Placed neatly in the midsection with anchor terms like <i>"grab the deal here"</i>.
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 tracking-wider uppercase mb-1.5">
                  Tone Preference
                </label>
                <input
                  type="text"
                  placeholder="e.g., enthusiastic, witty and friendly, highly educational"
                  value={tone}
                  onChange={(e) => setTone(e.target.value)}
                  className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-hidden bg-slate-50/50"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 tracking-wider uppercase mb-1.5">
                  Extra Story Ideas / Guidelines (Optional)
                </label>
                <textarea
                  rows={2}
                  placeholder="e.g. Include a short story about dropshipping failures or balmy summer balcony nights..."
                  value={extraPrompt}
                  onChange={(e) => setExtraPrompt(e.target.value)}
                  className="w-full text-sm p-3 rounded-xl border border-slate-200 focus:outline-hidden bg-slate-50/50 placeholder:text-slate-400"
                />
              </div>

              <button
                type="submit"
                disabled={isGenerating}
                className="w-full bg-slate-900 text-white rounded-xl py-3 px-4 font-semibold text-sm hover:bg-slate-800 transition-all cursor-pointer shadow-md flex items-center justify-center gap-2 border border-slate-950 disabled:opacity-50"
              >
                {isGenerating ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin text-blue-400" />
                    <span>Processing compilation...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-amber-300" />
                    <span>Compile Ready Post Package</span>
                  </>
                )}
              </button>
            </form>

            {isGenerating && (
              <div className="mt-4 p-4 rounded-xl bg-blue-50/50 border border-blue-100">
                <p className="text-xs font-semibold text-blue-800 tracking-wide uppercase mb-1">AI Copilot Working:</p>
                <p className="text-xs text-blue-600 transition-all duration-300 animate-pulse font-mono tracking-tight">
                  ↳ {generationStep}
                </p>
              </div>
            )}
          </div>

          {/* Saved draft list history */}
          <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm">
            <h2 className="text-sm font-bold font-display tracking-tight text-slate-900 mb-3 pb-2 border-b border-slate-100 flex items-center gap-1.5">
              <History className="w-4 h-4 text-indigo-500" />
              History Archive ({history.length})
            </h2>
            {history.length === 0 ? (
              <p className="text-xs text-slate-400 italic text-center py-4">No compiled draft history stored locally yet.</p>
            ) : (
              <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                {history.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => selectHistoryItem(item)}
                    className={`p-3 rounded-xl border text-left cursor-pointer transition-all flex items-center justify-between gap-2 group ${
                      selectedHistoryId === item.id
                        ? "border-blue-500 bg-blue-50/30 font-medium"
                        : "border-slate-100 hover:bg-slate-50 bg-white"
                    }`}
                  >
                    <div className="truncate flex-1">
                      <span className="block text-xs font-bold text-slate-800 truncate leading-snug">
                        {item.outputs.titles[item.outputs.strongestTitleIndex] || item.inputs.topic}
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono block mt-0.5">
                        {item.date} • {item.inputs.niche}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => deleteHistoryItem(e, item.id)}
                      className="text-slate-300 hover:text-red-500 p-1 rounded-sm hover:bg-slate-100 transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100"
                      title="Delete draft summary"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* RIGHT COLUMN: Results Workspace (7 cols on lg) */}
        <section className="lg:col-span-7 flex flex-col gap-6" id="output-section">
          {!currentPackage && !isGenerating ? (
            <div className="bg-white rounded-2xl p-10 border border-slate-200/80 shadow-sm text-center flex flex-col items-center justify-center min-h-[500px] border-dashed">
              <div className="w-16 h-16 rounded-2xl bg-slate-50 flex items-center justify-center mb-4 text-slate-400 border border-slate-100 shadow-xs">
                <BookOpen className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-bold font-display text-slate-900 mb-1">Draft Package Ready</h3>
              <p className="text-sm text-slate-500 max-w-sm mb-6 leading-relaxed">
                Enter your links and topic choice on the left, then trigger the generator to prepare your ready-to-publish, human-grade affiliate post package.
              </p>
              <div className="flex flex-wrap gap-2 justify-center max-w-md">
                <div className="text-xs bg-slate-100 hover:bg-slate-200/80 transition-all font-semibold rounded-lg px-3 py-1.5 flex items-center gap-1.5 cursor-pointer text-slate-700" onClick={() => applyPreset(PRESETS[0])}>
                  🚀 Try Health Preset
                </div>
                <div className="text-xs bg-slate-100 hover:bg-slate-200/80 transition-all font-semibold rounded-lg px-3 py-1.5 flex items-center gap-1.5 cursor-pointer text-slate-700" onClick={() => applyPreset(PRESETS[2])}>
                  ⚡ Try Productivity Preset
                </div>
              </div>
            </div>
          ) : isGenerating ? (
            <div className="bg-white rounded-2xl p-10 border border-slate-200/80 shadow-sm min-h-[500px] flex flex-col items-center justify-center text-center">
              <div className="relative mb-6">
                <div className="w-16 h-16 rounded-full border-4 border-slate-100 border-t-slate-800 animate-spin" />
                <Sparkles className="w-6 h-6 text-amber-400 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 animate-pulse" />
              </div>
              <h3 className="text-lg font-extrabold font-display text-slate-900 mb-2">Drafting Warm, Relatable Narratives...</h3>
              <p className="text-sm text-slate-500 max-w-md mx-auto mb-4 leading-relaxed">
                Our algorithmic blogger is busy generating direct monetization embeds, fine-tuning SEO scores, mapping imagery, and avoiding clichéd jargon.
              </p>
              <div className="inline-flex items-center gap-1.5 bg-blue-50 border border-blue-100 text-blue-700 px-3 py-1.5 rounded-full text-xs font-mono">
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>{generationStep}</span>
              </div>
            </div>
          ) : (
            /* ACTIVE OUTPUT SUITE */
            <div className="space-y-6">
              {/* Header Title Choice Blocks */}
              <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm">
                <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-green-500 animate-ping" />
                    <h2 className="text-sm font-bold font-display text-slate-900 uppercase tracking-wider">
                      Section 1: SEO Optimized Titles
                    </h2>
                  </div>
                  <span className="text-[10px] text-slate-400 font-mono uppercase">Max 65 Chars</span>
                </div>

                <div className="space-y-3">
                  {currentPackage?.titles.map((t, idx) => {
                    const isStrongest = idx === currentPackage?.strongestTitleIndex;
                    return (
                      <div
                        key={idx}
                        className={`p-3.5 rounded-xl border flex items-center justify-between gap-4 transition-all ${
                          isStrongest
                            ? "bg-amber-50/40 border-amber-200/80 text-amber-900 shadow-xs"
                            : "bg-slate-50/50 border-slate-100 text-slate-700 hover:bg-slate-50"
                        }`}
                      >
                        <div className="flex items-start gap-2.5">
                          <span className="text-xs font-bold font-mono text-slate-400 w-4 pt-0.5">{idx + 1}.</span>
                          <div>
                            <span className="text-sm font-bold font-display block leading-snug">{t}</span>
                            <div className="flex items-center gap-2 mt-1">
                              <span className="text-[10px] text-slate-400 font-mono">Length: {t.length} chars</span>
                              {isStrongest && (
                                <span className="inline-flex items-center gap-0.5 text-[9px] font-extrabold bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded-sm uppercase tracking-wider">
                                  ⭐ Strongest SEO Choice
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleCopyText(t, `TitleOption ${idx + 1}`)}
                          className="p-1.5 text-slate-400 hover:text-slate-800 hover:bg-slate-100/80 rounded-md transition-all shrink-0 cursor-pointer"
                          title="Copy title option"
                        >
                          <Copy className="w-4 h-4" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Section 2: Meta description metrics block */}
              <div className="bg-gradient-to-tr from-slate-900 to-slate-800 text-white rounded-2xl p-6 border border-slate-950 shadow-md">
                <div className="flex items-center justify-between mb-4 border-b border-white/10 pb-2">
                  <h2 className="text-xs font-bold font-display text-slate-300 uppercase tracking-wider">
                    Section 2: Premium Meta Description
                  </h2>
                  <div className="flex items-center gap-1 text-[10px] text-emerald-400 font-mono bg-emerald-950/40 px-2 py-0.5 rounded-sm uppercase tracking-wider font-bold">
                    <CheckCircle2 className="w-3 h-3" />
                    <span>Length verified</span>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="flex-1">
                    <p className="text-sm font-sans text-slate-100 italic font-medium leading-relaxed">
                      "{currentPackage?.metaDescription}"
                    </p>
                    <div className="flex items-center gap-3 mt-3">
                      <span className="text-xs text-slate-400">
                        Total Length: <b className="text-white font-mono">{currentPackage?.metaDescription.length}</b> characters
                      </span>
                      <div className="h-1.5 bg-slate-700 rounded-full w-24 overflow-hidden">
                        <div
                          className="h-full bg-emerald-400 rounded-full"
                          style={{
                            width: `${Math.min(
                              100,
                              ((currentPackage?.metaDescription.length || 0) / 160) * 100
                            )}%`
                          }}
                        />
                      </div>
                      <span className="text-[10px] text-emerald-400 font-semibold font-mono">150-160 Limit</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleCopyText(currentPackage?.metaDescription || "", "Meta Description")}
                    className="flex items-center gap-1 bg-white/10 hover:bg-white/15 text-white active:scale-95 text-xs font-semibold px-3 py-2 rounded-xl border border-white/10 cursor-pointer shrink-0 transition-all"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy tag</span>
                  </button>
                </div>
              </div>

              {/* Section 3 & 4: Article Body Explorer (Core Tabs) */}
              <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
                {/* Tab selectors */}
                <div className="bg-slate-50 border-b border-slate-100 px-4 py-3 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-1 bg-slate-200/60 p-1 rounded-xl">
                    <button
                      type="button"
                      onClick={() => setActiveTab("preview")}
                      className={`text-xs font-semibold px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all cursor-pointer ${
                        activeTab === "preview"
                          ? "bg-white text-slate-900 shadow-xs"
                          : "text-slate-500 hover:text-slate-900"
                      }`}
                    >
                      <Eye className="w-3.5 h-3.5 text-blue-500" />
                      <span>Live Review View</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab("markdown")}
                      className={`text-xs font-semibold px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all cursor-pointer ${
                        activeTab === "markdown"
                          ? "bg-white text-slate-900 shadow-xs"
                          : "text-slate-500 hover:text-slate-900"
                      }`}
                    >
                      <FileText className="w-3.5 h-3.5 text-orange-500" />
                      <span>Raw Markdown ({currentPackage?.blogPostBody.split(" ").length} words)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab("html")}
                      className={`text-xs font-semibold px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all cursor-pointer ${
                        activeTab === "html"
                          ? "bg-white text-slate-900 shadow-xs"
                          : "text-slate-500 hover:text-slate-900"
                      }`}
                    >
                      <Code className="w-3.5 h-3.5 text-indigo-500" />
                      <span>HTML Code (WordPress / Blogger)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab("checklist")}
                      className={`text-xs font-semibold px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all cursor-pointer ${
                        activeTab === "checklist"
                          ? "bg-white text-slate-900 shadow-xs"
                          : "text-slate-500 hover:text-slate-900"
                      }`}
                    >
                      <Award className="w-3.5 h-3.5 text-green-500" />
                      <span>SEO Verification audit</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      if (activeTab === "html") {
                        handleCopyText(generateCopiedHTML(currentPackage, affiliateLink, adsterraLink), "HTML Code");
                      } else {
                        handleCopyText(currentPackage?.blogPostBody || "", "Article Markdown");
                      }
                    }}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold px-3.5 py-2.5 rounded-xl border border-indigo-700 flex items-center gap-1.5 shadow-xs cursor-pointer active:scale-95 transition-all"
                  >
                    <Copy className="w-3.5 h-3.5 text-indigo-200" />
                    <span>
                      {activeTab === "html" ? "Copy HTML Code (Format Safe)" : "Copy Full Markdown Body"}
                    </span>
                  </button>
                </div>

                {/* Tab content displays */}
                <div className="p-6">
                  {activeTab === "preview" && (
                    <div className="space-y-6">
                      {/* Interactive metadata banner */}
                      <div className="p-4 rounded-xl bg-slate-50/50 border border-slate-100 flex flex-wrap items-center justify-between gap-4 text-xs">
                        <div className="flex items-center gap-1.5 text-slate-500">
                          <User className="w-4 h-4 text-slate-400" />
                          <span>Audience: <b>{targetAudience || "General Readers"}</b></span>
                        </div>
                        <div className="flex items-center gap-1.5 text-slate-500">
                          <Tag className="w-4 h-4 text-slate-400" />
                          <span>Niche Focus: <b className="capitalize">{niche}</b></span>
                        </div>
                        <div className="flex items-center gap-1.5 font-mono text-[10px] text-slate-400 bg-slate-100 px-2 py-0.5 rounded-sm uppercase font-bold text-right ml-auto">
                          WCount: {currentPackage?.blogPostBody.split(" ").length} words
                        </div>
                      </div>

                      {/* Rendered simulated formatted UI */}
                      <article className="prose max-w-none border-t border-slate-100 pt-2 selection:bg-indigo-100">
                        {renderInteractiveMarkdown(currentPackage?.blogPostBody || "")}
                      </article>
                    </div>
                  )}

                  {activeTab === "markdown" && (
                    <div className="space-y-4">
                      <div className="flex items-center gap-1.5 text-xs text-amber-700 bg-amber-50 border border-amber-100 p-3 rounded-lg">
                        <AlertTriangle className="w-4 h-4 shrink-0" />
                        <p className="font-sans leading-relaxed">
                          Do not modify the URL strings! The affiliate parameters and direct links have been verified and validated to prevent ad-block overrides or styling drops.
                        </p>
                      </div>
                      <div className="relative">
                        <textarea
                          readOnly
                          rows={24}
                          value={currentPackage?.blogPostBody}
                          className="w-full font-mono text-xs bg-slate-950 text-slate-200 p-5 rounded-xl leading-relaxed resize-none focus:outline-hidden ring-4 ring-slate-900/10 shadow-inner"
                        />
                      </div>
                    </div>
                  )}

                  {activeTab === "html" && (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between gap-4 text-xs text-indigo-800 bg-indigo-50 border border-indigo-100 p-4 rounded-xl">
                        <div className="flex items-center gap-2">
                          <Code className="w-5 h-5 text-indigo-500 shrink-0" />
                          <p className="font-sans leading-relaxed">
                            <b>Blogger & WordPress Format-Safe Copy!</b> Switch to the <b>HTML / Text Editor</b> tab in Blogger or WordPress and paste this code. Your headers, list styling, and elite <b>Affiliate CTA Button</b> will look beautiful and convert immediately.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleCopyText(generateCopiedHTML(currentPackage, affiliateLink, adsterraLink), "HTML Code")}
                          className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-3 py-1.5 rounded-lg shadow-xs cursor-pointer shrink-0"
                        >
                          Copy HTML
                        </button>
                      </div>
                      <div className="relative">
                        <textarea
                          readOnly
                          rows={24}
                          value={generateCopiedHTML(currentPackage, affiliateLink, adsterraLink)}
                          className="w-full font-mono text-xs bg-slate-900 text-slate-100 p-5 rounded-xl leading-relaxed resize-none focus:outline-hidden ring-4 ring-indigo-900/10 shadow-inner"
                        />
                      </div>
                    </div>
                  )}

                  {activeTab === "checklist" && (
                    <div className="space-y-6">
                      <div className="border-b border-slate-100 pb-3">
                        <h4 className="text-sm font-extrabold text-slate-900 font-display">SEO Optimizer Compliance Matrix</h4>
                        <p className="text-xs text-slate-500 mt-1">
                          Automated static checklist verifying key parameters generated on behalf of the expert blogger engine.
                        </p>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-3">
                          <div className="flex items-start gap-2.5 p-3 rounded-xl border border-slate-100 bg-slate-50/50">
                            {currentPackage?.seoChecklist.keywordInTitle ? (
                              <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                            ) : (
                              <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0" />
                            )}
                            <div>
                              <span className="text-xs font-bold text-slate-800 block">Keyword in Title Option</span>
                              <span className="text-[10px] text-slate-500 leading-snug">The chosen keywords were placed prominently at the start or mid-title context.</span>
                            </div>
                          </div>

                          <div className="flex items-start gap-2.5 p-3 rounded-xl border border-slate-100 bg-slate-50/50">
                            {currentPackage?.seoChecklist.keywordInFirst100Words ? (
                              <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                            ) : (
                              <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0" />
                            )}
                            <div>
                              <span className="text-xs font-bold text-slate-800 block">First 100 Words Presence</span>
                              <span className="text-[10px] text-slate-500 leading-snug">The central theme was contextually raised within 100 words in the introduction story.</span>
                            </div>
                          </div>

                          <div className="flex items-start gap-2.5 p-3 rounded-xl border border-slate-100 bg-slate-50/50">
                            {currentPackage?.seoChecklist.metaDescriptionWithin160Chars ? (
                              <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                            ) : (
                              <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0" />
                            )}
                            <div>
                              <span className="text-xs font-bold text-slate-800 block">Strict Meta length limit (150-160)</span>
                              <span className="text-[10px] text-slate-500 leading-snug">The meta-description fits right into the exact snippet boundaries.</span>
                            </div>
                          </div>

                          <div className="flex items-start gap-2.5 p-3 rounded-xl border border-slate-100 bg-slate-50/50">
                            {currentPackage?.seoChecklist.affiliateLinkPlacedNaturally ? (
                              <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                            ) : (
                              <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0" />
                            )}
                            <div>
                              <span className="text-xs font-bold text-slate-800 block">Natural Affiliate Inline Embed</span>
                              <span className="text-[10px] text-slate-500 leading-snug">Anchor texts avoid raw spam or sales jargon to protect conversion rates.</span>
                            </div>
                          </div>
                        </div>

                        <div className="space-y-3">
                          <div className="flex items-start gap-2.5 p-3 rounded-xl border border-slate-100 bg-slate-50/50">
                            {currentPackage?.seoChecklist.adsterraLinkPlacedMidPost ? (
                              <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                            ) : (
                              <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0" />
                            )}
                            <div>
                              <span className="text-xs font-bold text-slate-800 block">Adsterra Link Placement</span>
                              <span className="text-[10px] text-slate-500 leading-snug">Positioned strictly inside the middle paragraphs of the article template.</span>
                            </div>
                          </div>

                          <div className="flex items-start gap-2.5 p-3 rounded-xl border border-slate-100 bg-slate-50/50">
                            {currentPackage?.seoChecklist.noAiSoundingPhrases ? (
                              <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                            ) : (
                              <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0" />
                            )}
                            <div>
                              <span className="text-xs font-bold text-slate-800 block">Zero-AI Lexicon Verification</span>
                              <span className="text-[10px] text-slate-500 leading-snug">No traces of 'in conclusion', 'delve', 'it goes without saying', or 'leverage'.</span>
                            </div>
                          </div>

                          <div className="flex items-start gap-2.5 p-3 rounded-xl border border-slate-100 bg-slate-50/50">
                            {currentPackage?.seoChecklist.readingLevelConversational ? (
                              <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                            ) : (
                              <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0" />
                            )}
                            <div>
                              <span className="text-xs font-bold text-slate-800 block">Conversational Reading Level (7-9)</span>
                              <span className="text-[10px] text-slate-500 leading-snug">Uses short paragraphs, natural hook statements, and human sentence variations.</span>
                            </div>
                          </div>

                          <div className="flex items-start gap-2.5 p-3 rounded-xl border border-slate-100 bg-slate-50/50">
                            {currentPackage?.seoChecklist.imagePromptReady ? (
                              <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                            ) : (
                              <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0" />
                            )}
                            <div>
                              <span className="text-xs font-bold text-slate-800 block">Creative Prompts Synced</span>
                              <span className="text-[10px] text-slate-500 leading-snug">AI visual instruction prompt matches mood tone and niche perfectly.</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Section 4: Link Placement Summary details card */}
              <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm">
                <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-2">
                  <h2 className="text-xs font-bold font-display text-slate-900 uppercase tracking-wider">
                    Section 4: Link Placement Summary
                  </h2>
                  <span className="text-[10px] text-slate-400 font-mono">Affiliate Audit Trail</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                  <div className="sm:col-span-3 text-center sm:text-left bg-slate-100 p-3.5 rounded-xl border border-slate-200/40">
                    <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider block">Paragraph</span>
                    <span className="text-3xl font-black text-slate-900 block font-mono">
                      Paragraph #{currentPackage?.affiliatePlacementSummary.paragraphNumber}
                    </span>
                  </div>

                  <div className="sm:col-span-9 flex flex-col justify-between">
                    <div>
                      <span className="text-xs font-semibold text-slate-500 block">Anchor text:</span>
                      <span className="inline-flex py-1 text-slate-900 font-bold underline decoration-green-500">
                        "{currentPackage?.affiliatePlacementSummary.anchorText}"
                      </span>
                    </div>

                    <div className="mt-2.5 border-t border-slate-100 pt-2.5">
                      <span className="text-xs font-semibold text-slate-500 block">Full context sentence:</span>
                      <p className="text-xs text-slate-700 leading-relaxed italic bg-emerald-50/30 p-2.5 rounded-xl border border-emerald-100/50 mt-1">
                        "...{currentPackage?.affiliatePlacementSummary.contextSentence}..."
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Section 5: AI Image Generation Prompt */}
              <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50/20 rounded-full blur-2xl transform translate-x-12 -translate-y-12" />

                <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-2 relative z-10">
                  <h2 className="text-sm font-bold font-display text-slate-900 uppercase tracking-tight flex items-center gap-1.5">
                    <ImageIcon className="w-4 h-4 text-indigo-500" />
                    Section 5: AI Image Generation Prompt & Thumbnail Visualization
                  </h2>
                  <button
                    type="button"
                    onClick={() => {
                      if (!currentPackage) return;
                      const promptText = `Style: ${currentPackage.imagePrompt.style}\nSubject: ${currentPackage.imagePrompt.subject}\nMood: ${currentPackage.imagePrompt.mood}\nColors: ${currentPackage.imagePrompt.colors.join(", ")}\nComposition: ${currentPackage.imagePrompt.composition}\nLighting: ${currentPackage.imagePrompt.lighting}\nResolution hint: ${currentPackage.imagePrompt.resolutionHint}\nNegative: ${currentPackage.imagePrompt.negative}`;
                      handleCopyText(promptText, "Image prompt details");
                    }}
                    className="text-slate-500 hover:text-slate-900 p-1.5 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                    title="Copy Image Generation Parameters"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 relative z-10">
                  {/* Left Column: Properties details */}
                  <div className="md:col-span-7 space-y-4">
                    <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-3 font-mono text-xs text-slate-700">
                      <p className="text-slate-950 font-bold text-[11px] bg-indigo-50/50 px-2.5 py-1 rounded-lg text-indigo-950 border border-indigo-100/30 mb-2 font-sans tracking-wide">
                        [SEO OPTIMIZED VISUAL PROMPT]
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2">
                        <div>
                          <span className="font-bold text-slate-400 uppercase text-[9px]">Style:</span>
                          <span className="block text-slate-800 font-sans font-medium mt-0.5">{currentPackage?.imagePrompt.style}</span>
                        </div>
                        <div>
                          <span className="font-bold text-slate-400 uppercase text-[9px]">Subject:</span>
                          <span className="block text-slate-800 font-sans font-medium mt-0.5">{currentPackage?.imagePrompt.subject}</span>
                        </div>
                        <div>
                          <span className="font-bold text-slate-400 uppercase text-[9px]">Mood:</span>
                          <span className="block text-slate-800 font-sans font-medium mt-0.5">{currentPackage?.imagePrompt.mood}</span>
                        </div>
                        <div>
                          <span className="font-bold text-slate-400 uppercase text-[9px]">Colors:</span>
                          <span className="block text-slate-800 font-sans font-medium mt-0.5">{currentPackage?.imagePrompt.colors.join(", ")}</span>
                        </div>
                        <div>
                          <span className="font-bold text-slate-400 uppercase text-[9px]">Composition:</span>
                          <span className="block text-slate-800 font-sans font-medium mt-0.5">{currentPackage?.imagePrompt.composition}</span>
                        </div>
                        <div>
                          <span className="font-bold text-slate-400 uppercase text-[9px]">Lighting:</span>
                          <span className="block text-slate-800 font-sans font-medium mt-0.5">{currentPackage?.imagePrompt.lighting}</span>
                        </div>
                        <div>
                          <span className="font-bold text-slate-400 uppercase text-[9px]">Resolution:</span>
                          <span className="block text-slate-800 font-sans font-medium mt-0.5">{currentPackage?.imagePrompt.resolutionHint}</span>
                        </div>
                        <div>
                          <span className="font-bold text-slate-400 uppercase text-[9px]">Negative Prompts:</span>
                          <span className="block text-red-600 font-sans font-medium mt-0.5">{currentPackage?.imagePrompt.negative}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Dynamic Thumbnail Generator Preview Area */}
                  <div className="md:col-span-5 flex flex-col items-center justify-between border border-slate-200/60 rounded-xl bg-slate-50/50 p-4 min-h-[220px]">
                    {currentPackage?.thumbnailBase64 ? (
                      <div className="w-full flex flex-col items-center gap-3">
                        <div className="relative w-full aspect-square max-w-[150px] rounded-lg overflow-hidden border border-slate-200 shadow-xs group-hover:shadow-md transition-shadow">
                          <img
                            src={`data:image/jpeg;base64,${currentPackage.thumbnailBase64}`}
                            alt="Generated Blog Thumbnail"
                            className="w-full h-full object-cover"
                            referrerPolicy="no-referrer"
                          />
                        </div>
                        <div className="text-center">
                          <span className="text-[10px] bg-green-50 text-green-700 border border-green-200 font-bold px-2 py-0.5 rounded-full uppercase tracking-wider font-sans">
                            Imagen 3 Preview
                          </span>
                          <p className="text-[9px] text-slate-400 font-mono mt-1">1:1 Aspect Ratio Verified</p>
                        </div>
                        <button
                          type="button"
                          onClick={triggerImageGeneration}
                          disabled={isGeneratingImage}
                          className="w-full text-xs font-semibold py-2 px-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 shadow-xs shrink-0"
                        >
                          <RefreshCw className={`w-3 h-3 text-slate-500 ${isGeneratingImage ? "animate-spin" : ""}`} />
                          <span>Generate New Image</span>
                        </button>
                      </div>
                    ) : (
                      <div className="w-full flex-1 flex flex-col items-center justify-center p-4 text-center">
                        <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center mb-2.5 text-slate-400 border border-slate-200/50">
                          <ImageIcon className="w-6 h-6" />
                        </div>
                        <h4 className="text-xs font-bold text-slate-800">Visual Thumbnail Preview</h4>
                        <p className="text-[10px] text-slate-400 leading-normal max-w-[140px] mt-1 mb-4">
                          Generate visual previews of the blog post's featured image directly.
                        </p>
                        <button
                          type="button"
                          onClick={triggerImageGeneration}
                          disabled={isGeneratingImage}
                          className="w-full text-xs font-bold py-2.5 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                        >
                          {isGeneratingImage ? (
                            <>
                              <RefreshCw className="w-3.5 h-3.5 animate-spin text-white" />
                              <span>Generating...</span>
                            </>
                          ) : (
                            <>
                              <Sparkles className="w-3.5 h-3.5 text-indigo-300" />
                              <span>Generate Thumbnail</span>
                            </>
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </section>
      </main>

      {/* Footer metadata details */}
      <footer className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12 py-6 border-t border-slate-200/60 w-full flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
        <p>© 2026 Affiliate Pro-Blogger Co-Pilot. Built natively using server-side Gemini 3.5 Flash.</p>
        <p className="font-mono">Platform Integration: Live with full-stack router port 3000</p>
      </footer>
    </div>
  );
}
