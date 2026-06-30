import React, { useState, useEffect, useRef } from "react";
import { AlertOctagon, PhoneCall, Zap, Flame, ShieldAlert, Check, ShoppingBag, Volume2, VolumeX, Mic, MicOff } from "lucide-react";

interface PanicPanelProps {
  onTriggerDelivery: (itemName: string) => void;
  activeDelivery: any;
}

export default function PanicPanel({ onTriggerDelivery, activeDelivery }: PanicPanelProps) {
  const [panicInput, setPanicInput] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [loading, setLoading] = useState(false);
  const [solution, setSolution] = useState<string | null>(null);
  const [triggeredItem, setTriggeredItem] = useState<{ item: string; reason: string } | null>(null);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [speechFeedback, setSpeechFeedback] = useState(true);

  const recognitionRef = useRef<any>(null);

  // Initialize Web Speech API for voice recognition if supported
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      rec.continuous = false;
      rec.interimResults = false;
      rec.lang = "en-US";

      rec.onstart = () => {
        setIsListening(true);
        playSynthBeep(800, 0.15); // futuristic alert beep
      };

      rec.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setPanicInput(transcript);
        handleSolvePanic(transcript);
      };

      rec.onerror = (err: any) => {
        console.error("Speech recognition error:", err);
        setIsListening(false);
      };

      rec.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = rec;
    }
  }, []);

  // Web Audio API beep generator
  const playSynthBeep = (freq = 440, duration = 0.1) => {
    if (!soundEnabled) return;
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      
      gain.gain.setValueAtTime(0.2, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch (e) {
      console.error(e);
    }
  };

  const playPanicAlarm = () => {
    if (!soundEnabled) return;
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const now = ctx.currentTime;
      
      // Retro sci-fi sweep sound
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();

      osc1.type = "sawtooth";
      osc1.frequency.setValueAtTime(150, now);
      osc1.frequency.linearRampToValueAtTime(600, now + 0.3);
      osc1.frequency.linearRampToValueAtTime(150, now + 0.6);

      osc2.type = "triangle";
      osc2.frequency.setValueAtTime(300, now);
      osc2.frequency.linearRampToValueAtTime(1200, now + 0.3);
      osc2.frequency.linearRampToValueAtTime(300, now + 0.6);

      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.8);

      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(ctx.destination);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 0.8);
      osc2.stop(now + 0.8);
    } catch (e) {
      console.error(e);
    }
  };

  const speakText = (text: string) => {
    if (!speechFeedback) return;
    try {
      window.speechSynthesis.cancel(); // Stop ongoing speech
      const cleanTextForSpeech = text.replace(/[*#`\-]/g, " ").substring(0, 250); // limit for conciseness
      const utterance = new SpeechSynthesisUtterance(cleanTextForSpeech);
      utterance.rate = 1.05;
      utterance.pitch = 1.0;
      window.speechSynthesis.speak(utterance);
    } catch (e) {
      console.error("Text to speech failed:", e);
    }
  };

  const toggleListen = () => {
    if (isListening) {
      recognitionRef.current?.stop();
    } else {
      if (recognitionRef.current) {
        recognitionRef.current.start();
      } else {
        // Fallback simulated listening
        setIsListening(true);
        playSynthBeep(600, 0.1);
        setTimeout(() => {
          setIsListening(false);
          const mockPrompts = [
            "I have an exam in 30 minutes and haven't opened the slides",
            "My presentation starts in 5 minutes and I forgot my charger",
            "I am falling asleep but have to submit code in 1 hour",
            "Terrible headache and I have a job interview right now"
          ];
          const randomPrompt = mockPrompts[Math.floor(Math.random() * mockPrompts.length)];
          setPanicInput(randomPrompt);
          handleSolvePanic(randomPrompt);
        }, 3000);
      }
    }
  };

  const handleSolvePanic = async (textToSolve: string) => {
    if (!textToSolve.trim()) return;
    setLoading(true);
    setSolution(null);
    setTriggeredItem(null);
    playPanicAlarm();

    try {
      const res = await fetch("/api/solve-panic", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: textToSolve }),
      });
      const data = await res.json();
      
      if (res.ok) {
        setSolution(data.solution);
        speakText(data.solution);
        if (data.deliveryTrigger) {
          setTriggeredItem(data.deliveryTrigger);
          // Auto-trigger delivery on the dashboard!
          onTriggerDelivery(data.deliveryTrigger.item);
          playSynthBeep(1200, 0.4);
        }
      } else {
        setSolution("Error generating immediate fix: " + (data.error || "Please try again."));
      }
    } catch (err: any) {
      console.error(err);
      setSolution("Network failure. Check server is running. Simulation override active: Breathe deeply, prioritize safety!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full flex flex-col gap-6" id="panic-container">
      {/* Upper header controls */}
      <div className="flex justify-between items-center p-3 neo-inset">
        <span className="text-xs font-mono text-slate-500 tracking-wider flex items-center gap-1.5">
          <ShieldAlert className="w-4 h-4 text-rose-500 animate-pulse" />
          EMERGENCY COGNITIVE FIREWALL
        </span>
        <div className="flex gap-2">
          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            className={`p-2 rounded-xl text-xs flex items-center justify-center transition-all ${
              soundEnabled
                ? "shadow-[-2px_-2px_5px_rgba(255,255,255,0.9),2px_2px_5px_rgba(0,0,0,0.1)] text-indigo-600 bg-indigo-50"
                : "shadow-[inset_-2px_-2px_5px_rgba(255,255,255,0.9),inset_2px_2px_5px_rgba(0,0,0,0.1)] text-slate-400 bg-[#eef2f7]"
            }`}
            title={soundEnabled ? "Disable UI Beeps" : "Enable UI Beeps"}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>
          <button
            onClick={() => {
              setSpeechFeedback(!speechFeedback);
              if (speechFeedback) window.speechSynthesis.cancel();
            }}
            className={`px-3 py-1.5 rounded-xl text-xs flex items-center gap-1 transition-all ${
              speechFeedback
                ? "shadow-[-2px_-2px_5px_rgba(255,255,255,0.9),2px_2px_5px_rgba(0,0,0,0.1)] text-emerald-600 bg-emerald-50"
                : "shadow-[inset_-2px_-2px_5px_rgba(255,255,255,0.9),inset_2px_2px_5px_rgba(0,0,0,0.1)] text-slate-400 bg-[#eef2f7]"
            }`}
          >
            Voice Feedback: <span className="font-bold">{speechFeedback ? "ON" : "OFF"}</span>
          </button>
        </div>
      </div>

      {/* Main interactive segment */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* Giant Panic Button Frame (Left) */}
        <div className="lg:col-span-5 flex flex-col items-center justify-center py-6">
          <div className="relative flex items-center justify-center p-8 rounded-full neo-flat">
            {/* Pulsing hazard rings */}
            <div className={`absolute inset-0 rounded-full bg-rose-500/10 blur-xl ${loading || isListening ? "animate-ping opacity-70" : "opacity-0"}`} />
            
            <button
              onClick={() => {
                const speechStr = "Entering panic protocol. What is the emergency?";
                setPanicInput("");
                setSolution(null);
                setTriggeredItem(null);
                speakText(speechStr);
                toggleListen();
              }}
              className={`relative flex flex-col items-center justify-center w-52 h-52 rounded-full cursor-pointer transition-all duration-300 neo-flat panic-glow border-[6px] border-[#e0e5ec] active:shadow-inner text-white`}
              style={{
                background: isListening 
                  ? "linear-gradient(135deg, #10b981, #0d9488)"
                  : loading
                  ? "linear-gradient(135deg, #f59e0b, #ea580c)"
                  : "linear-gradient(135deg, #f87171, #dc2626)"
              }}
              id="panic-button-trigger"
            >
              {isListening ? (
                <>
                  <Mic className="w-16 h-16 animate-bounce" />
                  <span className="text-xs font-mono tracking-widest uppercase mt-3 font-semibold">Listening Voice...</span>
                </>
              ) : loading ? (
                <>
                  <Flame className="w-16 h-16 animate-spin" />
                  <span className="text-xs font-mono tracking-widest uppercase mt-3 font-semibold">Solving...</span>
                </>
              ) : (
                <>
                  <AlertOctagon className="w-20 h-20 drop-shadow-lg" />
                  <span className="text-sm font-bold tracking-widest uppercase mt-3 drop-shadow-md">PANIC NOW</span>
                  <span className="text-[10px] opacity-80 tracking-normal text-rose-100 italic">Click or Speak</span>
                </>
              )}
            </button>
          </div>
          <p className="text-center text-xs text-slate-500 mt-4 font-mono max-w-[280px]">
            {isListening 
              ? "Speak now. State your crisis clearly." 
              : "Hit button to initiate emergency vocal analysis & automated rescue."}
          </p>
        </div>

        {/* Input & Output Action Panel (Right) */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          <div className="p-5 neo-flat">
            <h3 className="text-sm font-bold text-slate-800 mb-3 flex items-center gap-1.5">
              <Zap className="w-4 h-4 text-amber-500" />
              State Your Crisis
            </h3>
            <div className="flex gap-2">
              <input
                type="text"
                value={panicInput}
                onChange={(e) => setPanicInput(e.target.value)}
                placeholder="e.g., Chemistry quiz starts in 15 mins and I haven't studied"
                className="flex-1 px-4 py-3 rounded-2xl text-slate-800 placeholder-slate-400 text-sm neo-inset focus:ring-2 focus:ring-rose-400 focus:outline-none"
                onKeyDown={(e) => e.key === "Enter" && handleSolvePanic(panicInput)}
              />
              <button
                onClick={() => handleSolvePanic(panicInput)}
                disabled={loading || !panicInput.trim()}
                className="px-5 py-3 rounded-2xl bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold neo-flat active:scale-95 transition-all disabled:opacity-50 disabled:scale-100 hover:text-cyan-400"
              >
                Solve
              </button>
            </div>
            
            <div className="flex flex-wrap gap-2 mt-3">
              <span className="text-[11px] text-slate-400 self-center">Try these quick templates:</span>
              {[
                "falling asleep exam soon",
                "battery 2% missed charger",
                "headache before meeting"
              ].map((tmpl) => (
                <button
                  key={tmpl}
                  onClick={() => {
                    setPanicInput(tmpl);
                    handleSolvePanic(tmpl);
                  }}
                  className="text-[10px] px-2.5 py-1 rounded-full text-slate-600 bg-white shadow-[1px_1px_3px_rgba(0,0,0,0.05),-1px_-1px_3px_rgba(255,255,255,0.8)] hover:text-rose-500"
                >
                  {tmpl}
                </button>
              ))}
            </div>
          </div>

          {/* Interactive Live Output */}
          {(solution || loading) && (
            <div className="p-6 border-l-4 border-rose-500 neo-flat transition-all animate-fade-in">
              <div className="flex justify-between items-center mb-3">
                <span className="text-xs font-mono text-rose-500 font-bold uppercase tracking-wider animate-pulse flex items-center gap-1">
                  <Flame className="w-3.5 h-3.5 text-rose-500" />
                  Live Cognitive Emergency Action Plan
                </span>
                {solution && (
                  <button
                    onClick={() => speakText(solution)}
                    className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 bg-white shadow-sm flex items-center gap-1 text-[10px]"
                    title="Repeat Voice Solution"
                  >
                    <Volume2 className="w-3 h-3" /> Replay Voice
                  </button>
                )}
              </div>

              {loading ? (
                <div className="py-4 flex flex-col gap-2 items-center justify-center text-slate-500 text-xs font-mono">
                  <div className="w-8 h-8 rounded-full border-2 border-rose-500 border-t-transparent animate-spin" />
                  <span>Synthesizing cognitive escape plan...</span>
                </div>
              ) : (
                <div className="text-slate-700 text-sm whitespace-pre-wrap leading-relaxed font-sans prose prose-slate">
                  {solution}
                </div>
              )}

              {/* Delivery auto order notification */}
              {triggeredItem && (
                <div className="mt-4 p-4 rounded-2xl bg-indigo-50/70 border border-indigo-100 flex items-center justify-between gap-3 animate-bounce">
                  <div className="flex items-center gap-2.5">
                    <div className="p-2 rounded-xl bg-indigo-100 text-indigo-600">
                      <ShoppingBag className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-indigo-900">
                        Auto-Ordered: {triggeredItem.item}
                      </h4>
                      <p className="text-[10px] text-indigo-600 font-medium">
                        Reason: {triggeredItem.reason} • Dispatched in 10-Min errand lane!
                      </p>
                    </div>
                  </div>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 font-mono font-bold flex items-center gap-0.5">
                    <Check className="w-3 h-3" /> DISPATCHED
                  </span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
