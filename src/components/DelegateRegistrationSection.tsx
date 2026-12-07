import React, { useCallback, useEffect, useId, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  ChevronDown,
  Download,
  Loader2,
  QrCode,
  RotateCcw,
  Users,
} from 'lucide-react';
import { BRAND_ASSETS } from '../data/committees';
import { submitRegistration, type GoogleAppsScriptPayload } from '../lib/api';
import { GOOGLE_APPS_SCRIPT_URL } from '../lib/config';
import { HoverBorderGradient } from './aceternity/HoverBorderGradient';
import { CardSpotlight } from './aceternity/CardSpotlight';

export type DelegationTab = 'single' | 'double' | 'triple';

export type SingleCommitteeOption =
  | 'UNCSW'
  | 'UNEP'
  | 'AIPPM'
  | 'IPC - Caricature'
  | 'IPC - Photography'
  | 'IPC - Journalism';

export interface RegistrationTarget {
  tab: DelegationTab;
  committee?: SingleCommitteeOption;
  nonce: number;
}

interface DelegateRegistrationSectionProps {
  preselectedTarget?: RegistrationTarget | null;
}

export interface DelegatePersonFields {
  name: string;
  mobile: string;
  email: string;
  institution: string;
  grade: string;
  age: string;
}

interface SingleFormState extends DelegatePersonFields {
  previousExperience: string;
  reference: string;
  committee: SingleCommitteeOption | '';
  countryPref1: string;
  countryPref2: string;
  transactionId: string;
}

type PortfoliosByCommittee = Record<string, string[]>;

interface DoubleFormState {
  delegate1: DelegatePersonFields;
  delegate2: DelegatePersonFields;
  rolePref1: string;
  rolePref2: string;
  transactionId: string;
}

interface TripleFormState {
  delegate1: DelegatePersonFields;
  delegate2: DelegatePersonFields;
  delegate3: DelegatePersonFields;
  teamPref1: string;
  teamPref2: string;
  transactionId: string;
}

const SINGLE_COMMITTEES: SingleCommitteeOption[] = [
  'UNCSW',
  'UNEP',
  'AIPPM',
  'IPC - Caricature',
  'IPC - Photography',
  'IPC - Journalism',
];

const EMPTY_DELEGATE = (): DelegatePersonFields => ({
  name: '',
  mobile: '',
  email: '',
  institution: '',
  grade: '',
  age: '',
});

const INITIAL_SINGLE = (committee: SingleCommitteeOption | '' = ''): SingleFormState => ({
  ...EMPTY_DELEGATE(),
  previousExperience: '',
  reference: '',
  committee,
  countryPref1: '',
  countryPref2: '',
  transactionId: '',
});

const INITIAL_DOUBLE = (): DoubleFormState => ({
  delegate1: EMPTY_DELEGATE(),
  delegate2: EMPTY_DELEGATE(),
  rolePref1: '',
  rolePref2: '',
  transactionId: '',
});

const INITIAL_TRIPLE = (): TripleFormState => ({
  delegate1: EMPTY_DELEGATE(),
  delegate2: EMPTY_DELEGATE(),
  delegate3: EMPTY_DELEGATE(),
  teamPref1: '',
  teamPref2: '',
  transactionId: '',
});

const TAB_OPTIONS: { id: DelegationTab; label: string; subtitle: string }[] = [
  { id: 'single', label: 'Single Delegation', subtitle: '1 Delegate' },
  { id: 'double', label: 'Double Delegation', subtitle: '2 Delegates · CBI' },
  { id: 'triple', label: 'Triple Delegation', subtitle: '3 Delegates · IPL' },
];

const INPUT_CLASS =
  'min-h-[44px] w-full rounded-xl border border-[#D4AF37]/28 bg-[#120A06]/85 px-4 py-2.5 text-base sm:text-sm text-[#FAF6EE] placeholder:text-[#A9967B]/75 transition-colors duration-200 focus:border-[#D4AF37] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/30';

const LABEL_CLASS = 'mb-1.5 block text-xs font-medium tracking-wide text-[#E6DAC6]';

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

function isValidMobile(mobile: string): boolean {
  const digits = mobile.replace(/\D/g, '');
  return digits.length >= 10 && digits.length <= 15;
}

function isValidAge(age: string): boolean {
  const n = Number(age);
  return Number.isFinite(n) && n >= 10 && n <= 40;
}

const UTR_PATTERN = /^[A-Za-z0-9]+$/;
const UTR_FORMAT_ERROR = 'UTR / Transaction ID can contain only letters and numbers (no spaces or symbols).';

function validateDelegatePerson(person: DelegatePersonFields, labelPrefix: string): string | null {
  if (!person.name.trim()) return `${labelPrefix}: Please enter full name.`;
  if (!isValidMobile(person.mobile)) {
    return `${labelPrefix}: Please enter a valid 10-digit mobile number.`;
  }
  if (!isValidEmail(person.email)) {
    return `${labelPrefix}: Please enter a valid email address.`;
  }
  if (!person.institution.trim()) return `${labelPrefix}: Please enter school or institution.`;
  if (!person.grade.trim()) return `${labelPrefix}: Please enter grade or year.`;
  if (!isValidAge(person.age)) return `${labelPrefix}: Please enter a valid age (10–40).`;
  return null;
}

function getPortfoliosForCommittee(
  portfoliosMap: PortfoliosByCommittee,
  committee: string
): string[] {
  const target = committee.trim();
  if (!target) return [];

  const exact = portfoliosMap[target];
  if (Array.isArray(exact)) {
    return Array.from(new Set(exact.map((item) => String(item).trim()).filter(Boolean)));
  }

  const normalizedTarget = target.toLowerCase();
  const matchedKey = Object.keys(portfoliosMap).find(
    (key) => key.trim().toLowerCase() === normalizedTarget
  );
  if (!matchedKey || !Array.isArray(portfoliosMap[matchedKey])) {
    return [];
  }

  return Array.from(
    new Set(portfoliosMap[matchedKey].map((item) => String(item).trim()).filter(Boolean))
  );
}

interface PortfolioPreferencesPairProps {
  idPrefix: string;
  label1: string;
  label2: string;
  textPlaceholder1: string;
  textPlaceholder2: string;
  committee: string;
  pref1: string;
  pref2: string;
  onPref1Change: (value: string) => void;
  onPref2Change: (value: string) => void;
  portfoliosMap: PortfoliosByCommittee;
  isLoadingPortfolios: boolean;
  portfoliosError: boolean;
}

function PortfolioPreferencesPair({
  idPrefix,
  label1,
  label2,
  textPlaceholder1,
  textPlaceholder2,
  committee,
  pref1,
  pref2,
  onPref1Change,
  onPref2Change,
  portfoliosMap,
  isLoadingPortfolios,
  portfoliosError,
}: PortfolioPreferencesPairProps) {
  const hasCommittee = Boolean(committee.trim());
  const availablePortfolios = hasCommittee
    ? getPortfoliosForCommittee(portfoliosMap, committee)
    : [];

  // Show old text inputs if the list for this committee is empty or failed to load.
  const useTextFallback =
    hasCommittee && !isLoadingPortfolios && (portfoliosError || availablePortfolios.length === 0);

  const renderControl = (
    slot: 1 | 2,
    inputId: string,
    label: string,
    value: string,
    otherValue: string,
    textPlaceholder: string,
    onChange: (val: string) => void
  ) => {
    if (useTextFallback) {
      return (
        <div>
          <label htmlFor={inputId} className={LABEL_CLASS}>
            {label} <span className="text-[#D4AF37]">*</span>
          </label>
          <input
            id={inputId}
            type="text"
            required
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={textPlaceholder}
            className={INPUT_CLASS}
          />
        </div>
      );
    }

    const filteredOptions = availablePortfolios.filter((option) => option !== otherValue);
    const isDisabled = !hasCommittee || isLoadingPortfolios;

    let placeholderOption = `Select ${label.toLowerCase()}`;
    if (!hasCommittee) {
      placeholderOption = 'Select a committee first';
    } else if (isLoadingPortfolios) {
      placeholderOption = 'Loading available portfolios...';
    } else if (filteredOptions.length === 0) {
      placeholderOption =
        slot === 2 && otherValue
          ? 'No other portfolios available'
          : 'No portfolios available';
    }

    return (
      <div>
        <label htmlFor={inputId} className={LABEL_CLASS}>
          {label} <span className="text-[#D4AF37]">*</span>
        </label>
        <div className="relative">
          <select
            id={inputId}
            required
            disabled={isDisabled}
            value={isDisabled ? '' : value}
            onChange={(e) => onChange(e.target.value)}
            className={`${INPUT_CLASS} appearance-none pr-10 disabled:cursor-not-allowed disabled:opacity-55`}
          >
            <option value="" className="bg-[#1A100A] text-[#A9967B]">
              {placeholderOption}
            </option>
            {filteredOptions.map((option) => (
              <option key={option} value={option} className="bg-[#1A100A] text-[#FAF6EE]">
                {option}
              </option>
            ))}
          </select>
          <ChevronDown
            className="pointer-events-none absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 text-[#D4AF37]"
            aria-hidden="true"
          />
        </div>
      </div>
    );
  };

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      {renderControl(
        1,
        `${idPrefix}-1`,
        label1,
        pref1,
        pref2,
        textPlaceholder1,
        onPref1Change
      )}
      {renderControl(
        2,
        `${idPrefix}-2`,
        label2,
        pref2,
        pref1,
        textPlaceholder2,
        onPref2Change
      )}
    </div>
  );
}

interface DelegateFieldsBlockProps {
  heading?: string;
  idPrefix: string;
  values: DelegatePersonFields;
  onChange: (field: keyof DelegatePersonFields, value: string) => void;
}

function DelegateFieldsBlock({ heading, idPrefix, values, onChange }: DelegateFieldsBlockProps) {
  return (
    <div className="space-y-4">
      {heading && (
        <div className="flex items-center gap-2.5">
          <Users className="h-4 w-4 text-[#D4AF37]" aria-hidden="true" />
          <h4 className="font-serif text-lg font-semibold tracking-tight text-[#F3E5AB]">
            {heading}
          </h4>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div>
          <label htmlFor={`${idPrefix}-name`} className={LABEL_CLASS}>
            Name <span className="text-[#D4AF37]">*</span>
          </label>
          <input
            id={`${idPrefix}-name`}
            type="text"
            autoComplete="name"
            required
            value={values.name}
            onChange={(e) => onChange('name', e.target.value)}
            placeholder="Full name"
            className={INPUT_CLASS}
          />
        </div>

        <div>
          <label htmlFor={`${idPrefix}-mobile`} className={LABEL_CLASS}>
            Mobile <span className="text-[#D4AF37]">*</span>
          </label>
          <input
            id={`${idPrefix}-mobile`}
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            required
            value={values.mobile}
            onChange={(e) => onChange('mobile', e.target.value)}
            placeholder="+91 98765 43210"
            className={`${INPUT_CLASS} tabular-nums`}
          />
        </div>

        <div>
          <label htmlFor={`${idPrefix}-email`} className={LABEL_CLASS}>
            Email <span className="text-[#D4AF37]">*</span>
          </label>
          <input
            id={`${idPrefix}-email`}
            type="email"
            inputMode="email"
            autoComplete="email"
            required
            value={values.email}
            onChange={(e) => onChange('email', e.target.value)}
            placeholder="delegate@example.com"
            className={INPUT_CLASS}
          />
        </div>

        <div>
          <label htmlFor={`${idPrefix}-institution`} className={LABEL_CLASS}>
            Institution <span className="text-[#D4AF37]">*</span>
          </label>
          <input
            id={`${idPrefix}-institution`}
            type="text"
            autoComplete="organization"
            required
            value={values.institution}
            onChange={(e) => onChange('institution', e.target.value)}
            placeholder="School / University"
            className={INPUT_CLASS}
          />
        </div>

        <div>
          <label htmlFor={`${idPrefix}-grade`} className={LABEL_CLASS}>
            Grade <span className="text-[#D4AF37]">*</span>
          </label>
          <input
            id={`${idPrefix}-grade`}
            type="text"
            required
            value={values.grade}
            onChange={(e) => onChange('grade', e.target.value)}
            placeholder="e.g., Grade 11 / 2nd Year"
            className={INPUT_CLASS}
          />
        </div>

        <div>
          <label htmlFor={`${idPrefix}-age`} className={LABEL_CLASS}>
            Age <span className="text-[#D4AF37]">*</span>
          </label>
          <input
            id={`${idPrefix}-age`}
            type="number"
            inputMode="numeric"
            min={10}
            max={40}
            required
            value={values.age}
            onChange={(e) => onChange('age', e.target.value)}
            placeholder="e.g., 17"
            className={`${INPUT_CLASS} tabular-nums`}
          />
        </div>
      </div>
    </div>
  );
}

interface PaymentSectionProps {
  inputId: string;
  transactionId: string;
  onTransactionIdChange: (value: string) => void;
}

function PaymentSection({
  inputId,
  transactionId,
  onTransactionIdChange,
}: PaymentSectionProps) {
  const [qrLoadError, setQrLoadError] = useState(false);

  return (
    <div className="space-y-6 border-t border-[#D4AF37]/20 pt-7">
      <div>
        <p className="text-xs font-medium tracking-[0.16em] text-[#D4AF37]">
          Payment Verification
        </p>
        <h4 className="mt-1 font-serif text-xl font-semibold text-[#FAF6EE]">
          Complete UPI Payment &amp; Enter Reference
        </h4>
      </div>

      <div className="flex flex-col items-center gap-6 md:flex-row md:items-start md:gap-8">
        {/* Official UPI QR Code with White Quiet Zone for Instant Camera & App Scanning */}
        <div className="flex shrink-0 flex-col items-center text-center">
          <div className="relative rounded-2xl border border-[#D4AF37]/45 bg-[#120A06]/90 p-3.5 shadow-[0_0_32px_-8px_rgba(212,175,55,0.3)] sm:p-4">
            {/* Corner Viewfinder Brackets */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-2 left-2 h-4 w-4 rounded-tl-md border-t-2 border-l-2 border-[#D4AF37]"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-2 right-2 h-4 w-4 rounded-tr-md border-t-2 border-r-2 border-[#D4AF37]"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-2 left-2 h-4 w-4 rounded-bl-md border-b-2 border-l-2 border-[#D4AF37]"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute right-2 bottom-2 h-4 w-4 rounded-br-md border-r-2 border-b-2 border-[#D4AF37]"
            />

            <div className="flex h-44 w-44 items-center justify-center overflow-hidden rounded-xl bg-white p-2.5 shadow-inner sm:h-48 sm:w-48">
              {qrLoadError ? (
                <div className="flex flex-col items-center justify-center text-center text-[#1A100A]">
                  <QrCode className="h-14 w-14 text-[#1A100A]/80" strokeWidth={1.5} />
                  <span className="mt-2 text-xs font-semibold">UPI QR Unavailable</span>
                </div>
              ) : (
                <img
                  src={BRAND_ASSETS.paymentQr}
                  alt="Aurora Summit Official UPI Payment QR Code"
                  referrerPolicy="no-referrer"
                  onError={() => setQrLoadError(true)}
                  className="h-full w-full object-contain"
                />
              )}
            </div>

            <p className="mt-2.5 text-xs font-semibold tracking-wider text-[#F3E5AB]">
              Scan with GPay · PhonePe · Paytm
            </p>
          </div>

          <a
            href={BRAND_ASSETS.paymentQr}
            download="Aurora-Summit-UPI-QR.png"
            className="mt-3 inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#D4AF37]/35 bg-[#120A06]/85 px-4 py-1.5 text-xs font-medium text-[#F3E5AB] whitespace-nowrap transition-colors hover:border-[#D4AF37] hover:bg-[#D4AF37]/15"
          >
            <Download className="h-3.5 w-3.5 text-[#D4AF37]" aria-hidden="true" />
            <span>Save QR to Phone</span>
          </a>

          <p
            role="note"
            className="mt-3 flex max-w-[280px] items-start justify-center gap-1.5 text-center text-xs leading-snug font-bold text-red-500 sm:text-sm"
          >
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-500" aria-hidden="true" />
            <span>Note: Registration fees are strictly non-refundable.</span>
          </p>
        </div>

        {/* Transaction ID / UTR Input */}
        <div className="w-full flex-1 space-y-4">
          <p className="text-sm leading-relaxed text-[#D6C7B2]">
            Scan the official UPI QR code using any UPI app (Google Pay, PhonePe, Paytm, BHIM)—or
            tap <strong className="font-semibold text-[#F3E5AB]">Save QR to Phone</strong> when
            registering on mobile—and enter the 12-digit UTR or Transaction Reference Number below.
          </p>

          <div>
            <label htmlFor={inputId} className={LABEL_CLASS}>
              Transaction ID / UTR <span className="text-[#D4AF37]">*</span>
            </label>
            <input
              id={inputId}
              type="text"
              required
              pattern="[A-Za-z0-9]+"
              autoComplete="off"
              value={transactionId}
              onChange={(e) => onTransactionIdChange(e.target.value)}
              placeholder="Enter UPI Transaction ID / 12-digit UTR"
              className={`${INPUT_CLASS} tabular-nums`}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export function DelegateRegistrationSection({
  preselectedTarget,
}: DelegateRegistrationSectionProps) {
  const baseId = useId();
  const [activeTab, setActiveTab] = useState<DelegationTab>('single');
  const [singleForm, setSingleForm] = useState<SingleFormState>(() => INITIAL_SINGLE());
  const [doubleForm, setDoubleForm] = useState<DoubleFormState>(INITIAL_DOUBLE);
  const [tripleForm, setTripleForm] = useState<TripleFormState>(INITIAL_TRIPLE);

  const [portfoliosMap, setPortfoliosMap] = useState<PortfoliosByCommittee>({});
  const [isLoadingPortfolios, setIsLoadingPortfolios] = useState<boolean>(true);
  const [portfoliosError, setPortfoliosError] = useState<boolean>(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submittedSummary, setSubmittedSummary] = useState<{
    tabLabel: string;
    committee: string;
    applicant: string;
    transactionId: string;
  } | null>(null);

  const fetchPortfolios = useCallback(async (showLoading = true) => {
    if (showLoading) {
      setIsLoadingPortfolios(true);
    }
    setPortfoliosError(false);

    try {
      const response = await fetch(GOOGLE_APPS_SCRIPT_URL);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const data: unknown = await response.json();
      if (!data || typeof data !== 'object' || Array.isArray(data)) {
        throw new Error('Unexpected portfolio response format');
      }

      const normalized: PortfoliosByCommittee = {};
      for (const [key, value] of Object.entries(data as Record<string, unknown>)) {
        if (Array.isArray(value)) {
          normalized[key] = value.map((item) => String(item).trim()).filter(Boolean);
        }
      }
      setPortfoliosMap(normalized);
    } catch {
      setPortfoliosMap({});
      setPortfoliosError(true);
    } finally {
      setIsLoadingPortfolios(false);
    }
  }, []);

  useEffect(() => {
    void fetchPortfolios(true);
  }, [fetchPortfolios]);

  useEffect(() => {
    if (!preselectedTarget) return;
    setActiveTab(preselectedTarget.tab);
    if (preselectedTarget.tab === 'single' && preselectedTarget.committee) {
      setSingleForm((prev) => ({
        ...prev,
        committee: preselectedTarget.committee!,
        countryPref1: '',
        countryPref2: '',
      }));
    }
    setErrorMessage(null);
    setSubmittedSummary(null);
  }, [preselectedTarget]);

  const handleTabChange = (tab: DelegationTab) => {
    if (isSubmitting) return;
    setActiveTab(tab);
    setErrorMessage(null);
    setSubmittedSummary(null);
  };

  const handleResetCurrent = () => {
    setErrorMessage(null);
    setSubmittedSummary(null);
    if (activeTab === 'single') setSingleForm(INITIAL_SINGLE());
    if (activeTab === 'double') setDoubleForm(INITIAL_DOUBLE());
    if (activeTab === 'triple') setTripleForm(INITIAL_TRIPLE());
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setErrorMessage(null);

    let payload: GoogleAppsScriptPayload;
    let summary: {
      tabLabel: string;
      committee: string;
      applicant: string;
      transactionId: string;
    };

    if (activeTab === 'single') {
      const personErr = validateDelegatePerson(singleForm, 'Delegate');
      if (personErr) {
        setErrorMessage(personErr);
        return;
      }
      if (!singleForm.previousExperience.trim()) {
        setErrorMessage('Please enter your previous MUN experience (or write "None").');
        return;
      }
      if (!singleForm.committee) {
        setErrorMessage('Please select a committee.');
        return;
      }
      if (!singleForm.countryPref1.trim()) {
        setErrorMessage('Please select or enter Country Preference 1.');
        return;
      }
      if (!singleForm.countryPref2.trim()) {
        setErrorMessage('Please select or enter Country Preference 2.');
        return;
      }
      if (
        singleForm.countryPref1.trim().toLowerCase() ===
        singleForm.countryPref2.trim().toLowerCase()
      ) {
        setErrorMessage('Preference 1 and Preference 2 cannot be the same.');
        return;
      }
      if (!singleForm.transactionId.trim()) {
        setErrorMessage('Please enter your UPI Transaction ID / UTR.');
        return;
      }
      if (!UTR_PATTERN.test(singleForm.transactionId.trim())) {
        setErrorMessage(UTR_FORMAT_ERROR);
        return;
      }

      payload = {
        type: `Single Delegation - ${singleForm.committee}`,
        del1Name: singleForm.name.trim(),
        del1Mobile: singleForm.mobile.trim(),
        del1Email: singleForm.email.trim(),
        del1Inst: singleForm.institution.trim(),
        del1Grade: singleForm.grade.trim(),
        del1Age: singleForm.age.trim(),
        del1PrevExp: singleForm.previousExperience.trim(),
        del1Ref: singleForm.reference.trim(),
        del2Name: '',
        del2Mobile: '',
        del2Email: '',
        del2Inst: '',
        del2Grade: '',
        del2Age: '',
        del3Name: '',
        del3Mobile: '',
        del3Email: '',
        del3Inst: '',
        del3Grade: '',
        del3Age: '',
        pref1: singleForm.countryPref1.trim(),
        pref2: singleForm.countryPref2.trim(),
        utr: singleForm.transactionId.trim(),
      };

      summary = {
        tabLabel: 'Single Delegation',
        committee: singleForm.committee,
        applicant: singleForm.name.trim(),
        transactionId: singleForm.transactionId.trim(),
      };
    } else if (activeTab === 'double') {
      const d1Err = validateDelegatePerson(doubleForm.delegate1, 'Delegate 1');
      if (d1Err) {
        setErrorMessage(d1Err);
        return;
      }
      const d2Err = validateDelegatePerson(doubleForm.delegate2, 'Delegate 2');
      if (d2Err) {
        setErrorMessage(d2Err);
        return;
      }
      if (!doubleForm.rolePref1.trim()) {
        setErrorMessage('Please select or enter Role Preference 1.');
        return;
      }
      if (!doubleForm.rolePref2.trim()) {
        setErrorMessage('Please select or enter Role Preference 2.');
        return;
      }
      if (
        doubleForm.rolePref1.trim().toLowerCase() ===
        doubleForm.rolePref2.trim().toLowerCase()
      ) {
        setErrorMessage('Preference 1 and Preference 2 cannot be the same.');
        return;
      }
      if (!doubleForm.transactionId.trim()) {
        setErrorMessage('Please enter your UPI Transaction ID / UTR.');
        return;
      }
      if (!UTR_PATTERN.test(doubleForm.transactionId.trim())) {
        setErrorMessage(UTR_FORMAT_ERROR);
        return;
      }

      payload = {
        type: 'Double Delegation - CBI',
        del1Name: doubleForm.delegate1.name.trim(),
        del1Mobile: doubleForm.delegate1.mobile.trim(),
        del1Email: doubleForm.delegate1.email.trim(),
        del1Inst: doubleForm.delegate1.institution.trim(),
        del1Grade: doubleForm.delegate1.grade.trim(),
        del1Age: doubleForm.delegate1.age.trim(),
        del1PrevExp: '',
        del1Ref: '',
        del2Name: doubleForm.delegate2.name.trim(),
        del2Mobile: doubleForm.delegate2.mobile.trim(),
        del2Email: doubleForm.delegate2.email.trim(),
        del2Inst: doubleForm.delegate2.institution.trim(),
        del2Grade: doubleForm.delegate2.grade.trim(),
        del2Age: doubleForm.delegate2.age.trim(),
        del3Name: '',
        del3Mobile: '',
        del3Email: '',
        del3Inst: '',
        del3Grade: '',
        del3Age: '',
        pref1: doubleForm.rolePref1.trim(),
        pref2: doubleForm.rolePref2.trim(),
        utr: doubleForm.transactionId.trim(),
      };

      summary = {
        tabLabel: 'Double Delegation',
        committee: 'CBI (Central Bureau of Investigation)',
        applicant: `${doubleForm.delegate1.name.trim()} & ${doubleForm.delegate2.name.trim()}`,
        transactionId: doubleForm.transactionId.trim(),
      };
    } else {
      // Triple Delegation (IPL)
      const t1Err = validateDelegatePerson(tripleForm.delegate1, 'Delegate 1');
      if (t1Err) {
        setErrorMessage(t1Err);
        return;
      }
      const t2Err = validateDelegatePerson(tripleForm.delegate2, 'Delegate 2');
      if (t2Err) {
        setErrorMessage(t2Err);
        return;
      }
      const t3Err = validateDelegatePerson(tripleForm.delegate3, 'Delegate 3');
      if (t3Err) {
        setErrorMessage(t3Err);
        return;
      }
      if (!tripleForm.teamPref1.trim()) {
        setErrorMessage('Please select or enter Team Preference 1.');
        return;
      }
      if (!tripleForm.teamPref2.trim()) {
        setErrorMessage('Please select or enter Team Preference 2.');
        return;
      }
      if (
        tripleForm.teamPref1.trim().toLowerCase() ===
        tripleForm.teamPref2.trim().toLowerCase()
      ) {
        setErrorMessage('Preference 1 and Preference 2 cannot be the same.');
        return;
      }
      if (!tripleForm.transactionId.trim()) {
        setErrorMessage('Please enter your UPI Transaction ID / UTR.');
        return;
      }
      if (!UTR_PATTERN.test(tripleForm.transactionId.trim())) {
        setErrorMessage(UTR_FORMAT_ERROR);
        return;
      }

      payload = {
        type: 'Triple Delegation - IPL',
        del1Name: tripleForm.delegate1.name.trim(),
        del1Mobile: tripleForm.delegate1.mobile.trim(),
        del1Email: tripleForm.delegate1.email.trim(),
        del1Inst: tripleForm.delegate1.institution.trim(),
        del1Grade: tripleForm.delegate1.grade.trim(),
        del1Age: tripleForm.delegate1.age.trim(),
        del1PrevExp: '',
        del1Ref: '',
        del2Name: tripleForm.delegate2.name.trim(),
        del2Mobile: tripleForm.delegate2.mobile.trim(),
        del2Email: tripleForm.delegate2.email.trim(),
        del2Inst: tripleForm.delegate2.institution.trim(),
        del2Grade: tripleForm.delegate2.grade.trim(),
        del2Age: tripleForm.delegate2.age.trim(),
        del3Name: tripleForm.delegate3.name.trim(),
        del3Mobile: tripleForm.delegate3.mobile.trim(),
        del3Email: tripleForm.delegate3.email.trim(),
        del3Inst: tripleForm.delegate3.institution.trim(),
        del3Grade: tripleForm.delegate3.grade.trim(),
        del3Age: tripleForm.delegate3.age.trim(),
        pref1: tripleForm.teamPref1.trim(),
        pref2: tripleForm.teamPref2.trim(),
        utr: tripleForm.transactionId.trim(),
      };

      summary = {
        tabLabel: 'Triple Delegation',
        committee: 'IPL (Indian Premier League)',
        applicant: `${tripleForm.delegate1.name.trim()}, ${tripleForm.delegate2.name.trim()} & ${tripleForm.delegate3.name.trim()}`,
        transactionId: tripleForm.transactionId.trim(),
      };
    }

    setIsSubmitting(true);
    try {
      await submitRegistration(payload);

      if (activeTab === 'single') setSingleForm(INITIAL_SINGLE());
      if (activeTab === 'double') setDoubleForm(INITIAL_DOUBLE());
      if (activeTab === 'triple') setTripleForm(INITIAL_TRIPLE());

      setSubmittedSummary(summary);
      void fetchPortfolios(false);
    } catch {
      setErrorMessage(
        'Could not reach the registration server. Please check your internet connection and try submitting again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section
      id="delegate-registration"
      aria-labelledby="delegate-registration-heading"
      className="relative z-10 mx-auto w-full max-w-5xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24"
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.12 }}
        transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
      >
        {/* Section Heading */}
        <div className="mb-10 text-center">
          <p className="text-xs font-medium tracking-[0.18em] text-[#D4AF37]">
            04. Delegate Intake
          </p>
          <h2
            id="delegate-registration-heading"
            className="mt-2 font-serif text-3xl leading-tight font-semibold tracking-tight text-[#FAF6EE] sm:text-4xl lg:text-[2.75rem] [text-wrap:balance]"
          >
            Delegate Registration
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-[#D6C7B2] sm:text-base">
            Select your delegation format below—Single, Double (CBI), or Triple (IPL)—complete
            delegate details, and submit your UPI transaction reference.
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="mb-7 flex justify-center">
          <div
            role="tablist"
            aria-label="Delegation Format"
            className="aurora-glass-pill grid w-full max-w-2xl grid-cols-1 gap-1.5 rounded-2xl p-1.5 sm:grid-cols-3 sm:rounded-full"
          >
            {TAB_OPTIONS.map((tab) => {
              const isSelected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => handleTabChange(tab.id)}
                  className={`flex min-h-[44px] flex-col items-center justify-center rounded-xl px-4 py-2 text-center whitespace-nowrap shrink-0 transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4AF37] sm:rounded-full ${
                    isSelected
                      ? 'bg-gradient-to-r from-[#D4AF37] via-[#E5C667] to-[#C69C2B] text-[#1A100A] shadow-[0_8px_24px_-6px_rgba(212,175,55,0.65)]'
                      : 'text-[#D6C7B2] hover:bg-white/5 hover:text-[#FAF6EE]'
                  }`}
                >
                  <span className="text-xs font-semibold tracking-wide sm:text-sm">
                    {tab.label}
                  </span>
                  <span
                    className={`text-[10px] tracking-wider ${
                      isSelected ? 'text-[#1A100A]/80 font-medium' : 'text-[#C5B49A]/80'
                    }`}
                  >
                    {tab.subtitle}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Main Glassmorphic Form Surface */}
        <HoverBorderGradient roundedClassName="rounded-3xl">
          <CardSpotlight className="rounded-3xl p-6 sm:p-10 lg:p-12">
            <AnimatePresence mode="wait">
              {submittedSummary ? (
                <motion.div
                  key="registration-confirmation"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                  className="mx-auto flex max-w-xl flex-col items-center py-6 text-center"
                >
                  <div className="flex h-16 w-16 items-center justify-center rounded-full border border-[#D4AF37]/60 bg-[#D4AF37]/15 shadow-[0_0_32px_rgba(212,175,55,0.3)]">
                    <CheckCircle2 className="h-8 w-8 text-[#F3E5AB]" aria-hidden="true" />
                  </div>
                  <h3 className="mt-5 font-serif text-2xl font-semibold text-[#FAF6EE] sm:text-3xl">
                    Application Submitted Successfully!
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#E6DAC6] sm:text-base">
                    Thank you,{' '}
                    <span className="font-semibold text-[#F3E5AB]">
                      {submittedSummary.applicant}
                    </span>
                    . Your <span className="font-medium text-[#FAF6EE]">{submittedSummary.tabLabel}</span>{' '}
                    registration for{' '}
                    <span className="font-medium text-[#FAF6EE]">{submittedSummary.committee}</span>{' '}
                    (UTR: <span className="tabular-nums text-[#F3E5AB]">{submittedSummary.transactionId}</span>)
                    has been successfully submitted to our Secretariat records.
                  </p>
                  <button
                    type="button"
                    onClick={handleResetCurrent}
                    className="mt-7 inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#D4AF37]/45 bg-[#1A100A]/85 px-6 py-2.5 text-xs font-semibold tracking-wide text-[#F3E5AB] whitespace-nowrap transition-colors hover:border-[#D4AF37] hover:bg-[#D4AF37]/15"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Submit Another Delegation</span>
                  </button>
                </motion.div>
              ) : (
                <motion.form
                  key={`form-${activeTab}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                  onSubmit={handleSubmit}
                  noValidate
                  className="space-y-8"
                >
                  {/* FORM 1: SINGLE DELEGATION */}
                  {activeTab === 'single' && (
                    <>
                      <div className="flex flex-col justify-between gap-2 border-b border-[#D4AF37]/20 pb-5 sm:flex-row sm:items-end">
                        <div>
                          <p className="text-xs font-medium tracking-[0.15em] text-[#D4AF37]">
                            Form 1 · Individual Entry
                          </p>
                          <h3 className="mt-1 font-serif text-2xl font-semibold text-[#FAF6EE]">
                            Single Delegation
                          </h3>
                        </div>
                        <p className="text-xs text-[#C5B49A]">
                          UNCSW · UNEP · AIPPM · IPC
                        </p>
                      </div>

                      <DelegateFieldsBlock
                        idPrefix={`${baseId}-single`}
                        values={singleForm}
                        onChange={(field, val) =>
                          setSingleForm((prev) => ({ ...prev, [field]: val }))
                        }
                      />

                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                          <label htmlFor={`${baseId}-single-exp`} className={LABEL_CLASS}>
                            Previous Experience <span className="text-[#D4AF37]">*</span>
                          </label>
                          <input
                            id={`${baseId}-single-exp`}
                            type="text"
                            required
                            value={singleForm.previousExperience}
                            onChange={(e) =>
                              setSingleForm((prev) => ({
                                ...prev,
                                previousExperience: e.target.value,
                              }))
                            }
                            placeholder="e.g., 3 MUNs (High Commendation) or First-time Delegate"
                            className={INPUT_CLASS}
                          />
                        </div>

                        <div>
                          <label htmlFor={`${baseId}-single-ref`} className={LABEL_CLASS}>
                            Reference
                          </label>
                          <input
                            id={`${baseId}-single-ref`}
                            type="text"
                            value={singleForm.reference}
                            onChange={(e) =>
                              setSingleForm((prev) => ({
                                ...prev,
                                reference: e.target.value,
                              }))
                            }
                            placeholder="Campus Ambassador / Secretariat / Friend (Optional)"
                            className={INPUT_CLASS}
                          />
                        </div>
                      </div>

                      <div className="space-y-4 border-t border-[#D4AF37]/20 pt-7">
                        <div>
                          <label htmlFor={`${baseId}-single-committee`} className={LABEL_CLASS}>
                            Committee <span className="text-[#D4AF37]">*</span>
                          </label>
                          <div className="relative">
                            <select
                              id={`${baseId}-single-committee`}
                              required
                              value={singleForm.committee}
                              onChange={(e) =>
                                setSingleForm((prev) => ({
                                  ...prev,
                                  committee: e.target.value as SingleCommitteeOption | '',
                                  countryPref1: '',
                                  countryPref2: '',
                                }))
                              }
                              className={`${INPUT_CLASS} appearance-none pr-10`}
                            >
                              <option value="" className="bg-[#1A100A] text-[#A9967B]">
                                -- Select Committee --
                              </option>
                              {SINGLE_COMMITTEES.map((comm) => (
                                <option
                                  key={comm}
                                  value={comm}
                                  className="bg-[#1A100A] text-[#FAF6EE]"
                                >
                                  {comm}
                                </option>
                              ))}
                            </select>
                            <ChevronDown
                              className="pointer-events-none absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 text-[#D4AF37]"
                              aria-hidden="true"
                            />
                          </div>
                        </div>

                        <PortfolioPreferencesPair
                          idPrefix={`${baseId}-country-pref`}
                          label1="Country Preference 1"
                          label2="Country Preference 2"
                          textPlaceholder1="First portfolio / country / beat preference"
                          textPlaceholder2="Second portfolio / country / beat preference"
                          committee={singleForm.committee}
                          pref1={singleForm.countryPref1}
                          pref2={singleForm.countryPref2}
                          onPref1Change={(val) =>
                            setSingleForm((prev) => ({ ...prev, countryPref1: val }))
                          }
                          onPref2Change={(val) =>
                            setSingleForm((prev) => ({ ...prev, countryPref2: val }))
                          }
                          portfoliosMap={portfoliosMap}
                          isLoadingPortfolios={isLoadingPortfolios}
                          portfoliosError={portfoliosError}
                        />
                      </div>

                      <PaymentSection
                        inputId={`${baseId}-single-utr`}
                        transactionId={singleForm.transactionId}
                        onTransactionIdChange={(val) =>
                          setSingleForm((prev) => ({ ...prev, transactionId: val }))
                        }
                      />
                    </>
                  )}

                  {/* FORM 2: DOUBLE DELEGATION (CBI) */}
                  {activeTab === 'double' && (
                    <>
                      <div className="border-b border-[#D4AF37]/20 pb-5">
                        <p className="text-xs font-medium tracking-[0.15em] text-[#D4AF37]">
                          Form 2 · Double Delegation
                        </p>
                        <h3 className="mt-1 font-serif text-2xl font-semibold text-[#FAF6EE]">
                          Committee: CBI (Central Bureau of Investigation)
                        </h3>
                      </div>

                      <DelegateFieldsBlock
                        heading="Delegate 1"
                        idPrefix={`${baseId}-double-d1`}
                        values={doubleForm.delegate1}
                        onChange={(field, val) =>
                          setDoubleForm((prev) => ({
                            ...prev,
                            delegate1: { ...prev.delegate1, [field]: val },
                          }))
                        }
                      />

                      <div className="border-t border-[#D4AF37]/20 pt-7">
                        <DelegateFieldsBlock
                          heading="Delegate 2"
                          idPrefix={`${baseId}-double-d2`}
                          values={doubleForm.delegate2}
                          onChange={(field, val) =>
                            setDoubleForm((prev) => ({
                              ...prev,
                              delegate2: { ...prev.delegate2, [field]: val },
                            }))
                          }
                        />
                      </div>

                      <div className="border-t border-[#D4AF37]/20 pt-7">
                        <PortfolioPreferencesPair
                          idPrefix={`${baseId}-role-pref`}
                          label1="Role Preference 1"
                          label2="Role Preference 2"
                          textPlaceholder1="First investigative role preference"
                          textPlaceholder2="Second investigative role preference"
                          committee="CBI"
                          pref1={doubleForm.rolePref1}
                          pref2={doubleForm.rolePref2}
                          onPref1Change={(val) =>
                            setDoubleForm((prev) => ({ ...prev, rolePref1: val }))
                          }
                          onPref2Change={(val) =>
                            setDoubleForm((prev) => ({ ...prev, rolePref2: val }))
                          }
                          portfoliosMap={portfoliosMap}
                          isLoadingPortfolios={isLoadingPortfolios}
                          portfoliosError={portfoliosError}
                        />
                      </div>

                      <PaymentSection
                        inputId={`${baseId}-double-utr`}
                        transactionId={doubleForm.transactionId}
                        onTransactionIdChange={(val) =>
                          setDoubleForm((prev) => ({ ...prev, transactionId: val }))
                        }
                      />
                    </>
                  )}

                  {/* FORM 3: TRIPLE DELEGATION (IPL) */}
                  {activeTab === 'triple' && (
                    <>
                      <div className="border-b border-[#D4AF37]/20 pb-5">
                        <p className="text-xs font-medium tracking-[0.15em] text-[#D4AF37]">
                          Form 3 · Triple Delegation
                        </p>
                        <h3 className="mt-1 font-serif text-2xl font-semibold text-[#FAF6EE]">
                          Committee: IPL (Indian Premier League)
                        </h3>
                      </div>

                      <DelegateFieldsBlock
                        heading="Delegate 1"
                        idPrefix={`${baseId}-triple-d1`}
                        values={tripleForm.delegate1}
                        onChange={(field, val) =>
                          setTripleForm((prev) => ({
                            ...prev,
                            delegate1: { ...prev.delegate1, [field]: val },
                          }))
                        }
                      />

                      <div className="border-t border-[#D4AF37]/20 pt-7">
                        <DelegateFieldsBlock
                          heading="Delegate 2"
                          idPrefix={`${baseId}-triple-d2`}
                          values={tripleForm.delegate2}
                          onChange={(field, val) =>
                            setTripleForm((prev) => ({
                              ...prev,
                              delegate2: { ...prev.delegate2, [field]: val },
                            }))
                          }
                        />
                      </div>

                      <div className="border-t border-[#D4AF37]/20 pt-7">
                        <DelegateFieldsBlock
                          heading="Delegate 3"
                          idPrefix={`${baseId}-triple-d3`}
                          values={tripleForm.delegate3}
                          onChange={(field, val) =>
                            setTripleForm((prev) => ({
                              ...prev,
                              delegate3: { ...prev.delegate3, [field]: val },
                            }))
                          }
                        />
                      </div>

                      <div className="border-t border-[#D4AF37]/20 pt-7">
                        <PortfolioPreferencesPair
                          idPrefix={`${baseId}-team-pref`}
                          label1="Team Preference 1"
                          label2="Team Preference 2"
                          textPlaceholder1="First franchise preference (e.g., CSK, MI, RCB)"
                          textPlaceholder2="Second franchise preference"
                          committee="IPL"
                          pref1={tripleForm.teamPref1}
                          pref2={tripleForm.teamPref2}
                          onPref1Change={(val) =>
                            setTripleForm((prev) => ({ ...prev, teamPref1: val }))
                          }
                          onPref2Change={(val) =>
                            setTripleForm((prev) => ({ ...prev, teamPref2: val }))
                          }
                          portfoliosMap={portfoliosMap}
                          isLoadingPortfolios={isLoadingPortfolios}
                          portfoliosError={portfoliosError}
                        />
                      </div>

                      <PaymentSection
                        inputId={`${baseId}-triple-utr`}
                        transactionId={tripleForm.transactionId}
                        onTransactionIdChange={(val) =>
                          setTripleForm((prev) => ({ ...prev, transactionId: val }))
                        }
                      />
                    </>
                  )}

                  {/* Validation Error Message */}
                  {errorMessage && (
                    <div
                      role="alert"
                      className="flex items-center gap-2.5 rounded-xl border border-red-500/45 bg-red-950/45 px-4 py-3 text-sm font-medium text-red-200"
                    >
                      <AlertTriangle className="h-4 w-4 shrink-0 text-red-400" aria-hidden="true" />
                      <span>{errorMessage}</span>
                    </div>
                  )}

                  {/* Submit Action */}
                  <div className="flex flex-col items-center justify-between gap-4 border-t border-[#D4AF37]/20 pt-6 sm:flex-row">
                    <p className="text-xs text-[#C5B49A]">
                      All required fields marked with <span className="text-[#D4AF37]">*</span> must
                      be completed accurately.
                    </p>

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="group inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full border border-[#F3E5AB]/55 bg-gradient-to-r from-[#D4AF37] via-[#E5C667] to-[#C69C2B] px-8 py-3 text-sm font-semibold text-[#1A100A] whitespace-nowrap shadow-[0_14px_36px_-10px_rgba(212,175,55,0.6)] transition-transform duration-200 hover:scale-[1.02] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F3E5AB] disabled:pointer-events-none disabled:opacity-70 sm:w-auto"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                          <span>Submitting...</span>
                        </>
                      ) : (
                        <>
                          <span>Submit Application</span>
                          <ArrowUpRight
                            className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                            aria-hidden="true"
                          />
                        </>
                      )}
                    </button>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>
          </CardSpotlight>
        </HoverBorderGradient>
      </motion.div>
    </section>
  );
}
