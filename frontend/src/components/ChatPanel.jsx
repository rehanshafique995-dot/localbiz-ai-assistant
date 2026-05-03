import { useEffect, useRef } from "react";
import { Bot, Clock, MapPin, Send, Sparkles, WalletCards } from "lucide-react";
import MessageBubble from "./MessageBubble";
import SuggestedQuestions from "./SuggestedQuestions";

function ctaHref(cta, profile) {
  const value = String(cta?.value ?? "").trim();

  const urlMatch = value.match(/https?:\/\/\S+/i);
  if (urlMatch) return urlMatch[0];

  const emailMatch = value.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i);
  if (emailMatch) return `mailto:${emailMatch[0]}`;

  const phoneSource = profile?.contact?.whatsapp || profile?.contact?.phone || value;
  const phone = String(phoneSource ?? "").replace(/[^\d+]/g, "");

  return phone ? `tel:${phone}` : null;
}

function getInitial(profile) {
  return profile?.business_name?.slice(0, 1)?.toUpperCase() ?? "L";
}

function StarterPromptCard({ onSelect, disabled }) {
  const prompts = [
    {
      icon: Sparkles,
      label: "Services",
      question: "What services are available?",
    },
    {
      icon: WalletCards,
      label: "Pricing",
      question: "What are the pricing details?",
    },
    {
      icon: Clock,
      label: "Timings",
      question: "What are your opening hours?",
    },
    {
      icon: MapPin,
      label: "Location",
      question: "Where are you located?",
    },
  ];

  return (
    <div className="starter-card" aria-label="Starter questions">
      <div>
        <p className="section-kicker">Try a customer question</p>
        <h2>Ask the assistant about common business FAQs</h2>
      </div>

      <div className="starter-card__grid">
        {prompts.map((prompt) => {
          const Icon = prompt.icon;

          return (
            <button
              disabled={disabled}
              key={prompt.label}
              onClick={() => onSelect(prompt.question)}
              type="button"
            >
              <span aria-hidden="true">
                <Icon size={16} />
              </span>
              <strong>{prompt.label}</strong>
              <small>{prompt.question}</small>
            </button>
          );
        })}
      </div>

      <div className="starter-card__capabilities" aria-label="Assistant capabilities">
        <span>Services</span>
        <span>Pricing</span>
        <span>Timings</span>
        <span>Booking</span>
      </div>
    </div>
  );
}

export default function ChatPanel({
  apiStatus,
  cta,
  disabled,
  draft,
  messages,
  onDraftChange,
  onSend,
  onSuggestedQuestion,
  profile,
  suggestions,
}) {
  function handleSubmit(event) {
    event.preventDefault();
    onSend(draft);
  }

  const messageListRef = useRef(null);
  const bottomRef = useRef(null);
  const href = ctaHref(cta, profile);
  const hasMessages = Array.isArray(messages) && messages.length > 0;
  const lastMessage = hasMessages ? messages[messages.length - 1] : null;
  const shouldShowStarterCard = hasMessages && messages.length <= 1;
  const isOnline = apiStatus === "connected";
  const statusText = apiStatus === "checking" ? "Checking API" : isOnline ? "Online" : "Offline fallback";

  useEffect(() => {
    const messageList = messageListRef.current;
    if (!messageList) return undefined;

    const frameId = requestAnimationFrame(() => {
      messageList.scrollTop = messageList.scrollHeight;
    });

    return () => cancelAnimationFrame(frameId);
  }, [messages.length, lastMessage?.content, disabled]);

  return (
    <section className="chat-shell" aria-label="Chatbot demo">
      <div className="chat-header">
        <div className="chat-header__identity">
          <span className="chat-header__avatar" aria-hidden="true">
            {profile ? getInitial(profile) : <Bot size={18} />}
          </span>

          <div>
            <p className="eyebrow">LocalBiz AI Assistant</p>
            <h1>{profile?.business_name ?? "Business FAQ Chatbot"}</h1>
            <span className="chat-header__status">
              <span className={`online-dot ${isOnline ? "is-online" : "is-offline"}`} aria-hidden="true" />
              {statusText}
            </span>
          </div>
        </div>

        {cta?.label && href && (
          <a className="cta-button" href={href}>
            <Sparkles size={16} aria-hidden="true" />
            {cta.label}
          </a>
        )}
      </div>

      <div className="message-list" ref={messageListRef}>
        {!hasMessages && (
          <div className="chat-empty">
            <span className="chat-empty__icon" aria-hidden="true">
              <Bot size={22} />
            </span>
            <h2>Ready to demo</h2>
            <p>Ask about services, pricing, timings, location, contact details, or booking.</p>
            {!isOnline && apiStatus !== "checking" && (
              <small>Backend is offline, so the browser fallback responder is active.</small>
            )}
          </div>
        )}

        {messages.map((message) => (
          <MessageBubble key={message.id} message={message} />
        ))}

        {shouldShowStarterCard && <StarterPromptCard onSelect={onSuggestedQuestion} disabled={disabled} />}

        {disabled && (
          <div className="typing-indicator" aria-label="Assistant is responding">
            <span />
            <span />
            <span />
          </div>
        )}

        <div className="message-list__bottom" ref={bottomRef} aria-hidden="true" />
      </div>

      <SuggestedQuestions questions={suggestions} onSelect={onSuggestedQuestion} disabled={disabled} />

      <form className="composer" onSubmit={handleSubmit}>
        <input
          aria-label="Customer question"
          disabled={disabled}
          onChange={(event) => onDraftChange(event.target.value)}
          placeholder={`Ask ${profile?.business_name ?? "the business"}...`}
          value={draft}
        />

        <button disabled={disabled || !draft.trim()} type="submit">
          <Send size={18} aria-hidden="true" />
          <span>Send</span>
        </button>
      </form>
    </section>
  );
}
