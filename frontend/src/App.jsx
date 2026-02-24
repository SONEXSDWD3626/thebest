import { useState } from 'react';

const styles = ['MrBeast', 'Gaming', 'Vlog', 'Podcast'];
const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:4000';

export default function App() {
  const [prompt, setPrompt] = useState('I spent 100 hours surviving in the wild');
  const [style, setStyle] = useState('MrBeast');
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [thumbnails, setThumbnails] = useState([]);
  const [error, setError] = useState('');

  const onGenerate = async () => {
    setError('');
    setLoading(true);
    try {
      const form = new FormData();
      form.append('prompt', prompt);
      form.append('style', style);
      form.append('count', 4);
      if (image) form.append('faceImage', image);

      const res = await fetch(`${API_BASE}/generate-thumbnail`, { method: 'POST', body: form });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Generation failed');
      setThumbnails(data.images || []);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-white">
      <main className="mx-auto max-w-6xl px-4 py-10">
        <header className="mb-8 text-center">
          <p className="text-sm uppercase tracking-[0.25em] text-cyan-300">AI Creator Suite</p>
          <h1 className="mt-2 text-3xl font-black sm:text-5xl">YouTube Thumbnail Generator</h1>
          <p className="mx-auto mt-3 max-w-2xl text-slate-300">
            Generate viral-style thumbnails in seconds using AI. Built for creators who want high click-through visuals.
          </p>
        </header>

        <section className="rounded-2xl border border-white/10 bg-white/5 p-5 shadow-2xl backdrop-blur md:p-8">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2 md:col-span-2">
              <label className="text-sm text-slate-200">Video title / prompt</label>
              <input
                className="w-full rounded-xl border border-white/10 bg-slate-900 px-4 py-3 outline-none transition focus:border-cyan-400"
                placeholder="Enter your video concept"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm text-slate-200">Style</label>
              <select
                className="w-full rounded-xl border border-white/10 bg-slate-900 px-4 py-3 outline-none transition focus:border-cyan-400"
                value={style}
                onChange={(e) => setStyle(e.target.value)}
              >
                {styles.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm text-slate-200">Optional face image</label>
              <input
                type="file"
                accept="image/*"
                className="w-full rounded-xl border border-white/10 bg-slate-900 px-4 py-2.5 file:mr-4 file:rounded-md file:border-0 file:bg-cyan-500 file:px-3 file:py-1.5 file:text-sm file:font-semibold file:text-slate-950 hover:file:bg-cyan-400"
                onChange={(e) => setImage(e.target.files?.[0] || null)}
              />
            </div>
          </div>

          <button
            onClick={onGenerate}
            disabled={loading || !prompt.trim()}
            className="mt-5 w-full rounded-xl bg-cyan-400 px-5 py-3 font-bold text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-300"
          >
            {loading ? 'Generating...' : 'Generate Thumbnails'}
          </button>
          {error && <p className="mt-3 text-sm text-rose-400">{error}</p>}
        </section>

        <section className="mt-8">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-xl font-bold">Generated thumbnails</h2>
            <span className="text-xs text-slate-400">{thumbnails.length} results</span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {thumbnails.map((src, idx) => (
              <article key={idx} className="overflow-hidden rounded-xl border border-white/10 bg-slate-900/70">
                <img src={src} alt={`Generated thumbnail ${idx + 1}`} className="aspect-video w-full object-cover" />
                <div className="p-3">
                  <a
                    href={src}
                    download={`thumbnail-${idx + 1}.png`}
                    className="inline-block rounded-lg bg-white/10 px-3 py-1.5 text-sm font-semibold hover:bg-white/20"
                  >
                    Download
                  </a>
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
