"use client";

import { useState, type FormEvent } from "react";
import { useLanguage } from "@/app/language-system";
import TomoieCalendarBooking, { type TomoieCalendarBookingData } from "@/app/fragment/calendar/tomoie-calendar-booking";
import TomoiePopupConfirmation from "@/app/fragment/popup/tomoie-popup-confirmation";
import {
  getBackgroundStyle,
  getLocalizedText,
  type FragmentProps,
  type LocalizedText,
  type PageStructureEntry,
  withBasePath
} from "@/app/router";

interface SelectOption {
  key: string;
  label: LocalizedText;
}

interface VideoToolOption {
  key: string;
  label: LocalizedText;
  /** FontAwesome class rendering that tool's logo. */
  icon: string;
}

interface ContactFormCompleteLabels {
  lastName: LocalizedText;
  firstName: LocalizedText;
  email: LocalizedText;
  phone: LocalizedText;
  sector: LocalizedText;
  subject: LocalizedText;
  videoCall: LocalizedText;
  message: LocalizedText;
  videoTool: LocalizedText;
  submit: LocalizedText;
  submitting: LocalizedText;
  errorMessage: LocalizedText;
  confirmationTitle: LocalizedText;
  confirmationMessage: LocalizedText;
  confirmationClose: LocalizedText;
}

interface TomoieContactFormCompleteData extends PageStructureEntry {
  title: LocalizedText;
  description: LocalizedText;
  labels: ContactFormCompleteLabels;
  sectorOptions: SelectOption[];
  subjectOptions: SelectOption[];
  videoTools: VideoToolOption[];
  /** Its single child is the tomoie-calendar-booking entry — rendered directly (not through the
   * generic registry) because it needs live state from this form: enabled by the video-call
   * checkbox, and reporting the chosen slot back up on selection. */
  children?: PageStructureEntry[];
}

/** Where the submission is posted — a small PHP script deployed alongside the static export
 * (see public/contact.php) since the site itself has no server to run code on. */
const CONTACT_ENDPOINT = "/contact.php";

/**
 * Renders the TomoieContactFormComplete component: intro text, the full contact form (identity,
 * industry, subject, message), a checkbox to request a video call — which enables the nested
 * calendar booking fragment below it — a video-call tool choice, and a submit button. On success,
 * shows TomoiePopupConfirmation; the actual persistence (writing a .txt file per submission,
 * until a real email pipeline exists) happens server-side in contact.php.
 */
export default function TomoieContactFormComplete({ data }: FragmentProps<TomoieContactFormCompleteData>) {
  const { language } = useLanguage();
  const [wantsVideoCall, setWantsVideoCall] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [videoTool, setVideoTool] = useState(data.videoTools[0]?.key ?? "");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(false);
  const [isConfirmed, setIsConfirmed] = useState(false);

  const calendarEntry = data.children?.[0] as TomoieCalendarBookingData | undefined;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitError(false);
    setIsSubmitting(true);

    const form = event.currentTarget;
    const formData = new FormData(form);
    const payload = {
      lastName: String(formData.get("lastName") ?? ""),
      firstName: String(formData.get("firstName") ?? ""),
      email: String(formData.get("email") ?? ""),
      phone: String(formData.get("phone") ?? ""),
      sector: String(formData.get("sector") ?? ""),
      subject: String(formData.get("subject") ?? ""),
      message: String(formData.get("message") ?? ""),
      wantsVideoCall,
      videoTool: wantsVideoCall ? videoTool : null,
      appointment: wantsVideoCall ? selectedSlot : null,
      language
    };

    try {
      const response = await fetch(withBasePath(CONTACT_ENDPOINT), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (!response.ok) throw new Error("request_failed");

      form.reset();
      setWantsVideoCall(false);
      setSelectedSlot(null);
      setIsConfirmed(true);
    } catch {
      setSubmitError(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="tomoie-contact-form-complete" style={getBackgroundStyle(data)}>
      <div className="tomoie-contact-form-complete-inner">
        <h2>{getLocalizedText(data.title, language)}</h2>
        <p className="tomoie-contact-form-complete-intro">{getLocalizedText(data.description, language)}</p>

        <form onSubmit={handleSubmit}>
          <div className="tomoie-contact-form-complete-row">
            <label>
              {getLocalizedText(data.labels.lastName, language)}
              <input type="text" name="lastName" autoComplete="family-name" required />
            </label>
            <label>
              {getLocalizedText(data.labels.firstName, language)}
              <input type="text" name="firstName" autoComplete="given-name" required />
            </label>
          </div>

          <div className="tomoie-contact-form-complete-row">
            <label>
              {getLocalizedText(data.labels.email, language)}
              <input type="email" name="email" autoComplete="email" required />
            </label>
            <label>
              {getLocalizedText(data.labels.phone, language)}
              <input type="tel" name="phone" autoComplete="tel" required />
            </label>
          </div>

          <div className="tomoie-contact-form-complete-row">
            <label>
              {getLocalizedText(data.labels.sector, language)}
              <select name="sector" defaultValue="" required>
                <option value="" disabled>
                  {getLocalizedText(data.labels.sector, language)}
                </option>
                {data.sectorOptions.map((option) => (
                  <option key={option.key} value={option.key}>
                    {getLocalizedText(option.label, language)}
                  </option>
                ))}
              </select>
            </label>
            <label>
              {getLocalizedText(data.labels.subject, language)}
              <select name="subject" defaultValue="" required>
                <option value="" disabled>
                  {getLocalizedText(data.labels.subject, language)}
                </option>
                {data.subjectOptions.map((option) => (
                  <option key={option.key} value={option.key}>
                    {getLocalizedText(option.label, language)}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="tomoie-contact-form-complete-checkbox">
            <input
              type="checkbox"
              checked={wantsVideoCall}
              onChange={(event) => {
                setWantsVideoCall(event.target.checked);
                if (!event.target.checked) setSelectedSlot(null);
              }}
            />
            <span>{getLocalizedText(data.labels.videoCall, language)}</span>
          </label>

          <label>
            {getLocalizedText(data.labels.message, language)}
            <textarea name="message" required />
          </label>

          {calendarEntry ? (
            <TomoieCalendarBooking data={calendarEntry} enabled={wantsVideoCall} onSelectSlot={setSelectedSlot} />
          ) : null}

          <div className={`tomoie-contact-form-complete-video-tools${wantsVideoCall ? "" : " is-disabled"}`}>
            <span className="tomoie-contact-form-complete-video-tools-label">
              {getLocalizedText(data.labels.videoTool, language)}
            </span>
            <div className="tomoie-contact-form-complete-video-tools-options">
              {data.videoTools.map((tool) => (
                <label key={tool.key} className={videoTool === tool.key ? "is-active" : ""}>
                  <input
                    type="radio"
                    name="videoTool"
                    value={tool.key}
                    checked={videoTool === tool.key}
                    disabled={!wantsVideoCall}
                    onChange={() => setVideoTool(tool.key)}
                  />
                  <i className={tool.icon} aria-hidden="true" />
                  <span>{getLocalizedText(tool.label, language)}</span>
                </label>
              ))}
            </div>
          </div>

          {submitError ? (
            <p className="tomoie-contact-form-complete-error">{getLocalizedText(data.labels.errorMessage, language)}</p>
          ) : null}

          <button type="submit" className="tomoie-cta-button" disabled={isSubmitting}>
            {isSubmitting ? getLocalizedText(data.labels.submitting, language) : getLocalizedText(data.labels.submit, language)}
          </button>
        </form>
      </div>

      <TomoiePopupConfirmation
        isOpen={isConfirmed}
        onClose={() => setIsConfirmed(false)}
        title={getLocalizedText(data.labels.confirmationTitle, language)}
        message={getLocalizedText(data.labels.confirmationMessage, language)}
        closeLabel={getLocalizedText(data.labels.confirmationClose, language)}
      />
    </section>
  );
}
