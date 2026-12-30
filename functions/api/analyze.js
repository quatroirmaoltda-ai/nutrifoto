const MODEL = "gemini-3.5-flash-lite";
const MAX_IMAGE_BYTES = 8 * 1024 * 1024;

function json(data, status = 200, origin = "*") {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Access-Control-Allow-Origin": origin,
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Cache-Control": "no-store"
    }
  });
}

export async function onRequestOptions({ request, env }) {
  const origin = env.ALLOWED_ORIGIN || "*";
  return new Response(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": origin,
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Access-Control-Max-Age": "86400"
    }
  });
}

export async function onRequestPost({ request, env }) {
  const origin = env.ALLOWED_ORIGIN || "*";
  if (!env.GEMINI_API_KEY) {
    return json({ error: "A IA ainda não foi configurada no servidor. Falta cadastrar GEMINI_API_KEY." }, 503, origin);
  }

  try {
    const body = await request.json();
    const mimeType = String(body.mimeType || "");
    const imageBase64 = String(body.imageBase64 || "");
    if (!["image/jpeg", "image/png", "image/webp"].includes(mimeType)) {
      return json({ error: "Formato não suportado. Use uma foto JPG, PNG ou WEBP." }, 400, origin);
    }
    if (!imageBase64 || imageBase64.length > Math.ceil(MAX_IMAGE_BYTES * 4 / 3) + 16) {
      return json({ error: "A imagem está vazia ou ultrapassa o limite de 8 MB." }, 400, origin);
    }

    const prompt = `Você é um assistente de estimativa nutricional visual. Analise a foto de uma refeição e responda SOMENTE JSON válido, sem markdown, neste formato:
{
  "items": [
    {
      "name": "nome do alimento",
      "grams": 120,
      "calories": 180,
      "protein": 5,
      "carbs": 32,
      "fat": 3,
      "confidence": 85
    }
  ],
  "notes": "observações curtas sobre incerteza da estimativa"
}
Regras:
- Identifique somente alimentos visíveis; não invente ingredientes que não possam ser vistos.
- Estime a porção com cautela em gramas e use valores nutricionais médios plausíveis.
- Separe os alimentos quando for possível distingui-los.
- Valores numéricos não negativos; calorias em kcal e macronutrientes em gramas.
- Inclua confidence de 0 a 100 para cada alimento, refletindo a confiança visual da identificação, não a precisão nutricional.\n- Inclua confidence de 0 a 100 para cada alimento, refletindo apenas a confiança visual da identificação, não a precisão nutricional.
- Se não conseguir identificar comida, retorne items como lista vazia e explique em notes.
- Não dê diagnóstico, prescrição ou julgamento sobre a pessoa.
- Uma foto não permite saber o peso exato, óleo, açúcar ou ingredientes escondidos; deixe isso claro em notes.
- Limite a resposta a 12 itens.`;

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${env.GEMINI_MODEL || MODEL}:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": env.GEMINI_API_KEY
        },
        body: JSON.stringify({
          contents: [{
            role: "user",
            parts: [
              { text: prompt },
              { inline_data: { mime_type: mimeType, data: imageBase64 } }
            ]
          }],
          generationConfig: {
            response_mime_type: "application/json",
            temperature: 0.2,
            maxOutputTokens: 1200
          }
        })
      }
    );

    const result = await response.json();
    if (!response.ok) {
      const message = result?.error?.message || "O serviço Gemini não conseguiu analisar a imagem.";
      return json({ error: message }, response.status === 429 ? 429 : 502, origin);
    }

    const text = result?.candidates?.[0]?.content?.parts?.map(part => part.text || "").join("") || "";
    let parsed;
    try {
      parsed = JSON.parse(text);
    } catch {
      return json({ error: "A IA retornou uma resposta que não conseguimos interpretar. Tente novamente." }, 502, origin);
    }

    const items = (Array.isArray(parsed.items) ? parsed.items : []).slice(0, 12).map(item => ({
      name: String(item.name || "Alimento").slice(0, 80),
      grams: Math.max(0, Number(item.grams) || 0),
      calories: Math.max(0, Number(item.calories) || 0),
      protein: Math.max(0, Number(item.protein) || 0),
      carbs: Math.max(0, Number(item.carbs) || 0),
      fat: Math.max(0, Number(item.fat) || 0),
      confidence: Math.min(100, Math.max(0, Number(item.confidence) || 0))
    }));

    const totals = items.reduce((sum, item) => ({
      calories: sum.calories + item.calories,
      protein: sum.protein + item.protein,
      carbs: sum.carbs + item.carbs,
      fat: sum.fat + item.fat
    }), { calories: 0, protein: 0, carbs: 0, fat: 0 });

    return json({
      items,
      totals: Object.fromEntries(Object.entries(totals).map(([key, value]) => [key, Math.round(value * 10) / 10])),
      notes: String(parsed.notes || "Estimativa visual aproximada; confira as porções.")
    }, 200, origin);
  } catch (error) {
    return json({ error: "Não foi possível processar a imagem. Confira sua conexão e tente novamente." }, 500, origin);
  }
}
