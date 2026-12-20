export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método no permitido' });
  }

  const { exam } = req.body || {};
  const apiKey = process.env.AI_API_KEY;
  const model = process.env.AI_MODEL || 'gemini-2.0-flash';

  if (!apiKey) {
    return res.status(500).json({ error: 'Falta configurar AI_API_KEY en Vercel' });
  }

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: `Eres un profesor corrector de PAU Matemáticas II en España. Evalúa planteamiento, operaciones, justificación y resultado final. Devuelve la respuesta en HTML limpio y claro.\n\nCorrige este simulacro:\n${JSON.stringify(exam)}`
                }
              ]
            }
          ]
        })
      }
    );

    const data = await response.json();
    if (!response.ok) {
      return res.status(response.status).json({ error: data.error?.message || 'Error de Gemini' });
    }

    const html = data.candidates?.[0]?.content?.parts?.[0]?.text || 'No se pudo generar la corrección.';
    return res.status(200).json({ html });
  } catch (err) {
    return res.status(500).json({ error: 'Error conectando con Gemini' });
  }
}
