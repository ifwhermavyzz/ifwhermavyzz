import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowUpRight,
  Check,
  ChevronDown,
  Download,
  Loader2,
  QrCode,
  RotateCcw,
  Search,
  Users,
  X,
} from 'lucide-react';
import { BRAND_ASSETS } from '../data/committees';
import {
  EARLY_BIRD_END_LABEL,
  STAGE_LABELS,
  getDelegationFeeDisplay,
} from '../data/fees';
import { EVENT_INFO } from '../eventInfo';
import { submitRegistration, type GoogleAppsScriptPayload } from '../lib/api';
import { GOOGLE_APPS_SCRIPT_URL } from '../lib/config';
import { MagneticInteractive } from './motion/EditorialPrimitives';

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

interface ApplyDossierPageProps {
  preselectedTarget?: RegistrationTarget | null;
  onBackToHome: () => void;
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

const TAB_OPTIONS: { id: DelegationTab; label: string; subtitle: string; code: string }[] = [
  { id: 'single', label: 'Single', subtitle: '1 Delegate', code: 'TAB A' },
  { id: 'double', label: 'Double (CBI)', subtitle: '2 Delegates', code: 'TAB B' },
  { id: 'triple', label: 'Triple (IPL)', subtitle: '3 Delegates', code: 'TAB C' },
];

const PAPER_INPUT_CLASS =
  'min-h-[46px] w-full rounded-[2px] border border-[#1C1710]/30 bg-[#F7F1E2] px-3.5 py-2.5 font-sans text-base text-[#1C1710] placeholder:text-[#1C1710]/45 transition-colors duration-150 focus:border-[#1C1710] focus:bg-[#FFFBF0] focus:outline-none focus:ring-2 focus:ring-[#C9A84C]/45';

const PAPER_LABEL_CLASS =
  'mb-1.5 block font-typewriter text-xs uppercase tracking-[0.07em] text-[#1C1710]';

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
const UTR_FORMAT_ERROR =
  'UTR / Transaction ID can contain only letters and numbers (no spaces or symbols).';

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

function PaperClipMark() {
  return (
    <svg
      viewBox="0 0 28 54"
      fill="none"
      aria-hidden="true"
      className="pointer-events-none h-10 w-5 text-[#6D6557] drop-shadow-sm"
    >
      <path
        d="M19 14v24a7 7 0 0 1-14 0V12a9 9 0 0 1 18 0v23a5 5 0 0 1-10 0V16"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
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

interface SearchablePortfolioSelectProps {
  id: string;
  label: string;
  value: string;
  options: string[];
  disabled: boolean;
  placeholder: string;
  onChange: (val: string) => void;
}

function SearchablePortfolioSelect({
  id,
  label,
  value,
  options,
  disabled,
  placeholder,
  onChange,
}: SearchablePortfolioSelectProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const listboxId = `${id}-listbox`;

  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [highlightedIndex, setHighlightedIndex] = useState(0);

  const matchingOptions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter((opt) => opt.toLowerCase().includes(q));
  }, [options, query]);

  useEffect(() => {
    if (disabled) {
      setIsOpen(false);
      setQuery('');
    }
  }, [disabled]);

  useEffect(() => {
    if (!isOpen) return;
    const handlePointerDown = (e: MouseEvent | TouchEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
        setQuery('');
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('touchstart', handlePointerDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('touchstart', handlePointerDown);
    };
  }, [isOpen]);

  useEffect(() => {
    setHighlightedIndex(0);
  }, [query, isOpen]);

  const commitOption = (option: string) => {
    if (!options.includes(option)) return;
    onChange(option);
    setQuery('');
    setIsOpen(false);
  };

  const handleOpen = () => {
    if (disabled) return;
    setQuery('');
    setIsOpen(true);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (disabled) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!isOpen) {
        handleOpen();
        return;
      }
      setHighlightedIndex((prev) =>
        matchingOptions.length === 0 ? 0 : (prev + 1) % matchingOptions.length
      );
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (!isOpen) {
        handleOpen();
        return;
      }
      setHighlightedIndex((prev) =>
        matchingOptions.length === 0
          ? 0
          : (prev - 1 + matchingOptions.length) % matchingOptions.length
      );
    } else if (e.key === 'Enter') {
      if (isOpen) {
        e.preventDefault();
        const picked = matchingOptions[highlightedIndex] ?? (matchingOptions.length === 1 ? matchingOptions[0] : undefined);
        if (picked) {
          commitOption(picked);
          inputRef.current?.blur();
        }
      }
    } else if (e.key === 'Escape') {
      if (isOpen) {
        e.preventDefault();
        setIsOpen(false);
        setQuery('');
      }
    } else if (e.key === 'Tab') {
      setIsOpen(false);
      setQuery('');
    }
  };

  const displayValue = isOpen ? query : disabled ? '' : value;
  const effectivePlaceholder = isOpen && value ? value : placeholder;

  return (
    <div ref={containerRef} className="relative">
      <label htmlFor={id} className={PAPER_LABEL_CLASS}>
        {label} <span className="text-[#8E2A1E]">*</span>
      </label>

      <div className="relative">
        <Search
          className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#1C1710]/55"
          aria-hidden="true"
        />
        <input
          ref={inputRef}
          id={id}
          type="text"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={isOpen}
          aria-controls={listboxId}
          aria-activedescendant={
            isOpen && matchingOptions[highlightedIndex]
              ? `${id}-opt-${highlightedIndex}`
              : undefined
          }
          autoComplete="off"
          required={!disabled}
          disabled={disabled}
          value={displayValue}
          placeholder={effectivePlaceholder}
          onFocus={handleOpen}
          onClick={handleOpen}
          onChange={(e) => {
            if (!isOpen) setIsOpen(true);
            setQuery(e.target.value);
          }}
          onBlur={() => {
            // Defer close slightly unless already closed, ensuring strict list-only value
            setIsOpen(false);
            setQuery('');
          }}
          onKeyDown={handleKeyDown}
          className={`${PAPER_INPUT_CLASS} pl-9 pr-14 disabled:cursor-not-allowed disabled:bg-[#E1D5B8] disabled:text-[#1C1710]/50`}
        />

        <div className="absolute top-1/2 right-2 flex -translate-y-1/2 items-center gap-0.5">
          {value && !disabled && (
            <button
              type="button"
              tabIndex={-1}
              aria-label={`Clear ${label}`}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                onChange('');
                setQuery('');
                setIsOpen(true);
                inputRef.current?.focus();
              }}
              className="inline-flex h-7 w-7 items-center justify-center rounded-[2px] text-[#1C1710]/60 transition-colors hover:bg-[#E1D5B8] hover:text-[#1C1710]"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
          <button
            type="button"
            tabIndex={-1}
            disabled={disabled}
            aria-label={`Toggle ${label} options`}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              if (disabled) return;
              if (isOpen) {
                setIsOpen(false);
                setQuery('');
              } else {
                handleOpen();
                inputRef.current?.focus();
              }
            }}
            className="inline-flex h-7 w-7 items-center justify-center rounded-[2px] text-[#1C1710]/70 transition-colors hover:text-[#1C1710] disabled:pointer-events-none disabled:opacity-40"
          >
            <ChevronDown
              className={`h-4 w-4 transition-transform duration-150 ${isOpen ? 'rotate-180' : ''}`}
              aria-hidden="true"
            />
          </button>
        </div>
      </div>

      {isOpen && !disabled && (
        <div
          id={listboxId}
          role="listbox"
          aria-label={label}
          className="absolute right-0 left-0 z-40 mt-1 max-h-56 overflow-y-auto overscroll-contain rounded-[2px] border border-[#1C1710]/30 bg-[#F7F1E2] py-1 shadow-[0_14px_30px_rgba(28,23,16,0.22)]"
        >
          {matchingOptions.length === 0 ? (
            <div className="px-3.5 py-2.5 font-sans text-sm text-[#1C1710]/60">
              {options.length === 0
                ? 'No options available.'
                : `No match for "${query.trim()}". Select from the list.`}
            </div>
          ) : (
            matchingOptions.map((option, idx) => {
              const isSelected = option === value;
              const isHighlighted = idx === highlightedIndex;
              return (
                <button
                  key={option}
                  id={`${id}-opt-${idx}`}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onMouseDown={(e) => e.preventDefault()}
                  onMouseEnter={() => setHighlightedIndex(idx)}
                  onClick={() => commitOption(option)}
                  className={`flex w-full items-center justify-between gap-2 px-3.5 py-2.5 text-left font-sans text-sm transition-colors ${
                    isSelected
                      ? 'bg-[#E1D5B8] font-medium text-[#1C1710]'
                      : isHighlighted
                        ? 'bg-[#EAE0C8] text-[#1C1710]'
                        : 'text-[#1C1710] hover:bg-[#EAE0C8]'
                  }`}
                >
                  <span className="truncate">{option}</span>
                  {isSelected && (
                    <Check className="h-3.5 w-3.5 shrink-0 text-[#8E2A1E]" aria-hidden="true" />
                  )}
                </button>
              );
            })
          )}
        </div>
      )}
    </div>
  );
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
          <label htmlFor={inputId} className={PAPER_LABEL_CLASS}>
            {label} <span className="text-[#8E2A1E]">*</span>
          </label>
          <input
            id={inputId}
            type="text"
            required
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={textPlaceholder}
            className={PAPER_INPUT_CLASS}
          />
        </div>
      );
    }

    const filteredOptions = availablePortfolios.filter((option) => option !== otherValue);
    const isDisabled = !hasCommittee || isLoadingPortfolios;

    let placeholderOption = `Search or select ${label.toLowerCase()}...`;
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
      <SearchablePortfolioSelect
        id={inputId}
        label={label}
        value={isDisabled ? '' : value}
        options={filteredOptions}
        disabled={isDisabled}
        placeholder={placeholderOption}
        onChange={onChange}
      />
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
        <div className="flex items-center gap-2 border-b border-[#1C1710]/15 pb-2">
          <Users className="h-4 w-4 text-[#8E2A1E]" aria-hidden="true" />
          <h4 className="font-typewriter text-sm tracking-[0.1em] uppercase text-[#1C1710]">
            {heading}
          </h4>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div>
          <label htmlFor={`${idPrefix}-name`} className={PAPER_LABEL_CLASS}>
            Name <span className="text-[#8E2A1E]">*</span>
          </label>
          <input
            id={`${idPrefix}-name`}
            type="text"
            autoComplete="name"
            required
            value={values.name}
            onChange={(e) => onChange('name', e.target.value)}
            placeholder="Full name"
            className={PAPER_INPUT_CLASS}
          />
        </div>

        <div>
          <label htmlFor={`${idPrefix}-mobile`} className={PAPER_LABEL_CLASS}>
            Mobile <span className="text-[#8E2A1E]">*</span>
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
            className={`${PAPER_INPUT_CLASS} tabular-nums`}
          />
        </div>

        <div>
          <label htmlFor={`${idPrefix}-email`} className={PAPER_LABEL_CLASS}>
            Email <span className="text-[#8E2A1E]">*</span>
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
            className={PAPER_INPUT_CLASS}
          />
        </div>

        <div>
          <label htmlFor={`${idPrefix}-institution`} className={PAPER_LABEL_CLASS}>
            Institution <span className="text-[#8E2A1E]">*</span>
          </label>
          <input
            id={`${idPrefix}-institution`}
            type="text"
            autoComplete="organization"
            required
            value={values.institution}
            onChange={(e) => onChange('institution', e.target.value)}
            placeholder="School / University"
            className={PAPER_INPUT_CLASS}
          />
        </div>

        <div>
          <label htmlFor={`${idPrefix}-grade`} className={PAPER_LABEL_CLASS}>
            Grade <span className="text-[#8E2A1E]">*</span>
          </label>
          <input
            id={`${idPrefix}-grade`}
            type="text"
            required
            value={values.grade}
            onChange={(e) => onChange('grade', e.target.value)}
            placeholder="e.g., Grade 11 / 2nd Year"
            className={PAPER_INPUT_CLASS}
          />
        </div>

        <div>
          <label htmlFor={`${idPrefix}-age`} className={PAPER_LABEL_CLASS}>
            Age <span className="text-[#8E2A1E]">*</span>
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
            className={`${PAPER_INPUT_CLASS} tabular-nums`}
          />
        </div>
      </div>
    </div>
  );
}

interface PaymentSectionProps {
  tab: DelegationTab;
  inputId: string;
  transactionId: string;
  onTransactionIdChange: (value: string) => void;
}

function PaymentSection({
  tab,
  inputId,
  transactionId,
  onTransactionIdChange,
}: PaymentSectionProps) {
  const [qrLoadError, setQrLoadError] = useState(false);
  const fee = getDelegationFeeDisplay(tab);

  return (
    <div className="space-y-6 border-t border-[#1C1710]/20 pt-7">
      <div>
        <p className="font-typewriter text-[11px] tracking-[0.18em] uppercase text-[#8E2A1E]">
          Exhibit B // Payment Verification
        </p>
        <h4 className="mt-1 font-serif text-2xl font-semibold text-[#1C1710]">
          Complete UPI Payment &amp; Record Reference
        </h4>
      </div>

      <div className="flex flex-col items-center gap-6 md:flex-row md:items-start md:gap-8">
        {/* Clipped Photo-Print UPI QR Code */}
        <div className="flex shrink-0 flex-col items-center text-center">
          <div className="mb-6 flex flex-col items-center">
            <p className="font-serif text-2xl font-bold tracking-tight text-[#1C1710] sm:text-3xl">
              Amount to pay:{' '}
              {fee.struckAmount !== null && (
                <span className="mr-2 font-sans text-lg font-medium line-through text-[#1C1710]/45 tabular-nums sm:text-xl">
                  Rs {fee.struckAmount}
                </span>
              )}
              <span
                className={
                  fee.isEarlyBird
                    ? 'inline-block border-b-2 border-[#8E2A1E] px-1 text-[#8E2A1E] tabular-nums'
                    : 'text-[#1C1710] tabular-nums'
                }
              >
                Rs {fee.currentAmount}
              </span>
            </p>
            {fee.isEarlyBird && (
              <>
                <span className="mt-1 font-typewriter text-[10px] tracking-[0.14em] uppercase text-[#8E2A1E]">
                  Early Bird (Single Delegation)
                </span>
                <span className="mt-0.5 font-typewriter text-[10px] tracking-[0.14em] uppercase text-[#8E2A1E]/90">
                  {fee.stageLabel}
                </span>
                <span className="mt-0.5 font-typewriter text-[10px] tracking-[0.1em] text-[#1C1710]/70">
                  {EARLY_BIRD_END_LABEL}
                </span>
              </>
            )}
            {!fee.isEarlyBird && (
              <span className="mt-1 font-typewriter text-[10px] tracking-[0.14em] uppercase text-[#1C1710]/75">
                {fee.stageLabel}
              </span>
            )}
            {fee.unit && (
              <span className="mt-0.5 font-typewriter text-[11px] tracking-[0.12em] uppercase text-[#1C1710]/70">
                {fee.unit}
              </span>
            )}
            <span className="mt-1.5 font-sans text-[11px] italic text-[#1C1710]/65">
              {STAGE_LABELS.stage3Note}
            </span>
          </div>

          <div className="relative border border-[#1C1710]/25 bg-[#FBF7EC] p-3 shadow-[0_10px_24px_rgba(28,23,16,0.18)]">
            <div className="absolute -top-4 left-3 z-10">
              <PaperClipMark />
            </div>

            <div className="flex h-44 w-44 items-center justify-center overflow-hidden border border-[#1C1710]/12 bg-white p-2 sm:h-48 sm:w-48">
              {qrLoadError ? (
                <div className="flex flex-col items-center justify-center text-center text-[#1C1710]">
                  <QrCode className="h-14 w-14 text-[#1C1710]/80" strokeWidth={1.5} />
                  <span className="mt-2 text-xs font-semibold">UPI QR Unavailable</span>
                </div>
              ) : (
                <img
                  src={BRAND_ASSETS.paymentQr}
                  alt="Aurora Summit Official UPI Payment QR Code"
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  onError={() => setQrLoadError(true)}
                  className="h-full w-full object-contain"
                />
              )}
            </div>

            <p className="mt-2 font-typewriter text-[10px] tracking-[0.12em] uppercase text-[#1C1710]/80">
              GPay · PhonePe · Paytm
            </p>
          </div>

          <a
            href={BRAND_ASSETS.paymentQr}
            download="Aurora-Summit-UPI-QR.png"
            className="mt-3 inline-flex min-h-[44px] items-center gap-2 border border-[#1C1710]/35 bg-[#F7F1E2] px-4 py-2 font-typewriter text-xs uppercase tracking-[0.08em] text-[#1C1710] whitespace-nowrap transition-colors hover:border-[#C9A84C] hover:bg-[#1C1710] hover:text-[#E9DFC7]"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Save QR to Phone</span>
          </a>

          <p
            role="note"
            className="mt-3 flex max-w-[280px] items-start justify-center gap-1.5 text-center text-xs leading-snug font-bold text-[#8E2A1E] sm:text-sm"
          >
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#8E2A1E]" aria-hidden="true" />
            <span>Note: Registration fees are strictly non-refundable.</span>
          </p>
        </div>

        {/* Transaction ID / UTR Input */}
        <div className="w-full flex-1 space-y-4">
          <p className="font-sans text-sm leading-relaxed text-[#1C1710]/85 sm:text-base">
            Scan the attached UPI QR code with any UPI application—or tap{' '}
            <strong className="font-semibold text-[#1C1710]">Save QR to Phone</strong> on mobile—then
            transcribe your UTR or Transaction Reference Number accurately below.
          </p>

          <div>
            <label htmlFor={inputId} className={PAPER_LABEL_CLASS}>
              Transaction ID / UTR <span className="text-[#8E2A1E]">*</span>
            </label>
            <input
              id={inputId}
              type="text"
              required
              pattern="[A-Za-z0-9]+"
              autoComplete="off"
              value={transactionId}
              onChange={(e) => onTransactionIdChange(e.target.value)}
              placeholder="Enter UPI Transaction ID / UTR"
              className={`${PAPER_INPUT_CLASS} tabular-nums`}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export function ApplyDossierPage({
  preselectedTarget,
  onBackToHome,
}: ApplyDossierPageProps) {
  const baseId = useId();
  const prefersReducedMotion = useReducedMotion();
  const [showWipe, setShowWipe] = useState<boolean>(() => !prefersReducedMotion);
  const [isFolderOpen, setIsFolderOpen] = useState<boolean>(
    Boolean(preselectedTarget?.committee || preselectedTarget?.tab)
  );
  const [activeTab, setActiveTab] = useState<DelegationTab>(
    preselectedTarget?.tab ?? 'single'
  );
  const [singleForm, setSingleForm] = useState<SingleFormState>(() =>
    INITIAL_SINGLE(preselectedTarget?.committee ?? '')
  );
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
    setIsFolderOpen(true);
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
    <div className="dossier-desk-bg relative min-h-screen overflow-x-clip text-[#F3EFE6]">
      {/* Manila Cover Screen Wipe on /apply Entry */}
      {showWipe && !prefersReducedMotion && (
        <motion.div
          aria-hidden="true"
          initial={{ x: '-100%' }}
          animate={{ x: ['-100%', '0%', '100%'] }}
          transition={{
            duration: 0.72,
            times: [0, 0.42, 1],
            ease: [0.22, 1, 0.36, 1],
          }}
          onAnimationComplete={() => setShowWipe(false)}
          className="dossier-paper pointer-events-none fixed inset-0 z-50 flex items-center justify-center border-x-2 border-[#C9A84C]/55 shadow-[0_0_90px_rgba(0,0,0,0.9)] will-change-transform"
        >
          <div className="flex flex-col items-center gap-3 text-center">
            <span className="border-2 border-[#8E2A1E] px-4 py-1 font-typewriter text-sm font-bold tracking-[0.26em] uppercase text-[#8E2A1E] -rotate-6">
              CLASSIFIED // AS-01
            </span>
            <span className="font-serif text-xl font-semibold text-[#1C1710] sm:text-2xl">
              Opening Official Dossier
            </span>
          </div>
        </motion.div>
      )}

      {/* Subtle static archival film grain */}
      <div
        aria-hidden="true"
        className="dossier-grain pointer-events-none fixed inset-0 z-0 opacity-60"
      />

      {/* Minimal Dossier Desk Header */}
      <header className="relative z-20 border-b border-[#C9A84C]/25 bg-[#0B0907]/95">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6 sm:py-3.5 lg:px-8">
          <MagneticInteractive>
            <button
              type="button"
              onClick={onBackToHome}
              className="inline-flex min-h-[42px] items-center gap-2 border border-white/[0.12] px-3 py-1.5 font-typewriter text-[11px] tracking-[0.12em] uppercase text-[#F3EFE6] whitespace-nowrap transition-colors hover:border-[#C9A84C] hover:text-[#C9A84C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A84C] sm:min-h-[44px] sm:px-3.5 sm:text-xs"
            >
              <ArrowLeft className="h-3.5 w-3.5 text-[#C9A84C]" aria-hidden="true" />
              <span>Back to Dossier</span>
            </button>
          </MagneticInteractive>

          <button
            type="button"
            onClick={onBackToHome}
            className="flex items-center gap-2.5 text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C9A84C]"
          >
            <img
              src={BRAND_ASSETS.logo}
              alt="Aurora Summit 1.0 Emblem"
              referrerPolicy="no-referrer"
              className="h-8 w-8 border border-[#C9A84C]/50 object-cover sm:h-9 sm:w-9"
            />
            <span className="hidden font-serif text-lg font-medium tracking-wide text-[#F3EFE6] sm:inline">
              Aurora Summit 1.0
            </span>
          </button>

          <p className="font-typewriter text-[10px] tracking-[0.14em] uppercase text-[#C9A84C] sm:text-[11px]">
            FILE AS-01 // /APPLY
          </p>
        </div>
      </header>

      {/* Main Desk Stage */}
      <motion.main
        initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: prefersReducedMotion ? 0 : 0.45,
          delay: prefersReducedMotion ? 0 : 0.34,
          ease: [0.16, 1, 0.3, 1],
        }}
        className="relative z-10 mx-auto w-full max-w-5xl px-4 pt-4 pb-20 will-change-transform sm:px-6 sm:pt-10 sm:pb-24 lg:px-8"
      >
        <div className="mb-4 text-center sm:mb-9">
          <p className="font-typewriter text-[11px] tracking-[0.22em] uppercase text-[#C9A84C] sm:text-xs">
            CASE INTAKE // DELEGATE CREDENTIALING
          </p>
          <h1 className="mt-1.5 font-serif text-3xl leading-[1.06] font-medium tracking-tight text-[#F3EFE6] sm:mt-2 sm:text-5xl">
            Delegate Application Dossier
          </h1>
          <p className="mx-auto mt-1.5 max-w-xl font-sans text-xs leading-relaxed text-[#9A958C] sm:mt-2.5 sm:text-base">
            Open the classified dossier below, choose your delegation format tab, and file your
            portfolio preferences with UPI payment reference.
          </p>
          <p className="mt-2 font-typewriter text-[11px] tracking-[0.14em] uppercase text-[#C9A84C]">
            <span className="whitespace-nowrap">{EVENT_INFO.dates}</span> · {EVENT_INFO.city} ·{' '}
            <span className="whitespace-nowrap">
              Venue:{' '}
              {EVENT_INFO.venueStatus === 'TBD' ? EVENT_INFO.venueLabel : EVENT_INFO.venueStatus}
            </span>
          </p>
        </div>

        {/* 3D Manila Folder Stage */}
        <div className="relative mx-auto w-full max-w-4xl [perspective:1800px]">
          <AnimatePresence mode="popLayout" initial={false}>
            {!isFolderOpen ? (
              /* STEP 1: CLOSED MANILA FOLDER WITH RED CLASSIFIED STAMP */
              <motion.div
                key="closed-manila-folder"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0, rotateY: 0 }}
                exit={
                  prefersReducedMotion
                    ? { opacity: 0, transition: { duration: 0.18 } }
                    : {
                        rotateY: -108,
                        opacity: 0,
                        transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] },
                      }
                }
                style={{
                  transformOrigin: 'left center',
                  backfaceVisibility: 'hidden',
                  willChange: 'transform, opacity',
                }}
                className="relative mx-auto max-w-2xl pt-2 sm:pt-6"
              >
                {/* Manila Folder Top Tab */}
                <div className="flex justify-end pr-4 sm:pr-10">
                  <div className="dossier-paper border-x border-t border-[#1C1710]/25 px-3.5 py-1.5 font-typewriter text-[10px] tracking-[0.16em] uppercase text-[#1C1710] sm:px-5 sm:py-2 sm:text-[11px]">
                    AS-2026 // DELEGATE INTAKE
                  </div>
                </div>

                {/* Back Folder Edge */}
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 top-2 bottom-0 translate-x-1.5 translate-y-1.5 border border-[#1C1710]/20 bg-[#D1C3A0] sm:top-6"
                />

                {/* Front Manila Cover */}
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => setIsFolderOpen(true)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setIsFolderOpen(true);
                    }
                  }}
                  aria-label="Open Classified Delegate Registration Folder"
                  className="dossier-paper group relative cursor-pointer border border-[#1C1710]/30 p-4 shadow-[0_28px_70px_rgba(0,0,0,0.85)] transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C9A84C] sm:p-10 lg:p-12"
                >
                  {/* Folder Spine Crease */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 left-0 w-2.5 border-r border-[#1C1710]/15 bg-[#D5C7A3]/65 sm:w-4"
                  />

                  <div className="relative pl-2 sm:pl-4">
                    {/* Top Row: Clipped Unaltered Crest Photo + Case Specs */}
                    <div className="flex items-center justify-between gap-3 border-b border-[#1C1710]/20 pb-3.5 sm:items-start sm:gap-6 sm:pb-6">
                      {/* Clipped Photo Badge */}
                      <div className="relative inline-flex w-fit items-center gap-2.5 border border-[#1C1710]/20 bg-[#F7F1E2] p-1.5 pr-3 shadow-[0_6px_14px_rgba(28,23,16,0.16)] sm:gap-3 sm:p-2 sm:pr-4">
                        <div className="absolute -top-3.5 left-2 z-10 sm:-top-4 sm:left-2.5">
                          <PaperClipMark />
                        </div>
                        <img
                          src={BRAND_ASSETS.logo}
                          alt="Aurora Summit Crest Photograph"
                          referrerPolicy="no-referrer"
                          className="h-10 w-10 border border-[#1C1710]/15 object-cover sm:h-14 sm:w-14"
                        />
                        <div>
                          <p className="font-typewriter text-[9px] tracking-[0.14em] uppercase text-[#1C1710]/65 sm:text-[10px]">
                            EXHIBIT 01
                          </p>
                          <p className="font-serif text-sm font-semibold text-[#1C1710] sm:text-base">
                            Aurora Summit 1.0
                          </p>
                        </div>
                      </div>

                      <div className="space-y-0.5 text-right font-typewriter text-[9px] leading-relaxed tracking-[0.1em] uppercase text-[#1C1710]/80 sm:space-y-1 sm:text-[11px] sm:tracking-[0.12em]">
                        <p>CASE: AS-2026-DEL</p>
                        <p>SINGLE · CBI · IPL</p>
                        <p className="hidden sm:block">STATUS: ACCEPTING ENTRIES</p>
                      </div>
                    </div>

                    {/* Center Cover Title + Red CLASSIFIED Stamp */}
                    <div className="relative py-4 text-center sm:py-9">
                      <p className="font-typewriter text-[10px] tracking-[0.2em] uppercase text-[#1C1710]/70 sm:text-xs sm:tracking-[0.22em]">
                        CONFIDENTIAL DELEGATION RECORD
                      </p>
                      <h2 className="mt-1.5 font-serif text-3xl leading-tight font-semibold tracking-tight text-[#1C1710] sm:mt-3 sm:text-5xl">
                        Official Registration File
                      </h2>
                      <p className="mx-auto mt-1.5 max-w-md font-sans text-xs leading-relaxed text-[#1C1710]/80 sm:mt-3 sm:text-sm">
                        Single Council, Double (CBI Crisis), and Triple (IPL Mega Auction) sheets.
                      </p>

                      {/* Crimson CLASSIFIED Rubber Stamp */}
                      <div className="mt-4 flex justify-center sm:mt-7">
                        <div
                          aria-label="Classified Stamp"
                          className="inline-block -rotate-6 border-[3px] border-[#8E2A1E] px-4 py-1 font-typewriter text-base font-bold tracking-[0.24em] uppercase text-[#8E2A1E] opacity-90 shadow-[inset_0_0_0_2px_rgba(142,42,30,0.22)] sm:px-5 sm:py-1.5 sm:text-2xl sm:tracking-[0.26em]"
                        >
                          CLASSIFIED
                        </div>
                      </div>
                    </div>

                    {/* Bottom Tap Action */}
                    <div className="flex flex-col items-center justify-between gap-2.5 border-t border-[#1C1710]/20 pt-3.5 sm:flex-row sm:gap-3 sm:pt-6">
                      <span className="font-typewriter text-[10px] tracking-[0.12em] uppercase text-[#1C1710]/70 sm:text-[11px]">
                        TAP FOLDER TO OPEN IN 3D
                      </span>
                      <span className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 border border-[#1C1710] bg-[#1C1710] px-6 py-2.5 font-typewriter text-xs tracking-[0.14em] uppercase text-[#E9DFC7] transition-colors group-hover:border-[#C9A84C] group-hover:text-[#C9A84C] sm:min-h-[46px] sm:w-auto">
                        <span>Open Your File</span>
                        <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                      </span>
                    </div>
                  </div>
                </div>
              </motion.div>
            ) : (
              /* STEP 2–5: OPENED DOSSIER WITH FOLDER TABS & RULED PAPER FORM */
              <motion.div
                key="opened-manila-dossier"
                initial={
                  prefersReducedMotion
                    ? { opacity: 0 }
                    : { opacity: 0, scale: 0.985, y: 10 }
                }
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.985 }}
                transition={{
                  duration: prefersReducedMotion ? 0.18 : 0.7,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="w-full"
              >
                {/* Physical Manila Folder Tabs Row */}
                <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                  <div
                    role="tablist"
                    aria-label="Delegation Format Tabs"
                    className="grid w-full grid-cols-3 gap-1 sm:w-auto sm:gap-1.5"
                  >
                    {TAB_OPTIONS.map((tab) => {
                      const isSelected = activeTab === tab.id;
                      const fee = getDelegationFeeDisplay(tab.id);
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          role="tab"
                          aria-selected={isSelected}
                          onClick={() => handleTabChange(tab.id)}
                          className={`relative flex min-h-[54px] flex-col items-start justify-center border-x border-t px-2.5 py-2 text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A84C] sm:min-w-[168px] sm:px-5 ${
                            isSelected
                              ? 'z-10 border-[#1C1710]/30 border-t-2 border-t-[#C9A84C] bg-[#E9DFC7] text-[#1C1710]'
                              : 'border-[#1C1710]/25 bg-[#CFC2A2] text-[#1C1710]/70 hover:bg-[#DDD1B3] hover:text-[#1C1710]'
                          }`}
                        >
                          <span className="font-typewriter text-[10px] tracking-[0.14em] uppercase opacity-75">
                            {tab.code}
                          </span>
                          <span className="mt-0.5 font-serif text-sm leading-tight font-semibold sm:text-base">
                            {tab.label}
                          </span>
                          <span className="font-sans text-[10px] opacity-75 sm:text-[11px]">
                            {tab.subtitle}
                          </span>
                          <span className="mt-1.5 flex flex-wrap items-baseline gap-x-1.5 font-typewriter text-[11px] leading-tight sm:text-xs">
                            {fee.struckAmount !== null && (
                              <span className="line-through text-[#1C1710]/50 tabular-nums">
                                Rs {fee.struckAmount}
                              </span>
                            )}
                            <span
                              className={`font-bold tabular-nums ${
                                fee.isEarlyBird
                                  ? 'bg-[#8E2A1E]/12 px-1 py-0.5 text-[#8E2A1E]'
                                  : 'text-[#1C1710]'
                              }`}
                            >
                              Rs {fee.currentAmount}
                            </span>
                            {fee.unit && (
                              <span className="font-sans text-[10px] font-medium opacity-80">
                                {fee.unit}
                              </span>
                            )}
                          </span>
                          <span
                            className={`mt-1 font-typewriter text-[9px] tracking-[0.1em] uppercase leading-tight sm:text-[10px] ${
                              fee.isEarlyBird ? 'text-[#8E2A1E]' : 'text-[#1C1710]/70'
                            }`}
                          >
                            {fee.stageLabel}
                          </span>
                          {fee.isEarlyBird && (
                            <span className="mt-0.5 font-typewriter text-[9px] leading-tight text-[#1C1710]/65">
                              {EARLY_BIRD_END_LABEL}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={() => setIsFolderOpen(false)}
                    className="inline-flex min-h-[40px] shrink-0 items-center justify-center self-end border border-white/[0.15] px-3.5 py-1.5 font-typewriter text-[11px] tracking-[0.14em] uppercase text-[#9A958C] transition-colors hover:border-[#C9A84C] hover:text-[#C9A84C]"
                  >
                    Close Folder
                  </button>
                </div>

                {/* Stage 3 Plain-Text Note Below Tabs */}
                <p className="mt-2 mb-2 px-1 font-sans text-[11px] italic text-[#B6A38C] sm:text-xs">
                  {STAGE_LABELS.stage3Note}
                </p>

                {/* Archival Ruled Paper Sheet */}
                <div className="dossier-ruled-sheet relative border border-[#1C1710]/30 p-5 shadow-[0_28px_70px_rgba(0,0,0,0.85)] sm:p-9 sm:pl-14 lg:p-11 lg:pl-16">
                  {/* Vertical Left Ledger Margin Line (Desktop/Tablet) */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 left-9 hidden w-px bg-[#8E2A1E]/25 sm:block lg:left-11"
                  />

                  <AnimatePresence mode="wait">
                    {submittedSummary ? (
                      /* STEP 5: CONFIRMATION WITH "RECEIVED" STAMP */
                      <motion.div
                        key="dossier-confirmation"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.25 }}
                        className="mx-auto max-w-2xl py-6 sm:py-10"
                      >
                        <div className="flex flex-col items-start justify-between gap-6 border-b border-[#1C1710]/25 pb-6 sm:flex-row sm:items-center">
                          <div>
                            <p className="font-typewriter text-xs tracking-[0.2em] uppercase text-[#1C1710]/70">
                              SECRETARIAT INTAKE RECEIPT
                            </p>
                            <h2 className="mt-2 font-serif text-3xl font-semibold text-[#1C1710] sm:text-4xl">
                              Application Recorded
                            </h2>
                          </div>

                          {/* Crimson RECEIVED Stamp */}
                          <motion.div
                            initial={
                              prefersReducedMotion
                                ? { opacity: 0 }
                                : { opacity: 0, scale: 1.55, rotate: -11 }
                            }
                            animate={{ opacity: 0.95, scale: 1, rotate: -6 }}
                            transition={{
                              duration: prefersReducedMotion ? 0.15 : 0.38,
                              ease: [0.22, 1, 0.36, 1],
                            }}
                            style={{ willChange: 'transform, opacity' }}
                            className="inline-block border-[3px] border-[#8E2A1E] px-5 py-1.5 font-typewriter text-xl font-bold tracking-[0.24em] uppercase text-[#8E2A1E] shadow-[inset_0_0_0_2px_rgba(142,42,30,0.2)] sm:text-2xl"
                          >
                            RECEIVED
                          </motion.div>
                        </div>

                        <dl className="mt-6 space-y-3 border-b border-[#1C1710]/20 pb-6 font-sans text-sm sm:text-base">
                          <div className="flex flex-col justify-between gap-1 sm:flex-row">
                            <dt className="font-typewriter text-xs uppercase text-[#1C1710]/70">
                              Applicant(s)
                            </dt>
                            <dd className="font-semibold text-[#1C1710]">
                              {submittedSummary.applicant}
                            </dd>
                          </div>
                          <div className="flex flex-col justify-between gap-1 sm:flex-row">
                            <dt className="font-typewriter text-xs uppercase text-[#1C1710]/70">
                              Format
                            </dt>
                            <dd className="font-medium text-[#1C1710]">
                              {submittedSummary.tabLabel}
                            </dd>
                          </div>
                          <div className="flex flex-col justify-between gap-1 sm:flex-row">
                            <dt className="font-typewriter text-xs uppercase text-[#1C1710]/70">
                              Chamber
                            </dt>
                            <dd className="font-medium text-[#1C1710]">
                              {submittedSummary.committee}
                            </dd>
                          </div>
                          <div className="flex flex-col justify-between gap-1 sm:flex-row">
                            <dt className="font-typewriter text-xs uppercase text-[#1C1710]/70">
                              Payment UTR Reference
                            </dt>
                            <dd className="font-typewriter text-sm font-bold tabular-nums text-[#8E2A1E]">
                              {submittedSummary.transactionId}
                            </dd>
                          </div>
                        </dl>

                        <p className="mt-5 font-sans text-sm leading-relaxed text-[#1C1710]/80">
                          Your delegation record has been logged into the Aurora Summit 1.0 Secretariat
                          registry. Portfolio allotments and dispatches will follow via official
                          contact channels.
                        </p>

                        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                          <button
                            type="button"
                            onClick={handleResetCurrent}
                            className="inline-flex min-h-[46px] items-center justify-center gap-2 border border-[#1C1710] bg-[#1C1710] px-6 py-2.5 font-typewriter text-xs tracking-[0.12em] uppercase text-[#E9DFC7] transition-colors hover:border-[#C9A84C] hover:text-[#C9A84C]"
                          >
                            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Submit Another Delegation</span>
                          </button>
                          <button
                            type="button"
                            onClick={onBackToHome}
                            className="inline-flex min-h-[46px] items-center justify-center gap-2 border border-[#1C1710]/35 bg-transparent px-6 py-2.5 font-typewriter text-xs tracking-[0.12em] uppercase text-[#1C1710] transition-colors hover:border-[#1C1710] hover:bg-[#1C1710]/5"
                          >
                            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Return to Dossier Desk</span>
                          </button>
                        </div>
                      </motion.div>
                    ) : (
                      /* STEP 4: ACTIVE FORM SHEET */
                      <motion.form
                        key={`dossier-form-${activeTab}`}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                        onSubmit={handleSubmit}
                        noValidate
                        className="space-y-8"
                      >
                        {/* FORM 1: SINGLE DELEGATION */}
                        {activeTab === 'single' && (
                          <>
                            <div className="flex flex-col justify-between gap-2 border-b border-[#1C1710]/20 pb-5 sm:flex-row sm:items-end">
                              <div>
                                <p className="font-typewriter text-[11px] tracking-[0.18em] uppercase text-[#8E2A1E]">
                                  Form 01 // Individual Entry
                                </p>
                                <h2 className="mt-1 font-serif text-3xl font-semibold text-[#1C1710]">
                                  Single Delegation
                                </h2>
                              </div>
                              <p className="font-typewriter text-xs tracking-[0.1em] uppercase text-[#1C1710]/70">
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
                                <label htmlFor={`${baseId}-single-exp`} className={PAPER_LABEL_CLASS}>
                                  Previous Experience <span className="text-[#8E2A1E]">*</span>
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
                                  className={PAPER_INPUT_CLASS}
                                />
                              </div>

                              <div>
                                <label htmlFor={`${baseId}-single-ref`} className={PAPER_LABEL_CLASS}>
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
                                  className={PAPER_INPUT_CLASS}
                                />
                              </div>
                            </div>

                            <div className="space-y-4 border-t border-[#1C1710]/20 pt-7">
                              <div>
                                <label
                                  htmlFor={`${baseId}-single-committee`}
                                  className={PAPER_LABEL_CLASS}
                                >
                                  Committee <span className="text-[#8E2A1E]">*</span>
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
                                    className={`${PAPER_INPUT_CLASS} appearance-none pr-10`}
                                  >
                                    <option value="" className="bg-[#F7F1E2] text-[#1C1710]/70">
                                      -- Select Committee --
                                    </option>
                                    {SINGLE_COMMITTEES.map((comm) => (
                                      <option
                                        key={comm}
                                        value={comm}
                                        className="bg-[#F7F1E2] text-[#1C1710]"
                                      >
                                        {comm}
                                      </option>
                                    ))}
                                  </select>
                                  <ChevronDown
                                    className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-[#1C1710]/70"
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
                              tab="single"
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
                            <div className="border-b border-[#1C1710]/20 pb-5">
                              <p className="font-typewriter text-[11px] tracking-[0.18em] uppercase text-[#8E2A1E]">
                                Form 02 // Double Delegation
                              </p>
                              <h2 className="mt-1 font-serif text-3xl font-semibold text-[#1C1710]">
                                Committee: CBI (Central Bureau of Investigation)
                              </h2>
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

                            <div className="border-t border-[#1C1710]/20 pt-7">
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

                            <div className="border-t border-[#1C1710]/20 pt-7">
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
                              tab="double"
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
                            <div className="border-b border-[#1C1710]/20 pb-5">
                              <p className="font-typewriter text-[11px] tracking-[0.18em] uppercase text-[#8E2A1E]">
                                Form 03 // Triple Delegation
                              </p>
                              <h2 className="mt-1 font-serif text-3xl font-semibold text-[#1C1710]">
                                Committee: IPL (Indian Premier League)
                              </h2>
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

                            <div className="border-t border-[#1C1710]/20 pt-7">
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

                            <div className="border-t border-[#1C1710]/20 pt-7">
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

                            <div className="border-t border-[#1C1710]/20 pt-7">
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
                              tab="triple"
                              inputId={`${baseId}-triple-utr`}
                              transactionId={tripleForm.transactionId}
                              onTransactionIdChange={(val) =>
                                setTripleForm((prev) => ({ ...prev, transactionId: val }))
                              }
                            />
                          </>
                        )}

                        {/* Validation Error Banner */}
                        {errorMessage && (
                          <div
                            role="alert"
                            className="flex items-center gap-2.5 border border-[#8E2A1E] bg-[#8E2A1E]/10 px-4 py-3 text-sm font-medium text-[#8E2A1E]"
                          >
                            <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                            <span>{errorMessage}</span>
                          </div>
                        )}

                        {/* Submit Action Bar */}
                        <div className="flex flex-col items-center justify-between gap-4 border-t border-[#1C1710]/20 pt-6 sm:flex-row">
                          <p className="font-typewriter text-xs text-[#1C1710]/75">
                            Fields marked <span className="text-[#8E2A1E]">*</span> are mandatory for
                            credentialing.
                          </p>

                          <MagneticInteractive className="w-full sm:w-auto">
                            <button
                              type="submit"
                              disabled={isSubmitting}
                              className="group inline-flex min-h-[48px] w-full items-center justify-center gap-2 border border-[#1C1710] bg-[#1C1710] px-8 py-3 font-typewriter text-xs tracking-[0.14em] uppercase text-[#E9DFC7] whitespace-nowrap transition-colors duration-150 hover:border-[#C9A84C] hover:text-[#C9A84C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A84C] disabled:pointer-events-none disabled:opacity-60 sm:w-auto"
                            >
                              {isSubmitting ? (
                                <>
                                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                                  <span>Filing Entry...</span>
                                </>
                              ) : (
                                <>
                                  <span>Submit Application</span>
                                  <ArrowUpRight
                                    className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                                    aria-hidden="true"
                                  />
                                </>
                              )}
                            </button>
                          </MagneticInteractive>
                        </div>

                        {/* Post-Submit Process Steps */}
                        <div className="border-t border-[#1C1710]/15 pt-4 text-center sm:text-right">
                          <p className="font-typewriter text-xs tracking-[0.06em] text-[#1C1710]/85 sm:text-[13px]">
                            <span className="font-semibold text-[#1C1710]">File received</span>
                            <span className="mx-2 text-[#8E2A1E]" aria-hidden="true">
                              →
                            </span>
                            <span className="font-semibold text-[#1C1710]">Payment verified</span>
                            <span className="mx-2 text-[#8E2A1E]" aria-hidden="true">
                              →
                            </span>
                            <span className="font-semibold text-[#1C1710]">
                              Portfolio allotted by email
                            </span>{' '}
                            <span className="font-semibold text-[#8E2A1E] underline decoration-[#8E2A1E]/40 underline-offset-2">
                              check your email
                            </span>
                          </p>
                        </div>
                      </motion.form>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.main>
    </div>
  );
}
