import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  BarChart3,
  Bot,
  BrainCircuit,
  CheckCircle2,
  Clock3,
  Menu,
  MessageCircle,
  Rocket,
  ShieldCheck,
  Sparkles,
  X,
  Zap,
} from "lucide-react";
import { getBusiness, healthCheck, listBusinesses, resetSession, sendChatMessage } from "./api/client";
import BusinessInfoCard from "./components/BusinessInfoCard";
import ChatPanel from "./components/ChatPanel";
import ControlPanel from "./components/ControlPanel";
import { fallbackSummaries, findFallbackProfile } from "./data/fallbackProfiles";
import { themePresets } from "./data/themePresets";

const DEFAULT_BUSINESS_ID = "royal_dental_clinic";

const suggestionMap = {
  clinic: ["Do I need an appointment?", "What dental services are available?", "Where is the clinic located?"],
  restaurant: ["Do you offer delivery?", "Can I reserve a table?", "What are your opening hours?"],
  salon: ["Do I need an appointment?", "What bridal packages are available?", "Can I book a makeup slot?"],
  gym: ["Do you offer a trial visit?", "What are the membership prices?", "Do you have personal trainers?"],
  store: ["Can I get a repair quote?", "Do you replace phone screens?", "Where is the store located?"],
};

const pricingWords = ["price", "prices", "pricing", "pricings", "cost", "fee", "fees", "charges", "how much", "membership"];
const noteWords = ["today", "offer", "discount", "promotion", "promo", "deal", "free consultation", "note", "special"];

const industryIcons = {
  clinic: "DC",
  restaurant: "RS",
  salon: "SL",
  gym: "GY",
  store: "FX",
};

function makeId() {
  return globalThis.crypto?.randomUUID?.() ?? `msg_${Date.now()}_${Math.random().toString(16).slice(2)}`;
}

function makeWelcome(profile) {
  return {
    id: makeId(),
    role: "assistant",
    content: `Welcome to ${profile.business_name}. How can I help today?`,
  };
}

function getDefaultSuggestions(profile) {
  return suggestionMap[profile?.theme_preset] ?? suggestionMap.clinic;
}

function formatList(items = []) {
  if (items.length <= 1) return items[0] ?? "profile-specific services";
  return `${items.slice(0, -1).join(", ")}, and ${items.at(-1)}`;
}

function normalizeMessage(message) {
  return message.toLowerCase().trim().replace(/\s+/g, " ");
}

function includesAny(message, keywords) {
  return keywords.some((keyword) => message.includes(keyword));
}

function findOfflineService(profile, normalized) {
  const services = profile?.services ?? [];
  const detailNames = Object.keys(profile?.service_details ?? {});
  const candidates = [...services, ...detailNames].sort((a, b) => b.length - a.length);
  return candidates.find((service) => normalized.includes(service.toLowerCase())) ?? null;
}

function detectOfflineIntent(profile, message) {
  const normalized = normalizeMessage(message);
  const serviceName = findOfflineService(profile, normalized);

  if (includesAny(normalized, ["hello", "hi", "hey", "salam", "good morning", "good evening"])) return "GREETING";
  if (includesAny(normalized, ["what can you do", "what you can do", "help", "how can you help"])) return "HELP";
  if (includesAny(normalized, ["booking process", "how to book", "how can i book", "steps to book", "appointment process"])) return "BOOKING_PROCESS";
  if (serviceName) return "SERVICE_DETAIL";
  if (includesAny(normalized, ["website", "web site", "site", "link", "online page"])) return "WEBSITE";
  if (includesAny(normalized, ["email", "mail", "e-mail", "gmail"])) return "EMAIL";
  if (includesAny(normalized, noteWords)) return "PROMOTION_OR_NOTES";
  if (includesAny(normalized, pricingWords)) return "PRICING";
  if (includesAny(normalized, ["book", "booking", "appointment", "reserve", "reservation", "slot"])) return "BOOKING";
  if (includesAny(normalized, ["hour", "timing", "open", "close", "when", "schedule"])) return "OPENING_HOURS";
  if (includesAny(normalized, ["where", "location", "address", "located", "direction", "visit"])) return "LOCATION";
  if (includesAny(normalized, ["contact", "phone", "call", "number", "whatsapp", "mobile", "contact details"])) return "CONTACT";
  if (includesAny(normalized, ["service", "offer", "provide", "available", "menu", "treatment", "repair", "class"])) return "SERVICES";
  if (includesAny(normalized, ["about", "overview", "tell me about"])) return "BUSINESS_OVERVIEW";

  return "UNKNOWN";
}

function makeOfflineResponse(profile, message, sessionId, customBusinessInfo) {
  const normalized = normalizeMessage(message);
  const intent = detectOfflineIntent(profile, message);
  const serviceName = findOfflineService(profile, normalized);
  const serviceDetail = serviceName ? profile.service_details?.[serviceName.toLowerCase()] : null;
  const usesNotes = Boolean(customBusinessInfo);
  let answer = `I can help with ${profile.business_name}'s services, timings, location, contact details, pricing, and booking process. Could you ask about one of these?`;
  let sourceType = intent === "UNKNOWN" ? "fallback" : "business_profile";
  let confidence = intent === "UNKNOWN" ? "low" : "high";

  if (intent === "GREETING") {
    answer = `Hello! Welcome to ${profile.business_name}. I can help you with services, timings, location, pricing, contact details, and booking information.`;
  } else if (intent === "HELP") {
    answer = `I can help you learn about ${profile.business_name}'s services, opening hours, location, booking process, contact details, and pricing information.`;
  } else if (intent === "PROMOTION_OR_NOTES") {
    answer = usesNotes
      ? `Today's note for ${profile.business_name}: ${customBusinessInfo}`
      : `There are no special offers listed for ${profile.business_name} right now.`;
    sourceType = usesNotes ? "business_notes" : "business_profile";
    confidence = usesNotes ? "high" : "medium";
  } else if (intent === "OPENING_HOURS") {
    answer = `${profile.business_name} is open ${profile.opening_hours}`;
  } else if (intent === "LOCATION") {
    answer = normalized.includes("visit")
      ? `You can visit ${profile.business_name} at ${profile.location}. The business is open ${profile.opening_hours} ${profile.booking_policy}`
      : `${profile.business_name} is located at ${profile.location}.`;
  } else if (intent === "SERVICES") {
    answer = `${profile.business_name} offers ${formatList(profile.services)}.`;
  } else if (intent === "SERVICE_DETAIL") {
    answer = `${profile.business_name} offers ${serviceName}. ${serviceDetail?.description ?? "The demo profile does not list extra details for this service."
      } ${serviceDetail?.price_note ?? "The business should confirm the exact fee."}`;
    confidence = "medium";
    if (usesNotes) {
      answer += ` Today's note: ${customBusinessInfo}`;
      sourceType = "business_profile_and_notes";
    }
  } else if (intent === "PRICING") {
    answer = `${profile.pricing_notes}${usesNotes ? ` Today's note: ${customBusinessInfo}` : ""}`;
    confidence = "medium";
    sourceType = usesNotes ? "business_profile_and_notes" : "business_profile";
  } else if (intent === "BOOKING") {
    answer = `${profile.booking_policy} You can book through: ${profile.call_to_action.value}.${usesNotes ? ` Today's note: ${customBusinessInfo}` : ""}`;
    sourceType = usesNotes ? "business_profile_and_notes" : "business_profile";
  } else if (intent === "BOOKING_PROCESS") {
    const steps = (profile.booking_process ?? []).map((step, index) => `${index + 1}. ${step}`).join("\n");
    answer = `To book with ${profile.business_name}:\n${steps || profile.call_to_action.value}`;
    if (usesNotes) {
      answer += ` Today's note: ${customBusinessInfo}`;
      sourceType = "business_profile_and_notes";
    }
  } else if (intent === "CONTACT") {
    answer = `You can contact ${profile.business_name} by phone: ${profile.contact.phone}${profile.contact.whatsapp ? `, WhatsApp: ${profile.contact.whatsapp}` : ""
      }${profile.contact.email ? `, email: ${profile.contact.email}` : ""}.`;
  } else if (intent === "EMAIL") {
    answer = profile.contact.email
      ? `You can email ${profile.business_name} at ${profile.contact.email}.`
      : `No email is listed for ${profile.business_name} in this demo profile. You can contact them by phone or WhatsApp at ${profile.contact.phone}.`;
    confidence = profile.contact.email ? "high" : "medium";
  } else if (intent === "WEBSITE") {
    answer = profile.contact.website
      ? `You can visit ${profile.business_name}'s demo website at ${profile.contact.website}.`
      : `No website is listed for ${profile.business_name} in this demo profile. You can contact them by phone or WhatsApp instead.`;
    confidence = profile.contact.website ? "high" : "medium";
  } else if (intent === "BUSINESS_OVERVIEW") {
    answer = `${profile.business_name} is ${profile.short_description} I can also help with services, hours, location, pricing, and booking.`;
  }

  return {
    session_id: sessionId ?? `browser_session_${Date.now()}`,
    business_id: profile.business_id,
    answer,
    suggested_followups: getDefaultSuggestions(profile),
    cta: profile.call_to_action,
    confidence,
    source_type: sourceType,
    intent,
    memory_turns: 0,
    used_langchain: false,
  };
}

function scrollToDemo() {
  document.querySelector("#demo")?.scrollIntoView({ behavior: "smooth", block: "start" });
}

function AnnouncementBar() {
  return (
    <div className="announcement-bar">
      <span>Phase 1 MVP</span>
      <strong>Interactive AI chatbot demo for local businesses</strong>
    </div>
  );
}

function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const navLinks = [
    ["Demo", "#demo"],
    ["Portfolio", "#portfolio"],
    ["Features", "#features"],
    ["Setup", "#setup"],
    ["Themes", "#themes"],
    ["FAQ", "#faq"],
  ];

  function closeMenu() {
    setIsMenuOpen(false);
  }

  function handleDemoClick() {
    closeMenu();
    scrollToDemo();
  }

  useEffect(() => {
    if (!isMenuOpen) return undefined;

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        closeMenu();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isMenuOpen]);

  return (
    <nav className={`navbar ${isMenuOpen ? "is-menu-open" : ""}`} aria-label="Primary navigation">
      <a className="nav-brand" href="#top" aria-label="LocalBiz AI Assistant home" onClick={closeMenu}>
        <span className="nav-brand__mark">
          <Bot size={19} aria-hidden="true" />
        </span>
        <span>LocalBiz AI</span>
      </a>

      <button
        aria-controls="primary-nav-menu"
        aria-expanded={isMenuOpen}
        aria-label={isMenuOpen ? "Close navigation menu" : "Open navigation menu"}
        className="nav-menu-toggle"
        type="button"
        onClick={() => setIsMenuOpen((current) => !current)}
      >
        {isMenuOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
      </button>

      <div className="nav-menu" id="primary-nav-menu">
        <div className="nav-links" aria-label="Page sections">
          {navLinks.map(([label, href]) => (
            <a href={href} key={href} onClick={closeMenu}>
              {label}
            </a>
          ))}
        </div>

        <button className="nav-cta" type="button" onClick={handleDemoClick}>
          Start Demo
          <ArrowRight size={16} aria-hidden="true" />
        </button>
      </div>
    </nav>
  );
}

function HeroSection() {
  return (
    <section className="hero-section" id="top">
      <div className="hero-badge">
        <Sparkles size={16} aria-hidden="true" />
        Interactive Business Chatbot Demo
      </div>

      <h1>AI-powered FAQ chatbot for local businesses</h1>

      <p>
        Configure a business profile, ask real customer questions, and see how an AI assistant handles services,
        timings, pricing, booking, and contact details.
      </p>

      <div className="hero-actions">
        <button className="primary-action" type="button" onClick={scrollToDemo}>
          Try the Demo
          <ArrowRight size={17} aria-hidden="true" />
        </button>
        <a className="secondary-action" href="#features">
          View Features
        </a>
      </div>

      <div className="hero-proof">
        <span>No signup required</span>
        <span>React + FastAPI</span>
        <span>Portfolio-grade MVP</span>
      </div>
    </section>
  );
}

function IndustryTabs({ businesses, selectedBusinessId, onChange }) {
  if (!businesses?.length) return null;

  return (
    <section className="industry-tabs-wrap" aria-label="Business demos">
      <p className="section-kicker">Choose an industry demo</p>
      <div className="industry-tabs">
        {businesses.map((business) => {
          const themeKey = business.theme_preset ?? "clinic";
          const isActive = business.business_id === selectedBusinessId;

          return (
            <button
              className={`industry-tab ${isActive ? "is-active" : ""}`}
              key={business.business_id}
              onClick={() => onChange(business.business_id)}
              type="button"
            >
              <span className="industry-tab__icon" aria-hidden="true">
                {industryIcons[themeKey] ?? "AI"}
              </span>
              <span>
                <strong>{business.business_type}</strong>
                <small>{business.business_name}</small>
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

function ValuePanel({ profile }) {
  return (
    <section className="value-panel" aria-label="Business value">
      <div className="value-card">
        <p className="section-kicker">Why businesses choose this</p>
        <h2>Built for repetitive customer questions</h2>

        <div className="value-list">
          <div>
            <span>
              <Zap size={18} aria-hidden="true" />
            </span>
            <div>
              <strong>Instant responses</strong>
              <p>Answers common questions about services, timings, pricing, and booking.</p>
            </div>
          </div>

          <div>
            <span>
              <BrainCircuit size={18} aria-hidden="true" />
            </span>
            <div>
              <strong>Business-aware replies</strong>
              <p>Uses selected business profile, service list, contact data, and notes.</p>
            </div>
          </div>

          <div>
            <span>
              <Clock3 size={18} aria-hidden="true" />
            </span>
            <div>
              <strong>24/7 support feel</strong>
              <p>Creates a reliable customer-support experience even outside business hours.</p>
            </div>
          </div>

          <div>
            <span>
              <ShieldCheck size={18} aria-hidden="true" />
            </span>
            <div>
              <strong>Transparent metadata</strong>
              <p>Shows intent, confidence, and answer source for portfolio-grade reliability.</p>
            </div>
          </div>
        </div>
      </div>

      <div className="demo-cta-card">
        <span className="demo-cta-card__icon">
          <Rocket size={20} aria-hidden="true" />
        </span>
        <h3>Ready to build your own?</h3>
        <p>Create a custom AI chatbot demo for a local business in minutes.</p>
        <button type="button" onClick={scrollToDemo}>
          Start Free Demo
        </button>
      </div>

      <div className="stats-grid">
        <div>
          <strong>5</strong>
          <span>Demo Businesses</span>
        </div>
        <div>
          <strong>10+</strong>
          <span>FAQ Intents</span>
        </div>
        <div>
          <strong>24/7</strong>
          <span>Support Feel</span>
        </div>
      </div>

      <BusinessInfoCard profile={profile} />
    </section>
  );
}
function PortfolioShowcase({ profile, apiStatus, themeKey }) {
  const businessName = profile?.business_name ?? "Local Business";
  const businessType = profile?.business_type ?? "Business Demo";
  const services = profile?.services?.slice(0, 4) ?? [];
  const isOnline = apiStatus === "connected";

  return (
    <section className="portfolio-showcase" id="portfolio" aria-label="Portfolio screenshot section">
      <div className="section-head">
        <p className="section-kicker">Portfolio screenshot mode</p>
        <h2>Built to look strong in GitHub, LinkedIn, and Loom demos</h2>
        <p>
          Use this section as your visual proof: it summarizes the selected business, chatbot capabilities, theme system,
          and demo-readiness in one polished screenshot frame.
        </p>
      </div>

      <div className="portfolio-frame">
        <div className="portfolio-frame__bar">
          <div className="browser-dots" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
          <span className="portfolio-url">localbiz-ai-assistant.demo/{themeKey}</span>
          <span className={`portfolio-status ${isOnline ? "is-online" : "is-offline"}`}>
            {isOnline ? "Online" : "Offline"}
          </span>
        </div>

        <div className="portfolio-grid">
          <div className="portfolio-hero-card">
            <div className="portfolio-badge">
              <Sparkles size={15} aria-hidden="true" />
              Client-ready chatbot demo
            </div>

            <h3>{businessName}</h3>
            <p>{businessType} assistant for FAQs, services, pricing, contact details, and booking guidance.</p>

            <div className="portfolio-service-row">
              {services.map((service) => (
                <span key={service}>{service}</span>
              ))}
            </div>

            <div className="portfolio-preview-chat" aria-label="Mini chat preview">
              <div className="preview-message preview-message--assistant">
                Hello! I can help with services, timings, pricing, location, and booking.
              </div>
              <div className="preview-message preview-message--user">What services are available?</div>
              <div className="preview-message preview-message--assistant">
                {services.length ? `${businessName} offers ${services.join(", ")}.` : "Services are loaded from the selected business profile."}
              </div>
            </div>
          </div>

          <div className="portfolio-side-stack">
            <article className="portfolio-mini-card">
              <span>
                <CheckCircle2 size={18} aria-hidden="true" />
              </span>
              <div>
                <h4>Structured response UX</h4>
                <p>Intent, confidence, source labels, CTA, and follow-up prompts.</p>
              </div>
            </article>

            <article className="portfolio-mini-card">
              <span>
                <ShieldCheck size={18} aria-hidden="true" />
              </span>
              <div>
                <h4>Business-safe scope</h4>
                <p>Honest MVP messaging: no fake analytics, no fake deployment claims.</p>
              </div>
            </article>

            <article className="portfolio-mini-card">
              <span>
                <BarChart3 size={18} aria-hidden="true" />
              </span>
              <div>
                <h4>Screenshot checklist</h4>
                <p>Capture hero, industry tabs, chat demo, controls, and business card together.</p>
              </div>
            </article>

            <button className="portfolio-jump-button" type="button" onClick={scrollToDemo}>
              Open Interactive Demo
              <ArrowRight size={16} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
function FeatureStrip() {
  const features = [
    {
      icon: BrainCircuit,
      title: "Knowledge Base",
      text: "Business profile, services, notes, FAQs, and contact information.",
    },
    {
      icon: Sparkles,
      title: "Design Playground",
      text: "Themes, tone controls, and business-specific branding.",
    },
    {
      icon: MessageCircle,
      title: "Chat History",
      text: "Session-based conversation continuity for realistic demos.",
    },
    {
      icon: BarChart3,
      title: "Chat Analytics",
      text: "Planned roadmap feature for reviewing conversation quality.",
    },
  ];

  return (
    <section className="content-section" id="features">
      <div className="section-head">
        <p className="section-kicker">Feature system</p>
        <h2>Deliver seamless support with your AI chatbot</h2>
        <p>
          A practical demo showing how local businesses can answer repetitive customer questions with structured,
          reliable responses.
        </p>
      </div>

      <div className="feature-grid">
        {features.map((feature) => {
          const Icon = feature.icon;

          return (
            <article className="feature-card" key={feature.title}>
              <span>
                <Icon size={20} aria-hidden="true" />
              </span>
              <h3>{feature.title}</h3>
              <p>{feature.text}</p>
            </article>
          );
        })}
      </div>
    </section>
  );
}

function SetupFlow() {
  const steps = [
    ["Configure Business", "Add business type, services, timings, location, and contact details."],
    ["Add Knowledge", "Paste business notes now, and later connect PDFs or detailed FAQs."],
    ["Launch Chatbot", "Use the branded chatbot demo for customer questions."],
    ["Improve Responses", "Review conversations and improve missing answers over time."],
  ];

  return (
    <section className="content-section setup-section" id="setup">
      <div className="section-head">
        <p className="section-kicker">Setup flow</p>
        <h2>From profile to chatbot in four steps</h2>
      </div>

      <div className="setup-grid">
        {steps.map(([title, text], index) => (
          <article className="setup-card" key={title}>
            <span>{index + 1}</span>
            <h3>{title}</h3>
            <p>{text}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

function ThemePlaygroundSection({ themeKey, onThemeChange }) {
  return (
    <section className="content-section theme-playground-section" id="themes">
      <div className="section-head">
        <p className="section-kicker">Theme playground</p>
        <h2>Match the chatbot to the business brand</h2>
        <p>
          Switch between clean presets for clinics, restaurants, salons, gyms, and service stores. The selected theme
          updates the interactive demo instantly.
        </p>
      </div>

      <div className="theme-showcase-grid">
        {Object.entries(themePresets).map(([key, theme]) => {
          const isActive = key === themeKey;

          return (
            <button
              className={`theme-showcase-card ${isActive ? "is-active" : ""}`}
              key={key}
              onClick={() => onThemeChange(key)}
              type="button"
            >
              <span className="theme-showcase-card__preview" aria-hidden="true">
                <span style={{ background: theme.primary }} />
                <span style={{ background: theme.accent }} />
                <span style={{ background: theme.soft }} />
              </span>
              <strong>{theme.label}</strong>
              <small>{isActive ? "Active in demo" : "Apply preset"}</small>
            </button>
          );
        })}
      </div>
    </section>
  );
}

function FAQSection() {
  const faqs = [
    ["What is LocalBiz AI Assistant?", "A Phase 1 MVP chatbot demo for local-business FAQs."],
    ["Does it use real business data?", "It uses structured demo business profiles and business notes in the current version."],
    ["Can it support different business types?", "Yes. The current demo supports clinic, restaurant, salon, gym, and store profiles."],
    ["Does it have memory?", "It supports session-based conversation flow in the current app structure."],
    ["Can it support PDF upload?", "PDF upload is a planned future push and should not be presented as completed yet."],
    ["Is this ready for clients?", "It is demo-ready for portfolio use; production client delivery would need deployment, testing, and stronger data handling."],
  ];

  return (
    <section className="content-section faq-section" id="faq">
      <div className="section-head">
        <p className="section-kicker">FAQ</p>
        <h2>Clear scope, no fake claims</h2>
      </div>

      <div className="faq-grid">
        {faqs.map(([question, answer]) => (
          <article className="faq-card" key={question}>
            <h3>{question}</h3>
            <p>{answer}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

function FinalCTA() {
  return (
    <section className="final-cta">
      <div>
        <p className="section-kicker">Portfolio-ready AI demo</p>
        <h2>Ready to transform local business support?</h2>
        <p>
          Use this demo to show how AI can answer repetitive customer questions and guide users toward booking,
          calling, or visiting.
        </p>
        <button className="primary-action" type="button" onClick={scrollToDemo}>
          Try the Demo
          <ArrowRight size={17} aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="footer">
      <span>(c) 2026 LocalBiz AI Assistant</span>
      <span>Built with React + FastAPI | Portfolio Demo | Phase 1 MVP</span>
    </footer>
  );
}

function FloatingChatButton() {
  return (
    <button className="floating-chat-button" type="button" onClick={scrollToDemo} aria-label="Jump to chatbot demo">
      <MessageCircle size={22} aria-hidden="true" />
    </button>
  );
}

function InitialLoadingScreen({ apiStatus }) {
  const statusCopy =
    apiStatus === "connected"
      ? "Business profiles ready"
      : apiStatus === "offline"
        ? "Preparing offline demo mode"
        : "Checking API and loading business profiles";

  const loadingSteps = [
    ["Business Context", "Loading services, hours, pricing, and contact data.", BrainCircuit],
    ["Chat Experience", "Preparing suggested questions and response metadata.", MessageCircle],
    ["Demo Reliability", "Checking API status with browser fallback ready.", ShieldCheck],
  ];

  return (
    <main className="initial-loader" aria-busy="true" aria-live="polite">
      <section className="initial-loader__shell" aria-label="Loading LocalBiz AI Assistant">
        <div className="initial-loader__brand">
          <span className="initial-loader__mark" aria-hidden="true">
            <Bot size={24} />
          </span>
          <div>
            <p>LocalBiz AI Assistant</p>
            <h1>Preparing your business chatbot demo</h1>
          </div>
        </div>

        <div className="initial-loader__preview" aria-hidden="true">
          <div className="initial-loader__preview-bar">
            <span />
            <span />
            <span />
          </div>
          <div className="initial-loader__chat-row is-assistant" />
          <div className="initial-loader__chat-row is-user" />
          <div className="initial-loader__chat-row is-assistant short" />
        </div>

        <div className="initial-loader__steps">
          {loadingSteps.map(([title, text, Icon]) => (
            <article key={title}>
              <span aria-hidden="true">
                <Icon size={16} />
              </span>
              <div>
                <strong>{title}</strong>
                <p>{text}</p>
              </div>
            </article>
          ))}
        </div>

        <div className="initial-loader__footer">
          <span className="initial-loader__status">
            <CheckCircle2 size={15} aria-hidden="true" />
            {statusCopy}
          </span>
          <div className="initial-loader__progress" aria-hidden="true">
            <span />
          </div>
        </div>
      </section>
    </main>
  );
}

export default function App() {
  const [apiStatus, setApiStatus] = useState("checking");
  const [businesses, setBusinesses] = useState([]);
  const [selectedBusinessId, setSelectedBusinessId] = useState(DEFAULT_BUSINESS_ID);
  const [profile, setProfile] = useState(null);
  const [themeKey, setThemeKey] = useState("clinic");
  const [tone, setTone] = useState("professional");
  const [language, setLanguage] = useState("English");
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState("");
  const [customBusinessInfo, setCustomBusinessInfo] = useState("");
  const [sessionId, setSessionId] = useState(null);
  const [lastResponse, setLastResponse] = useState(null);
  const [isResponding, setIsResponding] = useState(false);
  const [isAppBooting, setIsAppBooting] = useState(true);
  const bootStartedAt = useRef(Date.now());

  const theme = useMemo(() => themePresets[themeKey] ?? themePresets.clinic, [themeKey]);
  const suggestions = lastResponse?.suggested_followups ?? getDefaultSuggestions(profile);

  useEffect(() => {
    let isMounted = true;

    async function loadBusinesses() {
      try {
        await healthCheck();
        const profiles = await listBusinesses();
        if (!isMounted) return;
        setBusinesses(profiles);
        setApiStatus("connected");
      } catch {
        if (!isMounted) return;
        setBusinesses(fallbackSummaries());
        setApiStatus("offline");
      }
    }

    loadBusinesses();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (!selectedBusinessId) return;
    let isMounted = true;

    async function loadProfile() {
      try {
        const nextProfile = await getBusiness(selectedBusinessId);
        if (!isMounted) return;
        applyProfile(nextProfile);
        setApiStatus("connected");
      } catch {
        if (!isMounted) return;
        applyProfile(findFallbackProfile(selectedBusinessId));
        setApiStatus((current) => (current === "checking" ? "offline" : current));
      }
    }

    function applyProfile(nextProfile) {
      setProfile(nextProfile);
      setThemeKey(nextProfile.theme_preset);
      setTone(nextProfile.tone);
      setLanguage(nextProfile.preferred_language);
      setSessionId(null);
      setCustomBusinessInfo("");
      setLastResponse(null);
      setMessages([makeWelcome(nextProfile)]);
    }

    loadProfile();

    return () => {
      isMounted = false;
    };
  }, [selectedBusinessId]);

  useEffect(() => {
    if (!isAppBooting) return undefined;

    const hasInitialData = apiStatus !== "checking" && businesses.length > 0 && profile;
    if (!hasInitialData) return undefined;

    const elapsed = Date.now() - bootStartedAt.current;
    const remainingDelay = Math.max(0, 900 - elapsed);
    const timer = window.setTimeout(() => {
      setIsAppBooting(false);
    }, remainingDelay);

    return () => window.clearTimeout(timer);
  }, [apiStatus, businesses.length, isAppBooting, profile]);

  async function streamAssistantResponse(response) {
    const assistantId = makeId();
    const meta = {
      confidence: response.confidence,
      intent: response.intent,
      source_type: response.source_type,
    };

    setLastResponse(response);
    setMessages((current) => [...current, { id: assistantId, role: "assistant", content: "", meta }]);

    return new Promise((resolve) => {
      let index = 0;
      const chunkSize = Math.max(1, Math.ceil(response.answer.length / 80));
      const timer = window.setInterval(() => {
        index += chunkSize;
        setMessages((current) =>
          current.map((message) =>
            message.id === assistantId ? { ...message, content: response.answer.slice(0, index) } : message
          )
        );

        if (index >= response.answer.length) {
          window.clearInterval(timer);
          resolve();
        }
      }, 18);
    });
  }

  async function sendMessage(text) {
    const cleanText = text.trim();
    if (!cleanText || !profile || isResponding) return;

    setDraft("");
    setIsResponding(true);
    setMessages((current) => [...current, { id: makeId(), role: "user", content: cleanText }]);

    try {
      const response = await sendChatMessage({
        business_id: profile.business_id,
        message: cleanText,
        session_id: sessionId,
        tone,
        language,
        business_notes: customBusinessInfo,
        custom_business_info: customBusinessInfo,
        use_mock: false,
      });

      setSessionId(response.session_id);
      setApiStatus("connected");
      await streamAssistantResponse(response);
    } catch {
      const fallbackResponse = makeOfflineResponse(profile, cleanText, sessionId, customBusinessInfo);
      setSessionId(fallbackResponse.session_id);
      setApiStatus("offline");
      await streamAssistantResponse(fallbackResponse);
    } finally {
      setIsResponding(false);
    }
  }

  async function handleReset() {
    if (sessionId && apiStatus === "connected") {
      try {
        await resetSession(sessionId);
      } catch {
        setApiStatus("offline");
      }
    }

    setSessionId(null);
    setLastResponse(null);
    setMessages(profile ? [makeWelcome(profile)] : []);
  }

  function handleExport() {
    const payload = {
      exported_at: new Date().toISOString(),
      business: profile,
      session_id: sessionId,
      messages,
    };

    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `${profile?.business_id ?? "localbiz"}-conversation.json`;
    link.click();
    URL.revokeObjectURL(url);
  }

  if (isAppBooting) {
    return <InitialLoadingScreen apiStatus={apiStatus} />;
  }

  return (
    <main
      className="app-frame"
      style={{
        "--color-primary": theme.primary,
        "--color-accent": theme.accent,
        "--color-ink": theme.ink,
        "--color-muted": theme.muted,
        "--color-background": theme.background,
        "--color-panel": theme.panel,
        "--color-soft": theme.soft,
      }}
    >
      <AnnouncementBar />
      <Navbar />
      <HeroSection />

      <IndustryTabs businesses={businesses} onChange={setSelectedBusinessId} selectedBusinessId={selectedBusinessId} />

      <section className="demo-section" id="demo">
        <div className="demo-shell">
          <div className="demo-main">
            <ChatPanel
              apiStatus={apiStatus}
              cta={lastResponse?.cta ?? profile?.call_to_action}
              disabled={isResponding}
              draft={draft}
              messages={messages}
              onDraftChange={setDraft}
              onSend={sendMessage}
              onSuggestedQuestion={sendMessage}
              profile={profile}
              suggestions={suggestions}
            />
          </div>

          <aside className="demo-side">
            <ValuePanel profile={profile} />
            <ControlPanel
              apiStatus={apiStatus}
              customBusinessInfo={customBusinessInfo}
              language={language}
              onExport={handleExport}
              onCustomBusinessInfoChange={setCustomBusinessInfo}
              onLanguageChange={setLanguage}
              onReset={handleReset}
              onThemeChange={setThemeKey}
              onToneChange={setTone}
              themeKey={themeKey}
              tone={tone}
            />
          </aside>
        </div>
      </section>
      <PortfolioShowcase profile={profile} apiStatus={apiStatus} themeKey={themeKey} />
      <FeatureStrip />
      <SetupFlow />
      <ThemePlaygroundSection themeKey={themeKey} onThemeChange={setThemeKey} />
      <FAQSection />
      <FinalCTA />
      <Footer />
      <FloatingChatButton />
    </main>
  );
}
