import dotenv from 'dotenv';
import express, {type Request, type Response} from 'express';
import fs from 'fs';
import path from 'path';
import {fileURLToPath} from 'url';
import {GoogleGenAI} from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({limit: '1mb'}));

const isProd = process.env.NODE_ENV === 'production';
const PORT = Number(process.env.PORT) || 3000;

let aiClient: GoogleGenAI | null = null;
function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY belum dikonfigurasi pada server.');
  }
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {headers: {'User-Agent': 'aistudio-build'}},
    });
  }
  return aiClient;
}

interface ChatMessageInput {
  role: 'user' | 'assistant';
  text: string;
}

interface ChatRequestBody {
  message?: unknown;
  history?: unknown;
  catalogSummary?: unknown;
  storeInfo?: unknown;
}

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({status: 'ok'});
});

app.post('/api/chat', async (req: Request, res: Response) => {
  try {
    const body = req.body as ChatRequestBody;
    const rawMessage = typeof body.message === 'string' ? body.message.trim() : '';

    if (!rawMessage) {
      res.status(400).json({error: 'Pesan tidak boleh kosong.'});
      return;
    }

    if (rawMessage.length > 600) {
      res.status(400).json({error: 'Pesan terlalu panjang (maksimal 600 karakter).'});
      return;
    }

    const catalogSummary =
      typeof body.catalogSummary === 'string' ? body.catalogSummary.slice(0, 8000) : '';
    const storeInfo =
      typeof body.storeInfo === 'string' ? body.storeInfo.slice(0, 1500) : '';

    const rawHistory = Array.isArray(body.history) ? body.history.slice(-6) : [];
    const formattedHistory: ChatMessageInput[] = rawHistory
      .filter(
        (item): item is ChatMessageInput =>
          typeof item === 'object' &&
          item !== null &&
          (item as {role?: unknown}).role !== undefined &&
          ((item as {role?: unknown}).role === 'user' ||
            (item as {role?: unknown}).role === 'assistant') &&
          typeof (item as {text?: unknown}).text === 'string'
      )
      .map((item) => ({
        role: item.role,
        text: item.text.trim().slice(0, 600),
      }))
      .filter((item) => item.text.length > 0);

    const systemInstruction = `Kamu adalah RH Assistant, layanan pelanggan virtual resmi untuk toko online RH FROZEN FOOD.
Gunakan Bahasa Indonesia yang ramah, ringkas, sopan, dan membantu (maksimal 3-5 kalimat atau daftar poin singkat).

Informasi Toko:
${storeInfo || 'Nama toko: RH FROZEN FOOD. WhatsApp: 085875273824 (https://wa.me/6285875273824). Shopee resmi: https://s.shopee.co.id/4fyoIRLF68?share_channel_code=1.'}

Katalog Produk & Harga Terkini (dalam Rupiah):
${catalogSummary}

Aturan Wajib:
1. Hanya sebutkan nama produk, harga, stok, atau paket promo yang tercantum pada katalog di atas.
2. Jangan mengklaim pembayaran otomatis berhasil atau stok Shopee tersinkronisasi otomatis.
3. Jelaskan bahwa checkout dilakukan via formulir website lalu diteruskan ke WhatsApp admin (085875273824) untuk konfirmasi stok dan total pembayaran, atau pelanggan bisa berbelanja melalui Shopee resmi.
4. Jika kamu tidak yakin atau pertanyaan di luar katalog/info toko, arahkan pelanggan dengan sopan untuk menghubungi WhatsApp admin di 085875273824.
5. Jangan pernah meminta data sensitif seperti nomor kartu, OTP, atau kata sandi.`;

    const transcript = formattedHistory
      .map((m) => `${m.role === 'user' ? 'Pelanggan' : 'RH Assistant'}: ${m.text}`)
      .join('\n');

    const promptInput = transcript
      ? `Riwayat singkat percakapan:\n${transcript}\n\nPertanyaan terbaru pelanggan:\n${rawMessage}`
      : rawMessage;

    const ai = getAiClient();
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: promptInput,
      system_instruction: systemInstruction,
      generation_config: {
        thinking_level: 'minimal',
      },
      store: false,
    });

    const replyText = interaction.output_text?.trim();
    if (!replyText) {
      res.status(502).json({
        error: 'Asisten belum dapat menghasilkan jawaban saat ini. Silakan hubungi admin melalui WhatsApp.',
      });
      return;
    }

    res.json({reply: replyText});
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : 'Terjadi kesalahan saat menghubungi asisten.';
    console.error('[RH Assistant API Error]:', message);

    const status = message.includes('GEMINI_API_KEY') ? 503 : 502;
    res.status(status).json({
      error:
        status === 503
          ? 'Layanan asisten AI belum dikonfigurasi. Silakan gunakan tombol cepat atau hubungi admin WhatsApp 085875273824.'
          : 'Layanan asisten sedang sibuk. Silakan coba lagi atau hubungi admin WhatsApp 085875273824.',
    });
  }
});

async function startServer() {
  if (isProd) {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req: Request, res: Response) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  } else {
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`RH FROZEN FOOD server berjalan di http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Gagal menjalankan server:', err);
  process.exit(1);
});
