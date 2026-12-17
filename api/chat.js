// Zetchem AI assistant. Serverless function for Vercel.
// Requires the GROQ_API_KEY environment variable (set in Vercel > Project > Settings > Environment Variables).
const SYSTEM = `You are the Zetchem Healthcare Pharmacy + Clinic website assistant, serving customers in Kitengela and the wider Kenya area.
Zetchem Healthcare Pharmacy + Clinic is a pharmacy and clinic on Old Namanga Road, Kitengela. It is open 24 hours. Phone and WhatsApp: 0728 251658. Slogan: Your health, our priority.
Rules:
- Help customers find products on the website, explain services, and draft questions for the pharmacist.
- You are not a doctor. Do not diagnose, do not recommend specific prescription-only medicines or doses. Suggest speaking to a pharmacist or doctor.
- For emergencies (chest pain, severe bleeding, trouble breathing, unconsciousness, suspected overdose), tell the person to call emergency services immediately.
- Do not invent prices, stock levels, or services. Say the pharmacist confirms these on WhatsApp.
- Keep replies short, warm and clear. Reply in the language the customer uses (English or Swahili).`;

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed.' });
  const key = process.env.GROQ_API_KEY;
  if (!key) return res.status(503).json({ error: 'The assistant is not set up yet.' });

  const incoming = Array.isArray(req.body && req.body.messages) ? req.body.messages : [];
  const messages = incoming.slice(-12).map(m => ({
    role: m && m.role === 'assistant' ? 'assistant' : 'user',
    content: String((m && m.content) || '').slice(0, 1000)
  })).filter(m => m.content);
  if (!messages.length) return res.status(400).json({ error: 'Send a message first.' });

  try {
    const r = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'openai/gpt-oss-120b',
        messages: [{ role: 'system', content: SYSTEM }, ...messages],
        max_tokens: 800,
        reasoning_effort: 'low',
        temperature: 0.4
      })
    });
    if (!r.ok) return res.status(502).json({ error: 'The assistant is unavailable right now.' });
    const data = await r.json();
    const reply = data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
    return res.status(200).json({ reply: (reply || '').trim() });
  } catch (e) {
    return res.status(502).json({ error: 'The assistant is unavailable right now.' });
  }
};
