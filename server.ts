import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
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

interface DimensionPayload {
  key: string;
  label: string;
  lowLabel: string;
  highLabel: string;
  userScore: number;
  figureScore: number;
}

interface InsightRequestBody {
  figureName?: string;
  figureEra?: string;
  figureRole?: string;
  figureSummary?: string;
  matchPercent?: number;
  dimensions?: DimensionPayload[];
  milestones?: Array<{ period: string; title: string; detail: string }>;
  userPromptFocus?: string;
}

interface ChatRequestBody {
  figureName?: string;
  figureEra?: string;
  figureRole?: string;
  figureQuote?: string;
  matchPercent?: number;
  dimensions?: DimensionPayload[];
  history?: Array<{ role: 'user' | 'model'; text: string }>;
  message?: string;
}

function formatDimensionsForPrompt(dimensions: DimensionPayload[]): string {
  return dimensions
    .slice(0, 6)
    .map(
      (d) =>
        `- ${d.label}（${d.lowLabel} 0 ↔ 100 ${d.highLabel}）：用户 ${Math.round(d.userScore)} 分 vs 名人 ${Math.round(d.figureScore)} 分（差值 ${Math.round(d.userScore - d.figureScore)}）`
    )
    .join('\n');
}

async function createServer() {
  const app = express();
  app.use(express.json({ limit: '100kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, aiReady: Boolean(getGeminiClient()) });
  });

  app.post('/api/ai/insight', async (req, res) => {
    const body = (req.body || {}) as InsightRequestBody;
    if (!body.figureName || !Array.isArray(body.dimensions) || body.dimensions.length === 0) {
      res.status(400).json({ error: '缺少必要的人物或六维性格数据。' });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: '当前环境尚未配置 Gemini API Key，可在右侧设置面板配置后启用 AI 深度解读；离线本地多维对照报告不受影响。',
      });
      return;
    }

    const dimText = formatDimensionsForPrompt(body.dimensions);
    const milestoneText = (body.milestones || [])
      .slice(0, 3)
      .map((m) => `- ${m.period}「${m.title}」：${m.detail}`)
      .join('\n');
    const focusNote = body.userPromptFocus?.trim()
      ? `\n用户特别想探讨的话题：${body.userPromptFocus.trim().slice(0, 120)}`
      : '';

    const prompt = `你是一位博学、克制且富有温度的历史传记学者与性格分析策展人。请根据以下用户的六维性格量化数据，撰写一份关于用户与历史人物「${body.figureName}」（${body.figureEra || ''} · ${body.figureRole || ''}，总体契合度 ${body.matchPercent ?? 80}%）的跨时空对照手记。

人物简介：${(body.figureSummary || '').slice(0, 300)}
关键生平节点：
${milestoneText}

六维性格对比：
${dimText}
${focusNote}

要求：
1. 语言优雅、克制、富有文学与历史质感，避免宿命论或算命口吻，聚焦性格机制、处世哲学与心理投射。
2. 必须严格结合具体的维度分差和真实历史经历，不要写空泛套话。
3. 严格返回 JSON 对象。`;

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              headline: {
                type: Type.STRING,
                description: '一句凝练的策展式标题（12-22字），点明用户与这位名人的跨时空对照主题。',
              },
              resonanceEssay: {
                type: Type.STRING,
                description: '约120-160字，深度剖析两人最接近的性格维度在真实历史事件与当代生活中的共同折射。',
              },
              divergenceEssay: {
                type: Type.STRING,
                description: '约120-160字，分析两人分差最大的维度，说明这份差异赋予用户的独特现代优势或不同视角。',
              },
              crossroadsScenario: {
                type: Type.STRING,
                description: '约100-140字，挑选该名人一生中的某个关键抉择时刻，推演「如果以你的性格置身其中，可能会如何走出另一条路」。',
              },
              letterSignoff: {
                type: Type.STRING,
                description: '一句简短克制的寄语（20-40字），仿佛从历史长卷中递出的一张书签。',
              },
            },
            required: ['headline', 'resonanceEssay', 'divergenceEssay', 'crossroadsScenario', 'letterSignoff'],
          },
        },
      });

      const raw = (response.text ?? '').trim();
      const parsed = JSON.parse(raw);
      res.json({ insight: parsed });
    } catch (err) {
      console.error('Gemini insight error:', err);
      res.status(502).json({
        error: 'AI 深度手记暂时生成失败，请稍后重试。本地多维对照报告仍可完整阅读。',
      });
    }
  });

  app.post('/api/ai/chat', async (req, res) => {
    const body = (req.body || {}) as ChatRequestBody;
    const userMessage = body.message?.trim();
    if (!body.figureName || !userMessage) {
      res.status(400).json({ error: '请输入你想探讨的问题。' });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: '当前环境尚未配置 Gemini API Key，无法发起实时跨时空对话。',
      });
      return;
    }

    const dimText = Array.isArray(body.dimensions) ? formatDimensionsForPrompt(body.dimensions) : '';
    const systemInstruction = `请你以历史人物「${body.figureName}」（${body.figureEra || ''} · ${body.figureRole || ''}）的口吻与思想底色，与一位来自当代的访客展开跨时空书信式对话。
代表格言：${body.figureQuote || ''}
访客与你的契合度为 ${body.matchPercent ?? 80}%，你们的六维性格对照如下：
${dimText}

对话准则：
1. 用当代读者易懂、克制而有风骨的现代中文表达（可自然融入少量契合时代气质的典故或意象，不要生硬文言文）。
2. 回复长度控制在 90-180 字，真诚回应访客的困惑，并结合你们性格的相似或互补之处给出启发。
3. 严禁虚构不存在的重大历史事件，严禁给出医疗或理财断言；保持人文反思与心理陪伴感。`;

    const historyTurns = (body.history || []).slice(-8).map((turn) => ({
      role: turn.role,
      parts: [{ text: turn.text.slice(0, 600) }],
    }));

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: [
          ...historyTurns,
          { role: 'user', parts: [{ text: userMessage.slice(0, 500) }] },
        ],
        config: {
          systemInstruction,
        },
      });

      const reply = (response.text ?? '').trim();
      if (!reply) {
        res.status(502).json({ error: '暂未收到有效回复，请重试。' });
        return;
      }
      res.json({ reply });
    } catch (err) {
      console.error('Gemini chat error:', err);
      res.status(502).json({
        error: '跨时空对话暂时中断，请稍后再试。',
      });
    }
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Chronicle Mirror PWA server listening on http://0.0.0.0:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
