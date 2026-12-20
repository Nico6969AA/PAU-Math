export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método no permitido' });
  }

  const { exam } = req.body || {};
  const apiKey = process.env.AI_API_KEY;
  const model = process.env.AI_MODEL || 'gpt-4o-mini';

  if (!apiKey) {
    return res.status(500).json({ error: 'Falta configurar AI_API_KEY en Vercel' });
  }

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model,
        messages: [
          {
            role: 'system',
            content: 'Eres un profesor corrector de PAU Matemáticas II en España. Evalúa planteamiento, operaciones, justificación y resultado final. Devuelve la respuesta en HTML limpio y claro.'
          },
          {
            role: 'user',
            content: `Corrige este simulacro:\n${JSON.stringify(exam)}`
          }
        ]
      })
    });

    const data = await response.json();
    if (!response.ok) {
      return res.status(response.status).json({ error: data.error?.message || 'Error del proveedor de IA' });
    }

    const html = data.choices?.[0]?.message?.content || 'No se pudo generar la corrección.';
    return res.status(200).json({ html });
  } catch (err) {
    return res.status(500).json({ error: 'Error conectando con el proveedor de IA' });
  }
}
