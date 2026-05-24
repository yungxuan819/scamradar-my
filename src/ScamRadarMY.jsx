import { useState, useRef, useCallback, useEffect } from "react";
import { createClient } from "@supabase/supabase-js";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// ─── THEME ───────────────────────────────────────────────────────────────────
const T = {
  bg:       "#1a1a2e",   // deep navy (not black)
  surface:  "#16213e",   // card surface
  elevated: "#0f3460",   // elevated panel
  border:   "#1e3a5f",
  text:     "#e8eaf6",
  muted:    "#7986cb",
  accent:   "#e53935",   // red brand
  accentHover: "#ef5350",
};

// ─── TRANSLATIONS ─────────────────────────────────────────────────────────────
const TR = {
  en: {
    tagline:       "AI SCAM DETECTION FOR MALAYSIA",
    heroQ:         "IS THIS A",
    heroA:         "SCAM?",
    heroSub:       "Paste a suspicious message or upload a screenshot.\nAI-powered detection trained on Malaysian scam patterns.",
    liveBadge:     "● LIVE — 74,744 scam cases in Malaysia (2025)",
    tabAnalyze:    "🔍 Check Message",
    tabCommunity:  "🗺️ Reports",
    tabHeatmap:    "🔥 Heatmap",
    tabReport:     "📋 Report Scam",
    demoLabel:     "🎯 Try a live demo",
    placeholder:   "Paste suspicious message here... (WhatsApp, SMS, email, job offer, investment pitch...)",
    dropzone:      "Drop screenshot or",
    dropzoneClick: "click to upload",
    dropzoneSub:   "WhatsApp · Telegram · SMS · Email screenshots",
    screenshotLoaded: "✓ Screenshot loaded ·",
    remove:        "Remove",
    analyzeBtn:    "ANALYZE NOW →",
    analyzing:     "ANALYZING WITH AI...",
    demoHint:      "Try one of the demo buttons above to see a live AI analysis",
    riskScore:     "/ 100",
    riskSubtitle:  "AI risk assessment — Malaysian scam patterns",
    scamCat:       "Scam Category",
    redFlags:      "🚩 Red Flags Detected",
    safeSignals:   "✅ Safe Signals",
    whatToDo:      "🛡️ What To Do",
    reportTo:      "Report to:",
    shareBtn:      "📤 Share Warning",
    crowdsourced:  "CROWDSOURCED · LIVE",
    noReports:     "No reports for this category yet.",
    allFilter:     "All",
    reportTitle:   "Submit Anonymous Report",
    reportNote:    "Reports are anonymous and help protect other Malaysians. Emergency:",
    selectState:   "📍 Select your state...",
    scamType:      "⚠️ Scam type...",
    descPlaceholder:"Briefly describe the scam (no personal details needed)...",
    submitBtn:     "SUBMIT REPORT →",
    submitDoneTitle: "Report Submitted!",
    submitDoneSub:   "Thank you for protecting other Malaysians.\nCheck Community Reports to see your submission.",
    errorMsg:      "Analysis failed. Please check your connection and try again.",
    statCases:     "Cases 2025", statLost: "Lost to scams", statNever: "Never reported", statRecovered: "Money recovered",
    heatmapTitle:  "Scam Hotspots by State",
    heatmapSub:    "Based on community-reported incidents",
    totalReports:  "Total reports:",
    mostActive:    "Most active:",
  },
  bm: {
    tagline:       "PENGESAN PENIPUAN AI UNTUK MALAYSIA",
    heroQ:         "ADAKAH INI",
    heroA:         "PENIPUAN?",
    heroSub:       "Tampal mesej mencurigakan atau muat naik tangkapan skrin.\nPengesanan AI yang dilatih berdasarkan corak penipuan Malaysia.",
    liveBadge:     "● LANGSUNG — 74,744 kes penipuan di Malaysia (2025)",
    tabAnalyze:    "🔍 Semak Mesej",
    tabCommunity:  "🗺️ Laporan",
    tabHeatmap:    "🔥 Peta Haba",
    tabReport:     "📋 Laporkan",
    demoLabel:     "🎯 Cuba demo langsung",
    placeholder:   "Tampal mesej yang mencurigakan di sini... (WhatsApp, SMS, tawaran kerja, pelaburan...)",
    dropzone:      "Lepaskan tangkapan skrin atau",
    dropzoneClick: "klik untuk muat naik",
    dropzoneSub:   "WhatsApp · Telegram · SMS · Tangkapan skrin emel",
    screenshotLoaded: "✓ Gambar dimuat ·",
    remove:        "Buang",
    analyzeBtn:    "ANALISIS SEKARANG →",
    analyzing:     "SEDANG MENGANALISIS...",
    demoHint:      "Cuba salah satu butang demo di atas untuk melihat analisis AI",
    riskScore:     "/ 100",
    riskSubtitle:  "Penilaian risiko AI — corak penipuan Malaysia",
    scamCat:       "Kategori Penipuan",
    redFlags:      "🚩 Tanda Bahaya Dikesan",
    safeSignals:   "✅ Isyarat Selamat",
    whatToDo:      "🛡️ Apa Yang Perlu Dilakukan",
    reportTo:      "Laporkan kepada:",
    shareBtn:      "📤 Kongsi Amaran",
    crowdsourced:  "DIKUMPUL BERSAMA · LANGSUNG",
    noReports:     "Tiada laporan untuk kategori ini lagi.",
    allFilter:     "Semua",
    reportTitle:   "Hantar Laporan Tanpa Nama",
    reportNote:    "Laporan adalah tanpa nama dan membantu melindungi rakyat Malaysia lain. Kecemasan:",
    selectState:   "📍 Pilih negeri anda...",
    scamType:      "⚠️ Jenis penipuan...",
    descPlaceholder:"Terangkan secara ringkas penipuan tersebut (tidak perlu maklumat peribadi)...",
    submitBtn:     "HANTAR LAPORAN →",
    submitDoneTitle: "Laporan Dihantar!",
    submitDoneSub:   "Terima kasih kerana melindungi rakyat Malaysia lain.\nSemak Laporan Komuniti untuk melihat laporan anda.",
    errorMsg:      "Analisis gagal. Sila semak sambungan anda dan cuba lagi.",
    statCases:     "Kes 2025", statLost: "Kerugian penipuan", statNever: "Tidak dilaporkan", statRecovered: "Wang dipulihkan",
    heatmapTitle:  "Lokasi Panas Penipuan Mengikut Negeri",
    heatmapSub:    "Berdasarkan insiden yang dilaporkan komuniti",
    totalReports:  "Jumlah laporan:",
    mostActive:    "Paling aktif:",
  },
};

const SCAM_TYPES = {
  macau:      { label: "Macau Scam",          labelBM: "Penipuan Macau",           icon: "📞", color: "#ef5350" },
  investment: { label: "Fake Investment",     labelBM: "Pelaburan Palsu",          icon: "📈", color: "#ff7043" },
  love:       { label: "Love / Romance Scam", labelBM: "Penipuan Cinta",           icon: "💔", color: "#ec407a" },
  ecommerce:  { label: "E-Commerce Fraud",    labelBM: "Penipuan E-Dagang",        icon: "🛒", color: "#ffa726" },
  loan:       { label: "Fake Loan",           labelBM: "Pinjaman Palsu",           icon: "💸", color: "#ab47bc" },
  job:        { label: "Fake Job Offer",      labelBM: "Tawaran Kerja Palsu",      icon: "💼", color: "#42a5f5" },
  phishing:   { label: "Phishing / Malware",  labelBM: "Pancingan Data",           icon: "🎣", color: "#26a69a" },
  unknown:    { label: "Unknown / General",   labelBM: "Tidak Diketahui",          icon: "⚠️", color: "#90a4ae" },
  none:       { label: "No Scam Detected",    labelBM: "Tiada Penipuan Dikesan",   icon: "✅", color: "#66bb6a" },
};

const MALAYSIA_STATES = ["Johor","Kedah","Kelantan","Kuala Lumpur","Labuan","Melaka","Negeri Sembilan","Pahang","Penang","Perak","Perlis","Putrajaya","Sabah","Sarawak","Selangor","Terengganu"];

// Lat/lng centres for each state (for Leaflet pins)
const STATE_COORDS = {
  "Johor":            [1.9344,  103.3587],
  "Kedah":            [6.1184,  100.3685],
  "Kelantan":         [6.1254,  102.2381],
  "Kuala Lumpur":     [3.1390,  101.6869],
  "Labuan":           [5.2831,  115.2308],
  "Melaka":           [2.1896,  102.2501],
  "Negeri Sembilan":  [2.7258,  101.9424],
  "Pahang":           [3.8126,  103.3256],
  "Penang":           [5.4141,  100.3288],
  "Perak":            [4.5921,  101.0901],
  "Perlis":           [6.4449,  100.2048],
  "Putrajaya":        [2.9264,  101.6964],
  "Sabah":            [5.9788,  116.0753],
  "Sarawak":          [1.5533,  110.3592],
  "Selangor":         [3.0738,  101.5183],
  "Terengganu":       [5.3117,  103.1324],
};

const SEED_REPORTS = [
  { id:1,  state:"Kuala Lumpur",    type:"macau",      desc:"Called claiming to be PDRM, asked for MyKad number",                       time:"2h ago"  },
  { id:2,  state:"Selangor",        type:"investment", desc:"WhatsApp group promising 30% monthly returns via crypto",                   time:"5h ago"  },
  { id:3,  state:"Penang",          type:"job",        desc:"Telegram job offer, asked RM200 deposit for training kit",                  time:"8h ago"  },
  { id:4,  state:"Johor",           type:"love",       desc:"Instagram profile claiming to be US army doctor, asked for gift cards",    time:"12h ago" },
  { id:5,  state:"Sabah",           type:"ecommerce",  desc:"Shopee-lookalike site selling iPhone 16 at RM899",                        time:"1d ago"  },
  { id:6,  state:"Sarawak",         type:"phishing",   desc:"SMS with Maybank2u link asking to verify account",                        time:"1d ago"  },
  { id:7,  state:"Kedah",           type:"loan",       desc:"Facebook ad: Pinjaman Segera RM50k, no documents needed",                 time:"2d ago"  },
  { id:8,  state:"Perak",           type:"macau",      desc:"Impersonated Jabatan Imigresen, threatened arrest",                       time:"2d ago"  },
  { id:9,  state:"Negeri Sembilan", type:"job",        desc:"Facebook job ad for online data entry, required RM500 registration fee",  time:"3d ago"  },
  { id:10, state:"Pahang",          type:"investment", desc:"Telegram channel with proof of daily profits, required RM1,000 to join",  time:"3d ago"  },
  { id:11, state:"Kuala Lumpur",    type:"phishing",   desc:"Fake Pos Malaysia SMS asking for RM2.50 parcel fee via link",             time:"3d ago"  },
  { id:12, state:"Selangor",        type:"macau",      desc:"BNM impersonation call, asked to transfer money to safe account",         time:"4d ago"  },
  { id:13, state:"Penang",          type:"love",       desc:"Facebook profile of oil rig engineer, asked for emergency flight money",  time:"4d ago"  },
  { id:14, state:"Johor",           type:"ecommerce",  desc:"Fake Lazada seller, collected payment then disappeared",                  time:"5d ago"  },
  { id:15, state:"Kelantan",        type:"loan",       desc:"WhatsApp loan shark offering RM10k with zero documents",                  time:"5d ago"  },
];

const DEMO_SAMPLES = [
  { label:"📞 Macau Scam",      color:"#ef5350", text:"Selamat petang, saya Inspektor Razif dari Jabatan Imigresen Malaysia. Nombor passport anda telah digunakan untuk aktiviti penyeludupan dadah. Anda perlu membayar bon RM8,500 dalam masa 2 jam atau waran tangkap akan dikeluarkan. Hubungi kami segera di 03-XXXX-XXXX. Jangan beritahu sesiapa atau kes anda akan dipersulit." },
  { label:"📈 Fake Investment", color:"#ff7043", text:"PELUANG EMAS! Join group VIP kami dan dapatkan pulangan 25-40% SEBULAN! Ribuan ahli dah buktikan! Min modal hanya RM500. Wang masuk setiap hari ke akaun anda. Slot terhad - hanya 10 tempat lagi! WhatsApp SEKARANG: 011-XXXXXXXX." },
  { label:"💼 Fake Job",        color:"#42a5f5", text:"Hi! Kami ada jawatan kerja sambilan dari rumah - hanya like & review produk, boleh buat RM150-RM500 sehari! Kerja 2-3 jam je. Tapi kena bayar deposit RM300 untuk aktifkan akaun dulu. Selepas 7 hari kerja, deposit akan dipulangkan bersama gaji. Berminat?" },
  { label:"🎣 Phishing",        color:"#26a69a", text:"[CIMB Bank] Akaun anda telah diakses dari lokasi tidak dikenali. Untuk keselamatan, sila sahkan maklumat anda dalam masa 24 jam di: http://cimb-secure-verify.net/login Kegagalan berbuat demikian akan menyebabkan akaun anda disekat." },
  { label:"💔 Love Scam",       color:"#ec407a", text:"Hi dear, I am Dr. James Wilson, serving with the US Army in Syria. I found your profile and you seem beautiful. I will be retiring next month and moving to Malaysia. I have gold bars to ship but customs requires a RM2,000 clearance fee. Can you help? I will pay you back double when I arrive." },
];

// ─── GEMINI API ───────────────────────────────────────────────────────────────
async function analyzeWithGemini({ text, imageBase64, imageType, apiKey }) {
  const key = apiKey || import.meta.env.VITE_GEMINI_API_KEY || localStorage.getItem("scamradar-gemini-key") || "";
  if (!key) {
    // Elegant simulated fallback so the app stays functional without credentials
    return getSimulatedAnalysis(text);
  }

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${key}`;
  
  const systemInstruction = `You are ScamRadar MY, an expert anti-scam AI for Malaysia. Respond ONLY with a valid JSON object matching this schema (no markdown, no backticks, no wrapping text):
{
  "riskLevel": "LOW" | "MEDIUM" | "HIGH" | "CRITICAL",
  "riskScore": <integer 0-100>,
  "scamType": "macau" | "investment" | "love" | "ecommerce" | "loan" | "job" | "phishing" | "unknown" | "none",
  "summary": "<2-sentence English verdict>",
  "summaryBM": "<2-sentence Bahasa Malaysia verdict>",
  "redFlags": ["flag1", "flag2"],
  "safeSignals": ["signal1"],
  "whatToDo": ["step1", "step2"],
  "reportTo": "<e.g. PDRM CCID, BNM, NSRC hotline 997>"
}
Rules: Macau scams impersonate PDRM/BNM/Imigresen/LHDN. Red flags: urgency, MyKad/bank requests, unrealistic returns, upfront fees, Touch n Go/crypto. Safe content = LOW + scamType "none". Scores: 0-20 LOW, 21-50 MEDIUM, 51-80 HIGH, 81-100 CRITICAL. Respond ONLY with the raw JSON.`;

  const contents = [];
  const parts = [];

  if (imageBase64) {
    parts.push({
      inlineData: {
        mimeType: imageType || "image/jpeg",
        data: imageBase64
      }
    });
  }

  parts.push({
    text: imageBase64
      ? `Analyze this screenshot for Malaysian scam indicators. User context: ${text || "None"}`
      : `Analyze this message for Malaysian scam indicators:\n\n"${text}"`
  });

  contents.push({
    role: "user",
    parts: parts
  });

  const res = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: contents,
      systemInstruction: {
        parts: [{ text: systemInstruction }]
      },
      generationConfig: {
        responseMimeType: "application/json",
        temperature: 0.1
      }
    })
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Gemini API error ${res.status}: ${errText}`);
  }

  const data = await res.json();
  const raw = data.candidates?.[0]?.content?.parts?.[0]?.text || "{}";
  return JSON.parse(raw.replace(/```json|```/g, "").trim());
}

// Simulated analysis logic for fallback mode
function getSimulatedAnalysis(text = "") {
  const lower = text.toLowerCase();
  let type = "none";
  let score = 5;
  let level = "LOW";
  let summary = "This message does not show obvious patterns of known Malaysian scams. However, always remain vigilant and avoid sharing personal info.";
  let summaryBM = "Mesej ini tidak menunjukkan corak jelas penipuan Malaysia yang biasa. Walau bagaimanapun, sentiasa berwaspada dan elakkan berkongsi maklumat peribadi.";
  let redFlags = [];
  let safeSignals = ["No known malicious numbers or links detected"];
  let whatToDo = ["Always verify sender identity via official channels before transferring funds."];
  let reportTo = "NSRC hotline 997";

  if (lower.includes("inspektor") || lower.includes("pdrm") || lower.includes("mahkamah") || lower.includes("imigresen") || lower.includes("lhdn")) {
    type = "macau"; score = 92; level = "CRITICAL";
    summary = "High probability of a Macau Scam. Impersonation of authority figures (police, court, tax officers) is a major red flag.";
    summaryBM = "Kebarangkalian tinggi Macau Scam. Penyamaran pegawai berkuasa (polis, mahkamah, LHDN) adalah tanda bahaya utama.";
    redFlags = ["Claims authority impersonation (PDRM/LHDN/Court)", "Creates extreme urgency or threats of arrest", "Asks to keep call secret"];
    whatToDo = ["Hang up immediately.", "Call the official PDRM/agency hotline directly to verify.", "Do NOT transfer any money to 'safe accounts'."];
  } else if (lower.includes("peluang") || lower.includes("pulangan") || lower.includes("invest") || lower.includes("profit") || lower.includes("crypto") || lower.includes("gold")) {
    type = "investment"; score = 88; level = "HIGH";
    summary = "Suspected fraudulent investment offer. Unrealistic daily or monthly guaranteed returns are characteristic of modern scam schemes.";
    summaryBM = "Disyaki tawaran pelaburan palsu. Pulangan terjamin harian atau bulanan yang tidak realistik adalah ciri skim penipuan moden.";
    redFlags = ["Guarantees unrealistically high returns", "High pressure to 'join now' as slots are limited", "Requires payment to a personal bank account"];
    whatToDo = ["Do not transfer funds.", "Verify company status on Bank Negara Malaysia's Financial Consumer Alert list.", "Consult registered financial advisors."];
  } else if (lower.includes("kerja") || lower.includes("part time") || lower.includes("gaji") || lower.includes("like") || lower.includes("review") || lower.includes("deposit")) {
    type = "job"; score = 85; level = "HIGH";
    summary = "Highly suspicious job offer. Legitimate employers will never ask for deposit or activation fees to start working.";
    summaryBM = "Tawaran kerja yang sangat mencurigakan. Majikan sah tidak akan meminta bayaran deposit atau aktifkan akaun untuk mula bekerja.";
    redFlags = ["Demands upfront deposit/payment for 'materials' or 'activation'", "High salary offered for very low-effort, basic tasks", "Conducted entirely via Telegram/WhatsApp"];
    whatToDo = ["Stop chatting immediately.", "Never pay money to secure a job.", "Report the recruiter's account to the platform."];
  } else if (lower.includes("cimb") || lower.includes("maybank") || lower.includes("link") || lower.includes("verify") || lower.includes("sahkan") || lower.includes("click") || lower.includes("http")) {
    type = "phishing"; score = 95; level = "CRITICAL";
    summary = "Phishing threat detected. Authentic banks do not send URLs via SMS requesting credential validation or verification.";
    summaryBM = "Ancaman pancingan data dikesan. Bank rasmi tidak menghantar pautan (URL) melalui SMS untuk meminta pengesahan maklumat login.";
    redFlags = ["Suspicious, non-official domain URL link", "Claims account suspension threat", "Asks for login credentials or OTP"];
    whatToDo = ["Never click the link.", "Access your bank account only via the official app or bookmarked URL.", "Report the SMS to your mobile provider."];
  } else if (lower.includes("dear") || lower.includes("love") || lower.includes("engineer") || lower.includes("army") || lower.includes("syria") || lower.includes("gift card")) {
    type = "love"; score = 82; level = "HIGH";
    summary = "Suspected Romance/Love Scam. Scammers often build emotional connections online then request emergency funds for clearance or shipping.";
    summaryBM = "Disyaki Penipuan Cinta (Love Scam). Penipu sering membina hubungan emosi secara dalam talian sebelum meminta dana kecemasan.";
    redFlags = ["Overly affectionate behavior very quickly", "Claims to be abroad (military, oil rig) and cannot meet in person", "Requests financial help for shipping fees or customs clearance"];
    whatToDo = ["Do not send money or purchase gift cards.", "Perform a reverse-image search on their profile photo.", "Talk to family or friends about this relationship."];
  }

  return {
    riskLevel: level,
    riskScore: score,
    scamType: type,
    summary,
    summaryBM,
    redFlags,
    safeSignals: type === "none" ? safeSignals : [],
    whatToDo,
    reportTo
  };
}

// ─── LEAFLET HEATMAP ─────────────────────────────────────────────────────────
function MalaysiaHeatmap({ reports, lang }) {
  const t = TR[lang];
  const mapRef = useRef(null);
  const mapInstance = useRef(null);
  const markersGroup = useRef(null);

  // Count reports per state
  const counts = {};
  reports.forEach(r => { counts[r.state] = (counts[r.state] || 0) + 1; });
  const maxCount = Math.max(...Object.values(counts), 1);

  // Sort states by count for legend
  const sorted = MALAYSIA_STATES
    .map(s => ({ state: s, count: counts[s] || 0 }))
    .sort((a,b) => b.count - a.count);

  const topState = sorted[0];

  const getColor = (count) => {
    if (count === 0) return "#1e3a5f";
    const intensity = count / maxCount;
    if (intensity > 0.75) return "#b71c1c";
    if (intensity > 0.5)  return "#e53935";
    if (intensity > 0.25) return "#ff7043";
    return "#ffa726";
  };

  const getRadius = (count) => {
    if (count === 0) return 0;
    return 12 + (count / maxCount) * 16;
  };

  // Initialize Map Instance
  useEffect(() => {
    if (!mapRef.current) return;
    
    // Cleanup any existing instance
    if (mapInstance.current) {
      mapInstance.current.remove();
      mapInstance.current = null;
    }

    // Centered in Malaysia
    const map = L.map(mapRef.current, {
      center: [4.2105, 101.9758],
      zoom: 6,
      zoomControl: true,
      attributionControl: false
    });

    mapInstance.current = map;

    // Custom dark layer to fit the theme
    L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png", {
      maxZoom: 18,
    }).addTo(map);

    markersGroup.current = L.layerGroup().addTo(map);

    return () => {
      if (mapInstance.current) {
        mapInstance.current.remove();
        mapInstance.current = null;
      }
    };
  }, []);

  // Update Markers dynamically when data changes
  useEffect(() => {
    if (!mapInstance.current || !markersGroup.current) return;

    markersGroup.current.clearLayers();

    // Inject css for pulsing animation of leaflet pins
    const styleEl = document.createElement("style");
    styleEl.innerHTML = `
      @keyframes pulsePin {
        0% { transform: scale(1); box-shadow: 0 0 0 0 rgba(229, 57, 53, 0.4); }
        70% { transform: scale(1.05); box-shadow: 0 0 0 10px rgba(229, 57, 53, 0); }
        100% { transform: scale(1); box-shadow: 0 0 0 0 rgba(229, 57, 53, 0); }
      }
      .custom-pulsing-pin {
        animation: pulsePin 2.5s infinite ease-in-out;
      }
      .leaflet-popup-content-wrapper {
        background: #16213e !important;
        color: #e8eaf6 !important;
        border: 1px solid #1e3a5f !important;
        border-radius: 8px !important;
        font-family: 'DM Sans', sans-serif !important;
      }
      .leaflet-popup-tip {
        background: #16213e !important;
        border: 1px solid #1e3a5f !important;
      }
    `;
    document.head.appendChild(styleEl);

    MALAYSIA_STATES.forEach(state => {
      const count = counts[state] || 0;
      if (count === 0) return;

      const coords = STATE_COORDS[state];
      if (!coords) return;

      const color = getColor(count);
      const radius = getRadius(count);

      // Create detailed breakdown popup
      const stateReports = reports.filter(r => r.state === state);
      const typeCounts = {};
      stateReports.forEach(r => { typeCounts[r.type] = (typeCounts[r.type] || 0) + 1; });

      const breakdownHTML = Object.entries(typeCounts)
        .map(([type, c]) => {
          const sType = SCAM_TYPES[type] || SCAM_TYPES.unknown;
          const lbl = lang === "bm" ? sType.labelBM : sType.label;
          return `<div style="display:flex; justify-content:space-between; font-size:11px; margin-top:4px;">
            <span>${sType.icon} ${lbl}</span>
            <span style="font-weight:bold; color:${sType.color}">${c}</span>
          </div>`;
        })
        .join("");

      const popupContent = `
        <div style="padding: 4px; min-width: 160px;">
          <div style="font-weight: bold; font-size: 13px; border-bottom: 1px solid #1e3a5f; padding-bottom: 4px; margin-bottom: 6px;">
            📍 ${state}
          </div>
          <div style="font-size: 11px; color: #7986cb; margin-bottom: 6px;">
            ${count} ${lang === "bm" ? "laporan dikesan" : "reports detected"}
          </div>
          ${breakdownHTML}
        </div>
      `;

      // Premium DivIcon pulsing pins
      const pinIcon = L.divIcon({
        html: `
          <div class="custom-pulsing-pin" style="
            background: ${color};
            width: ${radius * 2}px;
            height: ${radius * 2}px;
            border-radius: 50%;
            border: 2px solid white;
            box-shadow: 0 4px 6px rgba(0,0,0,0.4);
            display: flex;
            align-items: center;
            justify-content: center;
            color: white;
            font-weight: bold;
            font-size: ${radius > 15 ? 12 : 10}px;
          ">
            ${count}
          </div>
        `,
        className: "",
        iconSize: [radius * 2, radius * 2],
        iconAnchor: [radius, radius]
      });

      L.marker(coords, { icon: pinIcon })
        .bindPopup(popupContent)
        .addTo(markersGroup.current);
    });

    return () => {
      styleEl.remove();
    };
  }, [reports, lang]);

  return (
    <div>
      <div style={{ marginBottom:16 }}>
        <div style={{ fontSize:16, fontWeight:700, color:T.text, marginBottom:4 }}>{t.heatmapTitle}</div>
        <div style={{ fontSize:12, color:T.muted }}>{t.heatmapSub}</div>
      </div>

      {/* Summary cards */}
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, marginBottom:18 }}>
        <div style={{ background:T.surface, border:`1px solid ${T.border}`, borderRadius:10, padding:"12px 16px" }}>
          <div style={{ fontSize:11, color:T.muted, letterSpacing:1, marginBottom:4 }}>{t.totalReports}</div>
          <div style={{ fontSize:28, fontWeight:900, color:T.accent, fontFamily:"'Bebas Neue',sans-serif" }}>{reports.length}</div>
        </div>
        <div style={{ background:T.surface, border:`1px solid ${T.border}`, borderRadius:10, padding:"12px 16px" }}>
          <div style={{ fontSize:11, color:T.muted, letterSpacing:1, marginBottom:4 }}>{t.mostActive}</div>
          <div style={{ fontSize:18, fontWeight:700, color:"#ef5350" }}>{topState?.state || "—"}</div>
          <div style={{ fontSize:12, color:T.muted }}>{topState?.count || 0} reports</div>
        </div>
      </div>

      {/* Leaflet Map */}
      <div style={{ background:T.surface, border:`1px solid ${T.border}`, borderRadius:12, overflow:"hidden", marginBottom:16, position:"relative", zIndex:1 }}>
        <div ref={mapRef} style={{ width:"100%", height:"380px" }} />
      </div>

      {/* State list */}
      <div style={{ display:"flex", flexDirection:"column", gap:6 }}>
        {sorted.filter(s => s.count > 0).map((s, i) => {
          const pct = Math.round((s.count / reports.length) * 100);
          return (
            <div key={s.state} style={{ display:"flex", alignItems:"center", gap:10, padding:"8px 12px", background:T.surface, border:`1px solid ${T.border}`, borderRadius:8 }}>
              <div style={{ fontSize:13, fontWeight:700, color:T.muted, minWidth:20 }}>#{i+1}</div>
              <div style={{ flex:1, fontSize:13, color:T.text }}>{s.state}</div>
              <div style={{ flex:2, background:T.elevated, borderRadius:4, height:6, overflow:"hidden" }}>
                <div style={{ width:`${pct}%`, height:"100%", background: getColor(s.count), borderRadius:4, transition:"width 0.5s ease" }}/>
              </div>
              <div style={{ fontSize:12, color:T.muted, minWidth:24, textAlign:"right" }}>{s.count}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── RISK BADGE ───────────────────────────────────────────────────────────────
function RiskBadge({ level, score, lang }) {
  const t = TR[lang];
  const cfg = {
    LOW:      { bg:"#0d2e1a", border:"#66bb6a", text:"#66bb6a", label:"LOW RISK",   icon:"✅" },
    MEDIUM:   { bg:"#2e2000", border:"#ffa726", text:"#ffa726", label:"SUSPICIOUS",  icon:"⚠️" },
    HIGH:     { bg:"#2e1200", border:"#ff7043", text:"#ff7043", label:"HIGH RISK",   icon:"🔴" },
    CRITICAL: { bg:"#2e0000", border:"#ef5350", text:"#ef5350", label:"CRITICAL",    icon:"🚨" },
  }[level] || { bg:"#1e2a3a", border:"#546e7a", text:"#90a4ae", label:"UNKNOWN", icon:"❓" };

  const [display, setDisplay] = useState(0);
  useEffect(() => {
    let n = 0; const step = Math.ceil(score / 25) || 1;
    const timer = setInterval(() => { n = Math.min(n + step, score); setDisplay(n); if (n >= score) clearInterval(timer); }, 30);
    return () => clearInterval(timer);
  }, [score]);

  return (
    <div style={{ background:cfg.bg, border:`2px solid ${cfg.border}`, borderRadius:12, padding:"18px 22px", display:"flex", alignItems:"center", gap:20, marginBottom:18 }}>
      <div style={{ textAlign:"center", minWidth:58 }}>
        <div style={{ fontSize:42, fontWeight:900, color:cfg.text, fontFamily:"'Bebas Neue',sans-serif", lineHeight:1 }}>{display}</div>
        <div style={{ fontSize:10, color:cfg.text, opacity:.55, letterSpacing:2 }}>{t.riskScore}</div>
      </div>
      <div style={{ width:1, height:48, background:cfg.border, opacity:.3 }}/>
      <div>
        <div style={{ fontSize:22, fontWeight:900, color:cfg.text, fontFamily:"'Bebas Neue',sans-serif", letterSpacing:2 }}>{cfg.icon} {cfg.label}</div>
        <div style={{ fontSize:12, color:cfg.text, opacity:.5, marginTop:3 }}>{t.riskSubtitle}</div>
      </div>
    </div>
  );
}

function Section({ title, color, items }) {
  return (
    <div style={{ marginBottom:14 }}>
      <div style={{ fontSize:13, fontWeight:700, color, marginBottom:7 }}>{title}</div>
      <ul style={{ margin:0, padding:0, listStyle:"none" }}>
        {items.map((item,i) => (
          <li key={i} style={{ padding:"7px 12px", marginBottom:4, borderRadius:7, background:T.bg, border:`1px solid ${T.border}`, fontSize:13, color:T.text, display:"flex", gap:8, lineHeight:1.5 }}>
            <span style={{ color, flexShrink:0 }}>›</span>{item}
          </li>
        ))}
      </ul>
    </div>
  );
}

function ResultCard({ result, lang }) {
  if (!result) return null;
  const t = TR[lang];
  const scam = SCAM_TYPES[result.scamType] || SCAM_TYPES.unknown;
  const summary = lang === "bm" ? result.summaryBM : result.summary;
  const scamLabel = lang === "bm" ? scam.labelBM : scam.label;

  const share = () => {
    const msg = `ScamRadar MY 🛡️\nRisk: ${result.riskLevel} (${result.riskScore}/100)\n${scamLabel}\n${summary}\n\nCheck suspicious messages at ScamRadar MY`;
    if (navigator.share) navigator.share({ text:msg });
    else navigator.clipboard.writeText(msg).then(() => alert("Copied!"));
  };

  return (
    <div style={{ animation:"fadeUp 0.4s ease" }}>
      <RiskBadge level={result.riskLevel} score={result.riskScore} lang={lang}/>
      {result.scamType !== "none" && (
        <div style={{ background:T.surface, border:`1px solid ${T.border}`, borderRadius:10, padding:"11px 16px", marginBottom:14, display:"flex", alignItems:"center", gap:10 }}>
          <span style={{ fontSize:22 }}>{scam.icon}</span>
          <div>
            <div style={{ fontSize:10, color:T.muted, letterSpacing:2, textTransform:"uppercase" }}>{t.scamCat}</div>
            <div style={{ color:scam.color, fontWeight:700, fontSize:15 }}>{scamLabel}</div>
          </div>
        </div>
      )}
      <p style={{ color:T.text, lineHeight:1.7, fontSize:14, marginBottom:16 }}>{summary}</p>
      {result.redFlags?.length > 0    && <Section title={t.redFlags}    color="#ef5350" items={result.redFlags}    />}
      {result.safeSignals?.length > 0 && <Section title={t.safeSignals} color="#66bb6a" items={result.safeSignals} />}
      {result.whatToDo?.length > 0    && <Section title={t.whatToDo}    color="#ffa726" items={result.whatToDo}    />}
      <div style={{ display:"flex", gap:8, marginTop:14, flexWrap:"wrap" }}>
        {result.reportTo && (
          <div style={{ flex:1, minWidth:180, background:T.surface, border:`1px solid ${T.border}`, borderRadius:8, padding:"10px 14px", fontSize:12, color:T.muted }}>
            📋 {t.reportTo} <span style={{ color:T.text, fontWeight:600 }}>{result.reportTo}</span>{" · "}
            <a href="https://semakmule.rmp.gov.my" target="_blank" rel="noreferrer" style={{ color:"#42a5f5", textDecoration:"none" }}>SemakMule ↗</a>{" · "}
            <a href="tel:997" style={{ color:"#42a5f5", textDecoration:"none" }}>NSRC: 997</a>
          </div>
        )}
        <button onClick={share} style={{ background:T.surface, border:`1px solid ${T.border}`, borderRadius:8, padding:"10px 14px", color:T.muted, fontSize:12, cursor:"pointer", fontFamily:"inherit" }}>{t.shareBtn}</button>
      </div>
    </div>
  );
}

function StatsBar({ lang }) {
  const t = TR[lang];
  return (
    <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:1, background:T.border, borderRadius:12, overflow:"hidden", border:`1px solid ${T.border}`, marginBottom:22 }}>
      {[["74,744",t.statCases],["RM2.9B",t.statLost],["70%",t.statNever],["2%",t.statRecovered]].map(([n,l],i) => (
        <div key={i} style={{ padding:"13px 8px", textAlign:"center", background:T.surface }}>
          <div style={{ fontSize:17, fontWeight:900, color:T.accent, fontFamily:"'Bebas Neue',sans-serif" }}>{n}</div>
          <div style={{ fontSize:9, color:T.muted, marginTop:2, letterSpacing:.3 }}>{l}</div>
        </div>
      ))}
    </div>
  );
}

function DemoButtons({ onSelect, lang }) {
  const t = TR[lang];
  return (
    <div style={{ marginBottom:12 }}>
      <div style={{ fontSize:10, color:T.muted, letterSpacing:1.5, marginBottom:7, textTransform:"uppercase" }}>{t.demoLabel}</div>
      <div style={{ display:"flex", gap:6, flexWrap:"wrap" }}>
        {DEMO_SAMPLES.map((s,i) => (
          <button key={i} onClick={() => onSelect(s.text)}
            style={{ padding:"5px 11px", border:`1px solid ${s.color}44`, borderRadius:20, background:`${s.color}18`, color:s.color, fontSize:11, cursor:"pointer", fontFamily:"inherit", fontWeight:600, transition:"background .15s" }}
            onMouseEnter={e => e.currentTarget.style.background=`${s.color}30`}
            onMouseLeave={e => e.currentTarget.style.background=`${s.color}18`}
          >{s.label}</button>
        ))}
      </div>
    </div>
  );
}

function CommunityFeed({ reports, filter, setFilter, lang }) {
  const t = TR[lang];
  const filtered = filter === "all" ? reports : reports.filter(r => r.type === filter);
  return (
    <div>
      <div style={{ display:"flex", gap:5, flexWrap:"wrap", marginBottom:12 }}>
        <button onClick={() => setFilter("all")} style={{ padding:"4px 11px", border:`1px solid ${filter==="all"?T.accent:T.border}`, borderRadius:20, background:filter==="all"?`${T.accent}25`:"transparent", color:filter==="all"?T.accent:T.muted, fontSize:11, cursor:"pointer", fontFamily:"inherit", fontWeight:600 }}>{t.allFilter} ({reports.length})</button>
        {Object.entries(SCAM_TYPES).filter(([k])=>k!=="unknown" && k!=="none").map(([k,v]) => {
          const count = reports.filter(r=>r.type===k).length;
          if (!count) return null;
          const lbl = lang==="bm" ? v.labelBM : v.label;
          return (
            <button key={k} onClick={() => setFilter(k)} style={{ padding:"4px 10px", border:`1px solid ${filter===k?v.color:T.border}`, borderRadius:20, background:filter===k?`${v.color}22`:"transparent", color:filter===k?v.color:T.muted, fontSize:11, cursor:"pointer", fontFamily:"inherit", fontWeight:600 }}>{v.icon} {lbl} ({count})</button>
          );
        })}
      </div>
      <div style={{ fontSize:11, color:T.muted, textAlign:"right", marginBottom:10, letterSpacing:1 }}>{t.crowdsourced}</div>
      <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
        {filtered.length===0 && <div style={{ textAlign:"center", padding:32, color:T.muted, fontSize:13 }}>{t.noReports}</div>}
        {filtered.map(r => {
          const scam = SCAM_TYPES[r.type] || SCAM_TYPES.unknown;
          const lbl = lang==="bm" ? scam.labelBM : scam.label;
          return (
            <div key={r.id} style={{ background:T.surface, border:`1px solid ${T.border}`, borderLeft:`3px solid ${scam.color}`, borderRadius:8, padding:"11px 14px", animation:r.isNew?"fadeUp .4s ease":"none" }}>
              <div style={{ display:"flex", justifyContent:"space-between", marginBottom:4 }}>
                <span style={{ fontSize:12, color:scam.color, fontWeight:700 }}>{scam.icon} {lbl}</span>
                <span style={{ fontSize:11, color:T.muted }}>{r.time}</span>
              </div>
              <div style={{ fontSize:13, color:T.text, lineHeight:1.5 }}>{r.desc}</div>
              <div style={{ fontSize:11, color:T.muted, marginTop:5 }}>📍 {r.state}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ReportForm({ onSubmit, lang }) {
  const t = TR[lang];
  const [state, setState] = useState(""); const [type, setType] = useState(""); const [desc, setDesc] = useState(""); const [done, setDone] = useState(false);
  const go = () => { if (!state||!type||!desc.trim()) return; onSubmit({state,type,desc}); setDone(true); };
  if (done) return (
    <div style={{ textAlign:"center", padding:"40px 20px" }}>
      <div style={{ fontSize:48, marginBottom:14 }}>✅</div>
      <div style={{ color:"#66bb6a", fontWeight:700, fontSize:18, marginBottom:6 }}>{t.submitDoneTitle}</div>
      <div style={{ color:T.muted, fontSize:13 }}>{t.submitDoneSub}</div>
    </div>
  );
  const inp = { width:"100%", boxSizing:"border-box", background:T.bg, border:`1px solid ${T.border}`, borderRadius:8, padding:"10px 14px", color:T.text, fontSize:14, outline:"none", marginBottom:10, fontFamily:"inherit", transition:"border-color .2s" };
  const ok = state && type && desc.trim();
  return (
    <div>
      <div style={{ background:"#0d1f0d", border:"1px solid #1a3a1a", borderRadius:10, padding:"12px 16px", marginBottom:16, fontSize:13, color:"#66bb6a", lineHeight:1.6 }}>
        🛡️ {t.reportNote} <strong>NSRC 997</strong>.
      </div>
      <select value={state} onChange={e=>setState(e.target.value)} style={{ ...inp, cursor:"pointer" }}>
        <option value="">{t.selectState}</option>
        {MALAYSIA_STATES.map(s=><option key={s} value={s}>{s}</option>)}
      </select>
      <select value={type} onChange={e=>setType(e.target.value)} style={{ ...inp, cursor:"pointer" }}>
        <option value="">{t.scamType}</option>
        {Object.entries(SCAM_TYPES).filter(([k])=>k!=="unknown" && k!=="none").map(([k,v])=>{
          const lbl = lang==="bm" ? v.labelBM : v.label;
          return <option key={k} value={k}>{v.icon} {lbl}</option>;
        })}
      </select>
      <textarea value={desc} onChange={e=>setDesc(e.target.value)} placeholder={t.descPlaceholder} style={{ ...inp, minHeight:90, resize:"vertical" }}/>
      <button onClick={go} disabled={!ok} style={{ width:"100%", padding:"13px", borderRadius:8, border:"none", background:ok?T.accent:"#1e2a3a", color:ok?"#fff":"#546e7a", fontWeight:900, fontSize:16, fontFamily:"'Bebas Neue',sans-serif", letterSpacing:2, cursor:ok?"pointer":"not-allowed", transition:"all .2s" }}>
        {t.submitBtn}
      </button>
    </div>
  );
}

// ─── INITIALISE SUPABASE CLIENT ────────────────────────────────────────────────
const sbUrl = import.meta.env.VITE_SUPABASE_URL || localStorage.getItem("scamradar-supabase-url") || "";
const sbKey = import.meta.env.VITE_SUPABASE_ANON_KEY || localStorage.getItem("scamradar-supabase-anon-key") || "";
const supabase = (sbUrl && sbKey) ? createClient(sbUrl, sbKey) : null;

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function ScamRadarMY() {
  const [tab, setTab]             = useState("analyze");
  const [lang, setLang]           = useState("en");
  const [inputText, setInputText] = useState("");
  const [image, setImage]         = useState(null);
  const [loading, setLoading]     = useState(false);
  const [result, setResult]       = useState(null);
  const [error, setError]         = useState(null);
  const [reports, setReports]     = useState([]);
  const [filter, setFilter]       = useState("all");
  const [ready, setReady]         = useState(false);
  const fileRef = useRef();
  const t = TR[lang];

  // Developer Settings Panel State
  const [showSettings, setShowSettings] = useState(false);
  const [geminiKey, setGeminiKey]       = useState(localStorage.getItem("scamradar-gemini-key") || "");
  const [localSbUrl, setLocalSbUrl]     = useState(localStorage.getItem("scamradar-supabase-url") || "");
  const [localSbKey, setLocalSbKey]     = useState(localStorage.getItem("scamradar-supabase-anon-key") || "");

  // Sync / persistent reports hook
  useEffect(() => {
    async function initReports() {
      if (supabase) {
        try {
          const { data, error } = await supabase
            .from("reports")
            .select("*")
            .order("created_at", { ascending: false });
          
          if (error) throw error;

          const mapped = data.map(r => {
            const diffMs = Date.now() - new Date(r.created_at).getTime();
            const diffMin = Math.floor(diffMs / 60000);
            const diffHr = Math.floor(diffMin / 60);
            const diffDay = Math.floor(diffHr / 24);

            let timeStr = "just now";
            if (diffDay > 0) timeStr = `${diffDay}d ago`;
            else if (diffHr > 0) timeStr = `${diffHr}h ago`;
            else if (diffMin > 0) timeStr = `${diffMin}m ago`;

            return {
              id: r.id,
              state: r.state,
              type: r.type,
              desc: r.desc,
              time: timeStr,
              created_at: r.created_at
            };
          });

          setReports(mapped);
        } catch (e) {
          console.error("Supabase load failed, falling back to LocalStorage:", e);
          loadLocalReports();
        }
      } else {
        loadLocalReports();
      }
      setReady(true);
    }

    function loadLocalReports() {
      try {
        const saved = localStorage.getItem("scamradar-reports");
        const parsed = saved ? JSON.parse(saved) : [];
        setReports(parsed.length > 0 ? parsed : SEED_REPORTS);
      } catch (e) {
        setReports(SEED_REPORTS);
      }
    }

    initReports();
  }, []);

  // Save changes locally if local-only mode
  useEffect(() => {
    if (!ready || supabase) return;
    try {
      localStorage.setItem("scamradar-reports", JSON.stringify(reports));
    } catch (e) {}
  }, [reports, ready]);

  const saveSettings = () => {
    localStorage.setItem("scamradar-gemini-key", geminiKey.trim());
    localStorage.setItem("scamradar-supabase-url", localSbUrl.trim());
    localStorage.setItem("scamradar-supabase-anon-key", localSbKey.trim());
    setShowSettings(false);
    alert(lang === "bm" ? "Tetapan berjaya disimpan! Memuat semula perkhidmatan..." : "Settings saved successfully! Reloading services...");
    window.location.reload();
  };

  const handleImageDrop = useCallback((file) => {
    if (!file || !file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = e => { const d = e.target.result; setImage({ base64:d.split(",")[1], type:file.type, preview:d }); };
    reader.readAsDataURL(file);
  }, []);

  const handleAnalyze = async () => {
    if (!inputText.trim() && !image) return;
    setLoading(true); setResult(null); setError(null);
    try { 
      const resData = await analyzeWithGemini({ 
        text: inputText, 
        imageBase64: image?.base64 || null, 
        imageType: image?.type || null,
        apiKey: geminiKey 
      }); 
      setResult(resData);
    }
    catch (e) { 
      setError(t.errorMsg); 
      console.error(e); 
    }
    finally { 
      setLoading(false); 
    }
  };

  const addReport = async (r) => {
    const newReport = {
      state: r.state,
      type: r.type,
      desc: r.desc
    };

    if (supabase) {
      try {
        const { data, error } = await supabase
          .from("reports")
          .insert([newReport])
          .select();
        
        if (error) throw error;

        if (data && data[0]) {
          const inserted = data[0];
          setReports(p => [{
            id: inserted.id,
            state: inserted.state,
            type: inserted.type,
            desc: inserted.desc,
            time: "just now",
            created_at: inserted.created_at,
            isNew: true
          }, ...p]);
        }
      } catch (e) {
        console.error("Supabase insert failed, saving to local state:", e);
        saveReportLocally(newReport);
      }
    } else {
      saveReportLocally(newReport);
    }
    setTab("community");
  };

  const saveReportLocally = (newReport) => {
    const fallbackReport = {
      id: Date.now(),
      ...newReport,
      time: "just now",
      created_at: new Date().toISOString(),
      isNew: true
    };
    setReports(p => [fallbackReport, ...p]);
  };

  const canAnalyze = !loading && (inputText.trim() || image);

  const TABS = [
    { key:"analyze",   label: t.tabAnalyze   },
    { key:"community", label: `${t.tabCommunity} (${reports.length})` },
    { key:"heatmap",   label: t.tabHeatmap   },
    { key:"report",    label: t.tabReport    },
  ];

  const tabStyle = k => ({
    flex:1, padding:"9px 4px", border:"none", borderRadius:7,
    background: tab===k ? T.accent : "transparent",
    color: tab===k ? "#fff" : T.muted,
    fontWeight:700, fontSize:11, cursor:"pointer", fontFamily:"inherit",
    letterSpacing:.2, transition:"all .2s", whiteSpace:"nowrap",
  });

  const inp = { width:"100%", minHeight:130, background:T.surface, border:`1px solid ${T.border}`, borderRadius:10, padding:"14px 16px", color:T.text, fontSize:14, outline:"none", resize:"vertical", fontFamily:"inherit", lineHeight:1.6, marginBottom:10, transition:"border-color .2s" };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:wght@400;500;700&display=swap');
        *{margin:0;padding:0;box-sizing:border-box}
        body{background:${T.bg};color:${T.text};font-family:'DM Sans',sans-serif}
        @keyframes fadeUp{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}
        @keyframes pulse{0%,100%{opacity:1}50%{opacity:.45}}
        @keyframes spin{to{transform:rotate(360deg)}}
        ::-webkit-scrollbar{width:5px}::-webkit-scrollbar-track{background:${T.surface}}::-webkit-scrollbar-thumb{background:${T.border};border-radius:3px}
        textarea:focus,select:focus,input:focus{border-color:${T.accent}!important;outline:none}
        select option{background:${T.surface};color:${T.text}}
      `}</style>

      <div style={{ minHeight:"100vh", background:T.bg }}>
        {/* Header */}
        <div style={{ borderBottom:`1px solid ${T.border}`, padding:"13px 20px", display:"flex", alignItems:"center", justifyContent:"space-between", position:"sticky", top:0, background:`${T.bg}f5`, backdropFilter:"blur(12px)", zIndex:100 }}>
          <div style={{ display:"flex", alignItems:"center", gap:10 }}>
            <div style={{ width:36, height:36, background:T.accent, borderRadius:9, display:"flex", alignItems:"center", justifyContent:"center", fontSize:19 }}>🛡️</div>
            <div>
              <div style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:23, letterSpacing:2, lineHeight:1, color:T.text }}>SCAM<span style={{ color:T.accent }}>RADAR</span> MY</div>
              <div style={{ fontSize:9, color:T.muted, letterSpacing:1.5 }}>{t.tagline}</div>
            </div>
          </div>
          {/* Controls */}
          <div style={{ display:"flex", alignItems:"center", gap:8 }}>
            {/* Language toggle */}
            <div style={{ display:"flex", gap:3, background:T.surface, padding:3, borderRadius:8, border:`1px solid ${T.border}` }}>
              {["en","bm"].map(l => (
                <button key={l} onClick={() => setLang(l)} style={{ padding:"6px 13px", border:"none", borderRadius:6, cursor:"pointer", background:lang===l?T.accent:"transparent", color:lang===l?"#fff":T.muted, fontSize:12, fontWeight:700, fontFamily:"inherit", letterSpacing:1, textTransform:"uppercase", transition:"all .2s" }}>{l}</button>
              ))}
            </div>
            {/* Settings button */}
            <button onClick={() => setShowSettings(!showSettings)} style={{
              padding: "6px 12px", border: `1px solid ${T.border}`, borderRadius: 8,
              background: showSettings ? `${T.accent}20` : T.surface, color: showSettings ? T.accent : T.text,
              fontSize: 12, fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", gap: 5,
              fontFamily: "inherit", transition: "all .2s"
            }}>
              ⚙️ {lang === "bm" ? "Tetapan" : "Settings"}
            </button>
          </div>
        </div>

        <div style={{ maxWidth:700, margin:"0 auto", padding:"22px 16px 52px" }}>
          
          {/* Developer Settings Panel */}
          {showSettings && (
            <div style={{
              background: T.surface, border: `1px solid ${T.border}`, borderRadius: 12,
              padding: 18, marginBottom: 20, animation: "fadeUp 0.3s ease"
            }}>
              <h3 style={{ fontSize: 15, fontWeight: 700, color: T.text, marginBottom: 12, fontFamily: "'Bebas Neue',sans-serif", letterSpacing: 1.5 }}>
                ⚙️ {lang === "bm" ? "TETAPAN PEMBANGUN" : "DEVELOPER SETTINGS"}
              </h3>
              
              <div style={{ marginBottom: 12 }}>
                <label style={{ display: "block", fontSize: 11, color: T.muted, marginBottom: 4, fontWeight: 600 }}>
                  GEMINI API KEY
                </label>
                <input type="password" value={geminiKey} onChange={e => setGeminiKey(e.target.value)}
                  placeholder="Paste your Gemini API key..."
                  style={{ ...inp, minHeight: "auto", padding: "8px 12px", fontSize: 13, marginBottom: 4 }} />
                <span style={{ fontSize: 11, color: T.muted }}>
                  Get a free API key from <a href="https://aistudio.google.com/" target="_blank" rel="noreferrer" style={{ color: "#42a5f5", textDecoration: "none" }}>Google AI Studio ↗</a>
                </span>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 14 }}>
                <div>
                  <label style={{ display: "block", fontSize: 11, color: T.muted, marginBottom: 4, fontWeight: 600 }}>
                    SUPABASE URL
                  </label>
                  <input type="text" value={localSbUrl} onChange={e => setLocalSbUrl(e.target.value)}
                    placeholder="https://your-project.supabase.co"
                    style={{ ...inp, minHeight: "auto", padding: "8px 12px", fontSize: 13, marginBottom: 0 }} />
                </div>
                <div>
                  <label style={{ display: "block", fontSize: 11, color: T.muted, marginBottom: 4, fontWeight: 600 }}>
                    SUPABASE ANON KEY
                  </label>
                  <input type="password" value={localSbKey} onChange={e => setLocalSbKey(e.target.value)}
                    placeholder="eyJhbGciOi..."
                    style={{ ...inp, minHeight: "auto", padding: "8px 12px", fontSize: 13, marginBottom: 0 }} />
                </div>
              </div>

              <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
                <button onClick={() => setShowSettings(false)}
                  style={{ padding: "8px 16px", borderRadius: 6, border: "none", background: T.bg, color: T.muted, fontSize: 12, fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>
                  Cancel
                </button>
                <button onClick={saveSettings}
                  style={{ padding: "8px 16px", borderRadius: 6, border: "none", background: T.accent, color: "#fff", fontSize: 12, fontWeight: 700, cursor: "pointer", fontFamily: "inherit" }}>
                  Save Settings
                </button>
              </div>
            </div>
          )}

          {/* Hero */}
          <div style={{ textAlign:"center", marginBottom:22 }}>
            <div style={{ display:"inline-block", background:`${T.accent}18`, border:`1px solid ${T.accent}40`, borderRadius:20, padding:"4px 14px", fontSize:11, color:T.accent, letterSpacing:1, marginBottom:14, animation:"pulse 2.5s infinite" }}>{t.liveBadge}</div>
            
            {/* Status Badges */}
            <div style={{ display: "flex", gap: 10, justifyContent: "center", marginBottom: 16, flexWrap: "wrap" }}>
              <div style={{
                fontSize: 11, padding: "4px 10px", borderRadius: 20,
                background: geminiKey ? "rgba(102, 187, 106, 0.15)" : "rgba(255, 167, 38, 0.15)",
                border: `1px solid ${geminiKey ? "#66bb6a" : "#ffa726"}`,
                color: geminiKey ? "#66bb6a" : "#ffa726",
                display: "flex", alignItems: "center", gap: 5
              }}>
                ● AI: {geminiKey ? (lang === "bm" ? "Gemini Aktif" : "Gemini Active") : (lang === "bm" ? "Mode Simulasi" : "Simulation Mode")}
              </div>
              <div style={{
                fontSize: 11, padding: "4px 10px", borderRadius: 20,
                background: supabase ? "rgba(102, 187, 106, 0.15)" : "rgba(255, 167, 38, 0.15)",
                border: `1px solid ${supabase ? "#66bb6a" : "#ffa726"}`,
                color: supabase ? "#66bb6a" : "#ffa726",
                display: "flex", alignItems: "center", gap: 5
              }}>
                ● Database: {supabase ? (lang === "bm" ? "Supabase Bersambung" : "Supabase Connected") : (lang === "bm" ? "Penyimpanan Lokal" : "Local Storage")}
              </div>
            </div>

            <h1 style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:50, letterSpacing:3, lineHeight:1.02, marginBottom:10, color:T.text }}>
              {t.heroQ}<br/><span style={{ color:T.accent }}>{t.heroA}</span>
            </h1>
            <p style={{ color:T.muted, fontSize:14, lineHeight:1.7 }}>{t.heroSub.split("\n").map((l,i)=><span key={i}>{l}{i===0&&<br/>}</span>)}</p>
          </div>

          <StatsBar lang={lang}/>

          {/* Tabs */}
          <div style={{ display:"flex", gap:3, background:T.surface, padding:4, borderRadius:10, border:`1px solid ${T.border}`, marginBottom:18 }}>
            {TABS.map(({key,label}) => <button key={key} onClick={()=>setTab(key)} style={tabStyle(key)}>{label}</button>)}
          </div>

          {/* ─── ANALYZE ─── */}
          {tab==="analyze" && (
            <div style={{ animation:"fadeUp .3s ease" }}>
              <DemoButtons onSelect={txt=>{ setInputText(txt); setResult(null); setError(null); }} lang={lang}/>
              <textarea value={inputText} onChange={e=>{ setInputText(e.target.value); setResult(null); }} placeholder={t.placeholder} style={inp}/>

              {/* Image drop */}
              <div onClick={()=>fileRef.current?.click()} onDragOver={e=>e.preventDefault()} onDrop={e=>{ e.preventDefault(); handleImageDrop(e.dataTransfer.files[0]); }}
                style={{ border:`2px dashed ${T.border}`, borderRadius:10, padding:14, textAlign:"center", cursor:"pointer", marginBottom:10, transition:"border-color .2s" }}
                onMouseEnter={e=>e.currentTarget.style.borderColor=T.accent}
                onMouseLeave={e=>e.currentTarget.style.borderColor=T.border}>
                <input ref={fileRef} type="file" accept="image/*" style={{ display:"none" }} onChange={e=>handleImageDrop(e.target.files[0])}/>
                {image ? (
                  <div>
                    <img src={image.preview} alt="preview" style={{ maxHeight:120, borderRadius:7, marginBottom:7 }}/>
                    <div style={{ fontSize:12, color:T.muted }}>{t.screenshotLoaded} <span style={{ color:T.accent, cursor:"pointer" }} onClick={e=>{ e.stopPropagation(); setImage(null); }}>{t.remove}</span></div>
                  </div>
                ) : (
                  <div style={{ color:T.muted, fontSize:13 }}>{t.dropzone} <span style={{ color:T.accent }}>{t.dropzoneClick}</span><div style={{ fontSize:11, marginTop:3, color:`${T.muted}88` }}>{t.dropzoneSub}</div></div>
                )}
              </div>

              <button onClick={handleAnalyze} disabled={!canAnalyze} style={{ width:"100%", padding:14, borderRadius:10, border:"none", background:canAnalyze?T.accent:T.surface, color:canAnalyze?"#fff":T.muted, fontWeight:900, fontSize:17, cursor:canAnalyze?"pointer":"not-allowed", fontFamily:"'Bebas Neue',sans-serif", letterSpacing:3, transition:"all .2s", marginBottom:18 }}>
                {loading
                  ? <span style={{ display:"flex", alignItems:"center", justifyContent:"center", gap:10 }}><span style={{ width:16, height:16, border:`2px solid ${T.muted}`, borderTopColor:"#fff", borderRadius:"50%", display:"inline-block", animation:"spin .7s linear infinite" }}/>{t.analyzing}</span>
                  : t.analyzeBtn}
              </button>

              {error && <div style={{ background:"#2e0d0d", border:`1px solid ${T.accent}44`, borderRadius:8, padding:"12px 16px", color:"#ef9a9a", fontSize:13, marginBottom:14 }}>⚠️ {error}</div>}
              {result && <ResultCard result={result} lang={lang}/>}
              {!result && !loading && !error && <div style={{ textAlign:"center", color:T.muted, fontSize:12, opacity:.5, marginTop:4 }}>{t.demoHint}</div>}
            </div>
          )}

          {/* ─── COMMUNITY ─── */}
          {tab==="community" && <div style={{ animation:"fadeUp .3s ease" }}><CommunityFeed reports={reports} filter={filter} setFilter={setFilter} lang={lang}/></div>}

          {/* ─── HEATMAP ─── */}
          {tab==="heatmap" && <div style={{ animation:"fadeUp .3s ease" }}><MalaysiaHeatmap reports={reports} lang={lang}/></div>}

          {/* ─── REPORT ─── */}
          {tab==="report" && <div style={{ animation:"fadeUp .3s ease" }}><ReportForm onSubmit={addReport} lang={lang}/></div>}

          {/* Footer */}
          <div style={{ marginTop:44, paddingTop:18, borderTop:`1px solid ${T.border}`, textAlign:"center" }}>
            <div style={{ fontSize:10, color:T.muted, opacity:.5, lineHeight:2 }}>
              SCAMRADAR MY · Built for NextGenHacks 2025 · Data: PDRM CCID · BNM · GASA Malaysia<br/>
              <a href="https://semakmule.rmp.gov.my" target="_blank" rel="noreferrer" style={{ color:T.muted, textDecoration:"none" }}>SemakMule</a>{" · "}
              <a href="tel:997" style={{ color:T.muted, textDecoration:"none" }}>NSRC: 997</a>{" · "}
              <a href="https://ccid.rmp.gov.my" target="_blank" rel="noreferrer" style={{ color:T.muted, textDecoration:"none" }}>PDRM CCID</a>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}