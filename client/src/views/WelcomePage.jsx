import React, { useState } from "react";
import "./welcome.css";

const FEATURES = [
  {
    id: "triage",
    title: "Smart Symptom Triage",
    summary: "Quickly log symptoms like fever or headache and categorize severity levels.",
    details:
      "AuraPulse OS walks you through guided triage steps (Mild, Moderate, Severe) so you can track how symptoms evolve over time before seeing a doctor."
  },
  {
    id: "tracking",
    title: "Health Telemetry & Logs",
    summary: "Keep your daily vitals, mood, and check-ins organized in one dashboard.",
    details:
      "Designed to support structured health logs and future wearable/fitness band syncing, giving you a clean timeline of your wellness data."
  },
  {
    id: "privacy",
    title: "Account & Local Demo Mode",
    summary: "Create an account or log in seamlessly with clear validation.",
    details:
      "In the current demo build, account sessions are handled safely in your browser while the backend connects to your cloud database."
  }
];

export default function WelcomePage({ onStart }) {
  const [activeFeature, setActiveFeature] = useState(FEATURES[0].id);
  const currentFeature = FEATURES.find((f) => f.id === activeFeature);

  return (
    <div className="page-shell">
      <header className="top-nav">
        <div className="brand">
          <span className="brand-dot" />
          <span>AuraPulse OS</span>
        </div>
        <div className="nav-actions">
          <button className="btn-ghost" onClick={onStart}>
            Log in
          </button>
          <button className="btn-primary" onClick={onStart}>
            Create account
          </button>
        </div>
      </header>

      <main className="welcome-main">
        <section className="hero-card">
          <span className="pill-badge">Personal Health & Triage Workspace</span>
          <h1>Welcome to AuraPulse OS</h1>
          <p className="hero-subtitle">
            A calm, organized space to track symptoms, review triage severity,
            and manage your wellness check-ins without jumping straight into a
            blank login screen.
          </p>
          <div className="hero-cta">
            <button className="btn-primary" onClick={onStart}>
              Get started
            </button>
            <button className="btn-secondary" onClick={onStart}>
              I already have an account
            </button>
          </div>
        </section>

        <section className="interactive-info">
          <h2>Explore what this site does</h2>
          <div className="feature-tabs">
            {FEATURES.map((feature) => (
              <button
                key={feature.id}
                className={`feature-card ${
                  activeFeature === feature.id ? "active" : ""
                }`}
                onClick={() => setActiveFeature(feature.id)}
              >
                <h3>{feature.title}</h3>
                <p>{feature.summary}</p>
              </button>
            ))}
          </div>

          {currentFeature && (
            <div className="feature-detail-panel">
              <strong>{currentFeature.title}:</strong>{" "}
              <span>{currentFeature.details}</span>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}