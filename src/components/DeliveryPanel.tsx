import React, { useState, useEffect, useRef } from "react";
import {
  ShoppingBag, Truck, Check, Clock, ShieldAlert, DollarSign, Plus, Minus,
  ArrowRight, Sparkles, Search, MapPin, User, Phone, CreditCard, ChevronRight, RefreshCw, Eye,
  ExternalLink, Copy, Share2, MessageSquare, AlertTriangle, Info, Map, Percent, ShieldCheck, Send, PhoneCall, Home
} from "lucide-react";
import { DeliveryItem } from "../types";

interface DeliveryPanelProps {
  onOrderCompleted: (itemName: string) => void;
  activeDeliveryName: string | null;
  onClearDelivery: () => void;
}

interface SavedAddress {
  name: string;
  phone: string;
  flat: string;
  area: string;
  city: string;
  landmark: string;
}

export default function DeliveryPanel({ onOrderCompleted, activeDeliveryName, onClearDelivery }: DeliveryPanelProps) {
  // Search state
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  // Cart state
  const [cart, setCart] = useState<Array<{ item: any; quantity: number }>>([]);
  
  // Checkout & Saved Address state
  const [address, setAddress] = useState<SavedAddress>({
    name: "",
    phone: "",
    flat: "",
    area: "",
    city: "Mumbai",
    landmark: ""
  });
  const [hasSavedAddress, setHasSavedAddress] = useState(false);
  const [isEditingAddress, setIsEditingAddress] = useState(false);

  // Payment State
  const [paymentMethod, setPaymentMethod] = useState<"COD" | "UPI" | "CARD">("UPI");
  const [isPaying, setIsPaying] = useState(false);
  const [paymentCompleted, setPaymentCompleted] = useState(false);

  // High-Fidelity Blinkit / Zepto style checkout states
  const [couponCode, setCouponCode] = useState<string>("");
  const [couponInput, setCouponInput] = useState<string>("");
  const [deliverySlot, setDeliverySlot] = useState<"instant" | "scheduled">("instant");
  const [deliveryInstructions, setDeliveryInstructions] = useState<string[]>([]);
  const [slideVal, setSlideVal] = useState<number>(0);
  const [checkoutStep, setCheckoutStep] = useState<"cart" | "processing" | "placed" | "bridge-checkout">("cart");
  const [processingStatus, setProcessingStatus] = useState<string>("");
  const [realCartChecked, setRealCartChecked] = useState<Record<string, boolean>>({});

  // Interactive Rider Live Chat/Call states
  const [chatInput, setChatInput] = useState<string>("");
  const [chatMessages, setChatMessages] = useState<Array<{ sender: "user" | "rider"; text: string; time: string }>>([
    { sender: "rider", text: "Hello! I have received your urgent order instructions. Currently packing up at the merchant hub.", time: "Just now" }
  ]);
  const [showChat, setShowChat] = useState(false);
  const [showCall, setShowCall] = useState(false);
  const [activeCallStatus, setActiveCallStatus] = useState<"ringing" | "connected" | "ended">("ringing");
  const [callSeconds, setCallSeconds] = useState(0);
  const [copiedFeedback, setCopiedFeedback] = useState(false);

  const chatContainerRef = useRef<HTMLDivElement>(null);

  // Active Dispatch State
  const [activeItem, setActiveItem] = useState<any | null>(null);
  const [deliveryProgress, setDeliveryProgress] = useState(0); // 0 to 100
  const [deliveryStatus, setDeliveryStatus] = useState<"idle" | "confirmed" | "assembling" | "transit" | "nearby" | "arrived">("idle");
  const [remainingSeconds, setRemainingSeconds] = useState(45);
  
  // Rider details
  const riderName = "Amit Kumar";
  const riderPhone = "+91 98765 43210";
  const riderVehicle = "MH-12-EQ-8832 (Electric Scooter)";

  // Hybrid Connection Mode: "bridge" connects to real Swiggy/Blinkit/Zepto apps, "sandbox" is mock simulation
  const [connectionMode, setConnectionMode] = useState<"bridge" | "sandbox">("sandbox");

  // Helper to generate a copyable and shareable template containing the exact products, deep links, and recipient details
  const getCartCopyTemplate = () => {
    let text = `🚨 CLUTCH.AI EMERGENCY COURIER CARGO:\n`;
    text += `=====================================\n`;
    text += `Hello! I am placing an emergency quick commerce order. Please find the items below:\n\n`;
    text += `🛒 EMERGENCY PRODUCTS:\n`;
    cart.forEach((c, idx) => {
      const q = encodeURIComponent(c.item.name);
      let searchUrl = `https://blinkit.com/s/?q=${q}`;
      if (c.item.platform === "Zepto") {
        searchUrl = `https://www.zepto.com/search?query=${q}`;
      } else if (c.item.platform === "Instamart") {
        searchUrl = `https://www.swiggy.com/instamart/search?query=${q}`;
      }
      text += `• [${c.item.platform || "Q-Comm"}] ${c.quantity}x ${c.item.name}\n`;
      text += `  👉 Open & Add: ${searchUrl}\n`;
    });
    
    text += `\n📍 EMERGENCY DELIVERY TARGET:\n`;
    text += `• Recipient: ${address.name || "N/A"}\n`;
    text += `• Mobile: ${address.phone || "N/A"}\n`;
    text += `• Address: ${address.flat || ""}, ${address.area || ""}, ${address.city || ""}\n`;
    if (address.landmark) {
      text += `• Landmark: ${address.landmark}\n`;
    }
    text += `=====================================\n`;
    text += `Sent via CLUTCH.AI Last Minute Life Saver`;
    return text;
  };

  const copyCartToClipboard = () => {
    const text = getCartCopyTemplate();
    navigator.clipboard.writeText(text);
    setCopiedFeedback(true);
    setTimeout(() => setCopiedFeedback(false), 3000);
  };

  const shareToWhatsApp = () => {
    const text = getCartCopyTemplate();
    const url = `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`;
    window.open(url, "_blank");
  };

  // Load saved address on mount
  useEffect(() => {
    const saved = localStorage.getItem("clutch_delivery_address");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setAddress(parsed);
        setHasSavedAddress(true);
      } catch (e) {
        console.error("Failed to parse saved address", e);
      }
    } else {
      // Pre-populate with realistic default address so they don't have to fill it to test the 10-minute delivery flow!
      const defaultAddr = {
        name: "Kalyani Garg",
        phone: "+91 99123 45678",
        flat: "Flat 503, Wing A, Royal Residency",
        area: "Carter Road, Bandra West",
        city: "Mumbai",
        landmark: "Near Cafe Coffee Day"
      };
      setAddress(defaultAddr);
      setHasSavedAddress(true);
      localStorage.setItem("clutch_delivery_address", JSON.stringify(defaultAddr));
    }
  }, []);

  // Sync active delivery from Panic button triggers!
  useEffect(() => {
    if (activeDeliveryName) {
      // Create a rapid-action mock item for the triggered delivery
      const panicKit = {
        id: "panic-kit-" + Date.now(),
        name: activeDeliveryName,
        price: "₹149",
        rawPrice: 149,
        platform: "Blinkit",
        deliveryTime: "8 mins",
        category: "Medicine",
        iconName: "🚨",
        items: ["Urgent Rescue Capsule", "Cortisol Inhibitor", "Energy Chews"]
      };
      
      // Auto-populate cart with this panic kit
      setCart([{ item: panicKit, quantity: 1 }]);
      setActiveItem(panicKit);
      
      // If we have saved address, skip straight to payment/dispatch
      if (hasSavedAddress) {
        setDeliveryStatus("confirmed");
        setRemainingSeconds(45);
        setDeliveryProgress(5);
      } else {
        // Needs address input first
        setIsEditingAddress(true);
      }
    }
  }, [activeDeliveryName]);

  // Simulation timer for delivery tracking
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (deliveryStatus !== "idle" && deliveryStatus !== "arrived") {
      interval = setInterval(() => {
        setRemainingSeconds((prev) => {
          if (prev <= 1) {
            setDeliveryStatus("arrived");
            setDeliveryProgress(100);
            return 0;
          }
          const nextSec = prev - 1;
          const totalDuration = 45;
          const pct = Math.round(((totalDuration - nextSec) / totalDuration) * 100);
          setDeliveryProgress(pct);

          if (pct >= 85) {
            setDeliveryStatus("nearby");
          } else if (pct >= 40) {
            setDeliveryStatus("transit");
          } else if (pct >= 15) {
            setDeliveryStatus("assembling");
          } else {
            setDeliveryStatus("confirmed");
          }
          return nextSec;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [deliveryStatus]);

  // Execute product search
  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!searchQuery.trim()) return;

    setIsSearching(true);
    try {
      const res = await fetch("/api/delivery/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: searchQuery })
      });
      const data = await res.json();
      if (res.ok) {
        setSearchResults(data.items || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSearching(false);
    }
  };

  // Run a default quick search on load if empty
  useEffect(() => {
    setSearchQuery("Energy drink tablets coffee");
    const delayDebounceFn = setTimeout(() => {
      handleQuickSearch("Energy drink coffee Crocin");
    }, 500);
    return () => clearTimeout(delayDebounceFn);
  }, []);

  const handleQuickSearch = async (query: string) => {
    setSearchQuery(query);
    setIsSearching(true);
    try {
      const res = await fetch("/api/delivery/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query })
      });
      const data = await res.json();
      if (res.ok) {
        setSearchResults(data.items || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSearching(false);
    }
  };

  const addToCart = (item: any) => {
    const existing = cart.find(i => i.item.id === item.id);
    if (existing) {
      setCart(cart.map(i => i.item.id === item.id ? { ...i, quantity: i.quantity + 1 } : i));
    } else {
      setCart([...cart, { item, quantity: 1 }]);
    }
  };

  const handleInstantAutoOrder = (item: any) => {
    if (!item) return;
    setCart([{ item, quantity: 1 }]);
    setActiveItem(item);
    setPaymentMethod("COD");
    setPaymentCompleted(true);
    setDeliveryStatus("confirmed");
    setRemainingSeconds(45);
    setDeliveryProgress(5);
  };

  const removeFromCart = (itemId: string) => {
    const existing = cart.find(i => i.item.id === itemId);
    if (!existing) return;
    if (existing.quantity === 1) {
      setCart(cart.filter(i => i.item.id !== itemId));
    } else {
      setCart(cart.map(i => i.item.id === itemId ? { ...i, quantity: i.quantity - 1 } : i));
    }
  };

  const handleSaveAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!address.name || !address.phone || !address.flat || !address.area) {
      alert("Please fill in all mandatory address details.");
      return;
    }
    localStorage.setItem("clutch_delivery_address", JSON.stringify(address));
    setHasSavedAddress(true);
    setIsEditingAddress(false);
  };

  // Pricing math
  const getSubtotal = () => {
    return cart.reduce((sum, item) => sum + (item.item.rawPrice * item.quantity), 0);
  };
  const getGST = () => Math.round(getSubtotal() * 0.18);
  const getDeliveryCharge = () => {
    if (couponCode === "FREE8MINS") return 0;
    return getSubtotal() > 0 ? 35 : 0;
  };
  const getEmergencySurge = () => (getSubtotal() > 0 ? 20 : 0);
  
  const getDiscount = () => {
    if (couponCode === "CLUTCHSAVE") return Math.min(getSubtotal(), 100);
    if (couponCode === "RESCUE50") return Math.round(getSubtotal() * 0.5);
    return 0;
  };

  const getTotal = () => {
    const value = getSubtotal() + getGST() + getDeliveryCharge() + getEmergencySurge() - getDiscount();
    return Math.max(value, 0);
  };

  // Generate real dynamic UPI link
  const getUPILink = () => {
    const amount = getTotal();
    const transactionId = `CLUTCH${Date.now()}`;
    return `upi://pay?pa=clutchai@ybl&pn=CLUTCH.AI&am=${amount}&cu=INR&tn=Emergency%20Rescue%20Order%20${transactionId}`;
  };

  const startCheckoutProcessing = () => {
    setCheckoutStep("processing");
    setSlideVal(0);
    setProcessingStatus("Contacting secure banking servers...");
    
    setTimeout(() => {
      setProcessingStatus("Verifying transaction tokens & balance locks...");
    }, 1200);

    setTimeout(() => {
      setProcessingStatus("Allocating items from Blinkit dark store hub...");
    }, 2400);

    setTimeout(() => {
      setProcessingStatus("Assigning express delivery rider Amit Kumar (MH-12-EQ-8832)...");
    }, 3600);

    setTimeout(() => {
      setProcessingStatus("Starting scooter engine & packing emergency kit... 🛵💨");
    }, 4800);

    setTimeout(() => {
      setCheckoutStep("placed");
      setPaymentCompleted(true);
      
      // Auto-trigger map delivery state
      setActiveItem(cart[0]?.item || { name: "Emergency Items", iconName: "📦", platform: "Blinkit", id: "custom" });
      setDeliveryStatus("confirmed");
      setRemainingSeconds(45);
      setDeliveryProgress(5);
    }, 6000);
  };

  const placeOrder = () => {
    if (cart.length === 0) return;
    if (!hasSavedAddress) {
      setIsEditingAddress(true);
      return;
    }

    if (connectionMode === "bridge") {
      setCheckoutStep("bridge-checkout");
      setSlideVal(0);
      return;
    }

    if (paymentMethod === "UPI" && !paymentCompleted) {
      setIsPaying(true);
      return;
    }

    if (paymentMethod === "CARD" && !paymentCompleted) {
      setIsPaying(true);
      return;
    }

    // Direct dispatch for COD or previously settled
    startCheckoutProcessing();
  };

  const confirmUPIPayment = () => {
    setIsPaying(false);
    startCheckoutProcessing();
  };

  const clearActiveDelivery = () => {
    setActiveItem(null);
    setDeliveryStatus("idle");
    setDeliveryProgress(0);
    setCart([]);
    setPaymentCompleted(false);
    setCheckoutStep("cart");
    setCouponCode("");
    setCouponInput("");
    setDeliveryInstructions([]);
    setSlideVal(0);
    setChatMessages([
      { sender: "rider", text: "Hello! I have received your urgent order instructions. Currently packing up at the merchant hub.", time: "Just now" }
    ]);
    setShowChat(false);
    setShowCall(false);
    onClearDelivery();
  };

  // Call Timer Effect
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (showCall && activeCallStatus === "connected") {
      interval = setInterval(() => {
        setCallSeconds((prev) => prev + 1);
      }, 1000);
    } else {
      setCallSeconds(0);
    }
    return () => clearInterval(interval);
  }, [showCall, activeCallStatus]);

  // Auto-initiate call from Amit Kumar when delivery arrives!
  useEffect(() => {
    if (deliveryStatus === "arrived" && activeItem) {
      const delayCall = setTimeout(() => {
        setShowCall(true);
        setActiveCallStatus("ringing");
      }, 1500);
      return () => clearTimeout(delayCall);
    }
  }, [deliveryStatus, activeItem]);

  const handleSendChatMessage = (textToSend?: string) => {
    const msg = textToSend || chatInput;
    if (!msg.trim()) return;

    // Add user message
    const newUserMsg = { sender: "user" as const, text: msg, time: "Just now" };
    setChatMessages((prev) => [...prev, newUserMsg]);
    if (!textToSend) setChatInput("");

    // Scroll to bottom
    setTimeout(() => {
      if (chatContainerRef.current) {
        chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
      }
    }, 100);

    // Formulate realistic automated reply from Amit Kumar based on delivery progress/status
    setTimeout(() => {
      let riderReply = "Got it! Reaching your location as fast as possible. Drive safe is priority!";
      const norm = msg.toLowerCase();
      
      if (norm.includes("change") || norm.includes("cash") || norm.includes("100") || norm.includes("500")) {
        riderReply = "Sure, I have change available for ₹500 and ₹100. Will keep it ready!";
      } else if (norm.includes("gate") || norm.includes("security") || norm.includes("guard")) {
        riderReply = "Understood, will hand it over to the society gate guard and post a photo here.";
      } else if (norm.includes("bell") || norm.includes("silent") || norm.includes("noise") || norm.includes("wake")) {
        riderReply = "Got it! I will leave it at the doorstep and drop a text. Won't ring the bell. 🤫";
      } else if (norm.includes("phone") || norm.includes("call")) {
        riderReply = "Yes, I will call you once I pull up near your building wing.";
      } else if (norm.includes("hurry") || norm.includes("fast") || norm.includes("emergency") || norm.includes("quick")) {
        riderReply = "Yes sir, fully understand it is an emergency! Zooming safely through green lanes now. 🛵💨";
      } else {
        // Status-based replies
        if (deliveryStatus === "confirmed" || deliveryStatus === "assembling") {
          riderReply = "Hello, I am currently waiting at the dark store hub while they package your items. Will leave shortly!";
        } else if (deliveryStatus === "transit") {
          riderReply = "Currently driving on the main road towards Carter Road! Traffic is light, should be there in a couple of minutes. 🛵";
        } else if (deliveryStatus === "nearby") {
          riderReply = "Just entering the main royal residency gates now. Looking for Wing A elevator!";
        } else if (deliveryStatus === "arrived") {
          riderReply = "I have reached outside your flat! Please collect the emergency package. Thank you!";
        }
      }

      setChatMessages((prev) => [...prev, { sender: "rider" as const, text: riderReply, time: "Just now" }]);
      
      // Scroll to bottom
      setTimeout(() => {
        if (chatContainerRef.current) {
          chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
        }
      }, 100);
    }, 1000);
  };

  const triggerCallSimulation = () => {
    setShowCall(true);
    setActiveCallStatus("ringing");
    setCallSeconds(0);
  };

  const getFormattedCallTime = () => {
    const mins = Math.floor(callSeconds / 60);
    const secs = callSeconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  // Dynamic vector road map path coordinate calculation for scooter
  const getScooterStyle = () => {
    // Rider travels from Hub (bottom right) to User Home (top left)
    const startX = 300;
    const startY = 160;
    const endX = 30;
    const endY = 40;
    
    const currX = startX - ((startX - endX) * (deliveryProgress / 100));
    const currY = startY - ((startY - endY) * (deliveryProgress / 100));

    return {
      left: `${currX}px`,
      top: `${currY}px`
    };
  };

  return (
    <div className="w-full grid grid-cols-1 xl:grid-cols-12 gap-6" id="delivery-cockpit">
      
      {/* CONNECTION PROTOCOL SELECTOR */}
      <div className="xl:col-span-12 p-5 neo-flat bg-gradient-to-r from-cyan-50 to-indigo-50/40 rounded-3xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-cyan-600 text-white rounded-2xl shadow-sm">
            <RefreshCw className="w-5 h-5 animate-spin-slow" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-[9px] font-mono font-bold text-cyan-600 bg-cyan-100 px-2 py-0.5 rounded uppercase tracking-wider">
                HYBRID BRIDGING PROTOCOL ACTIVE
              </span>
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
            </div>
            <h3 className="text-sm font-black text-slate-800 tracking-tight mt-1">Quick Commerce Connection Protocol</h3>
            <p className="text-[11px] text-slate-500">Bridge with real Blinkit, Zepto, and Instamart applications or run an interactive sandboxed dispatch simulation.</p>
          </div>
        </div>

        <div className="flex bg-slate-200/50 p-1.5 rounded-2xl gap-1 w-full md:w-auto">
          <button
            type="button"
            onClick={() => setConnectionMode("bridge")}
            className={`flex-1 md:flex-none px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
              connectionMode === "bridge"
                ? "bg-white text-cyan-600 shadow-sm font-extrabold border border-slate-200/50"
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            <Sparkles className="w-4 h-4 text-amber-500 fill-amber-400" />
            ⚡ Real Q-Commerce Bridge
          </button>
          <button
            type="button"
            onClick={() => setConnectionMode("sandbox")}
            className={`flex-1 md:flex-none px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
              connectionMode === "sandbox"
                ? "bg-white text-slate-700 shadow-sm font-extrabold border border-slate-200/50"
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            <Truck className="w-4 h-4" />
            🎮 Sandbox Simulation
          </button>
        </div>
      </div>

      {/* 1. Live Tracking Screen (Triggers when order is placed) */}
      {deliveryStatus !== "idle" && activeItem && (
        <div className="xl:col-span-12 p-6 neo-flat border-l-4 border-cyan-500 animate-fade-in bg-slate-950 text-slate-100 rounded-3xl">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
            <div className="flex items-center gap-3">
              <span className="text-3xl p-3 bg-slate-900 rounded-2xl border border-slate-800">{activeItem.iconName}</span>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono font-bold text-cyan-400 bg-cyan-950 px-2 py-0.5 rounded border border-cyan-800 uppercase tracking-wider animate-pulse">
                    COURIER ACTIVE
                  </span>
                  <span className="text-xs text-slate-400 font-mono">ID: CLT-{activeItem.id.substring(0, 6)}</span>
                </div>
                <h3 className="text-base font-black tracking-tight text-white mt-1">Live Tracking: {activeItem.name}</h3>
                <p className="text-xs text-slate-400">Merchant Hub: Swiggy {activeItem.platform || "Blinkit"} Hub</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-[10px] uppercase font-mono tracking-wider text-slate-400">ESTIMATED RESCUE ETA</p>
                <p className="text-lg font-black font-mono text-cyan-400 flex items-center justify-end gap-1.5 mt-0.5">
                  <Clock className="w-4 h-4 text-cyan-400 animate-spin" />
                  {remainingSeconds > 0 ? `${remainingSeconds}s` : "ARRIVED!"}
                </p>
              </div>
              <button
                onClick={clearActiveDelivery}
                className="px-3 py-1.5 text-[10px] font-bold font-mono uppercase text-rose-400 border border-rose-900/40 bg-rose-950/20 hover:bg-rose-500 hover:text-white rounded-xl transition-all"
              >
                Clear Cockpit
              </button>
            </div>
          </div>

          {/* Delivery progress road milestones */}
          <div className="relative mb-6">
            <div className="h-2 rounded-full bg-slate-900 overflow-hidden border border-slate-800">
              <div
                className="h-full bg-gradient-to-r from-cyan-400 via-indigo-500 to-emerald-400 rounded-full transition-all duration-1000"
                style={{ width: `${deliveryProgress}%` }}
              />
            </div>
            
            <div className="grid grid-cols-4 text-[9px] md:text-[10px] font-mono mt-3 text-slate-400">
              <div className={`flex flex-col items-start ${deliveryStatus === "confirmed" ? "text-cyan-400 font-bold" : ""}`}>
                <span className="flex items-center gap-1">
                  <Check className={`w-3 h-3 ${deliveryProgress >= 5 ? "text-cyan-400" : "text-slate-700"}`} />
                  Order Accepted
                </span>
                <span className="text-[8px] text-slate-500">Checked out</span>
              </div>
              <div className={`flex flex-col items-center ${deliveryStatus === "assembling" ? "text-indigo-400 font-bold" : ""}`}>
                <span className="flex items-center gap-1">
                  <RefreshCw className={`w-3 h-3 ${deliveryProgress >= 15 ? "text-indigo-400 animate-spin-slow" : "text-slate-700"}`} />
                  Assembling Kit
                </span>
                <span className="text-[8px] text-slate-500">In-hub pack</span>
              </div>
              <div className={`flex flex-col items-center ${deliveryStatus === "transit" ? "text-purple-400 font-bold" : ""}`}>
                <span className="flex items-center gap-1">
                  <Truck className={`w-3 h-3 ${deliveryProgress >= 40 ? "text-purple-400" : "text-slate-700"}`} />
                  Rider Transit
                </span>
                <span className="text-[8px] text-slate-500">MH-12-EQ-8832</span>
              </div>
              <div className={`flex flex-col items-end ${deliveryStatus === "arrived" ? "text-emerald-400 font-bold" : ""}`}>
                <span className="flex items-center gap-1">
                  <ShoppingBag className={`w-3 h-3 ${deliveryProgress === 100 ? "text-emerald-400 animate-bounce" : "text-slate-700"}`} />
                  arrived
                </span>
                <span className="text-[8px] text-slate-500">Delivered</span>
              </div>
            </div>
          </div>

          {/* VIBRANT VECTOR CITY MAP GRID */}
          <div className="mb-6 relative h-48 bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-inner">
            {/* Grid block overlays to resemble streets */}
            <div className="absolute inset-0 grid grid-cols-6 grid-rows-3 gap-3 p-3 opacity-30">
              {Array.from({ length: 18 }).map((_, i) => (
                <div key={i} className="bg-slate-800 rounded-md border border-slate-700/50 flex items-center justify-center">
                  <span className="text-[8px] text-slate-600 font-mono select-none">Sector {i+1}</span>
                </div>
              ))}
            </div>

            {/* Road Paths Overlay using vectors */}
            <svg className="absolute inset-0 w-full h-full" xmlns="http://www.w3.org/2000/svg">
              <path d="M 300 160 L 180 160 L 180 40 L 30 40" fill="none" stroke="#1e293b" strokeWidth="8" strokeLinecap="round" />
              <path d="M 300 160 L 180 160 L 180 40 L 30 40" fill="none" stroke="#06b6d4" strokeWidth="2" strokeDasharray="6,4" strokeLinecap="round" />
            </svg>

            {/* Merchant Hub Point */}
            <div className="absolute bottom-6 right-8 flex flex-col items-center">
              <div className="w-8 h-8 rounded-full bg-indigo-950 border border-indigo-400 flex items-center justify-center text-sm font-bold shadow-lg">
                🏪
              </div>
              <span className="text-[8px] font-mono font-bold bg-indigo-950/80 text-indigo-300 border border-indigo-800/40 px-1 py-0.5 rounded mt-1 whitespace-nowrap">
                {activeItem.platform || "Blinkit"} Hub
              </span>
            </div>

            {/* User Destination Point */}
            <div className="absolute top-6 left-6 flex flex-col items-center">
              <div className="w-8 h-8 rounded-full bg-cyan-950 border border-cyan-400 flex items-center justify-center text-sm font-bold shadow-lg animate-pulse">
                🏠
              </div>
              <span className="text-[8px] font-mono font-bold bg-cyan-950/80 text-cyan-300 border border-cyan-800/40 px-1 py-0.5 rounded mt-1 whitespace-nowrap">
                Your Address
              </span>
            </div>

            {/* Moving Scooter Rider */}
            <div
              className="absolute w-10 h-10 -translate-x-5 -translate-y-5 flex flex-col items-center transition-all duration-1000 ease-linear"
              style={getScooterStyle()}
            >
              <div className="w-7 h-7 rounded-full bg-emerald-500 border-2 border-white flex items-center justify-center text-xs shadow-md animate-bounce">
                🛵
              </div>
              <span className="text-[7px] font-mono font-bold bg-emerald-950 text-emerald-300 border border-emerald-800 px-1 rounded mt-0.5 whitespace-nowrap">
                Amit (Rider)
              </span>
            </div>
          </div>

          {/* Telemetry diagnostics log */}
          <div className="p-4 bg-slate-900 rounded-xl border border-slate-800 flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
              <div className="text-xs font-mono">
                <span className="text-emerald-400 font-bold">COURIER DISPATCH DIALOG: </span>
                <span className="text-white font-medium">
                  {deliveryStatus === "confirmed" && "Order validated. Processing invoice..."}
                  {deliveryStatus === "assembling" && `Amit Kumar arrived at Swiggy ${activeItem.platform} Hub. Gathering items...`}
                  {deliveryStatus === "transit" && `Amit Kumar is currently traveling via scooter. Instant delivery on route.`}
                  {deliveryStatus === "nearby" && `Amit Kumar is entering your society gates! Please standby.`}
                  {deliveryStatus === "arrived" && "Rider arrived! Order successfully received."}
                </span>
              </div>
            </div>
            
            <div className="text-[10px] font-mono text-slate-500 flex items-center gap-4">
              <span>Rider Contact: {riderPhone}</span>
              <span>GPS: 19.0760° N, 72.8777° E</span>
            </div>
          </div>

          {/* AMIT KUMAR COURIER COCKPIT INTERACTIVE HUB */}
          <div className="mt-6 p-5 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-lg font-bold border border-emerald-500/30">
                👨🏻‍✈️
              </div>
              <div>
                <h4 className="text-sm font-black text-white">{riderName}</h4>
                <p className="text-[11px] text-slate-400 mt-0.5">Emergency Delivery Pilot • {riderVehicle}</p>
              </div>
            </div>

            <div className="flex gap-2 w-full md:w-auto">
              <button
                type="button"
                onClick={() => setShowChat(!showChat)}
                className={`flex-1 md:flex-none px-4 py-2 rounded-xl text-xs font-bold font-mono uppercase flex items-center justify-center gap-1.5 transition-all active:scale-95 ${
                  showChat 
                    ? "bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/10" 
                    : "bg-slate-800 hover:bg-slate-700 text-white border border-slate-700"
                }`}
              >
                <MessageSquare className="w-4 h-4" />
                {showChat ? "Close Chat" : "Chat with Rider"}
              </button>
              <button
                type="button"
                onClick={triggerCallSimulation}
                className="flex-1 md:flex-none px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold font-mono text-xs uppercase flex items-center justify-center gap-1.5 transition-all active:scale-95 shadow-md shadow-emerald-600/15"
              >
                <PhoneCall className="w-4 h-4" />
                Call Amit
              </button>
            </div>
          </div>

          {/* CHAT INTERACTIVE COMPONENT drawer */}
          {showChat && (
            <div className="mt-4 p-4 rounded-2xl bg-slate-950 border border-slate-800/80 animate-fade-in flex flex-col gap-3">
              <div className="flex items-center justify-between pb-2 border-b border-slate-900">
                <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">💬 Direct Secure Line with Amit</span>
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              </div>

              {/* Message scroll list */}
              <div 
                ref={chatContainerRef}
                className="h-44 overflow-y-auto pr-1 flex flex-col gap-2.5 text-xs font-sans scroll-smooth"
              >
                {chatMessages.map((msg, i) => (
                  <div key={i} className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}>
                    <div className={`max-w-xs p-3 rounded-2xl ${
                      msg.sender === "user" 
                        ? "bg-cyan-500 text-slate-950 rounded-tr-none font-medium" 
                        : "bg-slate-900 text-slate-100 rounded-tl-none border border-slate-800"
                    }`}>
                      <p className="leading-relaxed">{msg.text}</p>
                      <span className="text-[8px] text-slate-400 block mt-1 font-mono text-right">{msg.time}</span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Suggested Quick Messages */}
              <div className="flex gap-1.5 flex-wrap pt-1 border-t border-slate-900">
                <button
                  type="button"
                  onClick={() => handleSendChatMessage("Please leave it at my door step.")}
                  className="text-[9px] bg-slate-900 hover:bg-slate-850 text-slate-300 border border-slate-800/60 px-2.5 py-1 rounded-xl"
                >
                  🚪 Leave at door
                </button>
                <button
                  type="button"
                  onClick={() => handleSendChatMessage("Please hand it over to society security guard.")}
                  className="text-[9px] bg-slate-900 hover:bg-slate-850 text-slate-300 border border-slate-800/60 px-2.5 py-1 rounded-xl"
                >
                  👮 Hand to Guard
                </button>
                <button
                  type="button"
                  onClick={() => handleSendChatMessage("Do not ring the bell. Kids are sleeping.")}
                  className="text-[9px] bg-slate-900 hover:bg-slate-850 text-slate-300 border border-slate-800/60 px-2.5 py-1 rounded-xl"
                >
                  🤫 Don't ring bell
                </button>
                <button
                  type="button"
                  onClick={() => handleSendChatMessage("Please hurry up, it is very urgent!")}
                  className="text-[9px] bg-slate-900 hover:bg-slate-850 text-slate-300 border border-slate-800/60 px-2.5 py-1 rounded-xl"
                >
                  ⚡ Please hurry!
                </button>
              </div>

              {/* Chat Input form */}
              <form 
                onSubmit={(e) => { e.preventDefault(); handleSendChatMessage(); }}
                className="flex gap-2"
              >
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Type message to Amit Kumar..."
                  className="flex-1 px-4 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-cyan-400"
                />
                <button
                  type="submit"
                  className="p-2.5 rounded-xl bg-cyan-500 text-slate-950 font-bold hover:bg-cyan-400 transition-all active:scale-95"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </form>
            </div>
          )}

          {/* REAL Q-COMMERCE COUPLING BRIDGE PANEL */}
          {connectionMode === "bridge" && (
            <div className="mt-6 p-5 rounded-2xl bg-slate-900 border border-slate-800 animate-fade-in text-xs">
              <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 pb-4 border-b border-slate-800">
                <div>
                  <h4 className="text-sm font-black text-cyan-400 flex items-center gap-2">
                    <Sparkles className="w-4.5 h-4.5 text-amber-400 fill-amber-400" />
                    Blinkit / Zepto / Instamart Live Coupling Bridge
                  </h4>
                  <p className="text-[11px] text-slate-400 mt-1">
                    Your rescue cart is coupled with real quick commerce search indices. Complete checkout using the steps below.
                  </p>
                </div>
                <div className="flex gap-2 w-full lg:w-auto">
                  <button
                    onClick={copyCartToClipboard}
                    className="flex-1 lg:flex-none px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold font-mono text-[10px] uppercase border border-slate-700 flex items-center justify-center gap-1.5 transition-all active:scale-95"
                  >
                    <Copy className="w-3.5 h-3.5 text-cyan-400" />
                    Copy Order Checklist
                  </button>
                  <button
                    onClick={shareToWhatsApp}
                    className="flex-1 lg:flex-none px-3.5 py-2 rounded-xl bg-emerald-950/40 hover:bg-emerald-900/60 text-emerald-300 font-bold font-mono text-[10px] uppercase border border-emerald-900/50 flex items-center justify-center gap-1.5 transition-all active:scale-95"
                  >
                    <Share2 className="w-3.5 h-3.5 text-emerald-400" />
                    Dispatch to WhatsApp
                  </button>
                </div>
              </div>

              {/* Steps block */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-5">
                <div className="p-4 rounded-xl bg-slate-950 border border-slate-800/60 flex gap-3">
                  <span className="w-6 h-6 rounded-lg bg-cyan-950 text-cyan-400 font-mono font-bold flex items-center justify-center shrink-0">1</span>
                  <div>
                    <h5 className="font-bold text-white mb-1">Verify Real-Time Stocks</h5>
                    <p className="text-[10px] text-slate-400 leading-normal">
                      Click the live link buttons in your catalog search or cart to verify pricing, sizing, and direct local inventory availability.
                    </p>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-slate-950 border border-slate-800/60 flex gap-3">
                  <span className="w-6 h-6 rounded-lg bg-cyan-950 text-cyan-400 font-mono font-bold flex items-center justify-center shrink-0">2</span>
                  <div>
                    <h5 className="font-bold text-white mb-1">Copy and Paste Search</h5>
                    <p className="text-[10px] text-slate-400 leading-normal">
                      Copy the coupled order checklist. Simply search or paste the products directly into Swiggy Instamart, Zepto, or Blinkit on your phone.
                    </p>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-slate-950 border border-slate-800/60 flex gap-3">
                  <span className="w-6 h-6 rounded-lg bg-cyan-950 text-cyan-400 font-mono font-bold flex items-center justify-center shrink-0">3</span>
                  <div>
                    <h5 className="font-bold text-white mb-1">Complete Instant Payment</h5>
                    <p className="text-[10px] text-slate-400 leading-normal">
                      Use the online UPI payment portal below to settle the total, then tap "Confirm" to track your real-time courier's simulated progress!
                    </p>
                  </div>
                </div>
              </div>

              {/* Quick links drawer */}
              <div className="mt-4 p-3 rounded-xl bg-slate-950/50 border border-slate-900 flex flex-wrap items-center justify-between gap-3">
                <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">🔗 DIRECT APP LAUNCH LINKS:</span>
                <div className="flex gap-2 flex-wrap">
                  <a
                    href="https://blinkit.com"
                    target="_blank"
                    rel="noreferrer"
                    className="px-2.5 py-1 rounded bg-amber-500/10 text-amber-400 hover:bg-amber-500/20 border border-amber-500/20 text-[10px] font-bold uppercase font-mono flex items-center gap-1"
                  >
                    Open Blinkit <ExternalLink className="w-3 h-3" />
                  </a>
                  <a
                    href="https://www.zepto.com"
                    target="_blank"
                    rel="noreferrer"
                    className="px-2.5 py-1 rounded bg-purple-500/10 text-purple-400 hover:bg-purple-500/20 border border-purple-500/20 text-[10px] font-bold uppercase font-mono flex items-center gap-1"
                  >
                    Open Zepto <ExternalLink className="w-3 h-3" />
                  </a>
                  <a
                    href="https://www.swiggy.com/instamart"
                    target="_blank"
                    rel="noreferrer"
                    className="px-2.5 py-1 rounded bg-orange-500/10 text-orange-400 hover:bg-orange-500/20 border border-orange-500/20 text-[10px] font-bold uppercase font-mono flex items-center gap-1"
                  >
                    Open Instamart <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* UPI / CARD QR PAYMENT PORTAL POPUP */}
      {isPaying && (
        <div className="xl:col-span-12 p-6 neo-flat border-l-4 border-cyan-500 animate-fade-in bg-white rounded-3xl flex flex-col items-center text-center">
          <div className="w-12 h-12 rounded-full bg-cyan-50 flex items-center justify-center text-cyan-600 mb-3">
            <CreditCard className="w-6 h-6" />
          </div>
          
          {paymentMethod === "UPI" ? (
            <>
              <h3 className="text-base font-black text-slate-800 tracking-tight">Complete Instant UPI Payment</h3>
              <p className="text-xs text-slate-500 mt-1 max-w-md">
                Scan this dynamic sandbox QR Code using any UPI App (Google Pay, PhonePe, Paytm, BHIM) on your mobile device to transfer the exact payment.
              </p>

              <div className="my-6 p-4 bg-slate-50 border border-slate-200/60 rounded-3xl flex flex-col items-center">
                {/* Real dynamic scan-capable QR code linking to merchant deep link */}
                <img
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(getUPILink())}`}
                  alt="UPI QR Code"
                  className="w-44 h-44 border border-slate-300 rounded-lg shadow-sm bg-white"
                  referrerPolicy="no-referrer"
                />
                <span className="text-[10px] font-mono font-bold text-slate-500 mt-3 bg-white px-3 py-1 rounded-full border">
                  TOTAL AMOUNT: ₹{getTotal()}
                </span>
              </div>
            </>
          ) : (
            <>
              <h3 className="text-base font-black text-slate-800 tracking-tight">Secure Sandbox Credit/Debit Card</h3>
              <p className="text-xs text-slate-500 mt-1 max-w-md">
                Enter your testing card details to process payment. This runs inside a secure sandbox simulation.
              </p>

              <div className="my-6 max-w-sm w-full p-5 bg-slate-900 border border-slate-800 rounded-2xl text-left text-xs font-mono text-slate-300 shadow-lg relative overflow-hidden">
                <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-cyan-500/10 to-indigo-500/10 rounded-full blur-xl" />
                <div className="flex justify-between items-center mb-4">
                  <span className="text-[10px] font-bold text-cyan-400">CLUTCH SECURE CHANNEL</span>
                  <span className="text-sm">💳</span>
                </div>
                
                <div className="space-y-3">
                  <div>
                    <label className="text-[9px] text-slate-400 block mb-0.5 uppercase">Card Number</label>
                    <input
                      type="text"
                      placeholder="4111 •••• •••• 8821"
                      className="w-full px-3 py-1.5 rounded bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-cyan-400"
                      required
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-[9px] text-slate-400 block mb-0.5 uppercase">Expiry Date</label>
                      <input
                        type="text"
                        placeholder="MM/YY"
                        className="w-full px-3 py-1.5 rounded bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-cyan-400"
                        required
                      />
                    </div>
                    <div>
                      <label className="text-[9px] text-slate-400 block mb-0.5 uppercase">CVV</label>
                      <input
                        type="password"
                        placeholder="•••"
                        maxLength={3}
                        className="w-full px-3 py-1.5 rounded bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-cyan-400"
                        required
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-[9px] text-slate-400 block mb-0.5 uppercase">Cardholder Name</label>
                    <input
                      type="text"
                      placeholder="e.g. KALYANI GARG"
                      className="w-full px-3 py-1.5 rounded bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-cyan-400"
                      required
                    />
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-800 flex justify-between items-center">
                  <span className="text-[9px] text-slate-400">Total charge:</span>
                  <span className="text-xs font-bold text-white">₹{getTotal()}</span>
                </div>
              </div>
            </>
          )}

          <div className="flex gap-3 justify-center w-full max-w-xs">
            <button
              type="button"
              onClick={confirmUPIPayment}
              className="flex-1 px-5 py-2.5 rounded-xl bg-slate-950 text-white text-xs font-bold shadow hover:bg-slate-900 transition-all active:scale-95 flex items-center justify-center gap-1"
            >
              Confirm and Pay <Check className="w-4 h-4 text-emerald-400" />
            </button>
            <button
              type="button"
              onClick={() => setIsPaying(false)}
              className="px-4 py-2.5 rounded-xl text-xs text-slate-500 hover:text-slate-800 font-medium bg-slate-100"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* PROFILE LOCATION HUB */}
      <div className="xl:col-span-12 p-5 neo-flat flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white rounded-3xl">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-cyan-50 text-cyan-600 rounded-2xl">
            <MapPin className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider">SAVED EMERGENCY DELIVERY GPS</h4>
            {hasSavedAddress && !isEditingAddress ? (
              <p className="text-xs text-slate-700 font-medium mt-1">
                📍 {address.flat}, {address.area}, {address.city} | Contact: {address.phone} ({address.name})
              </p>
            ) : (
              <p className="text-xs text-rose-500 font-semibold mt-1">
                ⚠️ Address missing. Fill location below to bypass typing during panic dispatches!
              </p>
            )}
          </div>
        </div>

        <button
          onClick={() => setIsEditingAddress(!isEditingAddress)}
          className="px-3.5 py-2 rounded-xl text-xs font-bold text-cyan-600 bg-cyan-50 hover:bg-cyan-100 transition-all"
        >
          {isEditingAddress ? "Collapse" : hasSavedAddress ? "Edit Saved GPS" : "Setup Emergency GPS"}
        </button>
      </div>

      {/* ADDRESS FORM EDIT DRAWER */}
      {isEditingAddress && (
        <div className="xl:col-span-12 p-5 neo-flat bg-slate-50/50 rounded-3xl animate-fade-in border border-slate-200/50">
          <h4 className="text-xs font-mono font-bold text-slate-500 uppercase tracking-wider mb-4 flex items-center gap-1.5">
            <User className="w-4 h-4 text-cyan-500" /> Save emergency delivery profile
          </h4>
          <form onSubmit={handleSaveAddress} className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="text-[10px] text-slate-400 block mb-0.5 font-mono">Recipient Name *</label>
              <input
                type="text"
                value={address.name}
                onChange={(e) => setAddress({ ...address, name: e.target.value })}
                placeholder="e.g. Rahul Sharma"
                required
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white"
              />
            </div>
            <div>
              <label className="text-[10px] text-slate-400 block mb-0.5 font-mono">Mobile Number *</label>
              <input
                type="text"
                value={address.phone}
                onChange={(e) => setAddress({ ...address, phone: e.target.value })}
                placeholder="e.g. +91 99887 76655"
                required
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white"
              />
            </div>
            <div>
              <label className="text-[10px] text-slate-400 block mb-0.5 font-mono">Flat No / Building / Wing *</label>
              <input
                type="text"
                value={address.flat}
                onChange={(e) => setAddress({ ...address, flat: e.target.value })}
                placeholder="e.g. Flat 504, Tower B, Whispering Palms"
                required
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white"
              />
            </div>
            <div>
              <label className="text-[10px] text-slate-400 block mb-0.5 font-mono">Area / Street *</label>
              <input
                type="text"
                value={address.area}
                onChange={(e) => setAddress({ ...address, area: e.target.value })}
                placeholder="e.g. Lokhandwala, Andheri West"
                required
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white"
              />
            </div>
            <div>
              <label className="text-[10px] text-slate-400 block mb-0.5 font-mono">City</label>
              <input
                type="text"
                value={address.city}
                onChange={(e) => setAddress({ ...address, city: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white"
              />
            </div>
            <div>
              <label className="text-[10px] text-slate-400 block mb-0.5 font-mono">Nearest Landmark</label>
              <input
                type="text"
                value={address.landmark}
                onChange={(e) => setAddress({ ...address, landmark: e.target.value })}
                placeholder="e.g. Opposite ICICI Bank ATM"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white"
              />
            </div>

            <div className="md:col-span-3 text-right">
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-cyan-600 text-white font-bold shadow hover:bg-cyan-700 transition-all"
              >
                Save Emergency Profile
              </button>
            </div>
          </form>
        </div>
      )}

      {checkoutStep === "bridge-checkout" && (
        <div className="xl:col-span-12 p-6 bg-slate-900 text-white rounded-3xl animate-fade-in shadow-2xl border border-slate-800 animate-fade-in" id="real-order-bridge-workspace">
          {/* Browser header */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-5 border-b border-slate-800">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-cyan-500 text-slate-950 rounded-2xl shadow-lg shadow-cyan-500/15">
                <ShoppingBag className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-lg font-black text-white flex items-center gap-2">
                  Clutch Secure Order Router
                  <span className="text-[10px] bg-cyan-400/20 text-cyan-400 font-mono font-bold px-2 py-0.5 rounded uppercase tracking-wider animate-pulse">
                    ● REAL-TIME DIRECT INTEGRATION
                  </span>
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  Complete your actual order on official 10-minute delivery sites with zero manual entry.
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setCheckoutStep("cart")}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs text-slate-300 border border-slate-700 transition-all font-bold"
              >
                ← Adjust Cart
              </button>
              <button
                type="button"
                onClick={() => {
                  setCheckoutStep("placed");
                  setPaymentCompleted(true);
                  setActiveItem(cart[0]?.item || { name: "Emergency Order", iconName: "📦", platform: "Blinkit", id: "custom" });
                  setDeliveryStatus("confirmed");
                  setRemainingSeconds(45);
                  setDeliveryProgress(5);
                }}
                className="px-5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs transition-all flex items-center gap-1.5 shadow-lg shadow-emerald-500/20"
              >
                Confirm Ordered! 👍
              </button>
            </div>
          </div>

          {/* Split-screen Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-6">
            
            {/* LEFT COLUMN: THE REAL-WORLD SHOPPING CHECKLIST */}
            <div className="lg:col-span-5 flex flex-col gap-4 bg-slate-950 p-5 rounded-2xl border border-slate-800/80">
              <div className="flex justify-between items-center pb-2 border-b border-slate-800">
                <h3 className="text-xs font-mono text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                  📋 Real-App Cart Checklist
                </h3>
                <span className="text-[10px] font-mono text-slate-500">
                  {Object.values(realCartChecked).filter(Boolean).length} / {cart.length} Added
                </span>
              </div>

              <p className="text-[11px] text-slate-400 leading-normal">
                Click <b className="text-cyan-400">⚡ Search & Add</b> next to each item below. This will open that preloaded search query on the platform in a new browser tab. Tick them off as you add them to your real cart!
              </p>

              <div className="flex flex-col gap-2.5 max-h-[380px] overflow-y-auto pr-1">
                {cart.map((cartItem) => {
                  const isChecked = !!realCartChecked[cartItem.item.id];
                  const platformColor = cartItem.item.platform === "Zepto" 
                    ? "text-purple-400 bg-purple-400/10 border-purple-400/20" 
                    : cartItem.item.platform === "Instamart" 
                    ? "text-orange-400 bg-orange-400/10 border-orange-400/20" 
                    : "text-amber-400 bg-amber-400/10 border-amber-400/20";
                  
                  return (
                    <div 
                      key={cartItem.item.id} 
                      className={`p-3 rounded-xl border flex items-center justify-between transition-all ${
                        isChecked 
                          ? "bg-slate-900/40 border-emerald-500/30 opacity-70" 
                          : "bg-slate-900 border-slate-800 hover:border-slate-700"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => {
                            setRealCartChecked(prev => ({ ...prev, [cartItem.item.id]: !prev[cartItem.item.id] }));
                          }}
                          className={`w-5 h-5 rounded-md flex items-center justify-center border transition-all ${
                            isChecked 
                              ? "bg-emerald-500 border-emerald-400 text-slate-950" 
                              : "border-slate-700 bg-slate-950 hover:border-slate-500"
                          }`}
                        >
                          {isChecked && <Check className="w-3.5 h-3.5 stroke-[4px]" />}
                        </button>
                        <div>
                          <h5 className={`text-xs font-bold leading-tight ${isChecked ? "line-through text-slate-500" : "text-white"}`}>
                            {cartItem.item.name}
                          </h5>
                          <div className="flex items-center gap-1.5 mt-1">
                            <span className={`text-[8px] font-mono font-black px-1.5 py-0.5 rounded border ${platformColor}`}>
                              {cartItem.item.platform || "Blinkit"}
                            </span>
                            <span className="text-[10px] text-slate-500 font-mono">
                              Qty: {cartItem.quantity} • {cartItem.item.price}
                            </span>
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          const query = encodeURIComponent(cartItem.item.name);
                          let url = `https://blinkit.com/s/?q=${query}`;
                          if (cartItem.item.platform === "Zepto") {
                            url = `https://www.zepto.com/search?query=${query}`;
                          } else if (cartItem.item.platform === "Instamart") {
                            url = `https://www.swiggy.com/instamart/search?query=${query}`;
                          }
                          window.open(url, "_blank");
                          setRealCartChecked(prev => ({ ...prev, [cartItem.item.id]: true }));
                        }}
                        className="px-2.5 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-[10px] font-extrabold font-mono uppercase tracking-wider flex items-center gap-1 transition-all active:scale-95 shrink-0"
                      >
                        ⚡ Search & Add
                      </button>
                    </div>
                  );
                })}
              </div>

              {/* Action utility row */}
              <div className="pt-3 border-t border-slate-800 flex flex-col md:flex-row gap-2 relative">
                {copiedFeedback && (
                  <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-cyan-500 text-slate-950 text-[10px] font-bold px-3 py-1 rounded-full shadow-lg animate-bounce">
                    📋 Copied to Clipboard!
                  </div>
                )}
                <button
                  type="button"
                  onClick={copyCartToClipboard}
                  className="flex-1 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold font-mono text-[10px] uppercase border border-slate-800 flex items-center justify-center gap-1.5 transition-all"
                >
                  <Copy className="w-3.5 h-3.5 text-cyan-400" />
                  Copy Full Order List
                </button>
                <button
                  type="button"
                  onClick={shareToWhatsApp}
                  className="flex-1 py-2 rounded-xl bg-emerald-950/40 hover:bg-emerald-900/40 text-emerald-300 font-bold font-mono text-[10px] uppercase border border-emerald-900/50 flex items-center justify-center gap-1.5 transition-all"
                >
                  <Share2 className="w-3.5 h-3.5 text-emerald-400" />
                  WhatsApp Send
                </button>
              </div>
            </div>

            {/* RIGHT COLUMN: THE HIGH-FIDELITY IN-APP SPLIT-BROWSER GATEWAY */}
            <div className="lg:col-span-7 flex flex-col bg-slate-950 rounded-2xl border border-slate-800/80 overflow-hidden">
              
              {/* Browser Top Bar */}
              <div className="bg-slate-900/80 border-b border-slate-800 p-3 flex items-center justify-between gap-4">
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="w-3 h-3 rounded-full bg-rose-500/80" />
                  <span className="w-3 h-3 rounded-full bg-amber-500/80" />
                  <span className="w-3 h-3 rounded-full bg-emerald-500/80" />
                </div>
                
                {/* Mock URL Input */}
                <div className="flex-1 bg-slate-950 border border-slate-800/80 px-3 py-1.5 rounded-lg text-xs font-mono text-slate-400 flex items-center justify-between shadow-inner">
                  <div className="flex items-center gap-2 overflow-hidden truncate">
                    <span className="text-emerald-500">🔒 https://</span>
                    <span className="text-slate-200">clutch.ai/real-checkout-gateway</span>
                  </div>
                  <RefreshCw className="w-3 h-3 text-slate-600 animate-spin-slow" />
                </div>
              </div>

              {/* Real browser frame embedding restrictions explanation */}
              <div className="p-6 flex flex-col items-center justify-center text-center flex-1 min-h-[340px] max-w-xl mx-auto">
                <div className="w-16 h-16 bg-slate-900 rounded-full border border-slate-800 flex items-center justify-center text-cyan-400 mb-4 animate-pulse">
                  <ShieldCheck className="w-8 h-8" />
                </div>
                <h4 className="text-sm font-bold text-white uppercase tracking-wider">🔒 Anti-Clickjacking Sandbox Mode</h4>
                <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                  Quick commerce applications enforce strict <code className="bg-slate-900 px-1 py-0.5 rounded text-rose-400 text-[10px]">X-Frame-Options</code> and CSP security constraints to block embedded browser payment spoofing.
                </p>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                  To bypass these blocks and complete your order instantly, we have launched a <span className="text-emerald-400 font-bold">Dynamic Direct Link Protocol</span>. Click below to launch the official web checkouts directly:
                </p>

                <div className="grid grid-cols-3 gap-3 w-full mt-6">
                  <a
                    href="https://blinkit.com"
                    target="_blank"
                    rel="noreferrer"
                    className="p-3 rounded-xl bg-amber-500/10 hover:bg-amber-500/15 border border-amber-500/20 text-center flex flex-col items-center justify-center gap-1.5 transition-all text-amber-400"
                  >
                    <span className="text-xl">⚡</span>
                    <span className="text-[10px] font-bold uppercase font-mono tracking-wider">Blinkit Web</span>
                  </a>
                  <a
                    href="https://www.zepto.com"
                    target="_blank"
                    rel="noreferrer"
                    className="p-3 rounded-xl bg-purple-500/10 hover:bg-purple-500/15 border border-purple-500/20 text-center flex flex-col items-center justify-center gap-1.5 transition-all text-purple-400"
                  >
                    <span className="text-xl">💜</span>
                    <span className="text-[10px] font-bold uppercase font-mono tracking-wider">Zepto Web</span>
                  </a>
                  <a
                    href="https://www.swiggy.com/instamart"
                    target="_blank"
                    rel="noreferrer"
                    className="p-3 rounded-xl bg-orange-500/10 hover:bg-orange-500/15 border border-orange-500/20 text-center flex flex-col items-center justify-center gap-1.5 transition-all text-orange-400"
                  >
                    <span className="text-xl">🍊</span>
                    <span className="text-[10px] font-bold uppercase font-mono tracking-wider">Instamart</span>
                  </a>
                </div>

                {/* QR Code section for scanning to phone */}
                <div className="mt-6 pt-5 border-t border-slate-800 w-full flex flex-col md:flex-row items-center justify-center gap-4 text-left">
                  <img
                    src={`https://api.qrserver.com/v1/create-qr-code/?size=120x120&data=${encodeURIComponent(getCartCopyTemplate())}`}
                    alt="Clutch Mobile Transfer QR"
                    className="w-24 h-24 border border-slate-700 rounded-lg bg-white p-1"
                    referrerPolicy="no-referrer"
                  />
                  <div>
                    <h5 className="text-[11px] font-bold text-white uppercase tracking-wide">📲 Scan to Order on Your Mobile</h5>
                    <p className="text-[10px] text-slate-400 mt-1 max-w-xs leading-normal">
                      Want to complete the payment on your phone? Scan this secure QR code using your phone's camera to copy the exact shopping checklist and launch deep-links.
                    </p>
                  </div>
                </div>
              </div>

              {/* Browser Footer status bar */}
              <div className="bg-slate-900 border-t border-slate-800 px-4 py-2 flex justify-between items-center text-[9px] text-slate-500 font-mono uppercase">
                <span>🖥️ Browser Resolution: Optimized</span>
                <span>SSL v3 Secured • Port 3000 Ingress</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. Left Column: Search Panel & Catalog */}
      {checkoutStep !== "bridge-checkout" && (
        <div className="xl:col-span-8 flex flex-col gap-6">
        
        {/* Real-Time Live Search Engine */}
        <div className="neo-flat p-5">
          <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5 mb-3">
            <Search className="w-4.5 h-4.5 text-cyan-500" />
            Connected Instant Hub Search Parser (Blinkit / Swiggy / Zepto)
          </h3>
          
          <form onSubmit={handleSearch} className="flex gap-2">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search grocery, medicine, charger, cables, stationery..."
              className="flex-1 px-4 py-2.5 rounded-2xl text-xs text-slate-800 placeholder-slate-400 border-0 neo-inset focus:ring-1 focus:ring-cyan-400 focus:outline-none"
            />
            <button
              type="submit"
              disabled={isSearching}
              className="px-4 py-2.5 rounded-2xl bg-cyan-600 hover:bg-cyan-700 text-white text-xs font-bold shadow flex items-center gap-1.5 active:scale-95 transition-all"
            >
              {isSearching ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <Search className="w-4 h-4" />
              )}
              Search
            </button>
          </form>

          {/* Quick Hub Prompts */}
          <div className="flex gap-2 mt-3 flex-wrap">
            <span className="text-[10px] text-slate-400 font-mono self-center">Quick Search:</span>
            <button
              onClick={() => handleQuickSearch("Red Bull coffee caffeine")}
              className="text-[10px] bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold px-2.5 py-1 rounded-xl"
            >
              ☕ Espresso/Caffeine Boost
            </button>
            <button
              onClick={() => handleQuickSearch("Crocin headache Paracetamol")}
              className="text-[10px] bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold px-2.5 py-1 rounded-xl"
            >
              💊 Stress Headache Relief
            </button>
            <button
              onClick={() => handleQuickSearch("Powerbank USB-C charger cable")}
              className="text-[10px] bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold px-2.5 py-1 rounded-xl"
            >
              ⚡ Charging cables
            </button>
            <button
              onClick={() => handleQuickSearch("Cello gel pens notebook ruler")}
              className="text-[10px] bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold px-2.5 py-1 rounded-xl"
            >
              🖊️ Exam Stationery Kit
            </button>
          </div>
        </div>

        {/* Real search results listings */}
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider">
              INVENTORY SEARCH RESULTS
            </h4>
            <span className="text-[10px] font-mono text-slate-400">Verified Stocks</span>
          </div>

          {/* CHEAPEST OPTION BANNER COCKPIT */}
          {!isSearching && searchResults.length > 0 && (() => {
            const cheapestItem = searchResults.reduce((minItem, currentItem) => {
              if (!minItem) return currentItem;
              return (currentItem.rawPrice < minItem.rawPrice) ? currentItem : minItem;
            }, null as any);

            if (!cheapestItem) return null;

            const maxPrice = Math.max(...searchResults.map(i => i.rawPrice)) || 1;
            const savingsPercent = Math.round(100 - (cheapestItem.rawPrice / maxPrice) * 100);

            return (
              <div className="p-4 bg-emerald-50 border border-emerald-300 rounded-3xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 animate-fade-in shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-emerald-500 text-white rounded-2xl shadow-sm text-xl font-bold flex items-center justify-center shrink-0">
                    🏷️
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[9px] font-mono font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded uppercase tracking-wider">
                        Cheapest Option Found
                      </span>
                      {savingsPercent > 0 && (
                        <span className="text-[10px] text-emerald-600 font-bold animate-pulse">
                          Save {savingsPercent}% compared to highest price!
                        </span>
                      )}
                    </div>
                    <h4 className="text-xs font-black text-slate-800 tracking-tight mt-1">
                      Cheapest Hub: <span className="text-emerald-600 font-extrabold">{cheapestItem.platform}</span>
                    </h4>
                    <p className="text-[11px] text-slate-500">
                      Get {cheapestItem.name} for just <span className="font-bold text-slate-800">{cheapestItem.price}</span> (ETA {cheapestItem.deliveryTime})
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleInstantAutoOrder(cheapestItem)}
                  className="w-full md:w-auto px-4.5 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold shadow flex items-center justify-center gap-2 transition-all active:scale-95 shrink-0"
                >
                  <Truck className="w-4 h-4 animate-bounce" />
                  Auto-Order & Deliver
                </button>
              </div>
            );
          })()}

          {isSearching ? (
            <div className="py-12 flex flex-col items-center justify-center gap-2 text-slate-400 text-xs font-mono bg-white rounded-3xl border">
              <div className="w-6 h-6 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin" />
              <span>Parsing instant delivery inventory hubs...</span>
            </div>
          ) : searchResults.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {(() => {
                const cheapestItem = searchResults.reduce((minItem, currentItem) => {
                  if (!minItem) return currentItem;
                  return (currentItem.rawPrice < minItem.rawPrice) ? currentItem : minItem;
                }, null as any);

                return searchResults.map((item) => {
                  const isCheapest = cheapestItem && item.id === cheapestItem.id;
                  return (
                    <div
                      key={item.id}
                      className={`p-4.5 border rounded-2xl flex flex-col justify-between hover:shadow-md transition-all ${
                        isCheapest
                          ? "bg-emerald-50/25 border-emerald-400 ring-2 ring-emerald-400/10 shadow-sm shadow-emerald-50"
                          : "bg-white border-slate-200/80"
                      }`}
                    >
                      <div>
                        <div className="flex justify-between items-start mb-2">
                          <span className="text-2xl p-2 bg-slate-50 rounded-xl border border-slate-100">{item.iconName}</span>
                          <div className="flex flex-col items-end gap-1">
                            {isCheapest && (
                              <span className="text-[8px] font-mono font-black px-1.5 py-0.5 rounded bg-emerald-500 text-white shadow-sm flex items-center gap-0.5 uppercase tracking-wider animate-pulse">
                                🏷️ CHEAPEST MATCH
                              </span>
                            )}
                            <span className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded ${
                              isCheapest ? "bg-emerald-100 text-emerald-700" : "bg-emerald-50 text-emerald-600"
                            }`}>
                              {item.platform || "Blinkit"} ({item.deliveryTime || "9m"})
                            </span>
                          </div>
                        </div>
                        <h5 className="text-xs font-bold text-slate-800">{item.name}</h5>
                        <p className="text-[11px] text-slate-400 mt-0.5 leading-relaxed">{item.description}</p>
                        
                        {item.items && (
                          <div className="mt-2 flex flex-wrap gap-1">
                            {item.items.map((sub: string, sIdx: number) => (
                              <span key={sIdx} className="text-[8px] bg-slate-50 text-slate-500 px-2 py-0.5 rounded-md border border-slate-100">
                                {sub}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="flex justify-between items-center mt-4 pt-2.5 border-t border-slate-100">
                        <span className={`text-sm font-extrabold ${isCheapest ? "text-emerald-600" : "text-slate-800"}`}>
                          {item.price}
                        </span>
                        <div className="flex gap-1.5 items-center">
                          <button
                            type="button"
                            onClick={() => {
                              const query = encodeURIComponent(item.name);
                              let url = `https://blinkit.com/s/?q=${query}`;
                              if (item.platform === "Zepto") {
                                url = `https://www.zepto.com/search?query=${query}`;
                              } else if (item.platform === "Instamart") {
                                url = `https://www.swiggy.com/instamart/search?query=${query}`;
                              }
                              window.open(url, "_blank");
                            }}
                            className="p-2 rounded-xl border border-slate-200 text-slate-400 hover:text-slate-600 hover:bg-slate-50 transition-all flex items-center justify-center shrink-0"
                            title={`Real ${item.platform} App Link (Requires active local account)`}
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => addToCart(item)}
                            className="px-2.5 py-1.5 rounded-xl border border-slate-200 text-slate-600 text-[10px] font-bold hover:bg-slate-50 transition-all flex items-center gap-1 shrink-0"
                            title="Add to Emergency Cart Cockpit"
                          >
                            Add <Plus className="w-3 h-3 text-slate-400" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleInstantAutoOrder(item)}
                            className={`px-3 py-1.5 rounded-xl text-[10px] font-bold shadow transition-all active:scale-95 flex items-center gap-1 shrink-0 ${
                              isCheapest
                                ? "bg-emerald-600 hover:bg-emerald-700 text-white"
                                : "bg-slate-950 hover:bg-slate-900 text-white"
                            }`}
                            title="Instantly trigger local simulated rider dispatch tracking"
                          >
                            <Truck className="w-3.5 h-3.5 text-cyan-400 animate-bounce" />
                            Auto-Order
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                });
              })()}
            </div>
          ) : (
            <div className="py-8 text-center text-slate-400 text-xs font-mono border border-dashed rounded-2xl">
              Type a custom query above to fetch products instantly.
            </div>
          )}
        </div>
      </div>
      )}

      {/* 3. Right Column: Shopping Cart Cockpit */}
      {checkoutStep !== "bridge-checkout" && (
        <div className="xl:col-span-4 flex flex-col gap-6">
        <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
          <ShoppingBag className="w-5 h-5 text-cyan-500 animate-pulse" />
          Blinkit Checkout Cockpit
        </h3>

        <div className="neo-flat p-5 flex flex-col gap-4 bg-white rounded-3xl" id="checkout-cockpit-box">
          {checkoutStep === "processing" ? (
            <div className="py-12 flex flex-col items-center justify-center text-center animate-fade-in" id="checkout-processing-view">
              <div className="w-16 h-16 bg-cyan-50 rounded-full flex items-center justify-center text-cyan-500 mb-4 animate-bounce">
                <RefreshCw className="w-8 h-8 animate-spin" />
              </div>
              <h4 className="text-sm font-black text-slate-800 uppercase tracking-tight">Securing Your Order...</h4>
              <p className="text-[11px] text-slate-500 mt-2 max-w-xs">{processingStatus}</p>
              
              <div className="mt-6 w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                <div className="h-full bg-cyan-500 rounded-full animate-pulse" style={{ width: "75%" }} />
              </div>
              <span className="text-[9px] font-mono text-slate-400 mt-3 block">Secured by Clutch API Gateway • SSL v3</span>
            </div>
          ) : checkoutStep === "placed" ? (
            <div className="py-12 flex flex-col items-center justify-center text-center animate-fade-in" id="checkout-placed-view">
              <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-600 mb-4 animate-bounce">
                <Check className="w-8 h-8 font-black" />
              </div>
              <h4 className="text-base font-black text-slate-900 tracking-tight">Order Confirmed! 🎉</h4>
              <p className="text-xs text-slate-500 mt-1">Amit Kumar is assembling your emergency kit at the dark store hub.</p>
              
              <div className="my-5 p-4 rounded-2xl bg-emerald-50 border border-emerald-100 w-full text-left text-xs font-mono text-emerald-800">
                <div className="flex justify-between font-bold mb-1 border-b border-emerald-200/50 pb-1 text-[11px]">
                  <span>RESCUE RECEIPT</span>
                  <span>#{Date.now().toString().slice(-6)}</span>
                </div>
                {cart.map(item => (
                  <div key={item.item.id} className="flex justify-between text-[10px] mt-1 text-emerald-700">
                    <span>{item.item.name} x{item.quantity}</span>
                    <span>₹{item.item.rawPrice * item.quantity}</span>
                  </div>
                ))}
                <div className="flex justify-between font-bold text-[11px] mt-2 pt-1 border-t border-emerald-200/50">
                  <span>Grand Total</span>
                  <span>₹{getTotal()}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setCheckoutStep("cart");
                }}
                className="w-full py-2.5 rounded-xl bg-slate-950 hover:bg-slate-900 text-white text-xs font-bold font-mono uppercase tracking-wider"
              >
                Track Live Map 🛵
              </button>
            </div>
          ) : (
            <>
              {cart.length > 0 ? (
                <div className="flex flex-col gap-3.5 max-h-56 overflow-y-auto pr-1">
                  {cart.map((cartItem) => (
                    <div key={cartItem.item.id} className="flex items-center justify-between pb-3 border-b border-slate-100 last:border-b-0 last:pb-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xl">{cartItem.item.iconName}</span>
                        <div>
                          <h5 className="text-xs font-bold text-slate-800 line-clamp-1">{cartItem.item.name}</h5>
                          <span className="text-[10px] text-slate-400 font-mono">{cartItem.item.price} x {cartItem.quantity}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 bg-slate-50 rounded-xl p-1 border">
                        <button
                          type="button"
                          onClick={() => removeFromCart(cartItem.item.id)}
                          className="w-5 h-5 flex items-center justify-center text-slate-400 hover:text-slate-800"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="text-xs font-bold px-1.5">{cartItem.quantity}</span>
                        <button
                          type="button"
                          onClick={() => addToCart(cartItem.item)}
                          className="w-5 h-5 flex items-center justify-center text-slate-400 hover:text-slate-800"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-8 text-center text-slate-400 text-xs font-mono">
                  Your cart is currently empty. Add products from Swiggy or Blinkit above!
                </div>
              )}

              {/* Delivery Slot Selector */}
              {cart.length > 0 && (
                <div className="pt-3 border-t border-slate-100">
                  <label className="text-[10px] text-slate-400 font-mono uppercase tracking-wider block mb-1.5">Delivery Slot</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setDeliverySlot("instant")}
                      className={`p-2.5 rounded-xl border text-[11px] font-bold text-left flex flex-col justify-between transition-all ${
                        deliverySlot === "instant"
                          ? "bg-cyan-50 border-cyan-400 text-cyan-700"
                          : "bg-white border-slate-200 text-slate-500 hover:bg-slate-50"
                      }`}
                    >
                      <span className="flex items-center gap-1">⚡ Deliver Now</span>
                      <span className="text-[9px] font-normal text-slate-400 mt-1">8-12 Mins Rescue</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeliverySlot("scheduled")}
                      className={`p-2.5 rounded-xl border text-[11px] font-bold text-left flex flex-col justify-between transition-all ${
                        deliverySlot === "scheduled"
                          ? "bg-cyan-50 border-cyan-400 text-cyan-700"
                          : "bg-white border-slate-200 text-slate-500 hover:bg-slate-50"
                      }`}
                    >
                      <span className="flex items-center gap-1">📅 Schedule Later</span>
                      <span className="text-[9px] font-normal text-slate-400 mt-1">Deliver in 1 hr</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Coupon Selection System */}
              {cart.length > 0 && (
                <div className="pt-3 border-t border-slate-100">
                  <label className="text-[10px] text-slate-400 font-mono uppercase tracking-wider block mb-1.5">Apply Rescue Coupon</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                      placeholder="Enter coupon (e.g. RESCUE50)"
                      className="flex-1 px-3 py-1.5 rounded-xl border border-slate-200 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-cyan-400 bg-white uppercase"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const code = couponInput.trim().toUpperCase();
                        if (code === "CLUTCHSAVE" || code === "RESCUE50" || code === "FREE8MINS") {
                          setCouponCode(code);
                          setCouponInput("");
                        } else {
                          alert("Invalid coupon code! Try RESCUE50 or CLUTCHSAVE.");
                        }
                      }}
                      className="px-3 py-1.5 rounded-xl bg-slate-950 text-white text-[11px] font-bold"
                    >
                      Apply
                    </button>
                  </div>
                  
                  {/* Preset coupons row */}
                  <div className="flex gap-1.5 mt-2 flex-wrap">
                    <button
                      type="button"
                      onClick={() => { setCouponCode("RESCUE50"); setCouponInput(""); }}
                      className={`text-[9px] px-2 py-1 rounded-lg border font-bold transition-all ${
                        couponCode === "RESCUE50" 
                          ? "bg-emerald-50 border-emerald-300 text-emerald-700 animate-pulse" 
                          : "bg-white hover:bg-slate-50 border-slate-200 text-slate-500"
                      }`}
                      title="50% Off Everything"
                    >
                      🔥 RESCUE50 (50%)
                    </button>
                    <button
                      type="button"
                      onClick={() => { setCouponCode("CLUTCHSAVE"); setCouponInput(""); }}
                      className={`text-[9px] px-2 py-1 rounded-lg border font-bold transition-all ${
                        couponCode === "CLUTCHSAVE" 
                          ? "bg-emerald-50 border-emerald-300 text-emerald-700 animate-pulse" 
                          : "bg-white hover:bg-slate-50 border-slate-200 text-slate-500"
                      }`}
                      title="Save up to ₹100"
                    >
                      💰 CLUTCHSAVE (₹100)
                    </button>
                    <button
                      type="button"
                      onClick={() => { setCouponCode("FREE8MINS"); setCouponInput(""); }}
                      className={`text-[9px] px-2 py-1 rounded-lg border font-bold transition-all ${
                        couponCode === "FREE8MINS" 
                          ? "bg-emerald-50 border-emerald-300 text-emerald-700 animate-pulse" 
                          : "bg-white hover:bg-slate-50 border-slate-200 text-slate-500"
                      }`}
                      title="Free Delivery Charge"
                    >
                      🛵 FREE8MINS (Free Del)
                    </button>
                  </div>

                  {couponCode && (
                    <div className="mt-2 text-[10px] text-emerald-600 font-mono flex justify-between items-center bg-emerald-50/50 p-2 rounded-lg border border-emerald-200/50">
                      <span>Coupon Applied: <b>{couponCode}</b></span>
                      <button type="button" onClick={() => setCouponCode("")} className="text-rose-500 font-bold hover:underline">Remove</button>
                    </div>
                  )}
                </div>
              )}

              {/* Delivery Instructions Builder */}
              {cart.length > 0 && (
                <div className="pt-3 border-t border-slate-100">
                  <label className="text-[10px] text-slate-400 font-mono uppercase tracking-wider block mb-1.5">Delivery Instructions</label>
                  <div className="grid grid-cols-3 gap-1.5 text-[9px] text-slate-500">
                    <button
                      type="button"
                      onClick={() => {
                        const tag = "Avoid Calling";
                        setDeliveryInstructions(prev => prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]);
                      }}
                      className={`p-1.5 rounded-lg border text-center font-semibold transition-all ${
                        deliveryInstructions.includes("Avoid Calling")
                          ? "bg-slate-900 border-slate-800 text-white font-bold"
                          : "bg-white border-slate-200 text-slate-500 hover:bg-slate-50"
                      }`}
                    >
                      🔇 No Calling
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const tag = "Leave at Gate";
                        setDeliveryInstructions(prev => prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]);
                      }}
                      className={`p-1.5 rounded-lg border text-center font-semibold transition-all ${
                        deliveryInstructions.includes("Leave at Gate")
                          ? "bg-slate-900 border-slate-800 text-white font-bold"
                          : "bg-white border-slate-200 text-slate-500 hover:bg-slate-50"
                      }`}
                    >
                      👮 Society Gate
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const tag = "Avoid Ringing Bell";
                        setDeliveryInstructions(prev => prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]);
                      }}
                      className={`p-1.5 rounded-lg border text-center font-semibold transition-all ${
                        deliveryInstructions.includes("Avoid Ringing Bell")
                          ? "bg-slate-900 border-slate-800 text-white font-bold"
                          : "bg-white border-slate-200 text-slate-500 hover:bg-slate-50"
                      }`}
                    >
                      🔕 No Bell
                    </button>
                  </div>
                  {deliveryInstructions.length > 0 && (
                    <div className="mt-2 text-[9px] text-indigo-600 bg-indigo-50/50 p-2 rounded-lg border border-indigo-100">
                      Attached: <b>{deliveryInstructions.join(", ")}</b>
                    </div>
                  )}
                </div>
              )}

              {/* Checkout pricing logs */}
              {cart.length > 0 && (
                <div className="pt-3 border-t border-slate-200 flex flex-col gap-1.5 text-[11px] font-mono text-slate-500">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span>₹{getSubtotal()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>GST Tax (18%)</span>
                    <span>₹{getGST()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Delivery fee</span>
                    <span>₹{getDeliveryCharge()}</span>
                  </div>
                  <div className="flex justify-between text-rose-500">
                    <span>Emergency Surge packing</span>
                    <span>₹{getEmergencySurge()}</span>
                  </div>
                  {getDiscount() > 0 && (
                    <div className="flex justify-between text-emerald-600 font-bold">
                      <span>Discount Coupon Applied</span>
                      <span>-₹{getDiscount()}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-slate-800 font-bold text-xs pt-1.5 border-t border-dashed">
                    <span>TOTAL AMOUNT</span>
                    <span>₹{getTotal()}</span>
                  </div>
                </div>
              )}

              {/* Payment selector */}
              {cart.length > 0 && (
                <div className="pt-3 border-t border-slate-200">
                  <label className="text-[10px] text-slate-400 font-mono uppercase tracking-wider block mb-2">Select Payment Mode</label>
                  <div className="grid grid-cols-3 gap-1.5">
                    <button
                      type="button"
                      onClick={() => setPaymentMethod("UPI")}
                      className={`py-2 rounded-xl text-[10px] font-bold border transition-all ${
                        paymentMethod === "UPI"
                          ? "bg-cyan-50 border-cyan-400 text-cyan-600 font-extrabold"
                          : "bg-white text-slate-500 border-slate-200 hover:bg-slate-50"
                      }`}
                    >
                      📱 UPI QR
                    </button>
                    <button
                      type="button"
                      onClick={() => setPaymentMethod("CARD")}
                      className={`py-2 rounded-xl text-[10px] font-bold border transition-all ${
                        paymentMethod === "CARD"
                          ? "bg-cyan-50 border-cyan-400 text-cyan-600 font-extrabold"
                          : "bg-white text-slate-500 border-slate-200 hover:bg-slate-50"
                      }`}
                    >
                      💳 Card
                    </button>
                    <button
                      type="button"
                      onClick={() => setPaymentMethod("COD")}
                      className={`py-2 rounded-xl text-[10px] font-bold border transition-all ${
                        paymentMethod === "COD"
                          ? "bg-cyan-50 border-cyan-400 text-cyan-600 font-extrabold"
                          : "bg-white text-slate-500 border-slate-200 hover:bg-slate-50"
                      }`}
                    >
                      💵 Cash (COD)
                    </button>
                  </div>
                </div>
              )}

              {/* Bridge instructions */}
              {cart.length > 0 && connectionMode === "bridge" && (
                <div className="p-3.5 bg-cyan-50/50 border border-cyan-200/50 rounded-xl flex items-start gap-2 text-[10px] text-cyan-700 leading-normal">
                  <Info className="w-3.5 h-3.5 text-cyan-500 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold">Real Coupling Mode:</span> Confirming this order will generate direct deep links and prefilled copy-paste sheets for Swiggy, Blinkit, and Zepto checkout on your phone/web browser.
                  </div>
                </div>
              )}

              {cart.length > 0 && connectionMode === "sandbox" && (
                <div className="p-3.5 bg-emerald-50/50 border border-emerald-200/50 rounded-xl flex items-start gap-2 text-[10px] text-emerald-700 leading-normal">
                  <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold">Sandbox Mode Active:</span> Perfect for testing in the preview iframe! Confirming will instantly trigger a live rider dispatch simulation with a countdown on the local city map (no cost/charges).
                  </div>
                </div>
              )}

              {/* Slide to Pay Confirmation Slider */}
              {cart.length > 0 && (
                <div className="pt-2">
                  {hasSavedAddress ? (
                    <div className="relative w-full h-12 bg-slate-900 rounded-2xl overflow-hidden flex items-center justify-center border border-slate-800 mt-2 select-none shadow-inner">
                      <div 
                        className="absolute left-0 top-0 bottom-0 bg-gradient-to-r from-emerald-600 to-cyan-500 transition-all"
                        style={{ width: `${slideVal}%` }}
                      />
                      <span className="absolute text-[10px] font-black tracking-widest text-slate-400 font-mono pointer-events-none uppercase">
                        {slideVal >= 90 ? "RELEASE TO DISPATCH!" : "⚡ SLIDE TO CONFIRM & PAY"}
                      </span>
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={slideVal}
                        onChange={(e) => {
                          const val = Number(e.target.value);
                          setSlideVal(val);
                        }}
                        onMouseUp={() => {
                          if (slideVal >= 90) {
                            placeOrder();
                          } else {
                            setSlideVal(0);
                          }
                        }}
                        onTouchEnd={() => {
                          if (slideVal >= 90) {
                            placeOrder();
                          } else {
                            setSlideVal(0);
                          }
                        }}
                        className="absolute inset-0 opacity-0 cursor-ew-resize w-full h-full z-10"
                      />
                      {/* Visual slider handle pill */}
                      <div 
                        className="absolute w-10 h-10 bg-white rounded-xl shadow-lg flex items-center justify-center text-slate-800 font-black pointer-events-none transition-all"
                        style={{ left: `calc(${slideVal}% - ${slideVal * 0.4}px + 4px)` }}
                      >
                        🛵
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setIsEditingAddress(true)}
                      className="w-full py-3 rounded-2xl bg-slate-950 hover:bg-slate-900 text-white text-xs font-bold shadow-md active:scale-95 transition-all flex items-center justify-center gap-1.5"
                    >
                      <Home className="w-4 h-4 text-cyan-400" />
                      Configure Address to Pay
                    </button>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>
      )}
    </div>
  );
}
