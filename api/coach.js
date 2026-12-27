/**
 * QuietHours coach endpoint (Vercel serverless).
 * Calls Gemini server side with GEMINI_API_KEY from the environment.
 * The key never reaches app code or the repo. Without a key (or on
 * any upstream failure) it returns a clearly labelled DEMO plan
 * built from the block data, so the app always works.
 */
const MODEL = 'gemini-3.5-flash-lite';
const BASE = 'https://generativelanguage.googleapis.com/v1beta/openai/';

function clockLabel(startMinutes) {
  const mins = ((Math.round(Number(startMinutes) || 0) % 1440) + 1440) % 1440;
  const h24 = Math.floor(mins / 60);
  const h = h24 % 12 === 0 ? 12 : h24 % 12;
  return h + ':' + String(mins % 60).padStart(2, '0') + ' ' + (h24 >= 12 ? 'PM' : 'AM');
}

function demoPlan(kind, block, note) {
  const title = String(block.title || 'quiet block').replace(/^Demo:\s*/i, '');
  const who = Array.isArray(block.members) && block.members.length ? block.members.join(', ') : 'everyone at home';
  const when = clockLabel(block.startMinutes) + ' for ' + (block.durationMin || 60) + ' minutes';
  const ritual = String(block.ritual || 'tea and a card game').toLowerCase();
  let message;
  if (kind === 'invite') {
    message = 'Hi ' + who + ', tonight at ' + clockLabel(block.startMinutes)
      + ' we are trying a phone free block: ' + title + ', ' + (block.durationMin || 60)
      + ' minutes. Phones go in the basket, and we will ' + ritual
      + '. Real emergencies still count, just say so. Hope you can join.';
  } else if (kind === 'gentle') {
    message = 'Missed a night? That is normal. Shrink tonight to the easiest version: '
      + when + ', ' + who + ', ' + ritual + '. A short block you finish beats a long one you skip.';
  } else {
    message = 'Tonight: ' + title + ' at ' + when + ' with ' + who
      + '. Phones in the basket, notifications off. Start with ' + ritual
      + ', stay with it, and close with one good thing from the evening each.';
  }
  if (note && String(note).trim()) message += ' ' + String(note).trim();
  return {
    message,
    tips: [
      'Agree the emergency rule before phones go away.',
      'One basket or drawer for every phone.',
      'End on time, so tomorrow is an easy yes.',
    ],
    source: 'demo',
  };
}

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'POST only' });
    return;
  }
  let body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch { body = {}; }
  }
  body = body || {};
  const kind = ['ritual', 'invite', 'gentle'].includes(body.kind) ? body.kind : 'ritual';
  const block = body.block || {};
  const note = body.note || '';
  const key = process.env.GEMINI_API_KEY;
  if (!key) {
    res.status(200).json(demoPlan(kind, block, note));
    return;
  }
  try {
    const prompt = 'You are the QuietHours coach. Write a short, warm, plain words '
      + (kind === 'invite' ? 'invite message' : kind === 'gentle' ? 'gentle restart plan' : 'ritual plan')
      + ' for a household phone free block. No medical or health claims. '
      + 'Block: ' + JSON.stringify(block) + '. Note: ' + String(note || 'none')
      + '. Reply with the plan text only, under 140 words.';
    const upstream = await fetch(BASE + 'chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key },
      body: JSON.stringify({
        model: MODEL,
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.7,
      }),
    });
    if (!upstream.ok) throw new Error('upstream ' + upstream.status);
    const data = await upstream.json();
    const message = data && data.choices && data.choices[0] && data.choices[0].message
      ? String(data.choices[0].message.content || '').trim() : '';
    if (!message) throw new Error('empty reply');
    res.status(200).json({ message, tips: demoPlan(kind, block, '').tips, source: 'live' });
  } catch {
    res.status(200).json(demoPlan(kind, block, note));
  }
};
