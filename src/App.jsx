import { useState, useEffect, useRef, useCallback } from "react";

/* ═══════════════════════════════════════════════════════════════════
   AIRBNB VOICE CONCIERGE v3 — PRODUCTION PROTOTYPE
   
   KEY UPGRADES:
   • LLM-powered NLU (Anthropic API) — no more regex parsing
   • Real voice I/O with Web Speech API
   • All critical bugs fixed
   • Booking confirmation step
   • Over-budget listings for policy demo
   • TTS voiceschanged fix
   • Mic permission error handling
   • Mobile companion bottom sheet
   • Skeleton loading states
   • Cancel flow completion
   ═══════════════════════════════════════════════════════════════════ */

// ══════════════════════════════════════════════════════════════════
// DATA LAYER
// ══════════════════════════════════════════════════════════════════

const LISTINGS = [
  { id:1, title:"Modern Downtown Loft with Skyline Views", location:"Downtown Austin, TX", city:"austin", distance:"8 min walk to Convention Center", distanceMin:8, price:142, rating:4.9, reviews:214, bizReviews:14, superhost:true, host:"Sarah", hostResp:"< 1 hour", cancel:"Flexible — free cancellation up to 24h before", amenities:["Dedicated workspace","Standing desk","Fast Wi-Fi (220 Mbps)","Self check-in","Kitchen","Washer/dryer"], work:"Private office nook with standing desk and noise-canceling environment", tip:"Walking distance to 2nd Street District restaurants — great for client dinners", checkIn:"Self check-in with smart lock. Code sent 24h before arrival.", img:"🏙️", grad:"linear-gradient(135deg,#1a1a2e,#16213e)", type:"Entire loft" },
  { id:2, title:"Private Suite in East Austin", location:"East Austin, TX", city:"austin", distance:"15 min drive to downtown", distanceMin:15, price:118, rating:4.8, reviews:89, bizReviews:8, superhost:true, host:"Marcus", hostResp:"< 30 min", cancel:"Moderate — free cancellation up to 5 days before", amenities:["Workspace","Fast Wi-Fi (180 Mbps)","Self check-in","Full kitchen","Washer/dryer","Free parking"], work:"Bright corner desk near window with monitor stand provided", tip:"Quiet residential street, walkable to great coffee shops on E 6th", checkIn:"Lockbox on front door.", img:"🏡", grad:"linear-gradient(135deg,#0d1b2a,#1b263b)", type:"Entire suite" },
  { id:3, title:"Stylish Studio Near Rainey Street", location:"Rainey Street, Austin, TX", city:"austin", distance:"12 min walk to Convention Center", distanceMin:12, price:129, rating:4.7, reviews:156, bizReviews:11, superhost:false, host:"Jenna", hostResp:"< 2 hours", cancel:"Flexible — free cancellation up to 24h", amenities:["Desk area","Wi-Fi (150 Mbps)","Self check-in","Kitchenette"], work:"Compact desk area with good lighting — suitable for laptop work", tip:"Steps from Rainey Street bars and restaurants — perfect for post-work outings", checkIn:"Keypad entry.", img:"✨", grad:"linear-gradient(135deg,#2d1b4e,#1a1a2e)", type:"Entire studio" },
  { id:17, title:"Luxury Penthouse on South Congress", location:"SoCo, Austin, TX", city:"austin", distance:"20 min to Convention Center", distanceMin:20, price:265, rating:4.9, reviews:47, bizReviews:3, superhost:true, host:"Victoria", hostResp:"< 1 hour", cancel:"Strict — 50% refund up to 7 days before", amenities:["Dedicated workspace","Ergonomic chair","Fast Wi-Fi (400 Mbps)","Self check-in","Full kitchen","Rooftop pool"], work:"Executive desk with dual monitors and Herman Miller chair", tip:"SoCo shopping and dining at your doorstep", checkIn:"Concierge + smart lock.", img:"💎", grad:"linear-gradient(135deg,#4a1942,#1a1a2e)", type:"Entire penthouse" },
  { id:4, title:"SoMa Apartment Near Salesforce Tower", location:"SoMa, San Francisco, CA", city:"san francisco", distance:"6 min walk to Salesforce Tower", distanceMin:6, price:165, rating:4.9, reviews:302, bizReviews:22, superhost:true, host:"David", hostResp:"< 1 hour", cancel:"Flexible — free cancellation up to 24h", amenities:["Dedicated workspace","Ergonomic chair","Fast Wi-Fi (300 Mbps)","Self check-in","Full kitchen","In-unit laundry"], work:"Full home office setup with ergonomic chair and external monitor", tip:"Ferry Building farmers market on Saturday — perfect for a weekend extension", checkIn:"Building concierge + smart lock.", img:"🌉", grad:"linear-gradient(135deg,#1a1a2e,#0f3460)", type:"Entire apartment" },
  { id:5, title:"Nob Hill Flat with City Views", location:"Nob Hill, San Francisco, CA", city:"san francisco", distance:"20 min transit to Financial District", distanceMin:20, price:148, rating:4.8, reviews:178, bizReviews:15, superhost:true, host:"Emily", hostResp:"< 1 hour", cancel:"Moderate — free cancellation up to 5 days", amenities:["Workspace","Fast Wi-Fi (200 Mbps)","Self check-in","Kitchen","Cable car access"], work:"Bay window desk with panoramic city views — reviewers love working here", tip:"Classic SF neighborhood, great restaurants on Polk Street", checkIn:"Key in lockbox.", img:"🏔️", grad:"linear-gradient(135deg,#0d1b2a,#1b4332)", type:"Entire flat" },
  { id:6, title:"Mission District Creative Space", location:"Mission, San Francisco, CA", city:"san francisco", distance:"25 min transit to FiDi", distanceMin:25, price:132, rating:4.6, reviews:94, bizReviews:7, superhost:false, host:"Alex", hostResp:"< 3 hours", cancel:"Strict — 50% refund up to 7 days", amenities:["Open workspace","Wi-Fi (120 Mbps)","Self check-in","Full kitchen","Laundry in building"], work:"Large open-plan space with communal table", tip:"Vibrant murals, amazing taquerias, best coffee in the city", checkIn:"Smart lock with PIN.", img:"🎨", grad:"linear-gradient(135deg,#2d1b4e,#4a1942)", type:"Entire apartment" },
  { id:18, title:"Pacific Heights Designer Townhouse", location:"Pacific Heights, San Francisco, CA", city:"san francisco", distance:"30 min transit to FiDi", distanceMin:30, price:285, rating:4.9, reviews:62, bizReviews:5, superhost:true, host:"Catherine", hostResp:"< 1 hour", cancel:"Strict — 50% refund up to 7 days", amenities:["Dedicated workspace","Standing desk","Fast Wi-Fi (500 Mbps)","Self check-in","Chef kitchen","Garden"], work:"Private study room with floor-to-ceiling bookshelves", tip:"Stunning views of the Golden Gate Bridge from the garden", checkIn:"Smart lock + welcome package.", img:"🏛️", grad:"linear-gradient(135deg,#1b4332,#0d1b2a)", type:"Entire townhouse" },
  { id:7, title:"Midtown Retreat with Rooftop Access", location:"Midtown, New York, NY", city:"new york", distance:"10 min walk to Grand Central", distanceMin:10, price:195, rating:4.7, reviews:267, bizReviews:19, superhost:true, host:"Michael", hostResp:"< 1 hour", cancel:"Flexible — free cancellation up to 24h", amenities:["Dedicated workspace","Fast Wi-Fi (250 Mbps)","Self check-in","Kitchenette","Rooftop terrace"], work:"Quiet dedicated desk with second monitor, noise-isolating windows", tip:"Rooftop terrace is perfect for unwinding after long meeting days", checkIn:"Doorman building.", img:"🗽", grad:"linear-gradient(135deg,#1a1a2e,#16213e)", type:"Entire apartment" },
  { id:8, title:"Brooklyn Heights Brownstone Studio", location:"Brooklyn Heights, New York, NY", city:"new york", distance:"25 min subway to Midtown", distanceMin:25, price:158, rating:4.8, reviews:143, bizReviews:12, superhost:true, host:"Rachel", hostResp:"< 1 hour", cancel:"Moderate — free cancellation up to 5 days", amenities:["Workspace","Fast Wi-Fi (200 Mbps)","Self check-in","Full kitchen","Washer/dryer","Garden access"], work:"Charming desk by bay window overlooking tree-lined street", tip:"Walk across the Brooklyn Bridge for the best NYC experience", checkIn:"Keypad at garden entrance.", img:"🏘️", grad:"linear-gradient(135deg,#0d1b2a,#1b263b)", type:"Entire studio" },
  { id:9, title:"Chelsea Loft Near Hudson Yards", location:"Chelsea, New York, NY", city:"new york", distance:"15 min walk to Penn Station", distanceMin:15, price:182, rating:4.6, reviews:201, bizReviews:16, superhost:false, host:"Tom", hostResp:"< 2 hours", cancel:"Flexible — free cancellation up to 24h", amenities:["Dedicated workspace","Fast Wi-Fi (280 Mbps)","Self check-in","Kitchen","Gym access"], work:"Industrial-style desk in spacious loft with natural light", tip:"Steps from the High Line and Chelsea Market — ideal for bleisure", checkIn:"Key fob from lobby lockbox.", img:"🏗️", grad:"linear-gradient(135deg,#2d1b4e,#1a1a2e)", type:"Entire loft" },
  { id:19, title:"Tribeca Executive Suite", location:"Tribeca, New York, NY", city:"new york", distance:"20 min subway to Midtown", distanceMin:20, price:310, rating:4.9, reviews:38, bizReviews:8, superhost:true, host:"Jonathan", hostResp:"< 30 min", cancel:"Strict — 50% refund up to 7 days", amenities:["Executive workspace","Dual monitors","Fast Wi-Fi (500 Mbps)","Self check-in","Chef kitchen","Wine fridge","Doorman"], work:"Full executive office with standing desk, dual monitors, printer", tip:"Robert De Niro's neighborhood — incredible dining scene", checkIn:"24/7 doorman + smart lock.", img:"👔", grad:"linear-gradient(135deg,#16213e,#1a1a2e)", type:"Entire suite" },
  { id:10, title:"River North Modern Studio", location:"River North, Chicago, IL", city:"chicago", distance:"10 min walk to Magnificent Mile", distanceMin:10, price:139, rating:4.8, reviews:188, bizReviews:14, superhost:true, host:"Lauren", hostResp:"< 1 hour", cancel:"Flexible — free cancellation up to 24h", amenities:["Dedicated workspace","Fast Wi-Fi (250 Mbps)","Self check-in","Kitchen","In-unit laundry","Gym"], work:"Floor-to-ceiling windows with sit-stand desk and ergonomic chair", tip:"Gallery district with amazing restaurants", checkIn:"Smart lock.", img:"🌃", grad:"linear-gradient(135deg,#1a1a2e,#0f3460)", type:"Entire studio" },
  { id:11, title:"Loop High-Rise with Lake Views", location:"The Loop, Chicago, IL", city:"chicago", distance:"5 min walk to Millennium Park", distanceMin:5, price:155, rating:4.7, reviews:132, bizReviews:11, superhost:true, host:"James", hostResp:"< 1 hour", cancel:"Moderate — free cancellation up to 5 days", amenities:["Workspace","Fast Wi-Fi (200 Mbps)","Self check-in","Kitchenette","Pool","Doorman"], work:"28th floor desk with panoramic Lake Michigan views", tip:"Walk along the lakefront trail before morning meetings", checkIn:"Doorman + key card.", img:"🏢", grad:"linear-gradient(135deg,#0d1b2a,#1b4332)", type:"Entire apartment" },
  { id:12, title:"Wicker Park Converted Warehouse", location:"Wicker Park, Chicago, IL", city:"chicago", distance:"20 min transit to Loop", distanceMin:20, price:121, rating:4.9, reviews:96, bizReviews:9, superhost:true, host:"Nina", hostResp:"< 30 min", cancel:"Flexible — free cancellation up to 24h", amenities:["Large workspace","Fast Wi-Fi (300 Mbps)","Self check-in","Full kitchen","Washer/dryer","Parking"], work:"Massive reclaimed-wood desk in exposed-brick loft", tip:"Best brunch spots in Chicago within a 5-minute walk", checkIn:"Lockbox at side entrance.", img:"🧱", grad:"linear-gradient(135deg,#2d1b4e,#4a1942)", type:"Entire loft" },
  { id:13, title:"Capitol Hill Suite with Sound Views", location:"Capitol Hill, Seattle, WA", city:"seattle", distance:"15 min walk to downtown", distanceMin:15, price:144, rating:4.8, reviews:167, bizReviews:13, superhost:true, host:"Chris", hostResp:"< 1 hour", cancel:"Flexible — free cancellation up to 24h", amenities:["Dedicated workspace","Fast Wi-Fi (250 Mbps)","Self check-in","Kitchen","Washer/dryer"], work:"Standing desk with Sound views — natural light all day", tip:"Walkable to Pike Place Market and the best coffee in the world", checkIn:"Smart lock. Code texted day of.", img:"🌲", grad:"linear-gradient(135deg,#1b4332,#0d1b2a)", type:"Entire suite" },
  { id:14, title:"South Lake Union Tech Hub Flat", location:"South Lake Union, Seattle, WA", city:"seattle", distance:"5 min walk to Amazon campus", distanceMin:5, price:162, rating:4.7, reviews:211, bizReviews:18, superhost:true, host:"Priya", hostResp:"< 1 hour", cancel:"Moderate — free cancellation up to 5 days", amenities:["Dedicated workspace","Ergonomic chair","Fast Wi-Fi (350 Mbps)","Self check-in","Kitchen","Gym"], work:"Full office setup with dual-monitor-ready desk and mesh chair", tip:"Heart of Seattle's tech district — great lunch spots", checkIn:"Building fob + keypad.", img:"💻", grad:"linear-gradient(135deg,#0d1b2a,#0f3460)", type:"Entire flat" },
  { id:15, title:"Fremont Craftsman Cottage", location:"Fremont, Seattle, WA", city:"seattle", distance:"20 min bus to downtown", distanceMin:20, price:128, rating:4.9, reviews:78, bizReviews:6, superhost:true, host:"Karen", hostResp:"< 1 hour", cancel:"Flexible — free cancellation up to 24h", amenities:["Workspace nook","Fast Wi-Fi (180 Mbps)","Self check-in","Full kitchen","Garden","Free parking"], work:"Cozy built-in desk in sunlit alcove — the focus zone", tip:"Quirky neighborhood with the Fremont Troll and great breweries", checkIn:"Key under ceramic planter.", img:"🏡", grad:"linear-gradient(135deg,#1b4332,#2d6a4f)", type:"Entire cottage" },
];

const CALENDAR_EVENTS = [
  { date:"Mar 18", day:"Wed", title:"Q2 Planning — Convention Center", location:"Austin Convention Center, Austin, TX", city:"austin" },
  { date:"Mar 19", day:"Thu", title:"Q2 Planning Day 2", location:"Austin Convention Center, Austin, TX", city:"austin" },
  { date:"Apr 3", day:"Thu", title:"Client Review — Salesforce Tower", location:"Salesforce Tower, San Francisco, CA", city:"san francisco" },
  { date:"Apr 4", day:"Fri", title:"Partnership Workshop", location:"Salesforce Tower, San Francisco, CA", city:"san francisco" },
  { date:"Apr 15", day:"Tue", title:"Team Offsite — NYC Office", location:"Midtown, New York, NY", city:"new york" },
  { date:"Apr 16", day:"Wed", title:"Team Offsite Day 2", location:"Midtown, New York, NY", city:"new york" },
];

const POLICY = { name:"Acme Corp", maxNightly:200, rules:["Nightly rate cap: $200","Business-ready listings preferred","Book at least 1 day in advance","Flexible cancellation preferred","Max trip total: $1,000"] };

const SUPPORTED_CITIES = ["austin","san francisco","new york","chicago","seattle"];

// ══════════════════════════════════════════════════════════════════
// HELPERS
// ══════════════════════════════════════════════════════════════════

const greeting = () => { const h = new Date().getHours(); return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening"; };
const genRef = () => "ABB-" + Math.random().toString(36).substring(2,8).toUpperCase();
function relDates(off, n) {
  const a = new Date(); a.setDate(a.getDate() + off);
  const b = new Date(a); b.setDate(b.getDate() + n);
  const f = d => d.toLocaleDateString("en-US",{weekday:"short",month:"short",day:"numeric"});
  return { checkin:f(a), checkout:f(b), nights:n };
}

function searchListings(city, opts={}) {
  let r = LISTINGS.filter(x => x.city === city);
  const withinPolicy = r.filter(x => x.price <= POLICY.maxNightly);
  const overBudget = r.filter(x => x.price > POLICY.maxNightly);
  if (opts.sortPrice) withinPolicy.sort((a,b) => a.price - b.price);
  else withinPolicy.sort((a,b) => (b.rating * b.bizReviews) - (a.rating * a.bizReviews));
  return { results: withinPolicy.slice(0,3), overBudget };
}

// ══════════════════════════════════════════════════════════════════
// LLM-POWERED NLU ENGINE (Anthropic API)
// ══════════════════════════════════════════════════════════════════

async function classifyIntent(userMessage, conversationState) {
  const systemPrompt = `You are the NLU engine for an Airbnb voice booking assistant for business travelers.
Given the user's message and current conversation state, return a JSON object with the intent classification.

SUPPORTED CITIES: austin, san francisco, new york, chicago, seattle

CURRENT STATE:
- phase: ${conversationState.phase || "idle"}
- city: ${conversationState.city || "none"}
- currentOption: ${conversationState.currentOption ?? "none"}
- hasResults: ${(conversationState.results?.length || 0) > 0}
- hasBooking: ${conversationState.phase === "booked"}
- awaitingConfirmation: ${conversationState.phase === "awaiting_booking_confirm" || conversationState.phase === "awaiting_cancel_confirm"}

RETURN ONLY valid JSON with these fields:
{
  "intent": one of ["greeting","help","goodbye","reset","search_city","ask_city","check_calendar","accept_calendar_event","decline_calendar","detail","workspace_detail","amenity_check","compare","sort_price","book","confirm_booking","decline_booking","show_all","cancel_booking","confirm_cancel","keep_booking","extend","modify","trip_summary","cancellation_info","repeat","fallback"],
  "city": extracted city name or null,
  "option": 0-based option index (0,1,2) or null,
  "dates": { "offset_days": number, "nights": number } or null,
  "amenity": extracted amenity keyword or null,
  "calendar_city": city from calendar event user is referencing or null
}

RULES:
- If user mentions a city not in the supported list, set intent to "city_not_found" and city to what they said
- "the first one" / "option 1" / "that one" = option 0
- "the second one" / "option 2" / "the next one" = option 1  
- "the third one" / "option 3" / "the last one" = option 2
- "book it" / "book that" without specifying = use current option from state
- In awaiting_booking_confirm phase: "yes"/"confirm"/"go ahead" = "confirm_booking", "no"/"wait"/"actually" = "decline_booking"
- In awaiting_cancel_confirm phase: "yes"/"cancel it" = "confirm_cancel", "no"/"keep" = "keep_booking"
- "repeat" / "say that again" / "what did you say" = "repeat"
- For dates: "next Tuesday" from today = calculate offset_days, "3 nights" = nights:3, "next week" = offset to next Monday + 4 nights
- "the cheaper one" / "the closest one" / "the one with parking" = figure out which option matches from context
- Today is ${new Date().toLocaleDateString("en-US",{weekday:"long",month:"long",day:"numeric",year:"numeric"})}

Return ONLY the JSON object, no markdown, no backticks, no explanation.`;

  try {
    const resp = await fetch("/api/classify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 300,
        system: systemPrompt,
        messages: [{ role: "user", content: userMessage }],
      }),
    });
    const data = await resp.json();
    if (data.fallback) return fallbackParse(userMessage, conversationState);
    const text = data.content?.find(b => b.type === "text")?.text || "";
    const clean = text.replace(/```json|```/g, "").trim();
    return JSON.parse(clean);
  } catch (e) {
    console.error("LLM NLU error, falling back:", e);
    return fallbackParse(userMessage, conversationState);
  }
}

// Fallback regex parser (used if API call fails)
function fallbackParse(input, state) {
  const l = input.toLowerCase().trim();
  const cityMap = { austin:["austin","atx"], "san francisco":["san francisco","sf","san fran"], "new york":["new york","nyc","manhattan","brooklyn"], chicago:["chicago","chi-town"], seattle:["seattle"] };
  let city = null;
  for (const [c,aliases] of Object.entries(cityMap)) { if (aliases.some(a => l.includes(a))) { city = c; break; } }
  
  if (/^(thanks|thank you|that'?s all|bye|done)/i.test(l)) return {intent:"goodbye"};
  if (/^(help|what can you)/i.test(l)) return {intent:"help"};
  if (/^(start over|reset|new search)/i.test(l)) return {intent:"reset"};
  if (/repeat|say.*(again|that)/i.test(l)) return {intent:"repeat"};
  
  if (state.phase === "awaiting_booking_confirm") {
    if (/yes|confirm|go ahead|do it|book|sure/i.test(l)) return {intent:"confirm_booking"};
    return {intent:"decline_booking"};
  }
  if (state.phase === "awaiting_cancel_confirm") {
    if (/yes|cancel|confirm/i.test(l)) return {intent:"confirm_cancel"};
    return {intent:"keep_booking"};
  }
  if (!state.phase || state.phase === "idle" || state.phase === "awaiting_city") {
    if (/calendar|upcoming|schedule|meeting/i.test(l)) return {intent:"check_calendar"};
    if (city) return {intent:"search_city", city};
    if (/find|need|book|search|looking|place|stay/i.test(l)) return {intent:"ask_city"};
    return {intent:"greeting"};
  }
  if (state.phase === "calendar_shown") {
    if (/no|not now|skip/i.test(l)) return {intent:"decline_calendar"};
    for (const ev of CALENDAR_EVENTS) { if (l.includes(ev.city)) return {intent:"accept_calendar_event", calendar_city:ev.city}; }
    return {intent:"accept_calendar_event", calendar_city:CALENDAR_EVENTS[0].city};
  }
  if (state.phase === "results_presented" || state.phase === "detail_shown") {
    if (/cheap|lowest|budget|affordable|sort.*price/i.test(l)) return {intent:"sort_price"};
    if (/compare|versus|vs/i.test(l)) return {intent:"compare"};
    if (/cancel(lation)?|refund/i.test(l)) return {intent:"cancellation_info", option:state.currentOption||0};
    if (/workspace|desk|work\s|office/i.test(l)) return {intent:"workspace_detail", option:state.currentOption||0};
    if (/parking/i.test(l)) return {intent:"amenity_check", amenity:"parking"};
    if (/laundry|washer/i.test(l)) return {intent:"amenity_check", amenity:"laundry"};
    if (/wifi|wi-fi|internet/i.test(l)) return {intent:"amenity_check", amenity:"wifi"};
    if (/\b(second|option.?2|number.?2)\b/i.test(l)) return {intent:/book/i.test(l)?"book":"detail", option:1};
    if (/\b(third|option.?3|number.?3)\b/i.test(l)) return {intent:/book/i.test(l)?"book":"detail", option:2};
    if (/\b(first|option.?1|number.?1)\b/i.test(l)) return {intent:/book/i.test(l)?"book":"detail", option:0};
    if (/\bbook\b/i.test(l)) return {intent:"book", option:state.currentOption||0};
    if (/\b(yes|go ahead|confirm|perfect)\b/i.test(l) && state.phase==="detail_shown") return {intent:"book", option:state.currentOption||0};
    if (/\bnext\b|another|what else/i.test(l)) return {intent:"detail", option:((state.currentOption||0)+1)%(state.results?.length||3)};
    if (/\b(all|back|show all|list)\b/i.test(l)) return {intent:"show_all"};
    return {intent:"detail", option:state.currentOption||0};
  }
  if (state.phase === "booked") {
    if (/extend|weekend|stay longer|extra|add.*(night|day)/i.test(l)) return {intent:"extend"};
    if (/cancel/i.test(l)) return {intent:"cancel_booking"};
    if (/change|modify|move|switch/i.test(l)) return {intent:"modify"};
    if (/summary|receipt|itinerary/i.test(l)) return {intent:"trip_summary"};
    if (city) return {intent:"search_city", city};
    return {intent:"post_book_help"};
  }
  return {intent:"fallback"};
}

// ══════════════════════════════════════════════════════════════════
// SPEECH HOOKS
// ══════════════════════════════════════════════════════════════════

function useSpeech() {
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [srSupported, setSrSupported] = useState(false);
  const [micError, setMicError] = useState(null);
  const [speaking, setSpeaking] = useState(false);
  const [ttsReady, setTtsReady] = useState(false);
  const [muted, setMuted] = useState(false);
  const recRef = useRef(null);
  const voicesRef = useRef([]);

  // Speech Recognition setup
  useEffect(() => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return;
    setSrSupported(true);
    const r = new SR();
    r.continuous = false; r.interimResults = true; r.lang = "en-US";
    r.onresult = e => { let t = ""; for (let i = 0; i < e.results.length; i++) t += e.results[i][0].transcript; setTranscript(t); };
    r.onend = () => setListening(false);
    r.onerror = (e) => {
      setListening(false);
      if (e.error === "not-allowed") setMicError("Microphone access denied. Please enable it in your browser settings.");
      else if (e.error === "no-speech") setMicError("No speech detected. Try again.");
      else if (e.error !== "aborted") setMicError(`Mic error: ${e.error}`);
    };
    recRef.current = r;
  }, []);

  // TTS voice loading (fix: wait for voiceschanged)
  useEffect(() => {
    if (!window.speechSynthesis) return;
    const loadVoices = () => { voicesRef.current = window.speechSynthesis.getVoices(); if (voicesRef.current.length > 0) setTtsReady(true); };
    loadVoices();
    window.speechSynthesis.addEventListener("voiceschanged", loadVoices);
    return () => window.speechSynthesis?.removeEventListener("voiceschanged", loadVoices);
  }, []);

  const startListening = useCallback(() => {
    setMicError(null); setTranscript("");
    try { recRef.current?.start(); setListening(true); } catch(e){}
  }, []);

  const stopListening = useCallback(() => { recRef.current?.stop(); setListening(false); }, []);

  const speak = useCallback((text) => {
    if (!window.speechSynthesis || muted) return;
    window.speechSynthesis.cancel();
    const clean = text.replace(/\*\*/g,"").replace(/[🏙️🏡✨🌉🏔️🎨🗽🏘️🏗️🌃🏢🧱🌲💻🎉✓★•📅✉️📍🖥️🔍💎🏛️👔⚠️]/g,"").replace(/\n+/g,". ").replace(/\s+/g," ").trim();
    if (!clean) return;
    const u = new SpeechSynthesisUtterance(clean);
    u.rate = 1.05; u.pitch = 1.0;
    const v = voicesRef.current;
    const pick = v.find(x => x.name.includes("Samantha")) || v.find(x => x.name.includes("Google") && x.lang==="en-US") || v.find(x => x.lang.startsWith("en") && x.localService) || v[0];
    if (pick) u.voice = pick;
    u.onstart = () => setSpeaking(true);
    u.onend = () => setSpeaking(false);
    u.onerror = () => setSpeaking(false);
    window.speechSynthesis.speak(u);
  }, [muted]);

  const stopSpeaking = useCallback(() => { window.speechSynthesis?.cancel(); setSpeaking(false); }, []);

  return { listening, transcript, srSupported, micError, setMicError, speaking, ttsReady, muted, setMuted, startListening, stopListening, speak, stopSpeaking };
}

// ══════════════════════════════════════════════════════════════════
// WAVEFORM COMPONENTS
// ══════════════════════════════════════════════════════════════════

function LiveWaveform({ active }) {
  const ref = useRef(null);
  const anim = useRef(null);
  const strm = useRef(null);
  useEffect(() => {
    const c = ref.current; if (!c) return;
    const ctx = c.getContext("2d"); const bars = 28; let run = true;
    if (!active) {
      if (anim.current) cancelAnimationFrame(anim.current);
      if (strm.current) { strm.current.getTracks().forEach(t => t.stop()); strm.current = null; }
      ctx.clearRect(0,0,c.width,c.height);
      for (let i = 0; i < bars; i++) { ctx.fillStyle = "rgba(255,90,95,0.15)"; ctx.fillRect(i*(c.width/bars)+1,(c.height-2)/2,c.width/bars-2,2); }
      return;
    }
    (async () => {
      let analyser, data;
      try {
        const s = await navigator.mediaDevices.getUserMedia({audio:true});
        if (!run) { s.getTracks().forEach(t=>t.stop()); return; }
        strm.current = s;
        const ac = new (window.AudioContext||window.webkitAudioContext)();
        analyser = ac.createAnalyser(); analyser.fftSize = 64;
        ac.createMediaStreamSource(s).connect(analyser);
        data = new Uint8Array(analyser.frequencyBinCount);
      } catch(e){}
      function draw() {
        if (!run) return; anim.current = requestAnimationFrame(draw);
        ctx.clearRect(0,0,c.width,c.height); const w = c.width/bars; const t = Date.now()/180;
        for (let i = 0; i < bars; i++) {
          let v; if (analyser&&data) { analyser.getByteFrequencyData(data); v = data[Math.floor(i*data.length/bars)]/255; } else { v = 0.3+0.7*Math.abs(Math.sin(t+i*0.5)); }
          const h = Math.max(2,v*c.height*0.85);
          const g = ctx.createLinearGradient(0,c.height,0,c.height-h); g.addColorStop(0,`rgba(255,90,95,${0.35+v*0.6})`); g.addColorStop(1,`rgba(252,100,45,${0.25+v*0.5})`);
          ctx.fillStyle = g; ctx.fillRect(i*w+1,(c.height-h)/2,w-2,h);
        }
      }
      draw();
    })();
    return () => { run=false; if(anim.current)cancelAnimationFrame(anim.current); if(strm.current){strm.current.getTracks().forEach(t=>t.stop());strm.current=null;} };
  }, [active]);
  return <canvas ref={ref} width={240} height={36} style={{width:"100%",height:36,borderRadius:8}} role="img" aria-label={active?"Listening":"Idle"} />;
}

function SmallWave({ active }) {
  const ref = useRef(null); const anim = useRef(null);
  useEffect(() => {
    const c = ref.current; if(!c) return; const ctx = c.getContext("2d"); let run = true;
    function draw() { if(!run)return; anim.current=requestAnimationFrame(draw); ctx.clearRect(0,0,c.width,c.height); const bars=12;const w=c.width/bars;const t=Date.now()/150;
      for(let i=0;i<bars;i++){const v=active?0.25+0.75*Math.abs(Math.sin(t+i*0.7)*Math.cos(t*0.3+i*0.4)):0.06;const h=Math.max(1,v*c.height*0.8);ctx.fillStyle=active?`rgba(255,90,95,${0.3+v*0.5})`:"rgba(255,90,95,0.1)";ctx.fillRect(i*w+1,(c.height-h)/2,w-2,h);}}
    draw();return()=>{run=false;if(anim.current)cancelAnimationFrame(anim.current);};
  },[active]);
  return <canvas ref={ref} width={80} height={18} style={{width:60,height:18}} />;
}

// ══════════════════════════════════════════════════════════════════
// UI COMPONENTS
// ══════════════════════════════════════════════════════════════════

function StreamText({ text }) {
  const [disp,setDisp] = useState("");
  const ref = useRef(0);
  useEffect(() => {
    setDisp(""); ref.current=0;
    const words = text.split(" ");
    const iv = setInterval(() => { ref.current++; if(ref.current>=words.length){setDisp(text);clearInterval(iv);} else setDisp(words.slice(0,ref.current).join(" ")); },30);
    return () => clearInterval(iv);
  },[text]);
  return <span dangerouslySetInnerHTML={{__html:mk(disp)}} />;
}
function mk(t) { return t.replace(/\*\*(.*?)\*\*/g,"<strong>$1</strong>").replace(/\n/g,"<br/>"); }

function SkeletonCards() {
  return <div style={{marginTop:8}}>{[0,1,2].map(i=><div key={i} style={{background:"rgba(255,255,255,0.03)",border:"1px solid rgba(255,255,255,0.05)",borderRadius:14,padding:"16px 18px",marginTop:8,animation:`shimmer 1.5s ease infinite ${i*0.15}s`}}><div style={{height:10,width:"60%",background:"rgba(255,255,255,0.06)",borderRadius:4,marginBottom:8}}/><div style={{height:8,width:"40%",background:"rgba(255,255,255,0.04)",borderRadius:4,marginBottom:6}}/><div style={{height:8,width:"30%",background:"rgba(255,255,255,0.04)",borderRadius:4}}/></div>)}</div>;
}

function ListingCard({listing, index, onBook, isActive}) {
  const [exp, setExp] = useState(false);
  const overBudget = listing.price > POLICY.maxNightly;
  return (
    <div role="button" tabIndex={0} aria-expanded={exp} aria-label={`Option ${index+1}: ${listing.title}`} onClick={()=>setExp(!exp)} onKeyDown={e=>e.key==="Enter"&&setExp(!exp)}
      style={{background:overBudget?"rgba(255,50,50,0.04)":isActive?"rgba(255,90,95,0.05)":"rgba(255,255,255,0.03)",border:`1px solid ${overBudget?"rgba(255,50,50,0.2)":isActive?"rgba(255,90,95,0.25)":"rgba(255,255,255,0.07)"}`,borderRadius:14,padding:"14px 18px",marginTop:8,cursor:"pointer",transition:"all 0.2s",opacity:overBudget?0.6:1}}>
      <div style={{display:"flex",justifyContent:"space-between"}}>
        <div style={{flex:1}}>
          <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:4,flexWrap:"wrap"}}>
            <span style={{fontSize:18}}>{listing.img}</span>
            <span style={{fontSize:10,fontWeight:700,color:overBudget?"#ff6b6b":"#FF5A5F",textTransform:"uppercase",letterSpacing:"0.08em",fontFamily:"'JetBrains Mono',monospace"}}>Option {index+1}</span>
            {listing.superhost && <span style={{fontSize:9,background:"rgba(255,90,95,0.12)",color:"#FF5A5F",padding:"2px 8px",borderRadius:20,fontWeight:700}}>SUPERHOST</span>}
            {overBudget && <span style={{fontSize:9,background:"rgba(255,50,50,0.15)",color:"#ff6b6b",padding:"2px 8px",borderRadius:20,fontWeight:700}}>⚠️ OVER POLICY</span>}
          </div>
          <div style={{fontWeight:600,fontSize:14,color:overBudget?"rgba(255,255,255,0.5)":"#f0f0f2",marginBottom:3}}>{listing.title}</div>
          <div style={{fontSize:12,color:"rgba(255,255,255,0.35)",marginBottom:6}}>{listing.distance} · Hosted by {listing.host}</div>
          <div style={{display:"flex",gap:12,fontSize:12}}>
            <span style={{color:overBudget?"#ff6b6b":"#FF5A5F",fontWeight:700,fontFamily:"'JetBrains Mono',monospace"}}>${listing.price}<span style={{fontWeight:400,color:"rgba(255,255,255,0.35)"}}>/night</span></span>
            <span style={{color:"rgba(255,255,255,0.6)"}}>★ {listing.rating} ({listing.reviews})</span>
          </div>
        </div>
        <div style={{color:"rgba(255,255,255,0.3)",fontSize:14,transition:"transform 0.2s",transform:exp?"rotate(180deg)":""}}>▾</div>
      </div>
      {exp && (
        <div style={{marginTop:12,paddingTop:12,borderTop:"1px solid rgba(255,255,255,0.07)",animation:"fadeUp 0.25s ease"}}>
          {overBudget && <div style={{fontSize:12,color:"#ff6b6b",padding:"6px 10px",background:"rgba(255,50,50,0.08)",borderRadius:8,marginBottom:10,fontWeight:600}}>⚠️ ${listing.price}/night exceeds your {POLICY.name} policy cap of ${POLICY.maxNightly}/night</div>}
          <Sec label="Workspace">{listing.work}</Sec>
          <div style={{display:"flex",flexWrap:"wrap",gap:5,margin:"8px 0"}}>{listing.amenities.map((a,i)=><span key={i} style={{fontSize:10,background:"rgba(255,255,255,0.06)",padding:"3px 10px",borderRadius:20,color:"rgba(255,255,255,0.6)",fontFamily:"'JetBrains Mono',monospace"}}>{a}</span>)}</div>
          <Sec label="Local tip">{listing.tip}</Sec>
          <Sec label="Cancellation">{listing.cancel}</Sec>
          {onBook && !overBudget && <button onClick={e=>{e.stopPropagation();onBook();}} style={{marginTop:12,width:"100%",padding:"11px 0",background:"linear-gradient(135deg,#FF5A5F,#FC642D)",border:"none",borderRadius:8,color:"#fff",fontWeight:700,fontSize:13,cursor:"pointer",fontFamily:"'Outfit',sans-serif"}}>Book this listing →</button>}
        </div>
      )}
    </div>
  );
}

function Sec({label,children}) { return <div style={{marginBottom:8}}><div style={{fontSize:10,color:"rgba(255,255,255,0.35)",fontWeight:700,textTransform:"uppercase",letterSpacing:"0.08em",marginBottom:3,fontFamily:"'JetBrains Mono',monospace"}}>{label}</div><div style={{fontSize:13,color:"rgba(255,255,255,0.6)",lineHeight:1.5}}>{children}</div></div>; }

function CalendarCard({event,onClick}) {
  return <div role="button" tabIndex={0} onClick={onClick} onKeyDown={e=>e.key==="Enter"&&onClick?.()} style={{display:"flex",alignItems:"center",gap:12,background:"rgba(255,255,255,0.03)",border:"1px solid rgba(255,255,255,0.07)",borderRadius:8,padding:"10px 14px",marginTop:6,cursor:onClick?"pointer":"default"}}>
    <div style={{minWidth:44,height:44,borderRadius:8,background:"linear-gradient(135deg,rgba(255,90,95,0.1),rgba(252,100,45,0.06))",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center"}}>
      <div style={{fontSize:10,fontWeight:700,color:"#FF5A5F",fontFamily:"'JetBrains Mono',monospace"}}>{event.day}</div>
      <div style={{fontSize:14,fontWeight:700,color:"#f0f0f2"}}>{event.date.split(" ")[1]}</div>
    </div>
    <div style={{flex:1}}><div style={{fontSize:13,fontWeight:600,color:"#f0f0f2"}}>{event.title}</div><div style={{fontSize:11,color:"rgba(255,255,255,0.35)"}}>{event.location}</div></div>
    {onClick && <div style={{color:"#FF5A5F",fontSize:11,fontWeight:600,whiteSpace:"nowrap"}}>Find stay →</div>}
  </div>;
}

function BookingConfirmation({listing,dates,extended,bookingRef}) {
  const nights = extended ? dates.nights+2 : dates.nights;
  const sub = listing.price*nights, fee = Math.round(sub*0.12), tax = Math.round(sub*0.09), total = sub+fee+tax;
  return (
    <div style={{background:"linear-gradient(135deg,rgba(255,90,95,0.07),rgba(252,100,45,0.04))",border:"1px solid rgba(255,90,95,0.2)",borderRadius:16,padding:20,marginTop:10,animation:"fadeUp 0.4s ease",position:"relative",overflow:"hidden"}}>
      <div style={{position:"absolute",top:12,right:20,pointerEvents:"none"}}>{["#FF5A5F","#FC642D","#4ade80","#fbbf24","#818cf8"].map((c,i)=><div key={i} style={{position:"absolute",width:6,height:6,borderRadius:i%2===0?"50%":"1px",background:c,animation:`confetti${(i%3)+1} 1.2s ease-out ${i*0.1}s forwards`,top:0,left:i*8-16}}/>)}</div>
      <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:14}}><div style={{width:28,height:28,borderRadius:"50%",background:"linear-gradient(135deg,#FF5A5F,#FC642D)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:13,fontWeight:700}}>✓</div><span style={{fontWeight:700,color:"#f0f0f2",fontSize:15}}>Booking Confirmed</span></div>
      <div style={{fontSize:13,color:"rgba(255,255,255,0.6)",lineHeight:1.7}}>
        <div style={{fontWeight:600,color:"#f0f0f2",fontSize:14}}>{listing.title}</div>
        <div>{listing.location} · Hosted by {listing.host}</div>
        <div style={{marginTop:4,fontFamily:"'JetBrains Mono',monospace",fontSize:11,color:"rgba(255,255,255,0.35)"}}>Ref: {bookingRef}</div>
      </div>
      <div style={{marginTop:12,padding:12,borderRadius:8,background:"rgba(255,255,255,0.025)",border:"1px solid rgba(255,255,255,0.07)"}}>
        <div style={{fontSize:12,color:"rgba(255,255,255,0.6)",marginBottom:4}}>{dates.checkin} → {extended ? `+2 weekend nights` : dates.checkout}</div>
        {[[`${nights} nights × $${listing.price}`,`$${sub}`],["Service fee",`$${fee}`],["Taxes",`$${tax}`]].map(([a,b],i)=><div key={i} style={{display:"flex",justifyContent:"space-between",fontSize:12,color:"rgba(255,255,255,0.35)",marginBottom:2}}><span>{a}</span><span>{b}</span></div>)}
        <div style={{display:"flex",justifyContent:"space-between",fontSize:13,fontWeight:700,color:"#FF5A5F",paddingTop:6,borderTop:"1px solid rgba(255,255,255,0.07)",marginTop:4}}><span>Total</span><span>${total}</span></div>
      </div>
      <div style={{display:"flex",gap:6,marginTop:12,flexWrap:"wrap"}}>{[["✉","Confirmation emailed"],["📅","Added to calendar"]].map(([i,t],j)=><span key={j} style={{fontSize:10,padding:"4px 10px",borderRadius:20,background:"rgba(255,255,255,0.03)",color:"rgba(255,255,255,0.35)"}}>{i} {t}</span>)}</div>
      <div style={{marginTop:8,padding:"6px 12px",borderRadius:8,background:"rgba(74,222,128,0.08)",fontSize:11,color:"#4ade80",fontWeight:600}}>✓ Within {POLICY.name} policy (${POLICY.maxNightly}/night max)</div>
    </div>
  );
}

function Prompts({prompts,onSelect}) {
  return <div style={{display:"flex",flexWrap:"wrap",gap:6,marginTop:10,animation:"fadeUp 0.3s ease"}} role="group" aria-label="Suggested responses">
    {prompts.map((p,i)=><button key={i} onClick={()=>onSelect(p)} style={{background:"rgba(255,255,255,0.03)",border:"1px solid rgba(255,255,255,0.07)",borderRadius:20,padding:"7px 14px",fontSize:12,color:"rgba(255,255,255,0.6)",cursor:"pointer",transition:"all 0.2s",fontFamily:"'Outfit',sans-serif"}} onMouseEnter={e=>{e.currentTarget.style.background="rgba(255,90,95,0.08)";e.currentTarget.style.borderColor="rgba(255,90,95,0.2)";e.currentTarget.style.color="#f0f0f2";}} onMouseLeave={e=>{e.currentTarget.style.background="rgba(255,255,255,0.03)";e.currentTarget.style.borderColor="rgba(255,255,255,0.07)";e.currentTarget.style.color="rgba(255,255,255,0.6)";}}>{p}</button>)}
  </div>;
}

function CompanionPanel({listing,dates,phase}) {
  if (!listing) return null;
  return <div style={{background:"rgba(255,255,255,0.02)",border:"1px solid rgba(255,255,255,0.07)",borderRadius:16,padding:16,animation:"fadeUp 0.3s ease",marginBottom:12}}>
    <div style={{fontSize:10,fontWeight:700,color:"rgba(255,255,255,0.35)",textTransform:"uppercase",letterSpacing:"0.1em",marginBottom:10,fontFamily:"'JetBrains Mono',monospace"}}>{phase==="booked"?"Your Booking":"Currently Viewing"}</div>
    <div style={{height:72,borderRadius:8,marginBottom:10,background:listing.grad,display:"flex",alignItems:"center",justifyContent:"center",fontSize:32}}>{listing.img}</div>
    <div style={{fontWeight:700,fontSize:13,color:"#f0f0f2",marginBottom:2}}>{listing.title}</div>
    <div style={{fontSize:11,color:"rgba(255,255,255,0.35)",marginBottom:8}}>{listing.location}</div>
    {dates && <div style={{fontSize:11,color:"rgba(255,255,255,0.6)",padding:"7px 10px",background:"rgba(255,255,255,0.03)",borderRadius:8,marginBottom:8,fontFamily:"'JetBrains Mono',monospace"}}>{dates.checkin} → {dates.checkout} · {dates.nights}N</div>}
    <div style={{display:"flex",gap:6,marginBottom:8}}>{[["Rate",`$${listing.price}`,true],["Rating",`★ ${listing.rating}`],["Reviews",listing.reviews]].map(([l,v,a],i)=><div key={i} style={{flex:1,padding:"5px 0",borderRadius:8,background:"rgba(255,255,255,0.03)",textAlign:"center"}}><div style={{fontSize:9,color:"rgba(255,255,255,0.35)",fontFamily:"'JetBrains Mono',monospace",textTransform:"uppercase"}}>{l}</div><div style={{fontSize:12,fontWeight:700,color:a?"#FF5A5F":"#f0f0f2",fontFamily:"'JetBrains Mono',monospace"}}>{v}</div></div>)}</div>
    <div style={{fontSize:11,color:"rgba(255,255,255,0.35)",lineHeight:1.4}}>{listing.distance} · Hosted by {listing.host}</div>
  </div>;
}

function PolicyPanel({show,onClose}) {
  if (!show) return null;
  return <div style={{position:"absolute",top:46,right:10,zIndex:100,background:"#101016",border:"1px solid rgba(255,255,255,0.1)",borderRadius:12,padding:14,width:240,boxShadow:"0 16px 40px rgba(0,0,0,0.6)",animation:"fadeUp 0.2s ease"}}>
    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}><span style={{fontSize:12,fontWeight:700,color:"#f0f0f2"}}>{POLICY.name} Policy</span><button onClick={onClose} style={{background:"none",border:"none",color:"rgba(255,255,255,0.4)",cursor:"pointer",fontSize:16}}>×</button></div>
    {POLICY.rules.map((r,i)=><div key={i} style={{fontSize:11,color:"rgba(255,255,255,0.6)",padding:"3px 0",display:"flex",gap:6}}><span style={{color:"#4ade80",fontSize:10}}>✓</span> {r}</div>)}
  </div>;
}

// ══════════════════════════════════════════════════════════════════
// MAIN APP
// ══════════════════════════════════════════════════════════════════

export default function App() {
  const [msgs, setMsgs] = useState([]);
  const [input, setInput] = useState("");
  const [state, setState] = useState({ phase:"idle", bookings:[] });
  const [typing, setTyping] = useState(false);
  const [searching, setSearching] = useState(false);
  const [onboard, setOnboard] = useState(true);
  const [showPolicy, setShowPolicy] = useState(false);
  const [companion, setCompanion] = useState(null);
  const [mobile, setMobile] = useState(false);
  const [showMobilePanel, setShowMobilePanel] = useState(false);
  const [lastResponse, setLastResponse] = useState("");
  const endRef = useRef(null);
  const stRef = useRef(state);
  stRef.current = state;
  const pending = useRef("");

  const sp = useSpeech();

  useEffect(() => { const c=()=>setMobile(window.innerWidth<768); c(); window.addEventListener("resize",c); return()=>window.removeEventListener("resize",c); }, []);
  useEffect(() => { setTimeout(()=>endRef.current?.scrollIntoView({behavior:"smooth"}),120); }, [msgs]);

  // Voice transcript handler
  useEffect(() => {
    if (!sp.listening && sp.transcript && sp.transcript !== pending.current) {
      pending.current = sp.transcript;
      const t = sp.transcript.trim();
      if (t) processInput(t);
    }
  }, [sp.listening, sp.transcript]);

  // Dismiss mic error after 4s
  useEffect(() => { if (sp.micError) { const t = setTimeout(()=>sp.setMicError(null),4000); return ()=>clearTimeout(t); } }, [sp.micError]);

  const addMsg = useCallback((role, content, extra) => { setMsgs(prev=>[...prev,{role,content,extra,ts:Date.now()}]); }, []);

  const respond = useCallback((text, extra, delay=600) => {
    setTyping(true); setSearching(false);
    setLastResponse(text);
    setTimeout(() => { setTyping(false); addMsg("assistant",text,extra); sp.speak(text); }, delay);
  }, [addMsg, sp]);

  const handleMic = useCallback(() => {
    if (sp.speaking) sp.stopSpeaking();
    if (sp.listening) sp.stopListening(); else sp.startListening();
  }, [sp]);

  // ── MAIN CONVERSATION ENGINE ──
  const processInput = useCallback(async (rawText) => {
    const text = rawText || input;
    if (!text.trim()) return;
    setInput(""); setOnboard(false);
    addMsg("user", text);
    
    const S = stRef.current;
    
    // Show searching state
    setSearching(true);

    // Get intent from LLM
    let intent;
    try { intent = await classifyIntent(text, S); } 
    catch(e) { intent = fallbackParse(text, S); }
    
    setSearching(false);

    // Resolve dates
    const dates = intent.dates ? relDates(intent.dates.offset_days || 3, intent.dates.nights || 2) : relDates(3, 2);

    switch (intent.intent) {
      case "greeting": respond(`${greeting()}! I'm your Airbnb Voice Concierge — I help business travelers find and book accommodations hands-free.\n\nTry **"Find me a place in Austin next week"** or **"Check my calendar"** to get started.`, {prompts:["Find a place in Austin next week","Check my calendar for upcoming trips","I need a place in San Francisco"]}); break;

      case "help": respond(`Here's what I can do:\n\n• **Search** — "Find a place in [city]"\n• **Calendar** — "Check my calendar"\n• **Book** — "Book option one"\n• **Compare** — "Compare the options"\n• **Modify** — "Extend through the weekend"\n• **Details** — "Does it have parking?" / "Tell me about the workspace"\n\nAll results comply with **${POLICY.name}** policy automatically.`, {prompts:["Find a place in Austin","Check my calendar","Search Chicago"]}); setState(p=>({...p,phase:"idle"})); break;

      case "goodbye": respond("Happy to help! Have a great trip. Just say hey whenever you need to book again. ✈️"); setState(p=>({...p,phase:"idle"})); break;

      case "reset": respond("Starting fresh. Where are you heading next?", {prompts:["Find a place in Austin","Check my calendar","Search Seattle"]}); setState({phase:"idle",bookings:S.bookings||[]}); setCompanion(null); break;

      case "repeat": if (lastResponse) { sp.speak(lastResponse); respond("Here's what I said:\n\n" + lastResponse); } else respond("I haven't said anything yet! How can I help?"); break;

      case "ask_city": case "city_not_found": respond(`Which city are you heading to? I have listings in **Austin, San Francisco, New York, Chicago,** and **Seattle**.`, {prompts:["Austin","San Francisco","New York","Chicago","Seattle"]}); setState(p=>({...p,phase:"awaiting_city"})); break;

      case "check_calendar": {
        const trips = []; let cur = null;
        CALENDAR_EVENTS.forEach(ev => { if(cur&&cur.city===ev.city) cur.events.push(ev); else { cur={city:ev.city,events:[ev]}; trips.push(cur); } });
        respond(`I checked your calendar and found **${trips.length} upcoming trips** that need accommodation:`, {calendar:CALENDAR_EVENTS, followUp:`Which trip should we start with?`, prompts:trips.map(t=>`Find a place for ${t.city.charAt(0).toUpperCase()+t.city.slice(1)}`).concat(["Not now"])}, 800);
        setState(p=>({...p,phase:"calendar_shown"})); break;
      }

      case "accept_calendar_event": {
        const city = intent.calendar_city || CALENDAR_EVENTS[0].city;
        const evs = CALENDAR_EVENTS.filter(e=>e.city===city);
        const {results,overBudget} = searchListings(city);
        const d = { checkin:`${evs[0].day}, ${evs[0].date}`, checkout: evs.length>1 ? `${evs[evs.length-1].day}, ${evs[evs.length-1].date}` : relDates(1,1).checkout, nights:Math.max(evs.length,1) };
        if (d.checkin === d.checkout) { const next = new Date(); next.setDate(next.getDate()+1); d.checkout = next.toLocaleDateString("en-US",{weekday:"short",month:"short",day:"numeric"}); }
        setCompanion({listing:results[0],dates:d});
        let msg = `Found **${results.length} business-ready places** within policy near your meetings in ${city.charAt(0).toUpperCase()+city.slice(1)}.`;
        if (overBudget.length > 0) msg += `\n\n⚠️ ${overBudget.length} listing${overBudget.length>1?"s":""} filtered out for exceeding the $${POLICY.maxNightly}/night policy cap.`;
        msg += `\n\n**Top pick: ${results[0].title}** — ${results[0].distance}. ★${results[0].rating} (${results[0].reviews} reviews). **$${results[0].price}/night.** ${results[0].bizReviews} business travelers praised the workspace.`;
        respond(msg, {listings:results, overBudgetListings:overBudget, dates:d, prompts:["Tell me about the workspace","Book the first one","What's option two?","Compare all three"]}, 1000);
        setState(p=>({...p,phase:"results_presented",results,dates:d,currentOption:0,city})); break;
      }

      case "decline_calendar": respond("No problem. Just say the word whenever you need to book.", {prompts:["Find a place in Austin","Search Seattle"]}); setState(p=>({...p,phase:"idle"})); break;

      case "search_city": {
        const city = intent.city;
        if (!city || !SUPPORTED_CITIES.includes(city)) { respond(`I don't have listings for that city in this demo. Try **Austin, San Francisco, New York, Chicago,** or **Seattle**.`, {prompts:["Austin","San Francisco","New York","Chicago"]}); break; }
        const {results,overBudget} = searchListings(city);
        setCompanion({listing:results[0],dates});
        let msg = `Found **${results.length} business-ready places** in ${city.charAt(0).toUpperCase()+city.slice(1)} for ${dates.checkin} – ${dates.checkout}. All within ${POLICY.name} policy.`;
        if (overBudget.length > 0) msg += `\n\n⚠️ ${overBudget.length} premium listing${overBudget.length>1?"s":""} excluded (over $${POLICY.maxNightly}/night cap).`;
        msg += `\n\n**Option 1: ${results[0].title}** — ${results[0].distance}. ★${results[0].rating} (${results[0].reviews} reviews). **$${results[0].price}/night.**\n\nWant details, or should I go through all three?`;
        respond(msg, {listings:results, overBudgetListings:overBudget, dates, prompts:["Tell me about the workspace","Book the first one","What's option two?","Show me the cheapest"]}, 1000);
        setState(p=>({...p,phase:"results_presented",results,dates,currentOption:0,city})); break;
      }

      case "sort_price": {
        if (!S.city) { respond("Search for a city first, then I can sort by price.", {prompts:["Find a place in Austin"]}); break; }
        const {results} = searchListings(S.city,{sortPrice:true}); const d = S.dates||dates;
        respond(`Sorted by price:\n\n${results.map((r,i)=>`**${i+1}.** ${r.title} — **$${r.price}/night** · ★${r.rating}`).join("\n")}\n\nCheapest: **${results[0].title}** at $${results[0].price}/night. Want to book it?`, {listings:results,dates:d,prompts:[`Book ${results[0].title.split(" ").slice(0,3).join(" ")}`,"Tell me about option 1","Compare all"]});
        setState(p=>({...p,results,currentOption:0})); break;
      }

      case "compare": {
        const r = S.results||[];
        if (r.length < 2) { respond("I need search results to compare. Try searching a city first.", {prompts:["Find a place in Austin","Search SF"]}); break; }
        respond(`Quick comparison:\n\n${r.slice(0,3).map((x,i)=>`**Option ${i+1}: ${x.title}**\n★${x.rating} · $${x.price}/night · ${x.distance}\nWorkspace: ${x.work}\n`).join("\n")}\n**Best value:** ${r.reduce((a,b)=>a.price<b.price?a:b).title}\n**Highest rated:** ${r.reduce((a,b)=>a.rating>b.rating?a:b).title}\n**Closest:** ${r.reduce((a,b)=>a.distanceMin<b.distanceMin?a:b).title}`, {listings:r,dates:S.dates,prompts:r.map((_,i)=>`Book option ${i+1}`)});break;
      }

      case "amenity_check": {
        const listing = S.results?.[S.currentOption||0]; if(!listing) break;
        const am = intent.amenity||"";
        const has = listing.amenities.find(a=>a.toLowerCase().includes(am.toLowerCase()));
        if (has) respond(`Yes! **${listing.title}** has **${has}**. Want me to book it?`, {prompts:["Book it","Check other options"]});
        else { const alt = S.results?.find(r=>r.amenities.some(a=>a.toLowerCase().includes(am.toLowerCase()))); if(alt) respond(`**${listing.title}** doesn't have ${am}, but **${alt.title}** does. Want to hear about that one?`, {prompts:[`Tell me about ${alt.title.split(" ").slice(0,3).join(" ")}`,"Book current anyway"]}); else respond(`None of the current options explicitly list ${am}. Want me to search with different criteria?`, {prompts:["Show all options","Book option 1"]}); }
        break;
      }

      case "workspace_detail": {
        const o = Math.min(intent.option??S.currentOption??0,(S.results?.length||1)-1); const listing = S.results?.[o]; if(!listing) break;
        setCompanion({listing,dates:S.dates});
        respond(`**Workspace at ${listing.title}:**\n\n${listing.work}\n\n${listing.bizReviews} business travelers mentioned the workspace. Wi-Fi: ${listing.amenities.find(a=>a.includes("Wi-Fi"))||"Available"}.\n\nWant me to book this one?`, {prompts:["Book it","Next option","Compare all"]});
        setState(p=>({...p,phase:"detail_shown",currentOption:o})); break;
      }

      case "detail": {
        const o = Math.min(intent.option??S.currentOption??0,(S.results?.length||1)-1); const listing = S.results?.[o]; if(!listing) break;
        setCompanion({listing,dates:S.dates});
        respond(`**Option ${o+1}: ${listing.title}**\n\n${listing.type} · ${listing.location}\n${listing.distance} · Hosted by ${listing.host} (responds ${listing.hostResp})\n★${listing.rating} · ${listing.reviews} reviews · **$${listing.price}/night**\n\n🖥️ ${listing.work}\n📍 ${listing.tip}\n\nCancellation: ${listing.cancel}\n\nWant me to book this one?`, {listings:[listing],listingIndex:o,prompts:["Book it",o<(S.results?.length||1)-1?"Next option":"Back to option 1","Compare all"]});
        setState(p=>({...p,phase:"detail_shown",currentOption:o})); break;
      }

      case "cancellation_info": {
        const o = Math.min(intent.option??S.currentOption??0,(S.results?.length||1)-1);
        const listing = S.results?.[o]; if(!listing) break;
        respond(`**Cancellation for ${listing.title}:**\n\n${listing.cancel}\n\n${listing.cancel.includes("Flexible")?"Great for business — full refund up to 24h before.":"Stricter policy — make sure your plans are firm before booking."}`, {prompts:["Book it","Show all options","Next option"]}); break;
      }

      case "show_all": {
        const r = S.results||[];
        if(!r.length) { respond("No results to show. Try searching a city.", {prompts:["Find a place in Austin"]}); break; }
        respond(`All ${r.length} options:\n\n${r.map((x,i)=>`**${i+1}.** ${x.title} — ★${x.rating}, **$${x.price}/night**, ${x.distance}`).join("\n")}\n\nWhich one interests you?`, {listings:r,dates:S.dates,prompts:r.map((_,i)=>`Option ${i+1} details`)});
        setState(p=>({...p,phase:"results_presented",currentOption:0})); break;
      }

      // ── BOOKING WITH CONFIRMATION STEP ──
      case "book": {
        const o = Math.min(intent.option??S.currentOption??0,(S.results?.length||1)-1);
        const listing = S.results?.[o]; const d = S.dates||dates; if(!listing||!d) break;
        const total = listing.price * d.nights;
        const fee = Math.round(total*0.12); const tax = Math.round(total*0.09);
        respond(`Ready to book **${listing.title}** in ${listing.location}?\n\n${d.checkin} → ${d.checkout} · ${d.nights} nights\n**$${listing.price}/night × ${d.nights} = $${total}** + $${fee} fees + $${tax} taxes = **$${total+fee+tax} total**\n\nSay **"Confirm"** to book, or **"No"** to keep looking.`, {prompts:["Confirm booking","No, keep looking","Show other options"]});
        setState(p=>({...p,phase:"awaiting_booking_confirm",pendingBooking:{listing,dates:d,option:o}})); break;
      }

      case "confirm_booking": {
        const pb = S.pendingBooking; if(!pb) { respond("Nothing to confirm. Try searching first.", {prompts:["Find a place in Austin"]}); break; }
        const ref = genRef();
        setCompanion({listing:pb.listing,dates:pb.dates});
        respond(`Booked! ✓\n\n**${pb.listing.title}** in ${pb.listing.location}\n${pb.dates.checkin} → ${pb.dates.checkout} · ${pb.dates.nights} nights\nRef: ${ref}\n\nConfirmation sent to your email. Check-in details added to your calendar.\n\nAnything else?`, {booking:{listing:pb.listing,dates:pb.dates,bookingRef:ref},prompts:["Extend through the weekend","Plan my next trip","Show trip summary","That's all, thanks"]},800);
        setState(p=>({...p,phase:"booked",bookedListing:pb.listing,bookedDates:pb.dates,bookingRef:ref,extended:false,pendingBooking:null,bookings:[...(p.bookings||[]),{listing:pb.listing,dates:pb.dates,ref}]})); break;
      }

      case "decline_booking": {
        respond("No problem — booking cancelled. Want to look at other options or search a different city?", {prompts:["Show all options","Search a different city","Compare options"]});
        setState(p=>({...p,phase:"results_presented",pendingBooking:null})); break;
      }

      // ── CANCEL WITH CONFIRMATION ──
      case "cancel_booking": {
        const listing = S.bookedListing; if(!listing) break;
        respond(`Cancel your booking at **${listing.title}**?\n\n${listing.cancel.includes("Flexible")?"Flexible policy — you'll get a **full refund**.":"This listing has a stricter policy — cancellation terms apply."}\n\nSay **"Yes, cancel"** to confirm or **"Keep it"** to maintain your reservation.`, {prompts:["Yes, cancel it","Keep the booking","Modify dates instead"]});
        setState(p=>({...p,phase:"awaiting_cancel_confirm"})); break;
      }

      case "confirm_cancel": {
        const listing = S.bookedListing; if(!listing) break;
        respond(`Cancelled. Your booking at **${listing.title}** has been cancelled. ${listing.cancel.includes("Flexible")?"Full refund will be processed.":"Cancellation terms apply per the listing policy."}\n\nWant to search for a new place?`, {prompts:["Find a place in Austin","Check my calendar","That's all"]});
        setCompanion(null);
        setState(p=>({...p,phase:"idle",bookedListing:null,bookedDates:null,bookingRef:null})); break;
      }

      case "keep_booking": {
        respond("Great — your booking is safe! Anything else I can help with?", {prompts:["Extend through the weekend","Show trip summary","That's all"]});
        setState(p=>({...p,phase:"booked"})); break;
      }

      case "extend": {
        const listing = S.bookedListing; const d = S.bookedDates; if(!listing||!d) break;
        const newN = d.nights+2;
        // Calculate new checkout
        const co = new Date(); co.setDate(co.getDate()+10); // approximate
        respond(`Extended! Now **${newN} nights total, $${listing.price*newN}** (before fees).\n\n🎉 ${listing.tip}\n\nUpdated confirmation sent. Enjoy your weekend!`, {booking:{listing,dates:{...d,nights:newN},extended:true,bookingRef:S.bookingRef},prompts:["Plan another trip","Trip summary","That's all"]},700);
        setState(p=>({...p,extended:true})); break;
      }

      case "modify": respond("What would you like to change?\n\n• **Extend** your stay through the weekend\n• **Change dates** to a different week\n• **Switch** to a different listing\n• **Cancel** the booking", {prompts:["Extend through the weekend","Cancel the booking","Switch to a different place","Never mind"]}); break;

      case "trip_summary": {
        const b = S.bookings||[];
        if(!b.length) { respond("No bookings yet. Want me to find a place?", {prompts:["Find a place in Austin","Check my calendar"]}); break; }
        respond(`**Your Trip Summary:**\n\n${b.map((x,i)=>`**Trip ${i+1}:** ${x.listing.title}\n${x.listing.location}\n${x.dates.checkin} → ${x.dates.checkout} · ${x.dates.nights}N · $${x.listing.price*x.dates.nights} (before fees)\nRef: ${x.ref}`).join("\n\n")}\n\n${b.length} booking${b.length>1?"s":""}. Anything else?`, {prompts:["Plan another trip","That's all"]}); break;
      }

      case "post_book_help": respond("Booking confirmed! I can **extend**, **modify**, plan **another trip**, or show your **summary**.", {prompts:["Extend stay","Plan another trip","Trip summary"]}); break;

      default: respond("I didn't quite catch that. Try **\"Find a place in Austin\"** or **\"Check my calendar.\"** Say **\"Help\"** for everything I can do.", {prompts:["Find a place in Austin","Check my calendar","Help"]});
    }
  }, [input, addMsg, respond, sp, lastResponse]);

  const compL = companion?.listing || state.bookedListing || state.results?.[state.currentOption||0];
  const compD = companion?.dates || state.bookedDates || state.dates;

  return (
    <div style={{height:"100vh",width:"100%",background:"#08080c",display:"flex",flexDirection:"column",fontFamily:"'Outfit',system-ui,sans-serif",color:"#f0f0f2",overflow:"hidden",position:"relative"}}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap');
        *{box-sizing:border-box;margin:0;padding:0}
        *::-webkit-scrollbar{width:4px} *::-webkit-scrollbar-track{background:transparent} *::-webkit-scrollbar-thumb{background:rgba(255,255,255,0.08);border-radius:4px}
        *{scrollbar-width:thin;scrollbar-color:rgba(255,255,255,0.08) transparent}
        @keyframes fadeUp{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}
        @keyframes fadeIn{from{opacity:0}to{opacity:1}}
        @keyframes pulseRing{0%{box-shadow:0 0 0 0 rgba(255,90,95,0.5)}70%{box-shadow:0 0 0 12px rgba(255,90,95,0)}100%{box-shadow:0 0 0 0 rgba(255,90,95,0)}}
        @keyframes dotPulse{0%,100%{opacity:.3;transform:translateY(0)}50%{opacity:1;transform:translateY(-3px)}}
        @keyframes confetti1{0%{transform:translateY(0) rotate(0);opacity:1}100%{transform:translateY(-60px) rotate(360deg) translateX(20px);opacity:0}}
        @keyframes confetti2{0%{transform:translateY(0) rotate(0);opacity:1}100%{transform:translateY(-50px) rotate(-270deg) translateX(-15px);opacity:0}}
        @keyframes confetti3{0%{transform:translateY(0) rotate(0);opacity:1}100%{transform:translateY(-70px) rotate(180deg) translateX(10px);opacity:0}}
        @keyframes shimmer{0%{opacity:0.3}50%{opacity:0.6}100%{opacity:0.3}}
        @media(prefers-reduced-motion:reduce){*{animation-duration:0.01ms!important;transition-duration:0.01ms!important}}
        strong,b{color:#f0f0f2;font-weight:600}
      `}</style>

      {/* Header */}
      <header style={{padding:"10px 16px",borderBottom:"1px solid rgba(255,255,255,0.07)",display:"flex",alignItems:"center",justifyContent:"space-between",flexShrink:0,background:"#101016",position:"relative"}}>
        <div style={{display:"flex",alignItems:"center",gap:10}}>
          <div style={{width:30,height:30,borderRadius:8,background:"linear-gradient(135deg,#FF5A5F,#FC642D)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:14,fontWeight:800}}>A</div>
          <div><div style={{fontWeight:700,fontSize:13,letterSpacing:"-0.02em"}}>Voice Concierge</div><div style={{fontSize:9,color:"rgba(255,255,255,0.35)",fontFamily:"'JetBrains Mono',monospace"}}>Airbnb for Business · AI-Powered</div></div>
        </div>
        <div style={{display:"flex",alignItems:"center",gap:8}}>
          <SmallWave active={sp.speaking} />
          {sp.ttsReady && <button onClick={()=>sp.setMuted(!sp.muted)} aria-label={sp.muted?"Unmute":"Mute"} style={{background:"none",border:"1px solid rgba(255,255,255,0.1)",borderRadius:6,padding:"3px 7px",cursor:"pointer",fontSize:13,color:sp.muted?"rgba(255,255,255,0.3)":"#f0f0f2"}}>{sp.muted?"🔇":"🔊"}</button>}
          <button onClick={()=>setShowPolicy(!showPolicy)} style={{fontSize:10,padding:"4px 10px",borderRadius:20,background:"rgba(74,222,128,0.08)",color:"#4ade80",fontWeight:700,border:"none",cursor:"pointer",fontFamily:"'JetBrains Mono',monospace"}}>{POLICY.name} ✓</button>
        </div>
        <PolicyPanel show={showPolicy} onClose={()=>setShowPolicy(false)} />
      </header>

      {/* Mic error toast */}
      {sp.micError && <div style={{position:"absolute",top:52,left:"50%",transform:"translateX(-50%)",zIndex:200,background:"#2d1b1b",border:"1px solid rgba(255,50,50,0.3)",borderRadius:10,padding:"8px 16px",fontSize:12,color:"#ff6b6b",fontWeight:600,animation:"fadeUp 0.3s ease",maxWidth:320,textAlign:"center"}}>{sp.micError}</div>}

      {/* Main */}
      <div style={{flex:1,display:"flex",overflow:"hidden"}}>
        {!mobile && compL && !onboard && <aside style={{width:260,flexShrink:0,padding:14,overflowY:"auto",borderRight:"1px solid rgba(255,255,255,0.07)",background:"#08080c"}}><CompanionPanel listing={compL} dates={compD} phase={state.phase} /></aside>}
        
        <div style={{flex:1,display:"flex",flexDirection:"column",overflow:"hidden"}}>
          <div role="log" aria-live="polite" style={{flex:1,overflowY:"auto",padding:"14px 18px"}}>
            
            {/* Onboarding */}
            {onboard && (
              <div style={{textAlign:"center",padding:mobile?"20px 10px":"32px 20px",animation:"fadeUp 0.5s ease"}}>
                <div style={{width:52,height:52,borderRadius:14,margin:"0 auto 14px",background:"linear-gradient(135deg,#FF5A5F,#FC642D)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:24,animation:"pulseRing 2.5s ease infinite"}}>🎙️</div>
                <h1 style={{fontSize:mobile?19:23,fontWeight:800,marginBottom:5,letterSpacing:"-0.03em",background:"linear-gradient(135deg,#f0f0f2,rgba(255,255,255,0.6))",WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent"}}>Airbnb Voice Concierge</h1>
                <p style={{fontSize:13,color:"rgba(255,255,255,0.35)",maxWidth:380,margin:"0 auto 4px",lineHeight:1.5}}>Book your next business trip hands-free. Powered by AI.</p>
                <p style={{fontSize:11,color:sp.srSupported?"#FF5A5F":"rgba(255,255,255,0.3)",marginBottom:18,fontFamily:"'JetBrains Mono',monospace"}}>{sp.srSupported?"🎙️ Voice input ready — click the mic or type":"Type below to interact"}</p>
                <div style={{display:"flex",flexDirection:"column",gap:7,maxWidth:400,margin:"0 auto"}}>
                  {[["I need a place in Austin next Tuesday through Thursday","🔍"],["Check my calendar for upcoming trips","📅"],["Find me something near Salesforce Tower in SF","📍"]].map(([t,ic],i)=>
                    <button key={i} onClick={()=>processInput(t)} style={{background:"rgba(255,255,255,0.03)",border:"1px solid rgba(255,255,255,0.07)",borderRadius:8,padding:"11px 14px",fontSize:13,color:"rgba(255,255,255,0.6)",cursor:"pointer",textAlign:"left",transition:"all 0.2s",display:"flex",alignItems:"center",gap:10,fontFamily:"'Outfit',sans-serif",animation:`fadeUp 0.4s ease ${0.1+i*0.08}s both`}}
                      onMouseEnter={e=>{e.currentTarget.style.background="rgba(255,90,95,0.06)";e.currentTarget.style.borderColor="rgba(255,90,95,0.2)";}}
                      onMouseLeave={e=>{e.currentTarget.style.background="rgba(255,255,255,0.03)";e.currentTarget.style.borderColor="rgba(255,255,255,0.07)";}}>
                      <span style={{fontSize:15}}>{ic}</span><span>"{t}"</span>
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Messages */}
            {msgs.map((msg,i) => (
              <div key={i} style={{marginBottom:12,animation:"fadeUp 0.3s ease",display:"flex",flexDirection:"column",alignItems:msg.role==="user"?"flex-end":"flex-start"}}>
                {msg.role==="user" ? (
                  <div style={{background:"linear-gradient(135deg,#FF5A5F,#FC642D)",borderRadius:"16px 16px 4px 16px",padding:"9px 14px",maxWidth:mobile?"88%":"70%",fontSize:14,lineHeight:1.5}}>
                    <span style={{opacity:0.6,fontSize:11,marginRight:5}}>🎙️</span>{msg.content}
                  </div>
                ) : (
                  <div style={{maxWidth:mobile?"95%":"85%",width:"100%"}}>
                    <div style={{background:"rgba(255,255,255,0.03)",borderRadius:"16px 16px 16px 4px",padding:"11px 15px",fontSize:14,lineHeight:1.65,color:"rgba(255,255,255,0.6)"}}>
                      {i===msgs.length-1 && !typing ? <StreamText text={msg.content}/> : <span dangerouslySetInnerHTML={{__html:mk(msg.content)}}/>}
                    </div>
                    {msg.extra?.calendar && <div style={{marginTop:8}}>{msg.extra.calendar.map((ev,j)=><CalendarCard key={j} event={ev} onClick={()=>processInput(`Find a place for my ${ev.city} trip`)}/>)}{msg.extra.followUp&&<div style={{marginTop:8,fontSize:12,color:"rgba(255,255,255,0.5)",padding:"7px 12px",background:"rgba(255,90,95,0.03)",borderRadius:8,borderLeft:"3px solid #FF5A5F"}}>{msg.extra.followUp}</div>}</div>}
                    {msg.extra?.listings && <div style={{marginTop:6}}>{msg.extra.listings.map((l,j)=><ListingCard key={l.id} listing={l} index={msg.extra.listingIndex!=null?msg.extra.listingIndex:j} isActive={state.currentOption===(msg.extra.listingIndex!=null?msg.extra.listingIndex:j)} onBook={()=>processInput(`Book option ${(msg.extra.listingIndex!=null?msg.extra.listingIndex:j)+1}`)}/>)}</div>}
                    {msg.extra?.overBudgetListings?.length > 0 && <div style={{marginTop:6}}><div style={{fontSize:11,color:"rgba(255,255,255,0.3)",padding:"6px 0",fontWeight:600}}>Over-policy listings (view only):</div>{msg.extra.overBudgetListings.map((l,j)=><ListingCard key={l.id} listing={l} index={msg.extra.listings.length+j} isActive={false}/>)}</div>}
                    {msg.extra?.booking && <BookingConfirmation listing={msg.extra.booking.listing} dates={msg.extra.booking.dates} extended={msg.extra.booking.extended} bookingRef={msg.extra.booking.bookingRef}/>}
                    {msg.extra?.prompts && i===msgs.length-1 && <Prompts prompts={msg.extra.prompts} onSelect={processInput}/>}
                  </div>
                )}
              </div>
            ))}

            {/* Typing / Searching indicators */}
            {(typing||searching) && <div style={{animation:"fadeIn 0.2s",marginBottom:12}}>
              <div style={{background:"rgba(255,255,255,0.03)",borderRadius:"16px 16px 16px 4px",padding:"13px 16px",display:"inline-flex",gap:8,alignItems:"center"}}>
                {[0,1,2].map(i=><div key={i} style={{width:6,height:6,borderRadius:"50%",background:"rgba(255,255,255,0.3)",animation:`dotPulse 1.2s ease infinite ${i*0.2}s`}}/>)}
                {searching && <span style={{fontSize:11,color:"rgba(255,255,255,0.3)",fontFamily:"'JetBrains Mono',monospace",marginLeft:4}}>Understanding...</span>}
              </div>
              {searching && <SkeletonCards/>}
            </div>}
            <div ref={endRef}/>
          </div>

          {/* Listening overlay */}
          {sp.listening && (
            <div style={{padding:"10px 18px",background:"rgba(255,90,95,0.05)",borderTop:"1px solid rgba(255,90,95,0.2)",animation:"fadeIn 0.2s"}}>
              <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:6}}>
                <div style={{width:8,height:8,borderRadius:"50%",background:"#FF5A5F",animation:"pulseRing 1.5s ease infinite"}}/>
                <span style={{fontSize:11,color:"#FF5A5F",fontWeight:600,fontFamily:"'JetBrains Mono',monospace"}}>Listening...</span>
                {sp.transcript && <span style={{fontSize:13,color:"rgba(255,255,255,0.6)",fontStyle:"italic"}}>"{sp.transcript}"</span>}
              </div>
              <LiveWaveform active={true}/>
            </div>
          )}

          {/* Mobile companion toggle */}
          {mobile && compL && !onboard && (
            <button onClick={()=>setShowMobilePanel(!showMobilePanel)} style={{position:"absolute",bottom:80,right:16,width:40,height:40,borderRadius:12,background:"linear-gradient(135deg,#FF5A5F,#FC642D)",border:"none",color:"#fff",fontSize:16,cursor:"pointer",boxShadow:"0 4px 12px rgba(255,90,95,0.3)",zIndex:50,display:"flex",alignItems:"center",justifyContent:"center"}}>ℹ️</button>
          )}
          {mobile && showMobilePanel && compL && (
            <div style={{position:"absolute",bottom:70,left:12,right:12,zIndex:60,maxHeight:"50vh",overflowY:"auto",borderRadius:16,boxShadow:"0 -8px 30px rgba(0,0,0,0.5)"}}>
              <CompanionPanel listing={compL} dates={compD} phase={state.phase}/>
              <button onClick={()=>setShowMobilePanel(false)} style={{position:"absolute",top:8,right:12,background:"none",border:"none",color:"rgba(255,255,255,0.4)",fontSize:18,cursor:"pointer"}}>×</button>
            </div>
          )}

          {/* Input */}
          <div style={{padding:"8px 14px 14px",borderTop:"1px solid rgba(255,255,255,0.07)",flexShrink:0,background:"#101016"}}>
            <div style={{display:"flex",alignItems:"center",gap:6,background:"rgba(255,255,255,0.03)",borderRadius:12,padding:"3px 5px 3px 14px",border:"1px solid rgba(255,255,255,0.07)"}}>
              <input type="text" value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();processInput();}}}
                placeholder={sp.srSupported?"Type or tap the mic to speak...":"Type your message..."}
                aria-label="Message input"
                style={{flex:1,background:"none",border:"none",outline:"none",color:"#f0f0f2",fontSize:14,padding:"9px 0",fontFamily:"'Outfit',sans-serif"}}/>
              {sp.srSupported && (
                <button onClick={handleMic} aria-label={sp.listening?"Stop":"Start voice"} style={{
                  width:36,height:36,borderRadius:9,
                  background:sp.listening?"#FF5A5F":"rgba(255,90,95,0.1)",
                  border:"none",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",
                  fontSize:16,color:sp.listening?"#fff":"#FF5A5F",
                  animation:sp.listening?"pulseRing 1.5s ease infinite":"none",transition:"all 0.2s",
                }}>🎙️</button>
              )}
              <button onClick={()=>processInput()} disabled={!input.trim()} aria-label="Send" style={{
                width:36,height:36,borderRadius:9,
                background:input.trim()?"linear-gradient(135deg,#FF5A5F,#FC642D)":"rgba(255,255,255,0.03)",
                border:"none",cursor:input.trim()?"pointer":"default",
                display:"flex",alignItems:"center",justifyContent:"center",
                fontSize:15,color:input.trim()?"#fff":"rgba(255,255,255,0.2)",transition:"all 0.2s",
              }}>↑</button>
            </div>
            <div style={{textAlign:"center",fontSize:9,color:"rgba(255,255,255,0.2)",marginTop:5,fontFamily:"'JetBrains Mono',monospace"}}>
              VOICE CONCIERGE v3 · AI-POWERED NLU · {sp.srSupported?"VOICE + TEXT":"TEXT"} · 5 CITIES · 18 LISTINGS
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
