import express from 'express';
import cors from 'cors';
import multer from 'multer';
import dotenv from 'dotenv';
import OpenAI from 'openai';

dotenv.config();

const app = express();
const port = process.env.PORT || 4000;
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });

const stylePrompts = {
  MrBeast: 'Bold high-contrast YouTube thumbnail, expressive face, cinematic lighting, huge readable text zones, bright colors, intense emotion, viral challenge vibe.',
  Gaming: 'Dynamic gaming thumbnail with neon highlights, action pose, high energy, dramatic effects, streamer style, sharp composition.',
  Vlog: 'Lifestyle vlog thumbnail, vibrant natural colors, clean framing, relatable expression, modern creator aesthetic.',
  Podcast: 'Professional podcast cover style, studio vibe, balanced lighting, clean composition with room for text overlays.'
};

const client = process.env.OPENAI_API_KEY ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY }) : null;

app.use(cors());
app.use(express.json({ limit: '1mb' }));

app.get('/health', (_, res) => {
  res.json({ ok: true });
});

const getFallbackImages = (title, style) => {
  const bgSets = {
    MrBeast: ['#1e3a8a', '#f97316', '#0ea5e9', '#ef4444'],
    Gaming: ['#111827', '#7c3aed', '#0f766e', '#2563eb'],
    Vlog: ['#f59e0b', '#10b981', '#06b6d4', '#f43f5e'],
    Podcast: ['#111827', '#334155', '#64748b', '#475569']
  };
  return (bgSets[style] || bgSets.MrBeast).map((bg, i) => {
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='1280' height='720'>
      <defs>
        <linearGradient id='g' x1='0' y1='0' x2='1' y2='1'>
          <stop offset='0%' stop-color='${bg}' />
          <stop offset='100%' stop-color='#000000' />
        </linearGradient>
      </defs>
      <rect width='100%' height='100%' fill='url(#g)' />
      <text x='60' y='180' font-size='70' font-family='Arial' font-weight='800' fill='white'>${style.toUpperCase()} STYLE</text>
      <text x='60' y='290' font-size='58' font-family='Arial' font-weight='700' fill='#facc15'>${title.slice(0, 35)}</text>
      <text x='60' y='360' font-size='58' font-family='Arial' font-weight='700' fill='#facc15'>${title.slice(35, 70)}</text>
      <circle cx='1060' cy='320' r='140' fill='rgba(255,255,255,0.15)' />
      <text x='960' y='640' font-size='48' font-family='Arial' fill='white'>Variant ${i + 1}</text>
    </svg>`;
    return `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;
  });
};

app.post('/generate-thumbnail', upload.single('faceImage'), async (req, res) => {
  try {
    const { prompt, style = 'MrBeast' } = req.body;
    if (!prompt) {
      return res.status(400).json({ error: 'Prompt is required' });
    }

    const stylePrompt = stylePrompts[style] || stylePrompts.MrBeast;
    const count = Math.min(Math.max(Number(req.body.count || 4), 3), 5);

    if (!client) {
      return res.json({
        images: getFallbackImages(prompt, style).slice(0, count),
        provider: 'fallback'
      });
    }

    const userFaceInstruction = req.file
      ? 'Use the uploaded face image as inspiration for the main subject while preserving likeness and adding expressive emotion.'
      : 'Create a compelling creator face or silhouette suitable for viral thumbnails.';

    const imageInputs = [];
    if (req.file) {
      imageInputs.push({
        type: 'input_image',
        image_url: `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`
      });
    }

    const results = await Promise.all(
      Array.from({ length: count }).map(async () => {
        const response = await client.responses.create({
          model: 'gpt-4.1-mini',
          input: [
            {
              role: 'user',
              content: [
                {
                  type: 'input_text',
                  text: `Generate a 1280x720 YouTube thumbnail concept. Video title: "${prompt}". Style: ${stylePrompt}. ${userFaceInstruction}. No watermarks or logos.`
                },
                ...imageInputs
              ]
            }
          ],
          tools: [{ type: 'image_generation' }]
        });

        const imageBase64 = response.output
          ?.flatMap((o) => o.content || [])
          .find((c) => c.type === 'output_image')?.image_base64;

        return imageBase64 ? `data:image/png;base64,${imageBase64}` : null;
      })
    );

    const images = results.filter(Boolean);
    if (!images.length) {
      return res.json({ images: getFallbackImages(prompt, style).slice(0, count), provider: 'fallback' });
    }

    res.json({ images, provider: 'openai' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to generate thumbnails' });
  }
});

app.listen(port, () => {
  console.log(`Thumbnail API running on http://localhost:${port}`);
});
