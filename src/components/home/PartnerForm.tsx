import { ChangeEvent, useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Check, FileText, X } from 'lucide-react';
import { JobOffer, Locale, SubmissionType, TenderItem } from '../../types/cms';
import type { PartnerProfile } from '../../types/home';
import { OFFERS, PARTNER } from '../../content/site';
import { tr } from '../../lib/format';
import { PillButton } from '../ui/PillButton';

const DRAFT_KEY = 'coic-partner-draft';
const MAX_FILES = 3;
const MAX_SIZE = 5 * 1024 * 1024;
const ACCEPTED = ['application/pdf', 'image/jpeg'];

const PROFILE_TO_TYPE: Record<PartnerProfile, SubmissionType> = {
  export: 'export',
  supplier: 'tender',
  grower: 'contact',
  candidate: 'recruitment',
  press: 'contact',
};

function buildSchema(locale: Locale) {
  const e = PARTNER.form.errors;
  const req = tr(e.required, locale);
  return z.object({
    profile: z.enum(['export', 'supplier', 'grower', 'candidate', 'press'], { error: req }),
    subject: z.string().trim().min(1, req),
    name: z.string().trim().min(2, req).max(120),
    email: z.email(tr(e.email, locale)),
    organization: z.string().trim().max(160),
    phone: z.string().trim().max(40),
    country: z.string().trim().min(2, req).max(80),
    message: z.string().trim().max(1000),
  });
}

type FormValues = z.infer<ReturnType<typeof buildSchema>>;
type FieldName = keyof FormValues;

const STEP_FIELDS: FieldName[][] = [['profile'], ['subject'], ['name', 'email', 'organization', 'phone', 'country', 'message'], [], []];

const EMPTY: FormValues = {
  profile: 'export',
  subject: '',
  name: '',
  email: '',
  organization: '',
  phone: '',
  country: 'Côte d’Ivoire',
  message: '',
};

function loadDraft(): { values: FormValues; step: number } {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (!raw) return { values: EMPTY, step: 0 };
    const parsed = JSON.parse(raw) as { values?: Partial<FormValues>; step?: number };
    return { values: { ...EMPTY, ...parsed.values }, step: Math.min(parsed.step ?? 0, 3) };
  } catch {
    return { values: EMPTY, step: 0 };
  }
}

export interface PartnerFormProps {
  locale: Locale;
  tenders: TenderItem[];
  jobs: JobOffer[];
  onSubmitted: () => void;
}

interface Ack {
  referenceCode: string;
  routedEmail: string;
}

/** Formulaire en étapes, brouillon conservé dans le navigateur. */
export function PartnerForm({ locale, tenders, jobs, onSubmitted }: PartnerFormProps) {
  const draft = useMemo(loadDraft, []);
  const schema = useMemo(() => buildSchema(locale), [locale]);
  const [step, setStep] = useState(draft.step);
  const [files, setFiles] = useState<File[]>([]);
  const [fileError, setFileError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState(false);
  const [ack, setAck] = useState<Ack | null>(null);
  const [saved, setSaved] = useState(false);

  const {
    register,
    handleSubmit,
    trigger,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: draft.values, mode: 'onTouched' });

  const values = watch();
  const profile = values.profile;
  const f = PARTNER.form;
  const t = (b: { fr: string; en: string }) => tr(b, locale);

  // Sauvegarde du brouillon (hors fichiers).
  useEffect(() => {
    if (ack) return;
    const id = window.setTimeout(() => {
      localStorage.setItem(DRAFT_KEY, JSON.stringify({ values, step }));
      setSaved(true);
    }, 400);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(values), step, ack]);

  const subjects = useMemo<string[]>(() => {
    switch (profile) {
      case 'export':
        return OFFERS.items.filter((o) => o.market === 'export' || o.category === 'graine').map((o) => t(o.title));
      case 'supplier':
        return tenders.filter((x) => x.status === 'open').map((x) => `${x.reference} — ${locale === 'fr' ? x.titleFr : x.titleEn}`);
      case 'candidate':
        return jobs.filter((x) => x.status === 'open').map((x) => `${x.reference} — ${locale === 'fr' ? x.titleFr : x.titleEn}`);
      case 'grower':
        return PARTNER.growerSubjects.map(t);
      default:
        return PARTNER.pressSubjects.map(t);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile, tenders, jobs, locale]);

  const next = async () => {
    const ok = await trigger(STEP_FIELDS[step]);
    if (ok) setStep((s) => Math.min(s + 1, 4));
  };

  const onFiles = (e: ChangeEvent<HTMLInputElement>) => {
    const picked = Array.from(e.target.files ?? []);
    e.target.value = '';
    const all = [...files, ...picked];
    if (all.length > MAX_FILES) return setFileError(t(f.errors.fileCount));
    if (all.some((file) => !ACCEPTED.includes(file.type))) return setFileError(t(f.errors.fileType));
    if (all.some((file) => file.size > MAX_SIZE)) return setFileError(t(f.errors.fileSize));
    setFileError(null);
    setFiles(all);
  };

  const submit = handleSubmit(async (data) => {
    setSending(true);
    setSendError(false);
    try {
      const profileLabel = PARTNER.profiles.find((p) => p.id === data.profile);
      const res = await fetch('/api/submissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: PROFILE_TO_TYPE[data.profile],
          senderName: data.name,
          senderEmail: data.email,
          organization: data.organization,
          subject: data.subject,
          details: {
            profil: profileLabel ? profileLabel.label.fr : data.profile,
            telephone: data.phone,
            pays: data.country,
            message: data.message,
            fichiers: files.map((file) => `${file.name} (${Math.round(file.size / 1024)} Ko)`).join(', '),
            source: 'Accueil — Devenir partenaire',
          },
        }),
      });
      if (!res.ok) throw new Error(String(res.status));
      const json = (await res.json()) as { acknowledgment: Ack };
      setAck(json.acknowledgment);
      localStorage.removeItem(DRAFT_KEY);
      onSubmitted();
    } catch {
      setSendError(true);
    } finally {
      setSending(false);
    }
  });

  const restart = () => {
    reset(EMPTY);
    setFiles([]);
    setAck(null);
    setStep(0);
  };

  const input =
    'mt-2 w-full rounded-2xl border border-white/15 bg-white/5 px-4 py-3 text-white placeholder:text-white/35 focus:border-[#F77F00] focus:outline-none';
  const errorText = (name: FieldName) =>
    errors[name]?.message ? (
      <p id={`${name}-err`} role="alert" className="mt-1 text-xs text-[#FFB066]">
        {errors[name]?.message}
      </p>
    ) : null;

  if (ack) {
    return (
      <div className="rounded-[28px] bg-white/5 p-8 ring-1 ring-white/10 sm:p-12 animate-[fadeIn_.6s_ease]" role="status">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#009E60] text-black">
          <Check className="h-8 w-8" aria-hidden="true" />
        </div>
        <p className="type-impact mt-8 text-5xl sm:text-6xl">{t(f.successTitle)}</p>
        <p className="mt-6 text-white/70">{t(f.successBody)}</p>
        <p className="mt-2 font-mono text-3xl text-[#F77F00]">{ack.referenceCode}</p>
        <p className="mt-4 text-sm text-white/60">
          {t(f.successRouted)} <span className="font-mono text-white">{ack.routedEmail}</span>
        </p>
        <PillButton variant="outlineLight" className="mt-8" onClick={restart}>
          {t(f.restart)}
        </PillButton>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="rounded-[28px] bg-white/5 p-6 ring-1 ring-white/10 sm:p-10">
      {/* Étapes */}
      <ol className="flex flex-wrap gap-2" aria-label={t(f.stepsLabel)}>
        {f.steps.map((label, i) => (
          <li key={label.fr}>
            <button
              type="button"
              disabled={i > step}
              onClick={() => i < step && setStep(i)}
              aria-current={i === step ? 'step' : undefined}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                i === step ? 'bg-[#F77F00] text-black' : i < step ? 'bg-white/15 text-white cursor-pointer' : 'bg-white/5 text-white/40'
              }`}
            >
              {String(i + 1).padStart(2, '0')} {t(label)}
            </button>
          </li>
        ))}
      </ol>

      <div className="mt-8 min-h-[300px]">
        {step === 0 && (
          <fieldset>
            <legend className="text-2xl font-semibold">{t(f.profileQuestion)}</legend>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {PARTNER.profiles.map((p) => (
                <label
                  key={p.id}
                  className={`flex cursor-pointer items-center justify-between gap-3 rounded-2xl border p-4 transition-colors ${
                    profile === p.id ? 'border-[#F77F00] bg-[#F77F00]/10' : 'border-white/15 hover:border-white/40'
                  }`}
                >
                  <span>
                    <span className="block font-semibold">{t(p.label)}</span>
                    <span className="text-xs text-white/55">{t(p.hint)}</span>
                  </span>
                  <input
                    type="radio"
                    value={p.id}
                    {...register('profile', { onChange: () => setValue('subject', '') })}
                    className="h-4 w-4 accent-[#F77F00]"
                  />
                </label>
              ))}
            </div>
            {errorText('profile')}
          </fieldset>
        )}

        {step === 1 && (
          <div>
            <label htmlFor="subject" className="text-2xl font-semibold">
              {t(f.subjectQuestion)}
            </label>
            <select id="subject" {...register('subject')} aria-invalid={Boolean(errors.subject)} aria-describedby="subject-err" className={`${input} [&>option]:text-black`}>
              <option value="">—</option>
              {subjects.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
              <option value={t(f.subjectFree)}>{t(f.subjectFree)}</option>
            </select>
            {errorText('subject')}
          </div>
        )}

        {step === 2 && (
          <div className="grid gap-5 sm:grid-cols-2">
            {(
              [
                ['name', f.name, 'text', 'name'],
                ['email', f.email, 'email', 'email'],
                ['organization', f.organization, 'text', 'organization'],
                ['phone', f.phone, 'tel', 'tel'],
                ['country', f.country, 'text', 'country-name'],
              ] as const
            ).map(([name, label, type, auto]) => (
              <div key={name}>
                <label htmlFor={name} className="text-sm font-semibold">
                  {t(label)}
                  {['name', 'email', 'country'].includes(name) && <span className="text-[#F77F00]"> *</span>}
                </label>
                <input
                  id={name}
                  type={type}
                  autoComplete={auto}
                  {...register(name)}
                  aria-invalid={Boolean(errors[name])}
                  aria-describedby={`${name}-err`}
                  className={input}
                />
                {errorText(name)}
              </div>
            ))}
            <div className="sm:col-span-2">
              <label htmlFor="message" className="text-sm font-semibold">
                {t(f.message)}
              </label>
              <textarea id="message" rows={4} {...register('message')} className={input} />
              {errorText('message')}
            </div>
          </div>
        )}

        {step === 3 && (
          <div>
            <label htmlFor="files" className="text-2xl font-semibold">
              {t(f.filesLabel)}
            </label>
            <p className="mt-2 text-sm text-white/55">{t(f.filesHint)}</p>
            <input
              id="files"
              type="file"
              accept=".pdf,.jpg,.jpeg,application/pdf,image/jpeg"
              multiple
              onChange={onFiles}
              className="mt-6 block w-full text-sm text-white/70 file:mr-4 file:rounded-full file:border-0 file:bg-[#F77F00] file:px-5 file:py-2.5 file:font-semibold file:text-black"
            />
            {fileError && (
              <p role="alert" className="mt-2 text-xs text-[#FFB066]">
                {fileError}
              </p>
            )}
            <ul className="mt-5 space-y-2">
              {files.map((file, i) => (
                <li key={`${file.name}-${i}`} className="flex items-center justify-between gap-3 rounded-xl bg-white/5 px-4 py-3 text-sm">
                  <span className="flex items-center gap-2 truncate">
                    <FileText className="h-4 w-4 shrink-0" aria-hidden="true" />
                    {file.name}
                  </span>
                  <button type="button" onClick={() => setFiles((all) => all.filter((_, j) => j !== i))} aria-label={`${t(f.back)} ${file.name}`} className="cursor-pointer">
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
            <p className="mt-5 text-xs text-white/45">{t(f.filesNote)}</p>
          </div>
        )}

        {step === 4 && (
          <dl className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
            {(
              [
                [f.steps[0], PARTNER.profiles.find((p) => p.id === values.profile)?.label],
                [f.steps[1], values.subject],
                [f.name, values.name],
                [f.email, values.email],
                [f.organization, values.organization],
                [f.phone, values.phone],
                [f.country, values.country],
                [f.steps[3], files.map((x) => x.name).join(', ')],
              ] as const
            ).map(([label, val]) => (
              <div key={label.fr} className="border-b border-white/10 pb-3">
                <dt className="type-label text-white/45">{t(label)}</dt>
                <dd className="mt-1 break-words">{(typeof val === 'string' ? val : val ? t(val) : '') || '—'}</dd>
              </div>
            ))}
            {values.message && (
              <div className="sm:col-span-2">
                <dt className="type-label text-white/45">{t(f.message)}</dt>
                <dd className="mt-1 whitespace-pre-line text-white/80">{values.message}</dd>
              </div>
            )}
          </dl>
        )}
      </div>

      {sendError && (
        <p role="alert" className="mt-4 text-sm text-[#FFB066]">
          {t(f.error)}
        </p>
      )}

      <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
        <p className="text-xs text-white/40" aria-live="polite">
          {saved ? t(f.draftSaved) : ''}
        </p>
        <div className="flex gap-3">
          {step > 0 && (
            <PillButton variant="outlineLight" onClick={() => setStep((s) => s - 1)}>
              {t(f.back)}
            </PillButton>
          )}
          {step < 4 ? (
            <PillButton variant="accent" arrow onClick={next}>
              {t(f.next)}
            </PillButton>
          ) : (
            <PillButton variant="accent" type="submit" disabled={sending} arrow>
              {sending ? t(f.sending) : t(f.submit)}
            </PillButton>
          )}
        </div>
      </div>
    </form>
  );
}
