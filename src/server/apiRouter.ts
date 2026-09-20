import { Router, Request, Response } from 'express';
import { processCompanionChat } from './geminiService';

export const apiRouter = Router();

apiRouter.get('/companion/status', (_req: Request, res: Response) => {
  res.json({
    status: 'online',
    nodeName: 'FluidmotionTV-MobilePersistentCompanion',
    framework: 'the fluid motion of the future',
    temporalEngine: 'Dragon 9 (54-Minute Hour)',
    confidentiality: 'zero-leakage',
    timestamp: Date.now(),
  });
});

apiRouter.post('/companion/chat', async (req: Request, res: Response) => {
  try {
    const {
      message,
      history,
      memoriesContext,
      dragon9Context,
      codeContext,
      productionMode,
      targetLanguage,
      model,
    } = req.body;

    if (!message && !codeContext) {
      res.status(400).json({ error: 'Message or code input is required.' });
      return;
    }

    const result = await processCompanionChat({
      message: message || 'Analyze and review attached code snippet.',
      history,
      memoriesContext,
      dragon9Context,
      codeContext,
      productionMode,
      targetLanguage,
      model,
    });

    res.json(result);
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown server error during Gemini processing';
    console.error('API Error in /api/companion/chat:', errorMessage);
    res.status(500).json({
      error: errorMessage,
      fallbackSuggestion: 'Ensure GEMINI_API_KEY is configured in Settings > Secrets or check connection.',
    });
  }
});
