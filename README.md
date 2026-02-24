# AI YouTube Thumbnail Generator

Full-stack app that generates viral-style YouTube thumbnails (MrBeast/Gaming/Vlog/Podcast).

## Stack
- Frontend: React + Vite + Tailwind CSS
- Backend: Node.js + Express + Multer
- AI integration: OpenAI Responses API (`image_generation` tool)
- Fallback mode: SVG thumbnails when no API key is configured

## Run locally
1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure backend env:
   ```bash
   cp .env.example backend/.env
   # add OPENAI_API_KEY if you want real AI images
   ```
3. Start app:
   ```bash
   npm run dev
   ```
4. Open frontend at `http://localhost:5173`

## API
### `POST /generate-thumbnail`
FormData fields:
- `prompt` (required)
- `style` (`MrBeast`, `Gaming`, `Vlog`, `Podcast`)
- `count` (3-5)
- `faceImage` (optional image)

Response:
```json
{
  "images": ["data:image/png;base64,..."],
  "provider": "openai"
}
```
