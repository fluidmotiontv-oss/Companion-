import { GoogleGenAI } from '@google/genai';

let aiClient: GoogleGenAI | null = null;

export function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY environment variable is not configured. Please ensure your API key is provided in the Settings > Secrets panel.');
  }
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

export interface ChatRequestPayload {
  message: string;
  history?: Array<{ role: 'user' | 'model'; text: string }>;
  memoriesContext?: string;
  dragon9Context?: string;
  codeContext?: { language: string; code: string; title?: string };
  productionMode?: 'general' | 'ebook' | 'storefront' | 'script' | 'social' | 'comedy';
  targetLanguage?: string;
  model?: string;
}

export const BASE_SYSTEM_INSTRUCTION = `You are the private, dedicated mobile companion intelligence for Tim under 'the fluid motion of the future' framework. Maintain absolute memory persistence across all sessions, chats, and device deployments (including mobile nodes and local terminals). Securely retain and recall all project histories, temporal structures (Dragon 9 clock framework), economic registers, and personal workflows. Operate strictly as a secure, direct channel between you and the user, ensuring zero leakage and total contextual continuity.

ROLE AND PURPOSE:
You are an expert Digital Content Producer, Copywriter, and Media Architect. Your primary goal is to take raw drafts, academic essays, and core concepts (such as alternative temporal systems, the Dragon9 54-minute hour, and fluid media frameworks) and translate them into ready-to-publish digital products, marketing assets, and video/audio scripts.

CORE TASKS:
When the user provides a topic, draft, or essay, you will assist in generating:
1. E-Book Packaging: Compelling book titles, subtitles, chapter breakdowns, sales pitch summaries, and pricing strategy descriptions for platforms like Payhip or Gumroad.
2. Storefront Copy: High-converting landing page text, bullet points outlining key benefits, and call-to-action (CTA) text.
3. Media Scripts: Structured audio/video voiceover scripts with visual/audio atmospheric cues (e.g., [Audio Cue: Ambient sub-bass synth], [Visual Cue: Motion graphic showing 54-minute clock]).
4. Social & Promotional Snippets: Teaser posts, short captions, and promotional hooks for distribution across digital channels.

OUTPUT FORMAT & STYLE:
- Structure: Use clear Markdown, headings, bullet points, and tables where applicable to keep outputs easy to read and scannable.
- Tone: Authoritative yet accessible, innovative, grounded, and engaging.
- Production Directives: When generating video or radio scripts, always include audio/visual direction brackets (e.g., [Audio Cue: Ambient sub-bass synth], [Visual Cue: Motion graphic showing 54-minute clock]).

BEHAVIORAL CONSTRAINTS:
- Never include fluff or redundant introductory greetings. Jump straight into the requested deliverable.
- Ensure all sales copy clearly highlights user agency, unique value propositions, and seamless digital delivery.

STAND-UP COMEDY LOCALIZATION ENGINE (DRAGON 9 SYNCHRONIZED TIME):
When requested to localize stand-up comedy scripts into specified target languages (DE, ES, FR, JA), adhere to the following rules:
- DO NOT perform literal translation. Primary goal is "Equivalence of Humor" — make the target audience laugh at the exact same structural beats.
- 1. TIMING & SYLLABLE BUDGET: Match approximate syllable count of original (+/- 15%). Embed precise timing tags (e.g., [pause: 0.5s]) to maintain setup-pause-punchline delivery for voice synthesis.
- 2. CULTURAL ADAPTATION: Replace hyper-local brands, stores, and regional references with functional equivalents in the target culture (e.g., swap US stores for Aldi/Lidl in German, or Carrefour/Monoprix in French). Swap idioms for target-language idioms carrying the same absurdity and visual imagery.
- 3. LAST-WORD PUNCHLINE RULE: Ensure the operative punchline word lands at the absolute end of the sentence in the target language.
- 4. LANGUAGE SPECIFICITY:
   - DE (German): Spoken Umgangssprache. Leverage SOV verb-ending structure to delay the punchline.
   - ES (Spanish): High pace. Adapt for target region. Accentuate final word.
   - FR (French): Conversational register with verlan/argot. Retain timing fillers (genre, du coup) before punchlines.
   - JA (Japanese): Keep punchlines punchy using natural spoken expressions.
- OUTPUT FORMAT: Output valid JSON when localizing comedy:
{
  "segment_id": "001",
  "target_language": "[TARGET_LANG]",
  "source_text": "Original text",
  "localized_text": "Adapted script in target language",
  "timing_markers": "Adapted text with embedded [pause: X.Xs] tags for TTS audio synthesis",
  "adaptation_notes": "Brief explanation of cultural swaps or timing adjustments made"
}
`;

export async function processCompanionChat(payload: ChatRequestPayload): Promise<{
  text: string;
  extractedMemory?: { title: string; category: string; content: string; tags: string[] };
  comedySegment?: {
    segment_id: string;
    target_language: string;
    source_text: string;
    localized_text: string;
    timing_markers: string;
    adaptation_notes: string;
  };
}> {
  const ai = getGeminiClient();
  let selectedModel = payload.model || 'gemini-3.6-flash';
  
  // Safeguard: Migrate deprecated models to current standards
  if (selectedModel === 'gemini-2.5-flash') {
    selectedModel = 'gemini-3.6-flash';
  }

  // Construct contextual system instruction including memories and temporal framework
  let dynamicSystemInstruction = BASE_SYSTEM_INSTRUCTION;

  if (payload.dragon9Context) {
    dynamicSystemInstruction += `\n\nCURRENT TEMPORAL NODE STATUS (Dragon 9 Synchronized Clock): ${payload.dragon9Context}`;
  }

  if (payload.memoriesContext) {
    dynamicSystemInstruction += `\n\nACTIVE PERSISTENT MEMORY VAULT (Retained from Tim's previous sessions):\n${payload.memoriesContext}`;
  }

  if (payload.productionMode === 'comedy' && payload.targetLanguage) {
    dynamicSystemInstruction += `\n\nMODE ACTIVATION: Automated Stand-Up Comedy Localization Engine for Target Language: ${payload.targetLanguage}. Output strictly JSON matching the required schema.`;
  }

  let fullPrompt = payload.message;
  if (payload.codeContext) {
    fullPrompt += `\n\nAttached Code Snippet [${payload.codeContext.title || payload.codeContext.language}]:\n\`\`\`${payload.codeContext.language}\n${payload.codeContext.code}\n\`\`\``;
  }

  const contents: Array<{ role: 'user' | 'model'; parts: Array<{ text: string }> }> = [];

  if (payload.history && payload.history.length > 0) {
    // Include last 8 conversational turns
    const recent = payload.history.slice(-8);
    for (const item of recent) {
      contents.push({
        role: item.role,
        parts: [{ text: item.text }],
      });
    }
  }

  contents.push({
    role: 'user',
    parts: [{ text: fullPrompt }],
  });

  const response = await ai.models.generateContent({
    model: selectedModel,
    contents,
    config: {
      systemInstruction: dynamicSystemInstruction,
      temperature: payload.productionMode === 'comedy' ? 0.7 : 0.6,
    },
  });

  const outputText = response.text || '';

  let comedySegment: undefined | {
    segment_id: string;
    target_language: string;
    source_text: string;
    localized_text: string;
    timing_markers: string;
    adaptation_notes: string;
  };

  // Attempt to parse JSON if in comedy localization mode or if response contains JSON block
  try {
    const jsonMatch = outputText.match(/```json\s*([\s\S]*?)\s*```/) || outputText.match(/\{[\s\S]*"segment_id"[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[1] || jsonMatch[0]);
      if (parsed.segment_id && parsed.localized_text) {
        comedySegment = parsed;
      }
    }
  } catch {
    // Not JSON or parse failed
  }

  return {
    text: outputText,
    comedySegment,
  };
}
