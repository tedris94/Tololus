import { FormEvent, useEffect, useId, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../services/api';

const DIVISIONS = [
  'General Enquiry',
  'TOSTOM E-Commerce',
  'MODOOBA Healthcare Service',
  'TGR Educational Consults',
  'Nature Delight',
  "TOLO'LUS REALTA",
  'Digital Solutions',
  'Partnerships',
] as const;

const TYPES = [
  'General Information',
  'Service Enquiry',
  'Partnership',
  'Business Opportunity',
  'Media Enquiry',
  'Other',
] as const;

type FormValues = {
  name: string;
  phone: string;
  email: string;
  organization: string;
  business_division: string;
  enquiry_type: string;
  subject: string;
  message: string;
  privacy_accepted: boolean;
};

type FieldKey = keyof FormValues;
type FieldErrors = Partial<Record<FieldKey, string>>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[+]?[\d\s().-]{7,40}$/;

const initialValues: FormValues = {
  name: '',
  phone: '',
  email: '',
  organization: '',
  business_division: 'General Enquiry',
  enquiry_type: 'General Information',
  subject: '',
  message: '',
  privacy_accepted: false,
};

function validateField(name: FieldKey, values: FormValues): string | undefined {
  const value = values[name];

  switch (name) {
    case 'name': {
      const v = String(value).trim();
      if (!v) return 'Please enter your full name.';
      if (v.length < 2) return 'Name must be at least 2 characters.';
      if (v.length > 120) return 'Name must be 120 characters or fewer.';
      return undefined;
    }
    case 'email': {
      const v = String(value).trim();
      if (!v) return 'Please enter your email address.';
      if (!EMAIL_RE.test(v)) return 'Please enter a valid email address.';
      return undefined;
    }
    case 'phone': {
      const v = String(value).trim();
      if (!v) return undefined;
      if (v.length > 40) return 'Phone number must be 40 characters or fewer.';
      if (!PHONE_RE.test(v)) return 'Please enter a valid phone number.';
      return undefined;
    }
    case 'organization': {
      const v = String(value).trim();
      if (v.length > 160) return 'Organization must be 160 characters or fewer.';
      return undefined;
    }
    case 'business_division': {
      if (!String(value).trim()) return 'Please select a business division.';
      return undefined;
    }
    case 'enquiry_type': {
      if (!String(value).trim()) return 'Please select an enquiry type.';
      return undefined;
    }
    case 'subject': {
      const v = String(value).trim();
      if (!v) return 'Please enter a subject.';
      if (v.length < 2) return 'Subject must be at least 2 characters.';
      if (v.length > 200) return 'Subject must be 200 characters or fewer.';
      return undefined;
    }
    case 'message': {
      const v = String(value).trim();
      if (!v) return 'Please enter your message.';
      if (v.length < 10) return 'Message must be at least 10 characters.';
      if (v.length > 5000) return 'Message must be 5,000 characters or fewer.';
      return undefined;
    }
    case 'privacy_accepted': {
      if (!value) return 'Please accept the privacy policy to continue.';
      return undefined;
    }
    default:
      return undefined;
  }
}

function validateAll(values: FormValues): FieldErrors {
  const errors: FieldErrors = {};
  (Object.keys(values) as FieldKey[]).forEach((key) => {
    const msg = validateField(key, values);
    if (msg) errors[key] = msg;
  });
  return errors;
}

export function EnquiryForm({
  compact = false,
  variant = 'default',
}: {
  compact?: boolean;
  variant?: 'default' | 'contact';
}) {
  const formId = useId();
  const [searchParams] = useSearchParams();
  const [values, setValues] = useState<FormValues>(initialValues);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [touched, setTouched] = useState<Partial<Record<FieldKey, boolean>>>({});
  const [website, setWebsite] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [formError, setFormError] = useState('');
  const successRef = useRef<HTMLParagraphElement>(null);
  const firstErrorRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const q = searchParams.get('division');
    if (q && (DIVISIONS as readonly string[]).includes(q)) {
      setValues((prev) => ({ ...prev, business_division: q }));
    }
  }, [searchParams]);

  function setField<K extends FieldKey>(name: K, value: FormValues[K]) {
    setValues((prev) => {
      const next = { ...prev, [name]: value };
      setErrors((prevErrors) => {
        if (!touched[name] && !prevErrors[name]) return prevErrors;
        const msg = validateField(name, next);
        const nextErrors = { ...prevErrors };
        if (msg) nextErrors[name] = msg;
        else delete nextErrors[name];
        return nextErrors;
      });
      return next;
    });
    setSuccess(false);
    setFormError('');
  }

  function markTouched(name: FieldKey) {
    setTouched((prev) => ({ ...prev, [name]: true }));
    setErrors((prev) => {
      const msg = validateField(name, values);
      const next = { ...prev };
      if (msg) next[name] = msg;
      else delete next[name];
      return next;
    });
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSuccess(false);
    setFormError('');

    const nextErrors = validateAll(values);
    setErrors(nextErrors);
    setTouched({
      name: true,
      phone: true,
      email: true,
      organization: true,
      business_division: true,
      enquiry_type: true,
      subject: true,
      message: true,
      privacy_accepted: true,
    });

    const keys = Object.keys(nextErrors) as FieldKey[];
    if (keys.length) {
      setFormError('Please correct the highlighted fields and try again.');
      const first = keys[0];
      const el = document.getElementById(`${formId}-${first}`);
      el?.focus();
      firstErrorRef.current = el;
      return;
    }

    setLoading(true);
    try {
      await api.post('/api/enquiries', {
        name: values.name.trim(),
        email: values.email.trim(),
        phone: values.phone.trim() || null,
        organization: values.organization.trim() || null,
        business_division: values.business_division,
        enquiry_type: values.enquiry_type,
        subject: values.subject.trim(),
        message: values.message.trim(),
        privacy_accepted: values.privacy_accepted,
        website,
      });
      setSuccess(true);
      setValues({
        ...initialValues,
        business_division: 'General Enquiry',
        enquiry_type: 'General Information',
      });
      setErrors({});
      setTouched({});
      setWebsite('');
      window.setTimeout(() => successRef.current?.focus(), 50);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Submission failed. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  const isContact = variant === 'contact';
  const labelClass = isContact
    ? 'mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.14em] text-ink'
    : 'mb-1 block text-sm font-medium text-ink';
  const baseInput =
    'w-full min-h-[2.875rem] rounded-xl border bg-white px-3.5 py-3 text-sm text-ink outline-none transition focus:ring-2';
  const okInput = `${baseInput} border-line focus:border-brand focus:ring-brand/15`;
  const errInput = `${baseInput} border-red-400 focus:border-red-500 focus:ring-red-200`;

  function fieldProps(name: FieldKey) {
    const invalid = Boolean(touched[name] && errors[name]);
    return {
      id: `${formId}-${name}`,
      name,
      'aria-invalid': invalid || undefined,
      'aria-describedby': invalid ? `${formId}-${name}-error` : undefined,
      className: invalid ? errInput : okInput,
    };
  }

  function ErrorText({ name }: { name: FieldKey }) {
    if (!(touched[name] && errors[name])) return null;
    return (
      <p id={`${formId}-${name}-error`} className="mt-1.5 text-xs font-medium text-red-600" role="alert">
        {errors[name]}
      </p>
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className={`space-y-4 sm:space-y-5 ${compact && !isContact ? 'max-w-3xl' : ''}`}
      aria-describedby={formError ? `${formId}-form-error` : undefined}
    >
      <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden="true">
        <label htmlFor={`${formId}-website`}>Website</label>
        <input
          id={`${formId}-website`}
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">
        <div>
          <label htmlFor={`${formId}-name`} className={labelClass}>
            Full Name <span className="text-brand">*</span>
          </label>
          <input
            {...fieldProps('name')}
            type="text"
            autoComplete="name"
            value={values.name}
            onChange={(e) => setField('name', e.target.value)}
            onBlur={() => markTouched('name')}
            maxLength={120}
          />
          <ErrorText name="name" />
        </div>
        <div>
          <label htmlFor={`${formId}-phone`} className={labelClass}>
            Phone Number
          </label>
          <input
            {...fieldProps('phone')}
            type="tel"
            autoComplete="tel"
            value={values.phone}
            onChange={(e) => setField('phone', e.target.value)}
            onBlur={() => markTouched('phone')}
            maxLength={40}
            placeholder="Optional"
          />
          <ErrorText name="phone" />
        </div>
      </div>

      <div>
        <label htmlFor={`${formId}-email`} className={labelClass}>
          Email Address <span className="text-brand">*</span>
        </label>
        <input
          {...fieldProps('email')}
          type="email"
          autoComplete="email"
          value={values.email}
          onChange={(e) => setField('email', e.target.value)}
          onBlur={() => markTouched('email')}
        />
        <ErrorText name="email" />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">
        <div>
          <label htmlFor={`${formId}-organization`} className={labelClass}>
            Organization
          </label>
          <input
            {...fieldProps('organization')}
            type="text"
            autoComplete="organization"
            value={values.organization}
            onChange={(e) => setField('organization', e.target.value)}
            onBlur={() => markTouched('organization')}
            maxLength={160}
            placeholder="Optional"
          />
          <ErrorText name="organization" />
        </div>
        <div>
          <label htmlFor={`${formId}-business_division`} className={labelClass}>
            Business Division <span className="text-brand">*</span>
          </label>
          <select
            {...fieldProps('business_division')}
            value={values.business_division}
            onChange={(e) => setField('business_division', e.target.value)}
            onBlur={() => markTouched('business_division')}
          >
            {DIVISIONS.map((o) => (
              <option key={o} value={o}>
                {o}
              </option>
            ))}
          </select>
          <ErrorText name="business_division" />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">
        <div>
          <label htmlFor={`${formId}-enquiry_type`} className={labelClass}>
            Enquiry Type <span className="text-brand">*</span>
          </label>
          <select
            {...fieldProps('enquiry_type')}
            value={values.enquiry_type}
            onChange={(e) => setField('enquiry_type', e.target.value)}
            onBlur={() => markTouched('enquiry_type')}
          >
            {TYPES.map((o) => (
              <option key={o} value={o}>
                {o}
              </option>
            ))}
          </select>
          <ErrorText name="enquiry_type" />
        </div>
        <div>
          <label htmlFor={`${formId}-subject`} className={labelClass}>
            Subject <span className="text-brand">*</span>
          </label>
          <input
            {...fieldProps('subject')}
            type="text"
            value={values.subject}
            onChange={(e) => setField('subject', e.target.value)}
            onBlur={() => markTouched('subject')}
            maxLength={200}
          />
          <ErrorText name="subject" />
        </div>
      </div>

      <div>
        <label htmlFor={`${formId}-message`} className={labelClass}>
          Message <span className="text-brand">*</span>
        </label>
        <textarea
          {...fieldProps('message')}
          rows={isContact ? 6 : 5}
          value={values.message}
          onChange={(e) => setField('message', e.target.value)}
          onBlur={() => markTouched('message')}
          maxLength={5000}
          className={`${touched.message && errors.message ? errInput : okInput} min-h-[8rem]`}
          placeholder="Please do not include medical records, financial details, or other sensitive information."
        />
        <div className="mt-1.5 flex items-start justify-between gap-3">
          <ErrorText name="message" />
          <p className="ml-auto shrink-0 text-[11px] text-muted">{values.message.trim().length}/5000</p>
        </div>
      </div>

      <div>
        <label className="flex items-start gap-3 text-sm text-muted">
          <input
            id={`${formId}-privacy_accepted`}
            name="privacy_accepted"
            type="checkbox"
            checked={values.privacy_accepted}
            onChange={(e) => setField('privacy_accepted', e.target.checked)}
            onBlur={() => markTouched('privacy_accepted')}
            aria-invalid={touched.privacy_accepted && errors.privacy_accepted ? true : undefined}
            aria-describedby={
              touched.privacy_accepted && errors.privacy_accepted
                ? `${formId}-privacy_accepted-error`
                : undefined
            }
            className={`mt-1 h-4 w-4 rounded border-line text-brand focus:ring-brand/30 ${
              touched.privacy_accepted && errors.privacy_accepted ? 'outline outline-2 outline-red-400' : ''
            }`}
          />
          <span>
            I agree that TGR may use the information provided to respond to my enquiry, in accordance with the{' '}
            <Link to="/privacy" className="font-medium text-brand underline-offset-2 hover:underline">
              privacy policy
            </Link>
            . <span className="text-brand">*</span>
          </span>
        </label>
        <ErrorText name="privacy_accepted" />
      </div>

      {formError && (
        <p
          id={`${formId}-form-error`}
          className="rounded-xl bg-red-50 px-3.5 py-2.5 text-sm text-red-700"
          role="alert"
        >
          {formError}
        </p>
      )}
      {success && (
        <p
          ref={successRef}
          tabIndex={-1}
          className="rounded-xl bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-700 outline-none"
          role="status"
        >
          Thank you. Your enquiry has been submitted successfully. We’ll respond through the appropriate TGR
          division.
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        className={`inline-flex w-full items-center justify-center text-sm font-semibold text-white shadow-sm shadow-brand/20 transition hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto ${
          isContact ? 'rounded-xl bg-brand px-7 py-3.5' : 'rounded-lg bg-brand px-5 py-2.5'
        }`}
      >
        {loading ? 'Sending…' : isContact ? 'Send Message' : 'Submit Enquiry'}
      </button>
    </form>
  );
}
