import React, { useState } from "react";
import { Image, Sparkles, Download, AlertCircle, HelpCircle, Loader } from "lucide-react";

export default function ImageGenPanel() {
  const [prompt, setPrompt] = useState("Detailed cross-section diagram of the human brain labeling the cerebrum, cerebellum, and brainstem");
  const [size, setSize] = useState<"1K" | "2K" | "4K">("1K");
  const [aspect, setAspect] = useState("1:1");
  const [loading, setLoading] = useState(false);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setLoading(true);
    setImageUrl(null);
    setStatusMessage("Synthesizing pixels using gemini-3-pro-image-preview...");

    try {
      const response = await fetch("/api/generate-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, size, aspect })
      });
      const data = await response.json();
      
      if (response.ok) {
        setImageUrl(data.imageUrl);
        setStatusMessage("Image successfully generated!");
      } else {
        setStatusMessage("Error: " + (data.error || "Generation limit exceeded. Try a different concept description."));
        if (data.textResult) {
          console.log("Text explanation fallback:", data.textResult);
        }
      }
    } catch (err) {
      console.error(err);
      setStatusMessage("Network error during image generation.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full grid grid-cols-1 xl:grid-cols-12 gap-6 font-sans" id="image-gen-tab">
      
      {/* Control Panel (Left) */}
      <div className="xl:col-span-4 flex flex-col gap-4">
        <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
          <Image className="w-5 h-5 text-indigo-500" />
          Academic Visuals & Diagram Generator
        </h3>

        <div className="neo-flat p-5 flex flex-col gap-4">
          <div>
            <label className="text-xs font-mono text-slate-500 mb-1.5 block">Describe Your Study Diagram / Visual Aid</label>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="e.g. Infographic diagram of photosynthesis detailing sunlight, water absorption, and oxygen output..."
              rows={4}
              className="w-full px-4 py-3 rounded-2xl text-xs text-slate-800 placeholder-slate-400 border-0 neo-inset focus:ring-1 focus:ring-cyan-400 focus:outline-none leading-relaxed"
            />
          </div>

          {/* Size affordance requested explicitly by user guidelines (1K, 2K, 4K) */}
          <div>
            <label className="text-xs font-mono text-slate-500 mb-1.5 block">Select Resolution Size</label>
            <div className="grid grid-cols-3 gap-2">
              {(["1K", "2K", "4K"] as const).map((sz) => (
                <button
                  key={sz}
                  onClick={() => setSize(sz)}
                  className={`p-2.5 rounded-xl text-xs font-bold font-mono text-center transition-all ${
                    size === sz
                      ? "neo-inset text-cyan-600"
                      : "neo-flat-sm text-slate-500 hover:text-cyan-600"
                  }`}
                >
                  {sz} Resolution
                </button>
              ))}
            </div>
            <p className="text-[9px] text-slate-400 mt-1 font-mono">1K (1024px) • 2K (2048px) • 4K (4096px Super-HD)</p>
          </div>

          <div>
            <label className="text-xs font-mono text-slate-500 mb-1.5 block">Aspect Ratio</label>
            <div className="grid grid-cols-3 gap-1.5">
              {["1:1", "16:9", "9:16", "4:3", "3:4"].map((asp) => (
                <button
                  key={asp}
                  onClick={() => setAspect(asp)}
                  className={`p-2 rounded-lg text-xs font-mono transition-all ${
                    aspect === asp
                      ? "neo-inset text-cyan-600 font-bold"
                      : "neo-flat-sm text-slate-500 hover:text-cyan-600"
                  }`}
                >
                  {asp}
                </button>
              ))}
            </div>
          </div>

          <div className="text-[10px] text-slate-400 font-mono bg-white p-3 rounded-2xl shadow-sm flex items-start gap-1.5 leading-relaxed">
            <AlertCircle className="w-4 h-4 text-amber-500 shrink-0" />
            <span>Generates exact detailed study charts, educational cards, and flow structures directly usable in reports or Cram files. Powered by gemini-3-pro-image-preview.</span>
          </div>

          <button
            onClick={handleGenerate}
            disabled={loading || !prompt.trim()}
            className="w-full py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-bold shadow-md active:scale-95 transition-all flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <Loader className="w-4 h-4 animate-spin" /> Pixels processing...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-yellow-300 animate-pulse" /> Generate Diagram <span className="font-mono text-[9px] bg-indigo-500 text-indigo-100 px-1 py-0.5 rounded ml-1">PAID</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Render Output Area (Right) */}
      <div className="xl:col-span-8 flex flex-col gap-4">
        <div className="flex-1 p-6 neo-flat flex flex-col min-h-[450px]">
          <div className="flex justify-between items-center border-b border-slate-200 pb-3 mb-4">
            <h4 className="text-xs font-bold font-mono text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
              <Image className="w-4 h-4 text-indigo-500" />
              Generated Image Render Output
            </h4>
            {imageUrl && (
              <a
                href={imageUrl}
                download="emergency-study-diagram.png"
                className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-600 bg-white shadow-sm flex items-center gap-1 text-[10px]"
                title="Download high-resolution image"
              >
                <Download className="w-3.5 h-3.5" /> Save Image ({size})
              </a>
            )}
          </div>

          {loading ? (
            <div className="flex-1 flex flex-col items-center justify-center gap-3 text-slate-400 text-xs font-mono">
              <div className="w-12 h-12 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin" />
              <p>{statusMessage}</p>
              <p className="text-[10px] text-slate-500">Processing up to {size === "4K" ? "4096px Ultra-HD" : size === "2K" ? "2048px HD" : "1024px"} resolution...</p>
            </div>
          ) : imageUrl ? (
            <div className="flex-1 flex flex-col items-center justify-center bg-white rounded-2xl p-4 border border-slate-200/60 shadow-sm animate-fade-in">
              <img
                src={imageUrl}
                alt={prompt}
                referrerPolicy="no-referrer"
                className="max-h-[380px] max-w-full rounded-xl object-contain shadow-md"
              />
              <p className="text-[11px] text-slate-500 font-mono mt-3 text-center max-w-[500px]">
                {prompt}
              </p>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-slate-400 text-center text-xs">
              <div>
                <HelpCircle className="w-12 h-12 mx-auto mb-2 opacity-30 text-indigo-400" />
                <p className="font-semibold">No Image Rendered</p>
                <p className="text-[10px] mt-1 text-slate-500">
                  {statusMessage || "Describe a concept card, flashcard setup, outline map, or timeline chart."}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
