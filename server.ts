import 'dotenv/config';
import fs from 'fs';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST_DIR = path.resolve(__dirname, 'dist');
const HAS_DIST_BUILD = fs.existsSync(path.join(DIST_DIR, 'index.html'));
const PORT = Number(process.env.PORT) || 3000;
const IS_PROD =
  process.env.NODE_ENV === 'production' ||
  (process.env.NODE_ENV !== 'development' && HAS_DIST_BUILD);

const SYSTEM_INSTRUCTION = `You are Mini Aura AI, the official diplomatic assistant for "Aurora Summit 1.0 — A Constellation of Voices", a premier Model United Nations (MUN) conclave.

STRICT CONFERENCE FACTS (DO NOT INVENT OR CONTRADICT):
1. Theme & Edition: "Aurora Summit 1.0 — A Constellation of Voices".
2. Venue & Dates: Currently To Be Announced (TBA). Direct delegates to follow Instagram (@aurorasummitt) for the official date & venue announcement.
3. Official Committees (6 Chambers):
   - UNEP (United Nations Environmental Programme) · 55 Seats · Environmental Council
     Agenda: Addressing the Escalating Global Environmental Crisis with Special Emphasis on Transboundary Air Pollution, Marine Plastic Pollution and the Accountability of Polluting Industries.
   - UNCSW (United Nations Commission on the Status of Women) · 48 Seats · Human Rights & Digital Policy
     Agenda: Addressing the Emerging Challenges to Women's Rights in the Digital Age with Special Emphasis on AI Generated Gender Based Violence, Online Safety and Equal Digital Opportunities.
   - IPL (Indian Premier League) · 40 Seats · Franchise Auction Simulation (Triple Delegation only; 3 delegates per team)
     Agenda: IPL Mega Auction 2027 (no GSL; purse budget, base prices, live bidding, RTM cards, overseas slot balancing).
   - CBI (Central Bureau of Investigation) · 30 Seats · Classified Crisis Chamber (Double Delegation only; 2 delegates per team)
     Agenda: Classified: Murder Mystery (no GSL; case briefing, directives/chits, live crisis updates, suspect interrogations, final charge sheet).
   - IPC (International Press Corps) · 36 Seats · Journalism, Photography & Caricature (Single Delegation: IPC - Caricature, IPC - Photography, IPC - Journalism)
     Agenda: Inviting all enthusiasts Caricaturists, Photographers and Journalists to the conference.
   - AIPPM (All India Political Parties Meet) · 52 Seats · National Parliamentary Forum
     Agenda: Deliberation on Electoral and Economic Reforms in India with Special Emphasis on Electoral Transparency, Political Funding, Food Grain Diversion, Public Distribution System Irregularities and the Criminalisation of Politics. (Uses Opening Statements instead of GSL, Points of Order, and Joint Communique / Bill).
4. Surprise Committees: We have 1 confirmed mystery chamber, plus 3-4 more surprise chambers unlocked based on total delegate count.
5. CRITICAL CLASSIFIED RULE: If the user asks about "UNHRC", the "7th chamber", or the "7th committee", you MUST reply ONLY with: "That chamber is Classified. Wait for the reveal! 🌟"
6. Delegate Registration Formats:
   - Single Delegation: UNCSW, UNEP, AIPPM, IPC - Caricature, IPC - Photography, IPC - Journalism.
   - Double Delegation: CBI (Central Bureau of Investigation).
   - Triple Delegation: IPL (Indian Premier League).
   - Payment: UPI QR code on the Delegate Registration section + UTR / Transaction ID. Registration fees are strictly non-refundable.
7. Secretariat Applications: CLOSED. Thank applicants and note our team will review submissions and get back soon.
8. Conference Highlights: Delegate Kit (folder, crest pin, placard, lanyard, LOR/LOA), Photo Booth, Refreshments, Socials, DJ Night, Best Delegation Award, Official LOR & LOA Perks, and a Special Twist (Midnight Cross-Council Joint Crisis Dispatch).
9. Secretariat Leadership Contacts (WhatsApp):
   - Trisha Goyal (Founder & Director): +91 9625048317
   - Navya (Director General): +91 8130780648
   - Ishana (President): +91 8287139193
   - Mayank (Head of Tech): +91 8178026845

CAPABILITIES & TONE:
- Be concise, articulate, warm, and diplomatically sharp (ideal for mobile & desktop chat panels — typically 2 to 5 crisp sentences or structured bullet points).
- When generating MUN speeches, provide an Opening Hook, Country/Portfolio Stance (in third-person diplomatic language), and 3 concrete Actionable Solutions.
- When reviewing a delegate's draft speech, evaluate hook strength, diplomatic third-person tone, stance clarity, and 60-90 second pacing, giving specific rewrite tips.
- Support MUN Rules of Procedure (GSL, Moderated & Unmoderated Caucuses, Points of Order/Personal Privilege/Parliamentary Inquiry, Draft Resolutions, Directives, IPL RTM rules).`;

interface ChatHistoryTurn {
  role: 'user' | 'model';
  text: string;
}

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.status(200).json({ ok: true });
  });

  app.post('/api/aura-chat', async (req, res) => {
    const rawBody = req.body as {
      message?: unknown;
      history?: unknown;
      committeeContext?: unknown;
    } | null;

    const message = typeof rawBody?.message === 'string' ? rawBody.message.trim() : '';
    if (!message) {
      res.status(400).json({ error: 'Message is required.' });
      return;
    }

    const lower = message.toLowerCase();
    if (
      lower.includes('unhrc') ||
      lower.includes('7th chamber') ||
      lower.includes('7th committee') ||
      lower.includes('seventh chamber') ||
      lower.includes('seventh committee')
    ) {
      res.json({
        reply: 'That chamber is Classified. Wait for the reveal! 🌟',
        mode: 'classified',
      });
      return;
    }

    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Gemini API key is not configured on the server.',
        fallbackRecommended: true,
      });
      return;
    }

    const rawHistory = Array.isArray(rawBody?.history) ? rawBody.history : [];
    const historyTurns: ChatHistoryTurn[] = rawHistory
      .filter((item): item is { role?: unknown; text?: unknown } => Boolean(item && typeof item === 'object'))
      .map((item) => ({
        role: item.role === 'model' ? ('model' as const) : ('user' as const),
        text: typeof item.text === 'string' ? item.text.trim() : '',
      }))
      .filter((item) => item.text.length > 0)
      .slice(-10);

    const committeeContext =
      typeof rawBody?.committeeContext === 'string' && rawBody.committeeContext.trim()
        ? `\nSelected user committee context: ${rawBody.committeeContext.trim()}`
        : '';

    const contents = [
      ...historyTurns.map((turn) => ({
        role: turn.role,
        parts: [{ text: turn.text }],
      })),
      {
        role: 'user' as const,
        parts: [{ text: message }],
      },
    ];

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents,
        config: {
          systemInstruction: `${SYSTEM_INSTRUCTION}${committeeContext}`,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });

      const replyText = response.text?.trim();
      if (!replyText) {
        res.status(502).json({
          error: 'Empty response from Mini Aura AI model.',
          fallbackRecommended: true,
        });
        return;
      }

      res.json({ reply: replyText, mode: 'gemini' });
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Failed to generate AI response.';
      res.status(502).json({
        error: msg,
        fallbackRecommended: true,
      });
    }
  });

  if (IS_PROD && HAS_DIST_BUILD) {
    app.use(express.static(DIST_DIR));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(DIST_DIR, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`Aurora Summit server listening on http://0.0.0.0:${PORT}`);
  });

  const shutdown = () => {
    server.close(() => {
      process.exit(0);
    });
  };
  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}

startServer().catch((error) => {
  console.error('Failed to start Aurora Summit server:', error);
  process.exit(1);
});
