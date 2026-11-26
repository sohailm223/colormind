"use client";

export default function PrivacyChoicesLink({ className = "" }) {
  const openPrivacyChoices = () => {
    window.googlefc = window.googlefc || {};
    window.googlefc.callbackQueue = window.googlefc.callbackQueue || [];
    window.googlefc.callbackQueue.push({
      CONSENT_API_READY: () => window.googlefc.showRevocationMessage(),
    });
  };

  return (
    <button type="button" onClick={openPrivacyChoices} className={className}>
      Privacy choices
    </button>
  );
}
