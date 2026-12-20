/**
 * Translation for the inbox. With GOOGLE_TRANSLATE_API_KEY on the server every device and language works
 * (messages are then sent to Google). Without it, Chrome and Edge on a computer translate on the device itself.
 */
export const TRANSLATE_LANGS = [
  { value: 'en', label: 'English' },
  { value: 'ar', label: 'Arabic' },
  { value: 'hi', label: 'Hindi' },
  { value: 'ml', label: 'Malayalam' },
  { value: 'fr', label: 'French' },
  { value: 'ur', label: 'Urdu' },
  { value: 'ta', label: 'Tamil' },
  { value: 'bn', label: 'Bengali' },
  { value: 'tl', label: 'Filipino' },
  { value: 'ru', label: 'Russian' },
  { value: 'zh', label: 'Chinese' },
];
export const langName = (code: string) => TRANSLATE_LANGS.find((l) => l.value === code)?.label || code;

/** Language of a message, from its script. Latin text is English unless the visitor uses the French site. */
export function detectLang(text: string, visitorLang = 'en') {
  if (/[\u0600-\u06FF]/.test(text)) return visitorLang === 'ur' || /[ٹڈڑےں]/.test(text) ? 'ur' : 'ar';
  if (/[\u0900-\u097F]/.test(text)) return 'hi';
  if (/[\u0D00-\u0D7F]/.test(text)) return 'ml';
  if (/[\u0B80-\u0BFF]/.test(text)) return 'ta';
  if (/[\u0980-\u09FF]/.test(text)) return 'bn';
  if (/[\u0400-\u04FF]/.test(text)) return 'ru';
  if (/[\u4E00-\u9FFF]/.test(text)) return 'zh';
  return visitorLang === 'fr' ? 'fr' : 'en';
}

type Built = { translate: (text: string) => Promise<string> };
type BuiltInApi = {
  availability: (o: { sourceLanguage: string; targetLanguage: string }) => Promise<string>;
  create: (o: { sourceLanguage: string; targetLanguage: string }) => Promise<Built>;
};

const done = new Map<string, Promise<string>>(); // each text is translated once per page load
const onDevice = new Map<string, Promise<Built>>();
let serverReady: boolean | null = null;

async function viaServer(text: string, from: string, to: string, token: string) {
  const res = await fetch('/api/admin/translate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ text, from, to }),
  });
  if (res.status === 501) {
    serverReady = false;
    return null;
  }
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.error || 'The translation didn’t work. Try again.');
  serverReady = true;
  return body.text as string;
}

async function viaBrowser(text: string, from: string, to: string) {
  const Api = (globalThis as unknown as { Translator?: BuiltInApi }).Translator;
  const pair = { sourceLanguage: from, targetLanguage: to };
  if (!Api) throw new Error('This browser can’t translate. Use Chrome or Edge on a computer, or ask the admin to connect Google Translate.');
  if ((await Api.availability(pair).catch(() => 'unavailable')) === 'unavailable') {
    throw new Error(`This browser can’t translate ${langName(from)} to ${langName(to)}. Ask the admin to connect Google Translate.`);
  }
  const key = `${from}>${to}`;
  if (!onDevice.has(key)) {
    const made = Api.create(pair); // the first time, the browser downloads the language
    onDevice.set(key, made);
    made.catch(() => onDevice.delete(key));
  }
  return (await onDevice.get(key)!).translate(text);
}

export function translate(text: string, from: string, to: string, token: string): Promise<string> {
  if (from === to) return Promise.resolve(text);
  const key = `${from}>${to}:${text}`;
  let job = done.get(key);
  if (!job) {
    job = (async () => (serverReady === false ? null : await viaServer(text, from, to, token)) ?? viaBrowser(text, from, to))();
    done.set(key, job);
    job.catch(() => done.delete(key)); // allow another try
  }
  return job;
}
