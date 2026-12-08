import { REPORT_CATEGORIES } from './jabalpurSeed.js';

const DEFAULT_MODEL = 'gemini-3.5-flash-lite';

function getGeminiConfig() {
  return {
    apiKey: (process.env.GEMINI_API_KEY || '').trim(),
    model: (process.env.GEMINI_MODEL || DEFAULT_MODEL).trim(),
  };
}

function buildWaterAssistantPrompt(language) {
  const langRule =
    language === 'hi'
      ? 'Respond primarily in clear, natural Hindi (Devanagari script), keeping technical units like litres, mm, and LPCD easy to read.'
      : 'Respond in clear, practical English tailored to urban Indian households in Jabalpur.';

  return [
    'You are the AquaGrid AI Water Assistant for Jabalpur, Madhya Pradesh, India.',
    'Scope: ONLY answer questions about water conservation, household water-saving practices, rainwater harvesting (RWH), leakage prevention, greywater reuse, water footprint reduction, and general water-management principles.',
    'Strict truthfulness rules:',
    '- NEVER invent official Jabalpur Municipal Corporation (JMC) announcements, live reservoir levels, emergency water tanker schedules, or verified municipal statistics.',
    '- If asked for live municipal supply status, official emergency notices, or live dam/pipeline telemetry, state clearly that you do not have live municipal access and recommend checking AquaGrid citizen reports or official JMC channels.',
    '- If the user asks about unrelated topics (coding, politics, medical advice, entertainment, etc.), politely decline and redirect back to water management and conservation.',
    '- Keep answers concise, structured with practical step-by-step suggestions when helpful, and include realistic Indian household quantities (litres).',
    '- Formatting: Do NOT use LaTeX ($ or $$) or Markdown headings (# / ###). Use plain text with numbered steps, simple bullet points, and plain-text math (e.g. "111.5 sq m x 1,350 mm x 0.85 = 127,946 litres").',
    langRule,
  ].join('\n');
}

function buildFallbackChatReply(message, language) {
  const q = message.toLowerCase();
  const isHi = language === 'hi';

  if (q.includes('rain') || q.includes('harvest') || q.includes('rwh') || q.includes('वर्षा') || q.includes('बारिश')) {
    return {
      reply: isHi
        ? 'जबलपुर में वार्षिक औसत वर्षा लगभग 1,300–1,380 मिमी (अनुमानित क्षेत्रीय औसत) रहती है, इसलिए छत से वर्षा जल संचयन (RWH) अत्यंत प्रभावी है:\n\n1. छत का क्षेत्रफल मापें और नालियों में जाली (लीफ स्क्रीन) लगाएं।\n2. पहली बारिश का पानी अलग करने के लिए **फर्स्ट-फ्लश डायवर्टर** लगाएं।\n3. टंकी में भंडारण या बोरवेल रिचार्ज पिट (बजरी + रेत फिल्टर) से जोड़ें।\n\nसटीक गणना के लिए AquaGrid के **वर्षा जल संचयन कैलकुलेटर** का उपयोग करें।'
        : 'With Jabalpur’s ~1,300–1,380 mm estimated average annual rainfall, rooftop rainwater harvesting (RWH) is highly effective:\n\n1. Fit leaf screens at rooftop downspouts.\n2. Install a **first-flush diverter** to discard initial roof dust.\n3. Route filtered water to a storage sump or a layered recharge pit (gravel + coarse sand + charcoal) near your borewell.\n\nUse AquaGrid’s **Rainwater Harvesting Planner** to estimate litres from your exact roof area.',
      followUps: isHi
        ? ['1000 वर्ग फीट छत से कितना पानी मिल सकता है?', 'रिचार्ज पिट कैसे बनाएं?']
        : ['How much water can a 1,000 sq ft roof collect?', 'How do I build a first-flush diverter?'],
    };
  }

  if (q.includes('leak') || q.includes('pipe') || q.includes('tap') || q.includes('रिसाव') || q.includes('लीक')) {
    return {
      reply: isHi
        ? 'घर में छिपे पानी के रिसाव की जांच के आसान कदम:\n\n1. **रात का मीटर/टंकी टेस्ट:** रात को सभी नल बंद करें और ओवरहेड टैंक का स्तर नोट करें; सुबह स्तर कम मिले तो अंदरूनी रिसाव है।\n2. **फ्लश टैंक चेक:** टॉयलेट टैंक में खाने का रंग डालें—बिना फ्लश किए रंग बाउल में आए तो फ्लैपर लीक है।\n3. सार्वजनिक पाइपलाइन रिसाव दिखे तो AquaGrid के **रिसाव रिपोर्ट** फॉर्म में स्थान व फोटो दर्ज करें।'
        : 'Practical steps to detect and prevent household leaks:\n\n1. **Overnight tank check:** Shut all taps before sleep and mark your overhead tank level; a drop by morning signals a hidden leak.\n2. **Toilet cistern test:** Add a few drops of food coloring into the flush tank—color appearing in the bowl without flushing means a worn flapper valve.\n3. For street pipeline leaks in Jabalpur, submit a geo-tagged entry in AquaGrid’s **Report Leakage** tab.',
      followUps: isHi
        ? ['टपकते नल से कितना पानी बर्बाद होता है?', 'टॉयलेट फ्लश की बचत कैसे करें?']
        : ['How much water does a dripping tap waste?', 'How can I reduce flush water usage?'],
    };
  }

  if (q.includes('municipal') || q.includes('jmc') || q.includes('live') || q.includes('schedule') || q.includes('निगम') || q.includes('समय')) {
    return {
      reply: isHi
        ? 'मेरे पास जबलपुर नगर निगम (JMC) के लाइव जल-आपूर्ति डेटा या आधिकारिक आपातकालीन घोषणाओं की पहुंच नहीं है। कृपया AquaGrid के **जल आपूर्ति निगरानी** अनुभाग में नागरिक-रिपोर्ट किए गए व्यवधान देखें या अपने स्थानीय वार्ड कार्यालय से आधिकारिक समय की पुष्टि करें।'
        : 'I do not have access to live Jabalpur Municipal Corporation (JMC) telemetry, reservoir levels, or official emergency announcements. Please check citizen-reported updates in AquaGrid’s **Supply Monitor** or verify official timings directly with your Jabalpur ward office.',
      followUps: isHi
        ? ['गर्मियों में पानी की बचत कैसे करें?', 'घर में पानी का उपयोग कैसे घटाएं?']
        : ['How can our family cut daily water use?', 'Best low-cost tap aerators for home?'],
    };
  }

  return {
    reply: isHi
      ? 'घर में प्रतिदिन पानी बचाने के 4 व्यावहारिक उपाय (लगभग 135 LPCD शहरी मानक के अनुरूप):\n\n1. **नल एरेटर (Aerator) लगाएं:** रसोई व बाथरूम नल में 50% तक प्रवाह कम होता है।\n2. **बाल्टी बनाम शॉवर:** 5 मिनट के शॉवर (~60–80 लीटर) की जगह 18–20 लीटर बाल्टी का उपयोग करें।\n3. **RO रिजेक्ट पानी का पुनः उपयोग:** पोंछा लगाने, बर्तन पूर्व-धोने या पौधों में डालें।\n4. **वॉशिंग मशीन फुल लोड पर चलाएं:** आधे लोड से बचना प्रति सप्ताह 150+ लीटर बचा सकता है।'
      : 'Four high-impact household water conservation actions (aligned with India’s 135 LPCD urban benchmark):\n\n1. **Fit low-flow tap aerators:** Cuts sink flow by 40–50% without losing rinsing pressure.\n2. **Bucket over extended showers:** Saves 40–60 litres per bath compared to running showers.\n3. **Reuse RO reject water:** Divert RO waste line into a bucket for mopping, pre-rinsing utensils, or balcony plants.\n4. **Run full laundry loads:** Consolidating washes saves 150+ litres weekly for a 4-person household.',
    followUps: isHi
      ? ['छत से वर्षा जल संचयन कैसे शुरू करें?', 'रिसाव की जांच कैसे करें?']
      : ['How do I plan rooftop rainwater harvesting?', 'How to check for hidden household leaks?'],
  };
}

async function callGeminiRest(payload) {
  const { apiKey, model } = getGeminiConfig();
  if (!apiKey) {
    return { ok: false, reason: 'missing_key', status: 503 };
  }

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 18000);

  try {
    const resp = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    if (!resp.ok) {
      let errCode = 'api_error';
      if (resp.status === 429) errCode = 'quota_exceeded';
      else if (resp.status === 401 || resp.status === 403 || resp.status === 400)
        errCode = 'auth_or_key_rejected';
      else if (resp.status === 404) errCode = 'model_unavailable';

      let message = `HTTP ${resp.status}`;
      try {
        const errJson = await resp.json();
        if (errJson?.error?.message) {
          message = String(errJson.error.message).slice(0, 180);
        }
      } catch {
        // ignore JSON parse error
      }
      return { ok: false, reason: errCode, status: resp.status, message };
    }

    const data = await resp.json();
    const text =
      data?.candidates?.[0]?.content?.parts
        ?.map((p) => p.text || '')
        .join('')
        .trim() || '';

    if (!text) {
      return { ok: false, reason: 'empty_response', status: 502 };
    }
    return { ok: true, text, model };
  } catch (err) {
    const isTimeout = err?.name === 'AbortError';
    return {
      ok: false,
      reason: isTimeout ? 'timeout' : 'network_error',
      status: 504,
    };
  } finally {
    clearTimeout(timer);
  }
}

export async function runWaterAssistantChat({ message, history = [], language = 'en' }) {
  const safeHistory = Array.isArray(history)
    ? history
        .slice(-6)
        .filter(
          (item) =>
            item &&
            (item.role === 'user' || item.role === 'model') &&
            typeof item.text === 'string' &&
            item.text.trim().length > 0
        )
        .map((item) => ({
          role: item.role,
          parts: [{ text: item.text.slice(0, 1000) }],
        }))
    : [];

  const contents = [
    ...safeHistory,
    { role: 'user', parts: [{ text: message.slice(0, 1500) }] },
  ];

  const result = await callGeminiRest({
    systemInstruction: {
      parts: [{ text: buildWaterAssistantPrompt(language) }],
    },
    contents,
    generationConfig: {
      temperature: 0.4,
      maxOutputTokens: 700,
    },
  });

  if (result.ok) {
    const followUps =
      language === 'hi'
        ? ['क्या इसमें वर्षा जल संचयन मदद करेगा?', 'मेरी मासिक बचत कैसे बढ़ाऊं?']
        : ['How can rainwater harvesting help here?', 'What is the fastest step to cut daily litres?'];

    return {
      reply: result.text,
      followUps,
      mode: 'gemini',
      model: result.model,
    };
  }

  const fallback = buildFallbackChatReply(message, language);
  return {
    ...fallback,
    mode: 'fallback',
    fallbackReason: result.reason,
    detail: result.message || null,
  };
}

export async function analyzeLeakImage({ base64Data, mimeType, language = 'en' }) {
  const prompt = [
    'Analyze this uploaded photograph for a citizen water-issue reporting platform in Jabalpur.',
    `Allowed categories: ${REPORT_CATEGORIES.join(', ')}.`,
    'Return ONLY valid JSON with keys:',
    '- "suggestedCategory": one of the allowed categories',
    '- "summary": concise 1-2 sentence description of visible water/infrastructure cues in ' +
      (language === 'hi' ? 'Hindi' : 'English'),
    '- "urgencyHint": "low" | "medium" | "high" based solely on visible water flow/damage',
    'If the image does not clearly show water infrastructure or leakage, set suggestedCategory to "other" and state what is visible honestly.',
  ].join('\n');

  const result = await callGeminiRest({
    contents: [
      {
        role: 'user',
        parts: [
          { text: prompt },
          {
            inlineData: {
              mimeType,
              data: base64Data,
            },
          },
        ],
      },
    ],
    generationConfig: {
      temperature: 0.2,
      maxOutputTokens: 350,
      responseMimeType: 'application/json',
    },
  });

  const disclaimer =
    language === 'hi'
      ? 'यह केवल AI-सहायता प्राप्त सुझाव है, सत्यापित इंजीनियरिंग निरीक्षण नहीं।'
      : 'AI-assisted suggestion only — not a verified engineering inspection.';

  if (result.ok) {
    try {
      const parsed = JSON.parse(result.text);
      const category = REPORT_CATEGORIES.includes(parsed.suggestedCategory)
        ? parsed.suggestedCategory
        : 'other';
      return {
        mode: 'gemini',
        suggestedCategory: category,
        summary: String(parsed.summary || '').slice(0, 400),
        urgencyHint: ['low', 'medium', 'high'].includes(parsed.urgencyHint)
          ? parsed.urgencyHint
          : 'medium',
        disclaimer,
      };
    } catch {
      return {
        mode: 'gemini',
        suggestedCategory: 'pipeline_leakage',
        summary: result.text.slice(0, 400),
        urgencyHint: 'medium',
        disclaimer,
      };
    }
  }

  return {
    mode: 'fallback',
    fallbackReason: result.reason,
    suggestedCategory: 'pipeline_leakage',
    summary:
      language === 'hi'
        ? 'स्वचालित छवि विश्लेषण अभी उपलब्ध नहीं है। कृपया दृश्य के अनुसार उपयुक्त श्रेणी स्वयं चुनें।'
        : 'Automated image analysis is currently unavailable. Please select the category that best matches the visible issue.',
    urgencyHint: 'medium',
    disclaimer,
  };
}
