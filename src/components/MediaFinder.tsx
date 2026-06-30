import React, { useState } from "react";
import { Music, Search, Film, Flame, Play, Square, Sparkles } from "lucide-react";

export default function MediaFinder() {
  const [query, setQuery] = useState("the chest thumping scene where Matthew McConaughey sings in Wolf of Wall Street");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const handleSearch = async () => {
    if (!query.trim()) return;
    setLoading(true);
    setResult(null);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [{ role: "user", content: `Find the details, quotes, lyrics, and hype quotient of: ${query}` }],
          contextType: "scene-finder"
        })
      });
      const data = await response.json();
      
      if (response.ok) {
        setResult(data.text);
      } else {
        setResult("Error identifying scene: " + (data.error || "Please try again."));
      }
    } catch (err) {
      console.error(err);
      setResult("Network error. Could not contact scene identifying node.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full grid grid-cols-1 xl:grid-cols-12 gap-6 font-sans" id="media-finder-tab">
      
      {/* Search Bar Panel (Left) */}
      <div className="xl:col-span-4 flex flex-col gap-4">
        <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
          <Film className="w-5 h-5 text-indigo-500 animate-pulse" />
          Voice & Vibe Media Finder
        </h3>

        <div className="neo-flat p-5 flex flex-col gap-4">
          <div>
            <label className="text-xs font-mono text-slate-500 mb-1.5 block">Describe the scene, song, or meme vibe</label>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="e.g. that upbeat violin song from Sherlock Holmes"
              className="w-full px-4 py-3 rounded-2xl text-xs text-slate-800 placeholder-slate-400 border-0 neo-inset focus:ring-1 focus:ring-cyan-400 focus:outline-none"
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            />
          </div>

          <div className="flex flex-wrap gap-1.5 mt-1">
            <span className="text-[10px] text-slate-400 w-full font-mono mb-1">Stuck in your head? Quick queries:</span>
            {[
              "matthew mcconaughey beating chest",
              "gollum talking to himself meme",
              "cyberpunk high speed cramming music",
              "eye of the tiger lyrics training scene"
            ].map((tmpl) => (
              <button
                key={tmpl}
                onClick={() => {
                  setQuery(tmpl);
                  // Trigger search immediately
                  setTimeout(() => handleSearch(), 100);
                }}
                className="text-[10px] px-2.5 py-1 rounded-xl text-slate-600 neo-flat-sm hover:text-cyan-600"
              >
                {tmpl}
              </button>
            ))}
          </div>

          <button
            onClick={handleSearch}
            disabled={loading || !query.trim()}
            className="w-full py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-bold shadow-md active:scale-95 transition-all flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <Search className="w-4 h-4 animate-spin" /> Retrieving scene...
              </>
            ) : (
              <>
                <Music className="w-4 h-4 text-pink-300" /> Retrieve Cinematic Hype <span className="font-mono text-[9px] bg-indigo-500 text-indigo-100 px-1 py-0.5 rounded ml-1">FAST</span>
              </>
            )}
          </button>
        </div>

        {/* Live Audio Waves Simulator */}
        <div className="p-5 rounded-3xl bg-slate-950 shadow-md text-xs text-white border border-slate-800 flex flex-col gap-3">
          <div className="flex justify-between items-center">
            <span className="font-mono text-pink-400 font-bold uppercase tracking-wider flex items-center gap-1.5">
              <Music className="w-4 h-4" /> Cognitive Booster Station
            </span>
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className={`p-2 rounded-xl text-xs flex items-center justify-center transition-all ${
                isPlaying
                  ? "bg-rose-500 text-white shadow-lg animate-pulse"
                  : "bg-slate-800 text-slate-300"
              }`}
            >
              {isPlaying ? <Square className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            </button>
          </div>

          <p className="text-[10px] text-slate-400 leading-normal">
            {isPlaying ? "📻 STREAMING AMBIENT FOCUS SINE-WAVES..." : "Stream synthesized cognitive stimulation tracks to eliminate cram anxiety."}
          </p>

          {/* Graphical audio waves bars */}
          <div className="flex items-end justify-center gap-1 h-12 pt-2 pb-1">
            {[12, 28, 45, 18, 55, 32, 60, 42, 22, 50, 65, 30, 15, 40, 24].map((h, i) => (
              <span
                key={i}
                className="w-1.5 bg-gradient-to-t from-indigo-500 via-pink-500 to-rose-400 rounded-full transition-all duration-300"
                style={{
                  height: isPlaying ? `${Math.floor(Math.random() * 40) + 10}px` : "4px",
                  animation: isPlaying ? `pulse 0.6s ease-in-out infinite alternate` : "none",
                  animationDelay: `${i * 0.05}s`
                }}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Result Display Area (Right) */}
      <div className="xl:col-span-8 flex flex-col gap-4">
        <div className="flex-1 p-6 neo-flat flex flex-col min-h-[400px]">
          <div className="flex justify-between items-center border-b border-slate-200 pb-3 mb-4">
            <h4 className="text-xs font-bold font-mono text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
              <Search className="w-4 h-4 text-indigo-500" />
              Identified Media Profile & Hype Quote
            </h4>
            <span className="text-[10px] font-mono text-slate-400 bg-white px-2 py-0.5 rounded-lg shadow-sm font-bold">
              VIBE SYNC
            </span>
          </div>

          {loading ? (
            <div className="flex-1 flex flex-col items-center justify-center gap-2.5 text-slate-400 text-xs font-mono">
              <div className="w-10 h-10 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin" />
              <p>Analyzing audio cues, dialog transcripts, and movie history...</p>
              <p className="text-[10px] text-slate-400">Parsing reference library using Gemini Neural Search</p>
            </div>
          ) : result ? (
            <div className="flex-1 overflow-y-auto max-h-[500px] pr-2">
              <div className="p-5 bg-white rounded-2xl border border-slate-200/60 shadow-sm leading-relaxed text-sm text-slate-700 prose prose-indigo">
                <div className="flex items-center gap-1.5 text-xs text-rose-500 font-bold uppercase tracking-widest mb-3 font-mono">
                  <Flame className="w-4 h-4 animate-bounce text-rose-500" />
                  Media Identified Successfully
                </div>
                <div className="whitespace-pre-wrap leading-relaxed">
                  {result}
                </div>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-slate-400 text-center text-xs">
              <div>
                <Search className="w-10 h-10 mx-auto mb-2 opacity-30 text-indigo-400" />
                <p className="font-semibold">Vibe Profile is Offline</p>
                <p className="text-[10px] mt-1 text-slate-500">Search for quotes, song vibes, movie clips, or meme references to channel hyper-alert flow state.</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
