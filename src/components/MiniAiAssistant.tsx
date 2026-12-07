import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Loader2, RotateCcw, Send, X } from 'lucide-react';
import { COMMITTEES } from '../data/committees';

type ChatState =
  | 'welcome'
  | 'choose_committee'
  | 'committee_actions'
  | 'basics_explained'
  | 'awaiting_topic'
  | 'speech_generated'
  | 'awaiting_speech_review'
  | 'speech_reviewed'
  | 'experienced_menu';

type CommitteeId = 'UNEP' | 'UNCSW' | 'AIPPM' | 'IPL' | 'CBI' | 'IPC';
type SelectableCommitteeId = CommitteeId | 'UNHRC' | 'Surprise';

interface StructuredLine {
  label: string;
  body: string;
  href?: string;
}

interface ChatMessage {
  id: string;
  sender: 'assistant' | 'user';
  text?: string;
  lines?: StructuredLine[];
}

const COMMITTEE_BUTTONS: CommitteeId[] = ['UNEP', 'UNCSW', 'AIPPM', 'IPL', 'CBI', 'IPC'];

function getCommitteeProcedure(committeeId: CommitteeId): string {
  if (committeeId === 'UNCSW' || committeeId === 'UNEP') {
    return "Here is the flow: 1. Roll Call. 2. Setting the Agenda. 3. General Speakers' List (GSL). 4. Moderated & Unmoderated Caucuses. 5. Drafting Resolutions & Voting.";
  } else if (committeeId === 'AIPPM') {
    return 'AIPPM is domestic politics! The flow is: 1. Roll Call. 2. Opening Statements (instead of GSL). 3. Moderated/Unmoderated Caucuses to form alliances. 4. Crisis/Breaking News (sudden updates). 5. Drafting a Joint Communiqué or Bill.';
  } else if (committeeId === 'CBI') {
    return 'CBI is an investigation, no GSL! The flow is: 1. Roll Call & Case Briefing. 2. Round-Robin (initial theories). 3. Crisis Loop: Passing secret Chits/Directives and Unmoderated Caucuses. 4. Crisis Updates & Suspect Interrogations. 5. Drafting the Final Charge Sheet.';
  } else if (committeeId === 'IPL') {
    return 'IPL is a business simulation, no debates! The flow is: 1. Roll Call & Purse Verification (e.g., ₹100 Cr). 2. Marquee/Capped Player Sets. 3. Live Bidding (using placards). 4. Accelerated Round for unsold players. 5. Final Team Evaluation.';
  } else {
    return 'IPC is journalism! The flow is: 1. Beat Allocation (assigned a committee and news agency). 2. Committee Observation (note-taking). 3. Press Conferences (asking tough questions). 4. Drafting Articles/Editing Photos. 5. Newsletter Publication.';
  }
}

const EXPERIENCED_TOPICS = ['Mod/Unmod', 'GSL Rules', 'Draft Resolutions'] as const;

const EXPERIENCED_ANSWERS: Record<(typeof EXPERIENCED_TOPICS)[number], string> = {
  'Mod/Unmod':
    'Moderated Caucuses set a fixed total time and speaking time per delegate (e.g., 10 min / 60s) on a narrow sub-topic. Unmoderated Caucuses suspend formal procedure for direct lobbying and resolution drafting.',
  'GSL Rules':
    'The General Speakers’ List remains open throughout standard UN committees unless paused by a caucus. Standard turns run 90 seconds, and leftover time may be yielded to the Chair, Questions, or another delegate.',
  'Draft Resolutions':
    'Draft Resolutions require minimum sponsors and signatories, pair italicized Preambulatory clauses with numbered action-oriented Operative clauses, and pass by simple majority once formally introduced.',
};

function getCommitteeBasics(committeeId: SelectableCommitteeId): string {
  if (committeeId === 'UNEP' || committeeId === 'UNCSW') {
    return "Basics for UN Committees: It starts with Roll Call, then the General Speakers' List (GSL) for opening speeches. Then we move to Moderated Caucuses (formal debate on sub-topics) and Unmoderated Caucuses (informal alliances). Finally, you draft and vote on Resolutions.";
  } else if (committeeId === 'IPL') {
    return 'Basics for IPL Auction: There is NO GSL or debate here! You are a team owner. Basics mean understanding the Purse (budget), Base Price, Bidding increments, and using Right to Match (RTM) cards strategically.';
  } else if (committeeId === 'CBI') {
    return 'Basics for Crisis Committee: There is NO GSL here! Basics mean understanding how to write Directives/Chits to give orders to the Executive Board, reacting to sudden Crisis Updates, and interrogating suspects.';
  } else if (committeeId === 'AIPPM') {
    return 'Basics for AIPPM: It is Indian politics. There is no GSL, instead, you give Opening Statements. Basics include using Points of Order, arguing on bills, and drafting a Joint Communiqué.';
  } else if (committeeId === 'IPC') {
    return 'Basics for IPC: You are a journalist! Basics mean knowing your Beat (which committee you cover), writing articles/editorials before strict deadlines, and asking tough questions in Press Conferences.';
  } else {
    return 'That chamber is Classified. Wait for the reveal! 🌟';
  }
}

function buildSpeechLines(committeeId: SelectableCommitteeId | null, topic: string): StructuredLine[] {
  const committee = COMMITTEES.find((c) => c.id === committeeId);
  const committeeLabel = committee ? `${committee.name} (${committee.acronym})` : 'this committee';

  return [
    {
      label: '1. Opening Hook',
      body: `Honorable Chair and fellow delegates—every delayed action on ${topic} carries a human and institutional cost we can no longer afford to overlook inside ${committeeLabel}.`,
    },
    {
      label: '2. Country Stance',
      body: `Our delegation firmly believes that addressing ${topic} demands binding transparency, equitable resource-sharing, and measurable accountability rather than non-binding pledges alone.`,
    },
    {
      label: '3. Solutions',
      body: `To resolve ${topic}, we propose: (1) an independent verification mechanism, (2) targeted capacity funding for vulnerable stakeholders, and (3) clear compliance timelines. Thank you—we yield the floor.`,
    },
  ];
}

function isClassifiedSeventhQuery(input: string): boolean {
  const q = input.toLowerCase();
  return (
    q.includes('unhrc') ||
    q.includes('7th chamber') ||
    q.includes('7th committee') ||
    q.includes('seventh chamber') ||
    q.includes('seventh committee')
  );
}

function isSurpriseCommitteesQuery(input: string): boolean {
  const q = input.toLowerCase();
  return q.includes('surprise') || q.includes('mystery');
}

function isVenueOrDateQuery(input: string): boolean {
  const q = input.toLowerCase();
  return (
    q.includes('venue') ||
    q.includes('date') ||
    q.includes('when is') ||
    q.includes('where is') ||
    q.includes('location')
  );
}

function serializeMessageText(msg: ChatMessage): string {
  if (msg.text && msg.lines) {
    return `${msg.text}\n${msg.lines.map((l) => `${l.label}: ${l.body}`).join('\n')}`;
  }
  if (msg.lines) {
    return msg.lines.map((l) => `${l.label}: ${l.body}`).join('\n');
  }
  return msg.text ?? '';
}

function renderFormattedLine(line: string, lineIdx: number): React.ReactNode {
  const cleanLine = line.replace(/^#{1,4}\s+/, '');
  const segments = cleanLine.split(/(\*\*[^*]+\*\*)/g);

  return (
    <p key={lineIdx} className={lineIdx > 0 ? 'mt-1.5' : undefined}>
      {segments.map((segment, segIdx) => {
        if (segment.startsWith('**') && segment.endsWith('**') && segment.length > 4) {
          return (
            <strong key={segIdx} className="font-semibold text-[#E6D399]">
              {segment.slice(2, -2)}
            </strong>
          );
        }
        return <React.Fragment key={segIdx}>{segment}</React.Fragment>;
      })}
    </p>
  );
}

function renderMessageText(text: string): React.ReactNode {
  const lines = text
    .split('\n')
    .map((l) => l.trimEnd())
    .filter((l, idx, arr) => l.length > 0 || (idx > 0 && arr[idx - 1].length > 0));

  return <>{lines.map((line, idx) => renderFormattedLine(line, idx))}</>;
}

const INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: 'welcome-msg',
    sender: 'assistant',
    text: "Welcome to Mini Aura AI. Is this your first MUN, or would you like to ask anything about Aurora Summit 1.0?",
  },
];

export const MiniAiAssistant = React.memo(function MiniAiAssistant() {
  const [open, setOpen] = useState(false);
  const [chatState, setChatState] = useState<ChatState>('welcome');
  const [selectedCommittee, setSelectedCommittee] = useState<SelectableCommitteeId | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_MESSAGES);
  const [input, setInput] = useState('');
  const [speechDraft, setSpeechDraft] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [guideMode, setGuideMode] = useState<'ai' | 'local'>('ai');

  const listRef = useRef<HTMLDivElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (open && listRef.current) {
      listRef.current.scrollTo({
        top: listRef.current.scrollHeight,
        behavior: 'smooth',
      });
    }
  }, [messages, chatState, open, isThinking]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const appendExchange = (userText: string, botReply: Omit<ChatMessage, 'id' | 'sender'>) => {
    const now = Date.now();
    setMessages((prev) => [
      ...prev,
      { id: `user-${now}`, sender: 'user', text: userText },
      { id: `bot-${now + 1}`, sender: 'assistant', ...botReply },
    ]);
  };

  const buildLocalFallbackReply = (trimmed: string): Omit<ChatMessage, 'id' | 'sender'> => {
    const lower = trimmed.toLowerCase();

    if (isSurpriseCommitteesQuery(trimmed)) {
      return {
        text: 'We have 1 confirmed mystery chamber, and 3-4 more surprise committees will be revealed based on the number of delegates! Register now to unlock them. 🌟',
      };
    }

    if (isVenueOrDateQuery(trimmed)) {
      return {
        text: 'The official venue and dates are currently To Be Announced (TBA). Follow our Instagram for the big reveal! 📅',
      };
    }

    if (lower.includes('delegate') || lower.includes('register') || lower.includes('registration')) {
      return {
        text: 'Delegate Registration is open! Head to the Delegate Registration section on this page and choose Single Delegation (UNCSW, UNEP, AIPPM, IPC), Double Delegation (CBI), or Triple Delegation (IPL).',
      };
    }

    if (lower.includes('secretariat') || lower.includes('apply')) {
      return {
        text: 'Applications for Aurora Summit 1.0 Secretariat are now CLOSED. Thank you to everyone who applied! Our team will review submissions and get back soon.',
      };
    }

    if (
      lower.includes('founder') ||
      lower.includes('trisha') ||
      lower.includes('navya') ||
      lower.includes('ishana') ||
      lower.includes('mayank') ||
      lower.includes('contact')
    ) {
      return {
        text: 'Tap any Secretariat Head below to connect directly on WhatsApp:',
        lines: [
          {
            label: 'Trisha Goyal · Founder & Director',
            body: '+91 9625048317 (WhatsApp)',
            href: 'https://wa.me/919625048317',
          },
          {
            label: 'Navya · Director General',
            body: '+91 8130780648 (WhatsApp)',
            href: 'https://wa.me/918130780648',
          },
          {
            label: 'Ishana · President',
            body: '+91 8287139193 (WhatsApp)',
            href: 'https://wa.me/918287139193',
          },
          {
            label: 'Mayank · Head of Tech',
            body: '+91 8178026845 (WhatsApp)',
            href: 'https://wa.me/918178026845',
          },
        ],
      };
    }

    return {
      text: 'Use the interactive chips above to navigate your MUN prep, pick a committee (UNEP, UNCSW, AIPPM, IPL, CBI, IPC), or ask about Surprise Committees, Venue, or Dates!',
    };
  };

  const queryGeminiOrFallback = async (
    displayUserText: string,
    promptForServer: string,
    fallbackReply: () => Omit<ChatMessage, 'id' | 'sender'>
  ) => {
    const userMsgId = `user-${Date.now()}`;
    const historyPayload = messages.slice(-10).map((m) => ({
      role: m.sender === 'user' ? ('user' as const) : ('model' as const),
      text: serializeMessageText(m),
    }));

    setMessages((prev) => [...prev, { id: userMsgId, sender: 'user', text: displayUserText }]);
    setIsThinking(true);

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const res = await fetch('/api/aura-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          message: promptForServer,
          history: historyPayload,
          committeeContext: selectedCommittee,
        }),
      });

      const data = (await res.json().catch(() => null)) as {
        reply?: string;
        fallbackRecommended?: boolean;
      } | null;

      if (res.ok && data?.reply) {
        setGuideMode('ai');
        setMessages((prev) => [
          ...prev,
          { id: `bot-${Date.now()}`, sender: 'assistant', text: data.reply },
        ]);
        return;
      }

      setGuideMode('local');
      setMessages((prev) => [
        ...prev,
        { id: `bot-${Date.now()}`, sender: 'assistant', ...fallbackReply() },
      ]);
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return;
      setGuideMode('local');
      setMessages((prev) => [
        ...prev,
        { id: `bot-${Date.now()}`, sender: 'assistant', ...fallbackReply() },
      ]);
    } finally {
      setIsThinking(false);
    }
  };

  const handleReset = () => {
    abortRef.current?.abort();
    setIsThinking(false);
    setChatState('welcome');
    setSelectedCommittee(null);
    setMessages(INITIAL_MESSAGES);
    setInput('');
    setSpeechDraft('');
  };

  const handleBeginnerSelect = () => {
    if (isThinking) return;
    appendExchange("Yes, I'm a beginner", {
      text: 'Awesome! Which committee are you in?',
    });
    setChatState('choose_committee');
  };

  const handleExperiencedSelect = () => {
    if (isThinking) return;
    appendExchange('No, I have experience', {
      text: 'Welcome back to the floor, seasoned delegate. Which tactical brief do you need?',
    });
    setChatState('experienced_menu');
  };

  const handleCommitteeSelect = (id: CommitteeId) => {
    if (isThinking) return;
    const committee = COMMITTEES.find((c) => c.id === id);
    if (!committee) return;

    setSelectedCommittee(id);
    appendExchange(id, {
      lines: [
        { label: 'Full Form', body: committee.name },
        { label: 'Agenda', body: committee.agenda },
        { label: 'How it works', body: getCommitteeProcedure(id) },
      ],
    });
    setChatState('committee_actions');
  };

  const handleClearBasics = () => {
    if (isThinking) return;
    if (!selectedCommittee) {
      appendExchange('Clear my Basics', {
        text: 'Which committee are you in? Select your committee first so I can explain the exact basics for your chamber!',
      });
      setChatState('choose_committee');
      return;
    }

    appendExchange('Clear my Basics', {
      text: getCommitteeBasics(selectedCommittee),
    });
    setChatState('basics_explained');
  };

  const handlePromptSpeechTopic = () => {
    if (isThinking) return;
    const label = selectedCommittee ? ` for ${selectedCommittee}` : '';
    appendExchange('Generate a Speech', {
      text: `Sure! What topic${label} would you like to speak on? Type your topic below.`,
    });
    setChatState('awaiting_topic');
  };

  const handleOpenSpeechReview = () => {
    if (isThinking) return;
    appendExchange('Review my Speech', {
      text: 'Paste your draft speech below and submit it—I’ll evaluate your diplomatic tone, hook, and 60-second pacing.',
    });
    setChatState('awaiting_speech_review');
  };

  const handleSubmitSpeechReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (isThinking) return;
    const trimmed = speechDraft.trim();
    if (!trimmed) return;

    if (isClassifiedSeventhQuery(trimmed)) {
      appendExchange(trimmed, {
        text: 'That chamber is Classified. Wait for the reveal! 🌟',
      });
      setSpeechDraft('');
      return;
    }

    const preview = trimmed.length > 120 ? `${trimmed.slice(0, 117)}...` : trimmed;
    setSpeechDraft('');
    setChatState('speech_reviewed');

    void queryGeminiOrFallback(
      `Submitted speech: "${preview}"`,
      `Review this ${selectedCommittee ?? 'MUN'} speech draft for hook strength, diplomatic third-person tone, stance clarity, and 60-second pacing, then offer 2-3 crisp improvements:\n\n${trimmed}`,
      () => ({
        text: 'Great effort! Make sure to use third-person diplomatic language (e.g., "The delegation of India believes...") and keep it under 60 seconds.',
      })
    );
  };

  const handleExperiencedTopic = (topic: (typeof EXPERIENCED_TOPICS)[number]) => {
    if (isThinking) return;
    appendExchange(topic, {
      lines: [{ label: topic, body: EXPERIENCED_ANSWERS[topic] }],
    });
  };

  const handleTextSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isThinking) return;
    const trimmed = input.trim();
    if (!trimmed) return;
    setInput('');

    // Guard classified UNHRC / 7th chamber across every state
    if (isClassifiedSeventhQuery(trimmed)) {
      appendExchange(trimmed, {
        text: 'That chamber is Classified. Wait for the reveal! 🌟',
      });
      return;
    }

    // Topic capture step for Generate a Speech (powered by Gemini with deterministic fallback)
    if (chatState === 'awaiting_topic') {
      setChatState('speech_generated');
      void queryGeminiOrFallback(
        trimmed,
        `Draft a concise, high-impact 3-part MUN speech (1. Opening Hook, 2. Country/Portfolio Stance in third-person, 3. Three Actionable Solutions) for ${selectedCommittee ?? 'MUN'} on the topic: ${trimmed}`,
        () => ({
          text: `Here is your 3-paragraph ${selectedCommittee ?? 'MUN'} speech structure on "${trimmed}":`,
          lines: buildSpeechLines(selectedCommittee, trimmed),
        })
      );
      return;
    }

    // Direct instant handlers for structured menu queries
    const lower = trimmed.toLowerCase();
    const matchedCommittee = COMMITTEE_BUTTONS.find(
      (id) =>
        lower === id.toLowerCase() ||
        new RegExp(`^${id.toLowerCase()}$`).test(lower)
    );
    if (matchedCommittee) {
      handleCommitteeSelect(matchedCommittee);
      return;
    }

    if (lower === 'yes' || lower === "yes, i'm a beginner") {
      handleBeginnerSelect();
      return;
    }
    if (lower === 'no' || lower === 'no, i have experience') {
      handleExperiencedSelect();
      return;
    }

    // Route all open-ended questions through Gemini AI (/api/aura-chat) with clean deterministic fallback
    void queryGeminiOrFallback(trimmed, trimmed, () => buildLocalFallbackReply(trimmed));
  };

  const chipClass =
    'rounded-full border border-white/[0.12] bg-[#060608]/85 px-3 py-1.5 text-[11px] font-medium text-[#E6D399] transition-colors duration-150 hover:border-[#C9A84C] hover:bg-[#C9A84C]/12 hover:text-[#F3EFE6] disabled:opacity-50';

  return (
    <div className="pb-safe mb-safe fixed right-4 bottom-4 z-[9990] flex max-w-[calc(100vw-2rem)] flex-col items-end sm:right-6 sm:bottom-6">
      <AnimatePresence>
        {open && (
          <motion.div
            key="mini-aura-window"
            initial={{ opacity: 0, y: 24, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 360, damping: 30 }}
            role="dialog"
            aria-label="Mini Aura AI Diplomatic Assistant"
            className="relative mb-3 flex max-h-[calc(100dvh-6.5rem)] w-[calc(100vw-2rem)] max-w-[400px] flex-col overflow-hidden rounded-2xl border border-white/[0.1] bg-[#0B0B0F]/96 shadow-[0_24px_80px_-10px_rgba(0,0,0,0.94)] backdrop-blur-md will-change-transform md:bg-[#0B0B0F]/94 md:backdrop-blur-xl"
          >
            {/* 1px Champagne-Gold Top Hairline */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#C9A84C]/80 to-transparent"
            />

            {/* Header */}
            <div className="relative z-10 flex items-center justify-between border-b border-white/[0.08] bg-[#0B0B0F]/95 px-4 py-3">
              <div className="flex items-center gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-full border border-[#C9A84C]/45 bg-[#060608]">
                  <svg
                    viewBox="0 0 24 24"
                    className="h-4 w-4 text-[#E6D399]"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    aria-hidden="true"
                  >
                    <path d="M12 3L14.2 9.8L21 12L14.2 14.2L12 21L9.8 14.2L3 12L9.8 9.8L12 3Z" />
                  </svg>
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-serif text-sm font-medium tracking-wide text-[#F3EFE6]">
                      Mini Aura AI
                    </h3>
                    <span className="text-[9px] tracking-[0.18em] uppercase text-[#9A958C]">
                      · {guideMode === 'ai' ? 'Gemini' : 'Guide'}
                    </span>
                  </div>
                  <p className="text-[10px] tracking-[0.14em] uppercase text-[#C9A84C]">
                    Diplomatic Counsel · Aurora 1.0
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={handleReset}
                  aria-label="Restart Mini Aura conversation"
                  title="Start Over"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-transparent text-[#9A958C] transition-colors hover:border-white/[0.1] hover:bg-white/[0.04] hover:text-[#F3EFE6]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close Mini Aura AI"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-transparent text-[#9A958C] transition-colors hover:border-white/[0.1] hover:bg-white/[0.04] hover:text-[#F3EFE6]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Messages Thread */}
            <div
              ref={listRef}
              data-lenis-prevent
              className="relative z-10 flex min-h-[160px] max-h-[42dvh] flex-1 flex-col gap-3 overflow-y-auto px-3.5 py-3.5 sm:max-h-72 sm:min-h-[220px] sm:px-4 sm:py-4"
            >
              {messages.map((msg) => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  className={`flex flex-col ${
                    msg.sender === 'user' ? 'items-end' : 'items-start'
                  }`}
                >
                  <div
                    className={`max-w-[90%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                      msg.sender === 'user'
                        ? 'bg-gradient-to-r from-[#C9A84C] via-[#E6D399] to-[#B59238] font-medium text-[#060608]'
                        : 'border border-white/[0.08] bg-[#060608]/85 text-[#F3EFE6]'
                    }`}
                  >
                    {msg.text && <div>{renderMessageText(msg.text)}</div>}
                    {msg.lines && (
                      <div className={msg.text ? 'mt-2.5 space-y-2' : 'space-y-2'}>
                        {msg.lines.map((line) =>
                          line.href ? (
                            <a
                              key={line.label}
                              href={line.href}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="block rounded-xl border border-white/[0.1] bg-[#0B0B0F] px-2.5 py-2 transition-colors hover:border-[#C9A84C]/55"
                            >
                              <span className="block text-[11px] font-medium tracking-wide text-[#E6D399]">
                                {line.label}
                              </span>
                              <span className="mt-0.5 block text-[11.5px] leading-relaxed text-[#9A958C] underline decoration-[#C9A84C]/50 underline-offset-2">
                                {line.body}
                              </span>
                            </a>
                          ) : (
                            <div
                              key={line.label}
                              className="rounded-xl border border-white/[0.08] bg-[#0B0B0F]/80 px-2.5 py-2"
                            >
                              <span className="block text-[11px] font-medium tracking-wide text-[#E6D399]">
                                {line.label}
                              </span>
                              <span className="mt-0.5 block text-[11.5px] leading-relaxed text-[#9A958C]">
                                {line.body}
                              </span>
                            </div>
                          )
                        )}
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}

              {isThinking && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-start"
                >
                  <div className="inline-flex items-center gap-2 rounded-2xl border border-white/[0.08] bg-[#060608]/85 px-3.5 py-2 text-[11px] text-[#9A958C]">
                    <Loader2 className="h-3 w-3 animate-spin text-[#C9A84C]" aria-hidden="true" />
                    <span>Mini Aura is thinking...</span>
                  </div>
                </motion.div>
              )}
            </div>

            {/* State-Driven Interactive Chip Tray / Speech Input */}
            <div className="relative z-10 border-t border-white/[0.08] bg-[#060608]/75 px-3.5 py-3">
              <AnimatePresence mode="wait">
                {chatState === 'welcome' && (
                  <motion.div
                    key="state-welcome"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.2 }}
                    className="flex flex-wrap gap-1.5"
                  >
                    <button
                      type="button"
                      disabled={isThinking}
                      onClick={handleBeginnerSelect}
                      className={chipClass}
                    >
                      Yes, I&apos;m a beginner
                    </button>
                    <button
                      type="button"
                      disabled={isThinking}
                      onClick={handleExperiencedSelect}
                      className={chipClass}
                    >
                      No, I have experience
                    </button>
                    <button
                      type="button"
                      disabled={isThinking}
                      onClick={() => {
                        void queryGeminiOrFallback(
                          'Venue & Dates',
                          'What are the official venue and dates for Aurora Summit 1.0?',
                          () => buildLocalFallbackReply('venue')
                        );
                      }}
                      className={chipClass}
                    >
                      Venue &amp; Dates
                    </button>
                    <button
                      type="button"
                      disabled={isThinking}
                      onClick={() => {
                        void queryGeminiOrFallback(
                          'Surprise Chambers',
                          'Tell me about the surprise and mystery chambers at Aurora Summit 1.0.',
                          () => buildLocalFallbackReply('surprise')
                        );
                      }}
                      className={chipClass}
                    >
                      Surprise Chambers
                    </button>
                  </motion.div>
                )}

                {chatState === 'choose_committee' && (
                  <motion.div
                    key="state-committees"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.2 }}
                    className="flex flex-wrap gap-1.5"
                  >
                    {COMMITTEE_BUTTONS.map((id) => (
                      <button
                        key={id}
                        type="button"
                        disabled={isThinking}
                        onClick={() => handleCommitteeSelect(id)}
                        className={chipClass}
                      >
                        {id}
                      </button>
                    ))}
                  </motion.div>
                )}

                {(chatState === 'committee_actions' ||
                  chatState === 'basics_explained' ||
                  chatState === 'speech_generated' ||
                  chatState === 'speech_reviewed') && (
                  <motion.div
                    key="state-actions"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.2 }}
                    className="flex flex-wrap gap-1.5"
                  >
                    <button
                      type="button"
                      disabled={isThinking}
                      onClick={handleClearBasics}
                      className={chipClass}
                    >
                      Clear my Basics
                    </button>
                    <button
                      type="button"
                      disabled={isThinking}
                      onClick={handlePromptSpeechTopic}
                      className={chipClass}
                    >
                      Generate a Speech
                    </button>
                    <button
                      type="button"
                      disabled={isThinking}
                      onClick={handleOpenSpeechReview}
                      className={chipClass}
                    >
                      Review my Speech
                    </button>
                    <button
                      type="button"
                      disabled={isThinking}
                      onClick={() => setChatState('choose_committee')}
                      className="rounded-full border border-white/[0.08] bg-transparent px-2.5 py-1.5 text-[11px] text-[#9A958C] transition-colors hover:border-[#C9A84C]/45 hover:text-[#E6D399]"
                    >
                      Switch Committee
                    </button>
                  </motion.div>
                )}

                {chatState === 'awaiting_topic' && (
                  <motion.div
                    key="state-awaiting-topic"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.2 }}
                    className="flex items-center justify-between gap-2 text-[11px] text-[#9A958C]"
                  >
                    <span>Type your speech topic below and hit Send.</span>
                    <button
                      type="button"
                      onClick={() => setChatState('committee_actions')}
                      className="shrink-0 text-[#C9A84C] underline underline-offset-2 hover:text-[#E6D399]"
                    >
                      Back
                    </button>
                  </motion.div>
                )}

                {chatState === 'awaiting_speech_review' && (
                  <motion.form
                    key="state-speech-review"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.2 }}
                    onSubmit={handleSubmitSpeechReview}
                    className="space-y-2"
                  >
                    <textarea
                      rows={3}
                      value={speechDraft}
                      onChange={(e) => setSpeechDraft(e.target.value)}
                      placeholder="Paste your MUN speech here for diplomatic critique..."
                      className="w-full resize-none rounded-xl border border-white/[0.1] bg-[#0B0B0F] px-3 py-2 text-base text-[#F3EFE6] placeholder-[#9A958C]/65 outline-none focus:border-[#C9A84C] sm:text-xs"
                    />
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setChatState(selectedCommittee ? 'committee_actions' : 'welcome')
                        }
                        className="rounded-full px-3 py-1.5 text-[11px] text-[#9A958C] hover:text-[#F3EFE6]"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={isThinking}
                        className="rounded-full bg-gradient-to-r from-[#C9A84C] via-[#E6D399] to-[#B59238] px-4 py-1.5 text-[11px] font-semibold text-[#060608] transition-transform hover:scale-[1.02] active:scale-[0.97] disabled:opacity-60"
                      >
                        Submit for Review
                      </button>
                    </div>
                  </motion.form>
                )}

                {chatState === 'experienced_menu' && (
                  <motion.div
                    key="state-experienced"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.2 }}
                    className="flex flex-wrap gap-1.5"
                  >
                    {EXPERIENCED_TOPICS.map((topic) => (
                      <button
                        key={topic}
                        type="button"
                        disabled={isThinking}
                        onClick={() => handleExperiencedTopic(topic)}
                        className={chipClass}
                      >
                        {topic}
                      </button>
                    ))}
                    <button
                      type="button"
                      disabled={isThinking}
                      onClick={() => setChatState('choose_committee')}
                      className="rounded-full border border-white/[0.08] bg-transparent px-2.5 py-1.5 text-[11px] text-[#9A958C] transition-colors hover:border-[#C9A84C]/45 hover:text-[#E6D399]"
                    >
                      Explore Committees
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Bottom Text Input */}
            <form
              onSubmit={handleTextSubmit}
              className="relative z-10 flex items-center gap-2 border-t border-white/[0.08] bg-[#0B0B0F]/95 px-3 py-2.5"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                disabled={isThinking}
                placeholder={
                  chatState === 'awaiting_topic'
                    ? 'Enter your speech topic (e.g., Marine Plastics)...'
                    : 'Ask Mini Aura about speeches, ROP, venue...'
                }
                className="min-w-0 flex-1 bg-transparent px-2 py-1 text-base text-[#F3EFE6] placeholder-[#9A958C]/65 outline-none disabled:opacity-60 sm:text-xs"
              />
              <button
                type="submit"
                disabled={isThinking || !input.trim()}
                aria-label="Send message to Mini Aura AI"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-r from-[#C9A84C] via-[#E6D399] to-[#B59238] text-[#060608] transition-transform hover:scale-105 active:scale-95 disabled:opacity-45 sm:h-8 sm:w-8"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Cult UI Dynamic Island Capsule Trigger */}
      <motion.button
        type="button"
        layout
        onClick={() => setOpen((prev) => !prev)}
        whileHover={{ y: -1, scale: 1.02 }}
        whileTap={{ scale: 0.96 }}
        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
        aria-expanded={open}
        aria-label={open ? 'Close Mini Aura AI' : 'Open Mini Aura AI'}
        className="group relative inline-flex h-11 items-center gap-2.5 rounded-full border border-[#C9A84C]/35 bg-[#0B0B0F]/92 px-3.5 text-xs font-medium tracking-wide text-[#F3EFE6] shadow-[0_12px_40px_-8px_rgba(0,0,0,0.85)] backdrop-blur-md transition-colors duration-200 will-change-transform hover:border-[#C9A84C]/70 sm:h-12 sm:px-4"
      >
        <span className="relative flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#E6D399] via-[#C9A84C] to-[#9A7A2C] text-[#060608]">
          {open ? (
            <X className="h-3.5 w-3.5" />
          ) : (
            <svg
              viewBox="0 0 24 24"
              className="h-3.5 w-3.5"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M12 2.5L14.35 9.65L21.5 12L14.35 14.35L12 21.5L9.65 14.35L2.5 12L9.65 9.65L12 2.5Z" />
            </svg>
          )}
        </span>
        <span className="whitespace-nowrap text-[#F3EFE6]">Mini Aura AI</span>
      </motion.button>
    </div>
  );
});
