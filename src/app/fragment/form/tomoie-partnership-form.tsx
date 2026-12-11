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

interface PartnershipFormLabels {
  lastName: LocalizedText;
  firstName: LocalizedText;
  email: LocalizedText;
  phone: LocalizedText;
  companyName: LocalizedText;
  registrationNumber: LocalizedText;
  country: LocalizedText;
  postalAddress: LocalizedText;
  companySize: LocalizedText;
  sector: LocalizedText;
  presentation: LocalizedText;
  presentationHint: LocalizedText;
  videoTool: LocalizedText;
  submit: LocalizedText;
  submitting: LocalizedText;
  errorMessage: LocalizedText;
  validationError: LocalizedText;
  confirmationTitle: LocalizedText;
  confirmationMessage: LocalizedText;
  confirmationClose: LocalizedText;
}

interface TomoiePartnershipFormData extends PageStructureEntry {
  title: LocalizedText;
  description: LocalizedText;
  labels: PartnershipFormLabels;
  companySizeOptions: SelectOption[];
  sectorOptions: SelectOption[];
  videoTools: VideoToolOption[];
  /** Its single child is the tomoie-calendar-booking entry — rendered directly (not through the
   * generic registry) since, unlike the regular contact form, the slot here is mandatory: no
   * checkbox gates it, it's always enabled. */
  children?: PageStructureEntry[];
}

const MIN_PRESENTATION_LENGTH = 200;

/** Where the submission is posted — a small PHP script deployed alongside the static export. */
const PARTNERSHIP_ENDPOINT = "/partnership.php";

/**
 * Renders the TomoiePartnershipForm component: a partnership application form — identity, company
 * details (name, registration number, country, address, size, industry), a mandatory 200-character
 * minimum presentation, a mandatory video-call slot (the calendar is always enabled here, unlike
 * the regular contact form's checkbox-gated one) and a video-call tool choice. On success, shows
 * TomoiePopupConfirmation; persistence (a .txt file per application) happens server-side in
 * partnership.php.
 */
export default function TomoiePartnershipForm({ data }: FragmentProps<TomoiePartnershipFormData>) {
  const { language } = useLanguage();
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [presentationLength, setPresentationLength] = useState(0);
  const [videoTool, setVideoTool] = useState(data.videoTools[0]?.key ?? "");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(false);
  const [validationError, setValidationError] = useState(false);
  const [isConfirmed, setIsConfirmed] = useState(false);

  const calendarEntry = data.children?.[0] as TomoieCalendarBookingData | undefined;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitError(false);

    if (!selectedSlot || presentationLength < MIN_PRESENTATION_LENGTH) {
      setValidationError(true);
      return;
    }
    setValidationError(false);
    setIsSubmitting(true);

    const form = event.currentTarget;
    const formData = new FormData(form);
    const payload = {
      lastName: String(formData.get("lastName") ?? ""),
      firstName: String(formData.get("firstName") ?? ""),
      email: String(formData.get("email") ?? ""),
      phone: String(formData.get("phone") ?? ""),
      companyName: String(formData.get("companyName") ?? ""),
      registrationNumber: String(formData.get("registrationNumber") ?? ""),
      country: String(formData.get("country") ?? ""),
      postalAddress: String(formData.get("postalAddress") ?? ""),
      companySize: String(formData.get("companySize") ?? ""),
      sector: String(formData.get("sector") ?? ""),
      presentation: String(formData.get("presentation") ?? ""),
      videoTool,
      appointment: selectedSlot,
      language
    };

    try {
      const response = await fetch(withBasePath(PARTNERSHIP_ENDPOINT), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (!response.ok) throw new Error("request_failed");

      form.reset();
      setSelectedSlot(null);
      setPresentationLength(0);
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
              {getLocalizedText(data.labels.companyName, language)}
              <input type="text" name="companyName" autoComplete="organization" required />
            </label>
            <label>
              {getLocalizedText(data.labels.registrationNumber, language)}
              <input type="text" name="registrationNumber" required />
            </label>
          </div>

          <div className="tomoie-contact-form-complete-row">
            <label>
              {getLocalizedText(data.labels.country, language)}
              <input type="text" name="country" autoComplete="country-name" required />
            </label>
            <label>
              {getLocalizedText(data.labels.companySize, language)}
              <select name="companySize" defaultValue="" required>
                <option value="" disabled>
                  {getLocalizedText(data.labels.companySize, language)}
                </option>
                {data.companySizeOptions.map((option) => (
                  <option key={option.key} value={option.key}>
                    {getLocalizedText(option.label, language)}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label>
            {getLocalizedText(data.labels.postalAddress, language)}
            <textarea name="postalAddress" autoComplete="street-address" required />
          </label>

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
            {getLocalizedText(data.labels.presentation, language)}
            <textarea
              name="presentation"
              minLength={MIN_PRESENTATION_LENGTH}
              required
              className="tomoie-contact-form-complete-textarea-large"
              onChange={(event) => setPresentationLength(event.target.value.trim().length)}
            />
            <span
              className={`tomoie-partnership-form-counter${presentationLength >= MIN_PRESENTATION_LENGTH ? " is-valid" : ""}`}
            >
              {getLocalizedText(data.labels.presentationHint, language)} ({presentationLength}/{MIN_PRESENTATION_LENGTH})
            </span>
          </label>

          {calendarEntry ? <TomoieCalendarBooking data={calendarEntry} enabled onSelectSlot={setSelectedSlot} /> : null}

          <div className="tomoie-contact-form-complete-video-tools">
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
                    onChange={() => setVideoTool(tool.key)}
                  />
                  <i className={tool.icon} aria-hidden="true" />
                  <span>{getLocalizedText(tool.label, language)}</span>
                </label>
              ))}
            </div>
          </div>

          {validationError ? (
            <p className="tomoie-contact-form-complete-error">{getLocalizedText(data.labels.validationError, language)}</p>
          ) : null}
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
