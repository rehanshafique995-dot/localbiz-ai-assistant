import { Bot, User } from "lucide-react";

const sourceLabels = {
  business_profile: "Business Profile",
  business_notes: "Business Notes",
  business_profile_and_notes: "Profile + Notes",
  fallback: "Fallback",
  llm: "LLM",
};

function formatConfidence(confidence) {
  return confidence ? confidence.toUpperCase() : "";
}

function formatSource(sourceType) {
  if (!sourceType) return "";
  return sourceLabels[sourceType] ?? sourceType.replaceAll("_", " ");
}

function renderContent(content = "") {
  const pattern = /(https?:\/\/[^\s.]+(?:\.[^\s.]+)*|[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,})/gi;
  const parts = String(content).split(pattern);

  return parts.map((part, index) => {
    if (/^https?:\/\//i.test(part)) {
      return (
        <a href={part} key={`${part}-${index}`} rel="noreferrer" target="_blank">
          {part}
        </a>
      );
    }

    if (/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(part)) {
      return (
        <a href={`mailto:${part}`} key={`${part}-${index}`}>
          {part}
        </a>
      );
    }

    return part;
  });
}

function MetadataPills({ meta }) {
  if (!meta?.confidence && !meta?.intent && !meta?.source_type) {
    return null;
  }

  return (
    <div className="message-meta-list" aria-label="Response metadata">
      {meta.intent && <span>{meta.intent}</span>}
      {meta.confidence && <span>{formatConfidence(meta.confidence)}</span>}
      {meta.source_type && <span>{formatSource(meta.source_type)}</span>}
    </div>
  );
}

export default function MessageBubble({ message }) {
  const isAssistant = message.role === "assistant";
  const Icon = isAssistant ? Bot : User;
  const content = message.content || (isAssistant ? "Thinking..." : "");

  return (
    <article className={`message ${isAssistant ? "message--assistant" : "message--user"}`}>
      <div className="message__icon" aria-hidden="true">
        <Icon size={16} />
      </div>

      <div className="message__body">
        <p>{renderContent(content)}</p>
        {isAssistant && <MetadataPills meta={message.meta} />}
      </div>
    </article>
  );
}