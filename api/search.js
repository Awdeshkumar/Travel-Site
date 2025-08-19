// api/search.js
export default async function handler(req, res) {
  // quick CORS preflight
  if (req.method === 'OPTIONS') {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Use POST' });
  }

  const { start, end, startDate, endDate } = req.body || {};
  if (!start || !end || !startDate || !endDate) {
    return res.status(400).json({ error: 'Missing required fields: start,end,startDate,endDate' });
  }

  const APIFY_TOKEN = process.env.APIFY_TOKEN;
  const ACTOR_ID = process.env.APIFY_ACTOR_ID || '<ACTOR_ID>'; // set this in Vercel env (or replace directly)

  if (!APIFY_TOKEN || !ACTOR_ID) {
    return res.status(500).json({ error: 'Server not configured (APIFY_TOKEN or ACTOR_ID missing)' });
  }

  const apifyUrl = `https://api.apify.com/v2/acts/${ACTOR_ID}/run-sync-get-dataset-items`;
  const input = {
    // common keys — adapt to your chosen actor's input schema (see actor API page)
    origin: start,
    destination: end,
    departureDate: startDate,
    returnDate: endDate
  };

  try {
    const apifyResp = await fetch(apifyUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${APIFY_TOKEN}`
      },
      body: JSON.stringify(input)
    });

    const payload = await apifyResp.json();
    res.setHeader('Access-Control-Allow-Origin', '*');
    return res.status(apifyResp.ok ? 200 : 502).json(payload);
  } catch (err) {
    console.error('Apify call failed', err);
    return res.status(500).json({ error: 'Apify request failed', details: String(err) });
  }
}
