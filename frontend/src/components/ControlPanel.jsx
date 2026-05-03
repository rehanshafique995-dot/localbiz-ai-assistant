import { Download, Languages, Palette, RotateCcw, SlidersHorizontal } from "lucide-react";
import { languageOptions, themePresets, toneOptions } from "../data/themePresets";

function formatStatus(apiStatus) {
  if (apiStatus === "connected") return "Online";
  if (apiStatus === "checking") return "Checking";
  return "Offline";
}

export default function ControlPanel({
  apiStatus,
  customBusinessInfo,
  language,
  onExport,
  onCustomBusinessInfoChange,
  onLanguageChange,
  onReset,
  onThemeChange,
  onToneChange,
  themeKey,
  tone,
}) {
  const noteLength = customBusinessInfo?.length ?? 0;

  return (
    <section className="panel controls" aria-label="Demo configuration">
      <div className="section-heading controls-heading">
        <div className="section-heading__title">
          <span className="section-heading__icon" aria-hidden="true">
            <SlidersHorizontal size={18} />
          </span>
          <div>
            <p className="section-kicker">Demo controls</p>
            <h2>Business Configuration</h2>
          </div>
        </div>

        <span
          className={`status-pill ${
            apiStatus === "connected" ? "is-online" : apiStatus === "checking" ? "is-checking" : "is-offline"
          }`}
        >
          {formatStatus(apiStatus)}
        </span>
      </div>

      <p className="control-intro">
        Tune how the assistant behaves for this demo. These controls are built for portfolio presentation and client
        walkthroughs.
      </p>

      <div className="control-grid">
        <label className="field">
          <span>
            <Languages size={15} aria-hidden="true" />
            Language
          </span>
          <select value={language} onChange={(event) => onLanguageChange(event.target.value)}>
            {languageOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
          {language !== "English" && (
            <small className="helper-note">Full multilingual responses will be added in a later push.</small>
          )}
        </label>

        <label className="field">
          <span>Tone</span>
          <select value={tone} onChange={(event) => onToneChange(event.target.value)}>
            {toneOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="theme-group theme-picker">
        <span className="field-title">
          <Palette size={15} aria-hidden="true" />
          Theme Playground
        </span>

        <div className="theme-card-grid">
          {Object.entries(themePresets).map(([key, theme]) => (
            <button
              aria-label={`Use ${theme.label} theme`}
              className={`theme-card ${key === themeKey ? "is-active" : ""}`}
              key={key}
              onClick={() => onThemeChange(key)}
              type="button"
            >
              <span className="theme-card__swatches" aria-hidden="true">
                <span style={{ background: theme.primary }} />
                <span style={{ background: theme.accent }} />
                <span style={{ background: theme.soft }} />
              </span>
              <span className="theme-card__name">{theme.label}</span>
            </button>
          ))}
        </div>
      </div>

      <label className="field notes-field">
        <span>Business Notes</span>
        <textarea
          maxLength={600}
          onChange={(event) => onCustomBusinessInfoChange(event.target.value)}
          placeholder="Today only: free consultation for first-time customers."
          rows={4}
          value={customBusinessInfo}
        />
        <small className="helper-note notes-count">{noteLength}/600 characters</small>
      </label>

      <div className="control-actions">
        <button className="secondary-button" onClick={onReset} type="button">
          <RotateCcw size={16} aria-hidden="true" />
          Reset Demo
        </button>
        <button className="secondary-button" onClick={onExport} type="button">
          <Download size={16} aria-hidden="true" />
          Export Chat
        </button>
      </div>
    </section>
  );
}