export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: { message: 'Method not allowed' } });
  }
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: { message: 'GEMINI_API_KEY is not configured' } });
  }
  const { prompt, systemPrompt } = req.body || {};
  if (!prompt) {
    return res.status(400).json({ error: { message: 'Missing prompt' } });
  }
  const payload = { contents: [{ parts: [{ text: prompt }] }] };
  if (systemPrompt) {
    payload.systemInstruction = { parts: [{ text: systemPrompt }] };
  }
  const models = ['gemini-3.5-flash-lite', 'gemini-3.1-flash-lite', 'gemini-3.8-flash', 'gemini-3-flash-preview'];
  let lastStatus = 502;
  let lastData = { error: { message: 'Failed to reach Gemini API' } };
  for (const model of models) {
    try {
      const upstream = await fetch(
        'https://generativelanguage.googleapis.com/v1beta/models/' + model + ':generateContent',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
          body: JSON.stringify(payload)
        }
      );
      const data = await upstream.json().catch(() => ({}));
      if (upstream.ok) {
        return res.status(200).json(data);
      }
      console.error('Gemini upstream error', model, upstream.status, JSON.stringify(data));
      lastStatus = upstream.status;
      lastData = data;
    } catch (e) {
      console.error('Gemini fetch failed', model, String(e));
    }
  }
  return res.status(lastStatus).json(lastData);
}
