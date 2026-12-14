import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('GEMINI_API_KEY is not configured in environment secrets.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function createApp() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, hasKey: Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY') });
  });

  app.post('/api/quiz/generate', async (req, res) => {
    try {
      const { focusCategories = [], count = 10, previousTopics = [] } = req.body ?? {};
      const safeCount = Math.min(Math.max(Number(count) || 10, 3), 10);
      const categoriesList =
        Array.isArray(focusCategories) && focusCategories.length > 0
          ? focusCategories
          : [
              'Hierarchy (H1-H3)',
              'Smart Motorways',
              'Modern Roundabouts',
              'Modern Manoeuvres',
              'Eco & EV / Signs',
            ];

      const ai = getGeminiClient();

      const prompt = `Generate ${safeCount} authentic UK DVSA Theory Test multiple-choice questions specifically targeting an experienced UK motorist who originally passed in 1987 and is retaking both theory and practical tests in 2026 after a disqualification.

Focus heavily on the rules, road markings, and driving test techniques that did NOT exist or were taught differently in 1987 across these categories: ${categoriesList.join(', ')}.

Key syllabus areas to cover accurately under current 2026 UK Highway Code and DVSA standards:
- 2022 Highway Code Hierarchy of Road Users (Rules H1-H3): pedestrian priority when waiting to cross at junctions, cyclists riding centrally in narrow lanes / two abreast, 1.5m passing clearance up to 30mph (2m+ above), 2m for horses under 10mph, Dutch Reach door opening.
- Smart Motorways: Red X mandatory lane closure (illegal to drive in, automatic camera enforcement), All-Lane Running (ALR), Dynamic Hard Shoulder (solid white line vs broken line + overhead gantry), Emergency Areas (orange surface, SOS telephone, 150-second rule).
- Modern Roundabouts: Spiral lane markings, traffic-light-controlled roundabouts, turbo/continental lane discipline, avoiding late lane swaps, cyclist priority on outer lanes.
- Modern Practical Manoeuvres: Pulling up on the right-hand side of the road and reversing 2 car lengths, forward bay parking, reverse bay parking, parallel parking (explicitly contrasting that 3-point turn / turn-in-the-road and reversing around a corner were dropped from the standard test in Dec 2017).
- Eco-safe driving, EV/hybrid awareness (regenerative braking, silent pedestrian risk, Type 2/CCS charging, green number plates, Clean Air Zones), and post-1987 road signs (20mph zones, red route double lines, average speed cameras, toucan/puffin crossings).

${Array.isArray(previousTopics) && previousTopics.length > 0 ? `Avoid repeating these recently asked prompts: ${previousTopics.slice(0, 12).join(' | ')}` : ''}

Use strict British English (kerb, indicators, dual carriageway, roundabout, motorway, sat nav, Highway Code). Ensure every question has 4 plausible options with exactly 1 unambiguously correct answer.`;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction:
            'You are a senior UK DVSA Approved Driving Instructor (ADI) and Theory Test author. Return precise, legally accurate 2026 UK Highway Code questions in JSON.',
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                category: {
                  type: Type.STRING,
                  description:
                    'Must be one of: Hierarchy (H1-H3), Smart Motorways, Modern Roundabouts, Modern Manoeuvres, Eco & EV / Signs',
                },
                question: { type: Type.STRING },
                options: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                correctIndex: { type: Type.INTEGER },
                explanation2026: {
                  type: Type.STRING,
                  description: 'Clear explanation of why the correct option satisfies current 2026 DVSA/Highway Code rules.',
                },
                habit1987Contrast: {
                  type: Type.STRING,
                  description: 'Explicit comparison explaining how this differs from what was taught or normal in 1987.',
                },
                highwayCodeRef: {
                  type: Type.STRING,
                  description: 'Relevant Highway Code rule number or DVSA standard, e.g. Rule H2 or Rule 258.',
                },
              },
              required: [
                'id',
                'category',
                'question',
                'options',
                'correctIndex',
                'explanation2026',
                'habit1987Contrast',
                'highwayCodeRef',
              ],
            },
          },
        },
      });

      const rawText = (response.text ?? '[]').trim();
      const parsed = JSON.parse(rawText);
      if (!Array.isArray(parsed) || parsed.length === 0) {
        return res.status(502).json({ error: 'Gemini returned an empty question set. Please retry.' });
      }

      const normalized = parsed.map((q, idx) => ({
        id: String(q.id || `ai-${Date.now()}-${idx}`),
        category: String(q.category || 'Hierarchy (H1-H3)'),
        question: String(q.question || ''),
        options: Array.isArray(q.options) ? q.options.slice(0, 4).map(String) : [],
        correctIndex: Math.min(Math.max(Number(q.correctIndex) || 0, 0), 3),
        explanation2026: String(q.explanation2026 || ''),
        habit1987Contrast: String(q.habit1987Contrast || ''),
        highwayCodeRef: String(q.highwayCodeRef || 'Highway Code'),
      }));

      return res.json({ questions: normalized });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to generate AI quiz questions.';
      console.error('/api/quiz/generate error:', message);
      return res.status(500).json({ error: message });
    }
  });

  app.post('/api/examiner/grade', async (req, res) => {
    try {
      const { questionType, question, officialAnswer, userAnswer } = req.body ?? {};
      if (!userAnswer || typeof userAnswer !== 'string' || userAnswer.trim().length < 3) {
        return res.status(400).json({ error: 'Please type your spoken/practical response before submitting.' });
      }
      if (!question || !officialAnswer) {
        return res.status(400).json({ error: 'Question context is required.' });
      }

      const ai = getGeminiClient();
      const isShowMe = questionType === 'show-me';

      const prompt = `Assess this UK Practical Driving Test candidate's response to a DVSA "${isShowMe ? 'Show Me (while driving)' : 'Tell Me (before moving off)'}" safety question.
Candidate background: Experienced UK driver who passed in 1987 and is retaking in 2026.

Question asked: "${question}"
Official DVSA Pass Criteria: "${officialAnswer}"
Candidate's Answer: "${userAnswer.trim()}"

Grading Rules:
1. For "Tell Me" questions: Must accurately describe the correct check or safety procedure (e.g., 1.6mm tread across central three-quarters, cooling engine before checking coolant, manufacturer guide for tyre pressures, pulsing ABS or firm brake feel, etc.). If vague or unsafe (like opening hot coolant cap), grade MINOR_FAULT or SERIOUS_FAULT.
2. For "Show Me" questions (performed WHILE DRIVING):
   - CRITICAL: If the candidate mentions looking down at switches, taking eyes off the road for long, taking both hands off the wheel, or swerving/losing lane control while operating the control, you MUST issue a SERIOUS_FAULT warning explaining that losing steering control or failing to watch the road ahead turns a simple Show Me question into an immediate test failure (Serious Steering/Control Fault), even though getting the control wrong itself is normally a Driving Fault!
   - If they clearly state maintaining road observation, keeping control, and operating the exact right stalk/switch safely (or waiting for a safe straight moment), grade PASS.
3. Use crisp, firm, authentic British DVSA examiner tone.`;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction:
            'You are a strict UK DVSA Practical Driving Examiner. Grade candidate Show Me / Tell Me answers accurately according to current DVSA marking standards.',
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              verdict: {
                type: Type.STRING,
                description: 'Exactly one of: PASS, MINOR_FAULT, SERIOUS_FAULT',
              },
              examinerComment: {
                type: Type.STRING,
                description: 'Direct feedback from the examiner on what was right or missing.',
              },
              safetyWarning: {
                type: Type.STRING,
                description:
                  'Specific warning about observation/steering fault risk while moving, or 1980s habit pitfall if applicable; empty string if none.',
              },
              modelPassAnswer: {
                type: Type.STRING,
                description: 'Concise gold-standard wording/action that guarantees a pass.',
              },
            },
            required: ['verdict', 'examinerComment', 'safetyWarning', 'modelPassAnswer'],
          },
        },
      });

      const rawText = (response.text ?? '{}').trim();
      const parsed = JSON.parse(rawText);
      const allowedVerdicts = new Set(['PASS', 'MINOR_FAULT', 'SERIOUS_FAULT']);
      const verdict = allowedVerdicts.has(parsed.verdict) ? parsed.verdict : 'MINOR_FAULT';

      return res.json({
        verdict,
        examinerComment: String(parsed.examinerComment || ''),
        safetyWarning: String(parsed.safetyWarning || ''),
        modelPassAnswer: String(parsed.modelPassAnswer || officialAnswer),
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to grade examiner response.';
      console.error('/api/examiner/grade error:', message);
      return res.status(500).json({ error: message });
    }
  });

  app.post('/api/debrief/assess', async (req, res) => {
    try {
      const { scenarioDescription, roadContext = 'General UK road' } = req.body ?? {};
      if (!scenarioDescription || typeof scenarioDescription !== 'string' || scenarioDescription.trim().length < 8) {
        return res.status(400).json({ error: 'Please describe the junction or mistake in at least a few words.' });
      }

      const ai = getGeminiClient();

      const prompt = `Debrief a practice drive situation reported by a UK driver who passed in 1987 and is preparing for a 2026 practical retest.

Road / Junction Context: "${roadContext}"
Driver's Description: "${scenarioDescription.trim()}"

Evaluate strictly under 2026 DVSA DL25 Practical Driving Test marking guidelines:
- Classify as exactly one of: PASS_SAFE, DRIVING_FAULT, SERIOUS_FAULT, DANGEROUS_FAULT.
  * PASS_SAFE: Safe, legal, controlled (e.g., safely taking a wrong turn on sat nav without swerving or panicking).
  * DRIVING_FAULT (Minor): Not potentially dangerous, e.g., slight hesitation, missing one mirror check when clear, brief stall with swift safe recovery.
  * SERIOUS_FAULT: Potentially dangerous or habitual/illegal (e.g., failing to give way to pedestrian waiting at junction under Rule H2, crossing solid white line, coasting down a hill, missing blind spot check when moving off/changing lanes with traffic affected, late lane cut on roundabout, forcing another vehicle to slow/alter course).
  * DANGEROUS_FAULT: Actual danger to life, property, or examiner intervention required.
- Identify the specific DL25 fault category (e.g. "Junctions - Observation", "Mirrors - Change Direction", "Move Off - Safety", "Response to Signals / Traffic Signs", "Control - Gears / Clutch").
- Explain whether a 1980s driving habit caused it (e.g., push-pull vs crossing hands, coasting, old pedestrian rules, ignoring spiral roundabout markings).
- Give concrete, actionable drill steps to fix it before test day.`;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction:
            'You are a Senior UK DVSA Driving Examiner conducting a post-test DL25 debrief. Use strict British driving test terminology and constructive coaching.',
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              classification: {
                type: Type.STRING,
                description: 'Exactly one of: PASS_SAFE, DRIVING_FAULT, SERIOUS_FAULT, DANGEROUS_FAULT',
              },
              faultCategory: {
                type: Type.STRING,
                description: 'Official DVSA DL25 sheet category name.',
              },
              dvsaReasoning: {
                type: Type.STRING,
                description: 'Why the examiner would mark it this way under 2026 standards.',
              },
              habit1980sRootCause: {
                type: Type.STRING,
                description: 'How 1980s driving habits or muscle memory may contribute to this mistake.',
              },
              actionableFix: {
                type: Type.STRING,
                description: 'Step-by-step fix to practise on the next drive.',
              },
            },
            required: [
              'classification',
              'faultCategory',
              'dvsaReasoning',
              'habit1980sRootCause',
              'actionableFix',
            ],
          },
        },
      });

      const rawText = (response.text ?? '{}').trim();
      const parsed = JSON.parse(rawText);
      const allowed = new Set(['PASS_SAFE', 'DRIVING_FAULT', 'SERIOUS_FAULT', 'DANGEROUS_FAULT']);
      const classification = allowed.has(parsed.classification) ? parsed.classification : 'DRIVING_FAULT';

      return res.json({
        classification,
        faultCategory: String(parsed.faultCategory || 'Observations & Control'),
        dvsaReasoning: String(parsed.dvsaReasoning || ''),
        habit1980sRootCause: String(parsed.habit1980sRootCause || ''),
        actionableFix: String(parsed.actionableFix || ''),
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to evaluate practice debrief.';
      console.error('/api/debrief/assess error:', message);
      return res.status(500).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`UK Driving Retest Coach running on http://localhost:${PORT}`);
  });
}

createApp().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
