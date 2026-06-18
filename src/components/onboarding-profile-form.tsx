"use client";

import type { FormEvent, FocusEvent, ReactNode } from "react";
import { useEffect, useMemo, useState } from "react";

type OnboardingProfileFormProps = {
  userId: string;
};

type FieldName =
  | "school"
  | "degree"
  | "grade"
  | "major"
  | "graduationYear"
  | "targetIndustries"
  | "targetCities"
  | "skills"
  | "password"
  | "confirmPassword";

type FormValues = Record<FieldName, string>;
type FormErrors = Partial<Record<FieldName, string>>;

const copy = {
  school: "\u5b66\u6821",
  degree: "\u5b66\u5386",
  grade: "\u5e74\u7ea7",
  major: "\u4e13\u4e1a",
  graduationYear: "\u76ee\u6807\u6bd5\u4e1a\u5e74\u4efd",
  targetIndustries: "\u610f\u5411\u884c\u4e1a",
  targetCities: "\u610f\u5411\u57ce\u5e02",
  skills: "\u6280\u80fd\u6807\u7b7e",
  identityType: "\u5f53\u524d\u8eab\u4efd",
  workYears: "\u5de5\u4f5c\u5e74\u9650",
  expectedSalaryRange: "\u671f\u671b\u85aa\u8d44\u8303\u56f4",
  availableStartDate: "\u53ef\u5230\u5c97\u65e5\u671f",
  targetRecruitmentTypes: "\u76ee\u6807\u62db\u8058\u7c7b\u578b",
  preferredWorkModes: "\u504f\u597d\u5de5\u4f5c\u65b9\u5f0f",
  password: "\u5bc6\u7801",
  confirmPassword: "\u786e\u8ba4\u5bc6\u7801",
  profileSection: "\u57fa\u7840\u753b\u50cf",
  preferenceSection: "\u6c42\u804c\u504f\u597d",
  passwordSection: "\u8bbe\u7f6e\u5bc6\u7801",
  bachelor: "\u672c\u79d1",
  master: "\u7855\u58eb",
  doctor: "\u535a\u58eb",
  freshman: "\u5927\u4e00",
  sophomore: "\u5927\u4e8c",
  junior: "\u5927\u4e09",
  senior: "\u5927\u56db",
  gradOne: "\u7814\u4e00",
  gradTwo: "\u7814\u4e8c",
  gradThree: "\u7814\u4e09",
  schoolPlaceholder: "\u4f8b\u5982\uff1a\u6e05\u534e\u5927\u5b66",
  majorPlaceholder: "\u4f8b\u5982\uff1a\u8f6f\u4ef6\u5de5\u7a0b",
  yearPlaceholder: "\u4f8b\u5982\uff1a2027",
  industriesPlaceholder: "\u591a\u4e2a\u7528\u9017\u53f7\u5206\u9694\uff0c\u4f8b\u5982\uff1a\u4e92\u8054\u7f51/\u8f6f\u4ef6, \u91d1\u878d/\u94f6\u884c",
  citiesPlaceholder: "\u591a\u4e2a\u7528\u9017\u53f7\u5206\u9694\uff0c\u4f8b\u5982\uff1a\u4e0a\u6d77, \u6df1\u5733",
  skillsPlaceholder: "\u591a\u4e2a\u7528\u9017\u53f7\u5206\u9694\uff0c\u4f8b\u5982\uff1aJava, React, SQL",
  workYearsPlaceholder: "\u793e\u62db/\u65b0\u4eba\u586b\u5199\uff0c\u4f8b\u5982\uff1a2",
  expectedSalaryPlaceholder: "\u4f8b\u5982\uff1a20k-30k\u3001\u9762\u8bae",
  student: "\u5728\u6821\u751f",
  freshGraduate: "\u5e94\u5c4a\u751f",
  intern: "\u5b9e\u4e60\u751f",
  juniorProfessional: "0-3 \u5e74\u804c\u573a\u65b0\u4eba",
  campus: "\u6821\u62db",
  autumn: "\u79cb\u62db",
  spring: "\u6625\u62db",
  internship: "\u5b9e\u4e60",
  social: "\u793e\u62db",
  referral: "\u5185\u63a8",
  fullTime: "\u5168\u804c",
  remote: "\u8fdc\u7a0b",
  hybrid: "\u6df7\u5408\u529e\u516c",
  onsite: "\u73b0\u573a\u529e\u516c",
  passwordNote: "\u9996\u6b21\u9a8c\u8bc1\u7801\u767b\u5f55\u5df2\u7ecf\u521b\u5efa\u8d26\u53f7\u3002\u8bbe\u7f6e\u5bc6\u7801\u540e\uff0c\u4e4b\u540e\u53ef\u4ee5\u4f7f\u7528\u9a8c\u8bc1\u7801\u6216\u5bc6\u7801\u767b\u5f55\u3002",
  passwordPlaceholder: "\u81f3\u5c11 8 \u4f4d\uff0c\u5305\u542b\u5b57\u6bcd\u548c\u6570\u5b57\uff0c\u4f8b\u5982\uff1aStudent2026",
  confirmPasswordPlaceholder: "\u518d\u6b21\u8f93\u5165\u540c\u4e00\u4e2a\u5bc6\u7801",
  submit: "\u4fdd\u5b58\u753b\u50cf\uff0c\u8fdb\u5165\u5e73\u53f0",
  submitHintPrefix: "\u8bf7\u5148\u4fee\u6b63\uff1a",
  schoolError: "\u5b66\u6821\u8bf7\u586b\u5199\u771f\u5b9e\u540d\u79f0\uff0c\u4f8b\u5982\uff1a\u6e05\u534e\u5927\u5b66",
  schoolRequired: "\u5b66\u6821\u4e0d\u80fd\u4e3a\u7a7a\uff0c\u4f8b\u5982\uff1a\u6e05\u534e\u5927\u5b66",
  majorError: "\u4e13\u4e1a\u8bf7\u586b\u5199\u4e13\u4e1a\u540d\u79f0\uff0c\u4f8b\u5982\uff1a\u8f6f\u4ef6\u5de5\u7a0b",
  majorRequired: "\u4e13\u4e1a\u4e0d\u80fd\u4e3a\u7a7a\uff0c\u4f8b\u5982\uff1a\u8f6f\u4ef6\u5de5\u7a0b",
  yearError: "\u8bf7\u586b\u5199 4 \u4f4d\u6bd5\u4e1a\u5e74\u4efd\uff0c\u4f8b\u5982\uff1a2027",
  industriesError: "\u8bf7\u586b\u5199\u5177\u4f53\u884c\u4e1a\uff0c\u5e76\u7528\u9017\u53f7\u5206\u9694\uff0c\u4f8b\u5982\uff1a\u4e92\u8054\u7f51/\u8f6f\u4ef6, \u91d1\u878d/\u94f6\u884c",
  citiesError: "\u8bf7\u586b\u5199\u5177\u4f53\u57ce\u5e02\uff0c\u5e76\u7528\u9017\u53f7\u5206\u9694\uff0c\u4f8b\u5982\uff1a\u4e0a\u6d77, \u6df1\u5733",
  skillsError: "\u8bf7\u586b\u5199\u5177\u4f53\u6280\u80fd\uff0c\u5e76\u7528\u9017\u53f7\u5206\u9694\uff0c\u4f8b\u5982\uff1aJava, React, SQL",
  passwordError: "\u5bc6\u7801\u81f3\u5c11 8 \u4f4d\uff0c\u5e76\u5305\u542b\u5b57\u6bcd\u548c\u6570\u5b57\uff0c\u4f8b\u5982\uff1aStudent2026",
  confirmPasswordError: "\u4e24\u6b21\u8f93\u5165\u7684\u5bc6\u7801\u4e0d\u4e00\u81f4\uff0c\u8bf7\u91cd\u65b0\u786e\u8ba4"
};

const initialValues: FormValues = {
  school: "",
  degree: copy.bachelor,
  grade: copy.junior,
  major: "",
  graduationYear: "",
  targetIndustries: "",
  targetCities: "",
  skills: "",
  password: "",
  confirmPassword: ""
};

const fieldLabels: Record<FieldName, string> = {
  school: copy.school,
  degree: copy.degree,
  grade: copy.grade,
  major: copy.major,
  graduationYear: copy.graduationYear,
  targetIndustries: copy.targetIndustries,
  targetCities: copy.targetCities,
  skills: copy.skills,
  password: copy.password,
  confirmPassword: copy.confirmPassword
};

export function OnboardingProfileForm({ userId }: OnboardingProfileFormProps) {
  const [values, setValues] = useState(initialValues);
  const [touched, setTouched] = useState<Partial<Record<FieldName, boolean>>>({});
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitHint, setSubmitHint] = useState<string | null>(null);

  useEffect(() => {
    if (!submitHint) {
      return;
    }

    const timer = window.setTimeout(() => setSubmitHint(null), 2_000);
    return () => window.clearTimeout(timer);
  }, [submitHint]);

  const visibleErrors = useMemo(
    () => Object.fromEntries(Object.entries(errors).filter(([name]) => touched[name as FieldName])) as FormErrors,
    [errors, touched]
  );

  function updateField(name: FieldName, value: string) {
    const nextValues = { ...values, [name]: value };
    setValues(nextValues);

    if (touched[name]) {
      setErrors(validateProfileForm(nextValues));
    }
  }

  function markTouched(name: FieldName, event: FocusEvent<HTMLInputElement | HTMLSelectElement>) {
    const nextValues = { ...values, [name]: event.currentTarget.value };
    setValues(nextValues);
    setTouched((current) => ({ ...current, [name]: true }));
    setErrors(validateProfileForm(nextValues));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    const nextErrors = validateProfileForm(values);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length === 0) {
      return;
    }

    event.preventDefault();
    const invalidFields = Object.keys(nextErrors).map((name) => fieldLabels[name as FieldName]);
    setTouched(markAllTouched(nextErrors));
    setSubmitHint(`${copy.submitHintPrefix}${invalidFields.join("\u3001")}`);
  }

  return (
    <>
      {submitHint ? (
        <div className="form-error-toast" role="status">
          {submitHint}
        </div>
      ) : null}

      <form className="editor-form auth-form onboarding-form" action="/api/onboarding/profile" method="post" noValidate onSubmit={handleSubmit}>
        <input type="hidden" name="userId" value={userId} />

        <fieldset className="form-section">
          <legend>{copy.profileSection}</legend>
          <ValidatedField label={copy.school} name="school" error={visibleErrors.school}>
            <input
              data-testid="profile-school"
              name="school"
              value={values.school}
              onBlur={(event) => markTouched("school", event)}
              onChange={(event) => updateField("school", event.target.value)}
              placeholder={copy.schoolPlaceholder}
              aria-invalid={Boolean(visibleErrors.school)}
              aria-describedby={visibleErrors.school ? "profile-school-error" : undefined}
            />
          </ValidatedField>

          <ValidatedField label={copy.degree} name="degree">
            <select name="degree" value={values.degree} onBlur={(event) => markTouched("degree", event)} onChange={(event) => updateField("degree", event.target.value)}>
              <option value={copy.bachelor}>{copy.bachelor}</option>
              <option value={copy.master}>{copy.master}</option>
              <option value={copy.doctor}>{copy.doctor}</option>
            </select>
          </ValidatedField>

          <ValidatedField label={copy.grade} name="grade">
            <select name="grade" value={values.grade} onBlur={(event) => markTouched("grade", event)} onChange={(event) => updateField("grade", event.target.value)}>
              <option value={copy.freshman}>{copy.freshman}</option>
              <option value={copy.sophomore}>{copy.sophomore}</option>
              <option value={copy.junior}>{copy.junior}</option>
              <option value={copy.senior}>{copy.senior}</option>
              <option value={copy.gradOne}>{copy.gradOne}</option>
              <option value={copy.gradTwo}>{copy.gradTwo}</option>
              <option value={copy.gradThree}>{copy.gradThree}</option>
            </select>
          </ValidatedField>

          <ValidatedField label={copy.major} name="major" error={visibleErrors.major}>
            <input
              data-testid="profile-major"
              name="major"
              value={values.major}
              onBlur={(event) => markTouched("major", event)}
              onChange={(event) => updateField("major", event.target.value)}
              placeholder={copy.majorPlaceholder}
              aria-invalid={Boolean(visibleErrors.major)}
              aria-describedby={visibleErrors.major ? "profile-major-error" : undefined}
            />
          </ValidatedField>

          <ValidatedField label={copy.graduationYear} name="graduationYear" error={visibleErrors.graduationYear}>
            <input
              data-testid="profile-graduation-year"
              name="graduationYear"
              inputMode="numeric"
              value={values.graduationYear}
              onBlur={(event) => markTouched("graduationYear", event)}
              onChange={(event) => updateField("graduationYear", event.target.value)}
              placeholder={copy.yearPlaceholder}
              aria-invalid={Boolean(visibleErrors.graduationYear)}
              aria-describedby={visibleErrors.graduationYear ? "profile-graduation-year-error" : undefined}
            />
          </ValidatedField>

          <label>
            {copy.identityType}
            <select name="identityType" defaultValue="STUDENT">
              <option value="STUDENT">{copy.student}</option>
              <option value="FRESH_GRADUATE">{copy.freshGraduate}</option>
              <option value="INTERN">{copy.intern}</option>
              <option value="JUNIOR_PROFESSIONAL">{copy.juniorProfessional}</option>
            </select>
          </label>

          <label>
            {copy.workYears}
            <input name="workYears" inputMode="numeric" min="0" max="80" placeholder={copy.workYearsPlaceholder} />
          </label>
        </fieldset>

        <fieldset className="form-section">
          <legend>{copy.preferenceSection}</legend>
          <ValidatedField label={copy.targetIndustries} name="targetIndustries" error={visibleErrors.targetIndustries}>
            <input
              name="targetIndustries"
              value={values.targetIndustries}
              onBlur={(event) => markTouched("targetIndustries", event)}
              onChange={(event) => updateField("targetIndustries", event.target.value)}
              placeholder={copy.industriesPlaceholder}
              aria-invalid={Boolean(visibleErrors.targetIndustries)}
              aria-describedby={visibleErrors.targetIndustries ? "profile-target-industries-error" : undefined}
            />
          </ValidatedField>

          <ValidatedField label={copy.targetCities} name="targetCities" error={visibleErrors.targetCities}>
            <input
              name="targetCities"
              value={values.targetCities}
              onBlur={(event) => markTouched("targetCities", event)}
              onChange={(event) => updateField("targetCities", event.target.value)}
              placeholder={copy.citiesPlaceholder}
              aria-invalid={Boolean(visibleErrors.targetCities)}
              aria-describedby={visibleErrors.targetCities ? "profile-target-cities-error" : undefined}
            />
          </ValidatedField>

          <ValidatedField label={copy.skills} name="skills" error={visibleErrors.skills}>
            <input
              name="skills"
              value={values.skills}
              onBlur={(event) => markTouched("skills", event)}
              onChange={(event) => updateField("skills", event.target.value)}
              placeholder={copy.skillsPlaceholder}
              aria-invalid={Boolean(visibleErrors.skills)}
              aria-describedby={visibleErrors.skills ? "profile-skills-error" : undefined}
            />
          </ValidatedField>

          <label>
            {copy.expectedSalaryRange}
            <input name="expectedSalaryRange" placeholder={copy.expectedSalaryPlaceholder} />
          </label>

          <label>
            {copy.availableStartDate}
            <input name="availableStartDate" type="date" />
          </label>

          <div className="form-check-grid" aria-label={copy.targetRecruitmentTypes}>
            <span>{copy.targetRecruitmentTypes}</span>
            <label><input name="targetRecruitmentTypes" type="checkbox" value="CAMPUS" defaultChecked /> {copy.campus}</label>
            <label><input name="targetRecruitmentTypes" type="checkbox" value="AUTUMN" /> {copy.autumn}</label>
            <label><input name="targetRecruitmentTypes" type="checkbox" value="SPRING" /> {copy.spring}</label>
            <label><input name="targetRecruitmentTypes" type="checkbox" value="INTERNSHIP" /> {copy.internship}</label>
            <label><input name="targetRecruitmentTypes" type="checkbox" value="SOCIAL" /> {copy.social}</label>
            <label><input name="targetRecruitmentTypes" type="checkbox" value="REFERRAL" /> {copy.referral}</label>
          </div>

          <div className="form-check-grid" aria-label={copy.preferredWorkModes}>
            <span>{copy.preferredWorkModes}</span>
            <label><input name="preferredWorkModes" type="checkbox" value="FULL_TIME" defaultChecked /> {copy.fullTime}</label>
            <label><input name="preferredWorkModes" type="checkbox" value="INTERNSHIP" /> {copy.internship}</label>
            <label><input name="preferredWorkModes" type="checkbox" value="REMOTE" /> {copy.remote}</label>
            <label><input name="preferredWorkModes" type="checkbox" value="HYBRID" /> {copy.hybrid}</label>
            <label><input name="preferredWorkModes" type="checkbox" value="ONSITE" /> {copy.onsite}</label>
          </div>
        </fieldset>

        <fieldset className="form-section">
          <legend>{copy.passwordSection}</legend>
          <p className="form-section-note">{copy.passwordNote}</p>
          <ValidatedField label={copy.password} name="password" error={visibleErrors.password}>
            <input
              name="password"
              type="password"
              autoComplete="new-password"
              value={values.password}
              onBlur={(event) => markTouched("password", event)}
              onChange={(event) => updateField("password", event.target.value)}
              placeholder={copy.passwordPlaceholder}
              aria-invalid={Boolean(visibleErrors.password)}
              aria-describedby={visibleErrors.password ? "profile-password-error" : undefined}
            />
          </ValidatedField>

          <ValidatedField label={copy.confirmPassword} name="confirmPassword" error={visibleErrors.confirmPassword}>
            <input
              name="confirmPassword"
              type="password"
              autoComplete="new-password"
              value={values.confirmPassword}
              onBlur={(event) => markTouched("confirmPassword", event)}
              onChange={(event) => updateField("confirmPassword", event.target.value)}
              placeholder={copy.confirmPasswordPlaceholder}
              aria-invalid={Boolean(visibleErrors.confirmPassword)}
              aria-describedby={visibleErrors.confirmPassword ? "profile-confirm-password-error" : undefined}
            />
          </ValidatedField>
        </fieldset>

        <button type="submit">{copy.submit}</button>
      </form>
    </>
  );
}

function ValidatedField({ children, error, label, name }: { children: ReactNode; error?: string; label: string; name: FieldName }) {
  const fieldId = name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
  const errorId = `profile-${fieldId}-error`;

  return (
    <label className={error ? "field-has-error" : undefined}>
      {label}
      {children}
      {error ? (
        <span className="field-error" data-testid={errorId} id={errorId}>
          {error}
        </span>
      ) : null}
    </label>
  );
}

function validateProfileForm(values: FormValues) {
  const errors: FormErrors = {};

  if (!looksLikeName(values.school)) {
    errors.school = values.school.trim() ? copy.schoolError : copy.schoolRequired;
  }

  if (!looksLikeName(values.major)) {
    errors.major = values.major.trim() ? copy.majorError : copy.majorRequired;
  }

  const year = Number(values.graduationYear);
  if (!/^\d{4}$/.test(values.graduationYear.trim()) || !Number.isInteger(year) || year < 2020 || year > 2100) {
    errors.graduationYear = copy.yearError;
  }

  validateTagField(values.targetIndustries, copy.industriesError, errors, "targetIndustries");
  validateTagField(values.targetCities, copy.citiesError, errors, "targetCities");
  validateTagField(values.skills, copy.skillsError, errors, "skills");

  if (values.password || values.confirmPassword) {
    if (!isStrongEnoughPassword(values.password)) {
      errors.password = copy.passwordError;
    }

    if (values.password !== values.confirmPassword) {
      errors.confirmPassword = copy.confirmPasswordError;
    }
  }

  return errors;
}

function looksLikeName(value: string) {
  const normalized = value.trim();
  return normalized.length >= 2 && /[\p{Script=Han}A-Za-z]/u.test(normalized) && !/^\d+$/.test(normalized);
}

function validateTagField(value: string, message: string, errors: FormErrors, field: FieldName) {
  const normalized = value.trim();
  if (!normalized) {
    return;
  }

  const tags = normalized
    .split(/[,，]/)
    .map((item) => item.trim())
    .filter(Boolean);

  if (tags.length === 0 || tags.some((item) => !/[\p{Script=Han}A-Za-z+#.]/u.test(item) || /^\d+$/.test(item))) {
    errors[field] = message;
  }
}

function isStrongEnoughPassword(password: string) {
  return password.length >= 8 && /[A-Za-z]/.test(password) && /\d/.test(password);
}

function markAllTouched(errors: FormErrors) {
  return Object.fromEntries(Object.keys(errors).map((name) => [name, true])) as Partial<Record<FieldName, boolean>>;
}
