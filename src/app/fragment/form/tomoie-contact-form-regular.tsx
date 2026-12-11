"use client";

import { useState, type FormEvent } from "react";
import { useLanguage } from "@/app/language-system";
import {
  getBackgroundStyle,
  getLocalizedText,
  type FragmentProps,
  type LocalizedText,
  type PageStructureEntry
} from "@/app/router";

interface ContactFormLabels {
  firstName: LocalizedText;
  lastName: LocalizedText;
  subject: LocalizedText;
  message: LocalizedText;
  submit: LocalizedText;
  successMessage: LocalizedText;
}

interface SubjectOption {
  /** Stable, non-localized value submitted with the form — the label is what changes per language. */
  key: string;
  label: LocalizedText;
}

interface TomoieContactFormRegularData extends PageStructureEntry {
  labels: ContactFormLabels;
  subjectOptions: SubjectOption[];
}

/**
 * Renders the TomoieContactFormRegular component: a lightweight contact form (first/last name,
 * subject select, message, submit). No backend is wired up yet — submitting just confirms receipt
 * client-side; hooking it up to a real endpoint (email API, serverless function, etc.) is a
 * separate step.
 */
export default function TomoieContactFormRegular({ data }: FragmentProps<TomoieContactFormRegularData>) {
  const { language } = useLanguage();
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitted(true);
  };

  if (isSubmitted) {
    return (
      <div className="tomoie-contact-form-regular" style={getBackgroundStyle(data)}>
        <p className="tomoie-contact-form-regular-success">{getLocalizedText(data.labels.successMessage, language)}</p>
      </div>
    );
  }

  return (
    <form className="tomoie-contact-form-regular" style={getBackgroundStyle(data)} onSubmit={handleSubmit}>
      <div className="tomoie-contact-form-regular-row">
        <label>
          {getLocalizedText(data.labels.firstName, language)}
          <input type="text" name="firstName" autoComplete="given-name" required />
        </label>
        <label>
          {getLocalizedText(data.labels.lastName, language)}
          <input type="text" name="lastName" autoComplete="family-name" required />
        </label>
      </div>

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

      <label>
        {getLocalizedText(data.labels.message, language)}
        <textarea name="message" required />
      </label>

      <button type="submit" className="tomoie-cta-button">
        {getLocalizedText(data.labels.submit, language)}
      </button>
    </form>
  );
}
