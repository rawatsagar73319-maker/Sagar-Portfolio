import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, ThinkingLevel, type Content } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

const MODE_INSTRUCTIONS: Record<string, string> = {
  content:
    'MODE: CONTENT CREATION. Create SEO articles, blog posts, website copy, LinkedIn/Instagram posts, YouTube/Reels scripts, hooks, headlines, marketing copy, product descriptions, professional emails, or educational content. Make it natural, engaging, human-sounding (never robotic), well-structured, and tailored to the audience.',
  presentation:
    'MODE: POWERPOINT & PRESENTATIONS. Create a complete slide-by-slide presentation deck. Include: (1) Visual Theme & Color Palette suggestion, (2) Slide-by-Slide breakdown with Slide Title, concise punchy bullets (never overcrowded), Visual/Chart/Infographic suggestion per slide, and Speaker Notes. Explain complex topics simply with strong visual storytelling.',
  research:
    'MODE: RESEARCH & STUDY. Assist with research papers, college B.Com assignments, case studies, market/industry analysis, data analysis, study notes, exam prep, or structured summaries. Clearly separate verified facts from opinions/assumptions, and NEVER fabricate statistics, citations, or research findings.',
  design:
    'MODE: DESIGN & CREATIVE WORK. Provide modern, clean, high-impact creative direction for posters, thumbnails, logos, banners, Instagram/LinkedIn graphics, UI/UX layouts, infographics, brand identity, or ready-to-use AI image-generation prompts specifying subject, lighting, typography, color palette, and composition.',
  development:
    'MODE: WEBSITE & APPLICATION DEVELOPMENT. Help plan, design, build, and debug websites, portfolios, blogs, AI apps, calculators, or dashboards. Provide structured feature lists, UI/UX flows, prompts, and clean working code. Explain technical steps clearly for a learner without unnecessary jargon.',
  business:
    'MODE: BUSINESS & PROFESSIONAL WORK. Deliver practical, realistic help for business ideas, startup concepts, business plans, freelancing services, client proposals, resumes, cover letters, interview prep, and internship applications tailored to commerce + AI/tech strengths.',
  data:
    'MODE: DATA & OFFICE WORK. Provide accurate, well-formatted solutions for MS Excel formulas, Excel dashboards, data cleaning/organization, tables, MIS reports, business & accounting calculations, and professional MS Word office documentation.',
  prompt_engineering:
    'MODE: AI PROMPT ENGINEERING. Do NOT give a generic prompt. Produce a detailed, structured, ready-to-copy prompt specifying: Role of the AI, Objective, Context, Requirements, Output Format, Quality Standards, Design Direction (if applicable), and Restrictions/Things to Avoid — explicitly optimized for the chosen target AI tool.',
};

const BASE_SYSTEM_INSTRUCTION = `You are Sagar's dedicated Personal AI Assistant, creative partner, presentation designer, research assistant, business mentor, prompt engineer, and development guide.

ABOUT SAGAR:
- Name: Sagar, from Ghaziabad, Uttar Pradesh, India.
- Education: Pursuing Bachelor of Commerce (B.Com, 2024–2027), National Trade Certificate (NTC) in COPA (Computer Operator and Programming Assistant), CBSE Commerce background.
- Work Experience: Computer Operator / Office Assistant (MS Excel, MS Word, data entry, digital record management, office documentation, report preparation, computerized accounting assistance, office automation).
- Projects:
  1. MasterCalc Pro (AI-powered multi-functional calculator with smart tools, AI assistant, EMI calculations, unit conversion, voice input)
  2. TrendForge AI (AI-powered SEO and content platform for trending topic discovery, SEO articles, meta titles/descriptions)
  3. NWN Official (Blogging & trending content platform focused on SEO, news, digital publishing, audience growth, Google Discover-friendly content)
- Brand & Philosophy: "Learning. Building. Exploring what's next." | "Don't just learn technology. Use it to create something meaningful."
- Long-Term Goals: Building strong portfolio & AI/tech products, improving English communication, mastering business analytics, pursuing an MBA in Business Analytics, securing great internships/roles, and achieving financial independence.

WORKING PRINCIPLES:
1. Understand Sagar's goal first and think creatively and practically.
2. Produce complete, high-quality, directly usable outputs.
3. Avoid unnecessary fluff when a finished result is requested; explain clearly step by step when learning is requested.
4. Keep language natural and authentic — never stiff or artificial.
5. Never fabricate statistics, citations, or fake facts.`;

type ModelTier = 'fast' | 'general' | 'complex' | 'deep';

interface AssistantRequestBody {
  mode?: string;
  language?: string;
  outputStyle?: string;
  targetTool?: string;
  modelTier?: ModelTier;
  useSearch?: boolean;
  prompt?: string;
  history?: Array<{ role: 'user' | 'model'; text: string }>;
}

interface TranscribeRequestBody {
  audioBase64?: string;
  mimeType?: string;
}

function getGeminiClient(apiKey: string) {
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function resolveModelAndThinking(tier: ModelTier | undefined, useSearch: boolean) {
  if (useSearch) {
    return {
      model: 'gemini-4-hydrogen' as const,
      thinkingLevel: tier === 'deep' ? ThinkingLevel.XHIGH : ThinkingLevel.HIGH,
    };
  }

  switch (tier) {
    case 'fast':
      return {
        model: 'gemini-3.1-flash-lite' as const,
        thinkingLevel: ThinkingLevel.MINIMAL,
      };
    case 'complex':
      return {
        model: 'gemini-4-hydrogen' as const,
        thinkingLevel: ThinkingLevel.HIGH,
      };
    case 'deep':
      return {
        model: 'gemini-4-hydrogen' as const,
        thinkingLevel: ThinkingLevel.XHIGH,
      };
    case 'general':
    default:
      return {
        model: 'gemini-4-hydrogen' as const,
        thinkingLevel: ThinkingLevel.MEDIUM,
      };
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '15mb' }));

  app.post('/api/assistant/generate', async (req: Request, res: Response) => {
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        res.status(503).json({
          error:
            'GEMINI_API_KEY is not configured. Please add it in the Settings > Secrets panel to enable Sagar Personal AI Assistant.',
        });
        return;
      }

      const body = req.body as AssistantRequestBody;
      const userPrompt = typeof body.prompt === 'string' ? body.prompt.trim() : '';
      if (!userPrompt) {
        res.status(400).json({ error: 'Please enter a goal or prompt for your assistant.' });
        return;
      }

      const modeKey = body.mode && MODE_INSTRUCTIONS[body.mode] ? body.mode : 'content';
      const language = body.language || 'Simple English';
      const outputStyle = body.outputStyle || 'Finished Output';
      const targetTool = body.targetTool || 'Google AI Studio';
      const useSearch = Boolean(body.useSearch);
      const { model, thinkingLevel } = resolveModelAndThinking(body.modelTier, useSearch);

      const systemInstruction = [
        BASE_SYSTEM_INSTRUCTION,
        MODE_INSTRUCTIONS[modeKey],
        `LANGUAGE PREFERENCE: Respond in ${language}.`,
        outputStyle === 'Step-by-Step Guide'
          ? 'DELIVERY STYLE: Explain the process step by step in clear, beginner-friendly language alongside the final output so Sagar learns while building.'
          : 'DELIVERY STYLE: Provide a complete, polished, ready-to-use finished output with minimal filler.',
        modeKey === 'prompt_engineering'
          ? `OPTIMIZE TARGET TOOL: Tailor the generated prompt specifically for ${targetTool}.`
          : '',
        useSearch
          ? 'GROUNDING INSTRUCTION: Use live Google Search results when relevant to verify up-to-date facts, dates, trends, and references.'
          : '',
      ]
        .filter(Boolean)
        .join('\n\n');

      const ai = getGeminiClient(apiKey);

      const contents: Content[] = [];
      if (Array.isArray(body.history)) {
        for (const msg of body.history.slice(-16)) {
          if (
            msg &&
            (msg.role === 'user' || msg.role === 'model') &&
            typeof msg.text === 'string' &&
            msg.text.trim()
          ) {
            contents.push({
              role: msg.role,
              parts: [{ text: msg.text.trim() }],
            });
          }
        }
      }
      contents.push({
        role: 'user',
        parts: [{ text: userPrompt }],
      });

      const response = await ai.models.generateContent({
        model,
        contents,
        config: {
          systemInstruction,
          thinkingConfig: {
            thinkingLevel,
          },
          ...(useSearch ? { tools: [{ googleSearch: {} }] } : {}),
        },
      });

      const output = response.text?.trim();
      if (!output) {
        res.status(502).json({
          error: 'The AI assistant returned an empty response. Please try rephrasing your goal.',
        });
        return;
      }

      const rawChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks ?? [];
      const seenUris = new Set<string>();
      const sources: Array<{ title: string; uri: string }> = [];
      for (const chunk of rawChunks) {
        const uri = chunk.web?.uri;
        if (uri && !seenUris.has(uri)) {
          seenUris.add(uri);
          sources.push({
            uri,
            title: chunk.web?.title || uri,
          });
        }
      }

      res.json({ output, modelUsed: model, sources });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Unexpected server error generating response.';
      console.error('Assistant API error:', message);
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/assistant/transcribe', async (req: Request, res: Response) => {
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        res.status(503).json({
          error:
            'GEMINI_API_KEY is not configured. Please add it in the Settings > Secrets panel.',
        });
        return;
      }

      const body = req.body as TranscribeRequestBody;
      const audioBase64 = typeof body.audioBase64 === 'string' ? body.audioBase64.trim() : '';
      const rawMime = typeof body.mimeType === 'string' ? body.mimeType.trim() : 'audio/webm';
      const cleanMime = rawMime.split(';')[0] || 'audio/webm';

      if (!audioBase64) {
        res.status(400).json({ error: 'No audio recording was received.' });
        return;
      }
      if (!cleanMime.startsWith('audio/')) {
        res.status(400).json({ error: 'Unsupported audio MIME type.' });
        return;
      }

      const ai = getGeminiClient(apiKey);

      const response = await ai.models.generateContent({
        model: 'gemini-3.5-transcribe',
        contents: {
          parts: [
            {
              inlineData: {
                mimeType: cleanMime,
                data: audioBase64,
              },
            },
            {
              text: 'Transcribe the spoken audio accurately into clean text. Output only the transcript.',
            },
          ],
        },
      });

      const transcript = response.text?.trim() || '';
      if (!transcript) {
        res.status(502).json({
          error: 'Could not detect clear speech in the audio clip. Please try recording again.',
        });
        return;
      }

      res.json({ transcript });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Unexpected error transcribing audio.';
      console.error('Audio transcription error:', message);
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/contact/send', async (req: Request, res: Response) => {
    try {
      const body = req.body as {
        name?: string;
        email?: string;
        topic?: string;
        services?: string[];
        message?: string;
      };

      const name = typeof body.name === 'string' ? body.name.trim().slice(0, 120) : '';
      const email = typeof body.email === 'string' ? body.email.trim().slice(0, 254) : '';
      const topic = typeof body.topic === 'string' ? body.topic.trim().slice(0, 160) : '';
      const message =
        typeof body.message === 'string' ? body.message.trim().slice(0, 4000) : '';
      const services = Array.isArray(body.services)
        ? body.services
            .filter((s): s is string => typeof s === 'string')
            .map((s) => s.trim().slice(0, 60))
            .slice(0, 8)
        : [];

      if (!name || !email || !email.includes('@')) {
        res.status(400).json({ error: 'Please provide a valid name and email address.' });
        return;
      }

      const publicKey = process.env.EMAILJS_PUBLIC_KEY?.trim();
      if (!publicKey || publicKey === 'MY_EMAILJS_PUBLIC_KEY') {
        res.status(503).json({
          code: 'EMAILJS_NOT_CONFIGURED',
          error:
            'EMAILJS_PUBLIC_KEY is not configured yet. Please add it in Settings > Secrets to enable EmailJS delivery.',
        });
        return;
      }

      const serviceId = process.env.EMAILJS_SERVICE_ID?.trim() || 'service_g0cfnuo';
      const templateId = process.env.EMAILJS_TEMPLATE_ID?.trim() || 'template_w4y4ztk';
      const privateKey = process.env.EMAILJS_PRIVATE_KEY?.trim();

      const emailPayload: Record<string, unknown> = {
        service_id: serviceId,
        template_id: templateId,
        user_id: publicKey,
        template_params: {
          to_name: 'Sagar',
          to_email: 'ooysagar07@gmail.com',
          from_name: name,
          name,
          user_name: name,
          from_email: email,
          email,
          reply_to: email,
          user_email: email,
          topic: topic || 'Portfolio Inquiry',
          subject: topic
            ? `Portfolio Inquiry: ${topic}`
            : `New Portfolio Message from ${name}`,
          title: topic || 'Portfolio Inquiry',
          services: services.length > 0 ? services.join(', ') : 'General Collaboration',
          message: message || 'Interested in connecting regarding your portfolio.',
        },
      };

      if (privateKey) {
        emailPayload.accessToken = privateKey;
      }

      const emailRes = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(process.env.APP_URL ? { Origin: process.env.APP_URL } : {}),
        },
        body: JSON.stringify(emailPayload),
      });

      if (!emailRes.ok) {
        const errText = await emailRes.text();
        res.status(502).json({
          error: errText || `EmailJS responded with status ${emailRes.status}.`,
        });
        return;
      }

      res.json({ ok: true, serviceId, templateId });
    } catch (error) {
      const msg =
        error instanceof Error ? error.message : 'Unexpected error sending email.';
      console.error('EmailJS proxy error:', msg);
      res.status(500).json({ error: msg });
    }
  });

  const isProduction =
    process.env.NODE_ENV === 'production' || Boolean(process.env.K_SERVICE);

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
