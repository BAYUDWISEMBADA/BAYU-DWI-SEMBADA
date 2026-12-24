import {GoogleGenAI} from '@google/genai';

interface ServerlessRequest {
  method?: string;
  body?: unknown;
}

interface ServerlessResponse {
  status: (code: number) => ServerlessResponse;
  json: (body: unknown) => void;
  setHeader?: (name: string, value: string) => void;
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

export default async function handler(req: ServerlessRequest, res: ServerlessResponse) {
  if (req.method !== 'POST') {
    if (res.setHeader) {
      res.setHeader('Allow', 'POST');
    }
    res.status(405).json({error: 'Metode tidak diizinkan.'});
    return;
  }

  try {
    let parsedBody: ChatRequestBody = {};
    if (typeof req.body === 'string') {
      try {
        parsedBody = JSON.parse(req.body) as ChatRequestBody;
      } catch {
        res.status(400).json({error: 'Format permintaan tidak valid.'});
        return;
      }
    } else if (typeof req.body === 'object' && req.body !== null) {
      parsedBody = req.body as ChatRequestBody;
    }

    const rawMessage = typeof parsedBody.message === 'string' ? parsedBody.message.trim() : '';

    if (!rawMessage) {
      res.status(400).json({error: 'Pesan tidak boleh kosong.'});
      return;
    }

    if (rawMessage.length > 600) {
      res.status(400).json({error: 'Pesan terlalu panjang (maksimal 600 karakter).'});
      return;
    }

    const catalogSummary =
      typeof parsedBody.catalogSummary === 'string' ? parsedBody.catalogSummary.slice(0, 8000) : '';
    const storeInfo =
      typeof parsedBody.storeInfo === 'string' ? parsedBody.storeInfo.slice(0, 1500) : '';

    const rawHistory = Array.isArray(parsedBody.history) ? parsedBody.history.slice(-6) : [];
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

    res.status(200).json({reply: replyText});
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
}
