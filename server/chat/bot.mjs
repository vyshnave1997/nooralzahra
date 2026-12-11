// Automatic assistant replies, in every site language.
// The assistant only answers until a staff member joins the conversation.

const PHONE = '+971 56 296 8753';

const T = {
  en: {
    welcome: (name) => `Hi ${name || 'there'}! Thanks for reaching out to Noor Alzahra. How can we help you today?`,
    chips: { book: 'Book an appointment', hours: 'Opening hours', location: 'Where are you?', prices: 'Prices', team: 'Talk to the team' },
    book: 'Great! Pick a day and time that suit you below, and the team will confirm your appointment here.',
    bookDone: 'Thanks! We’ve noted {when}{for}. The team will confirm your appointment here shortly.',
    bookFor: ' for {service}',
    bookLabel: 'Appointment request',
    bookConfirmed: '✅ Your appointment is confirmed: {when}{for}{at}. See you then! If you need to change it, just message us here.',
    bookMoved: '📅 Your appointment has been moved to {when}{for}{at}. See you then! If this time doesn’t work for you, just message us here.',
    bookAt: ' at our {clinic} clinic',
    bookCancelled: '❌ Your appointment on {when} has been cancelled.',
    bookReason: 'Reason: {reason}',
    bookRebook: 'Would you like another time? Pick a day and time below.',
    hours: 'All our clinics are open every day, 10:00 AM to 10:30 PM.',
    location: 'Our main clinic is in Al Ghubaiba, Al Fahidi (near Al Ghubaiba Metro Station), and we also have a clinic in Al Daghaya, Deira.',
    prices: 'The cost depends on your treatment plan. A dentist checks first and confirms the price with you before anything starts. Which treatment are you interested in?',
    team: `Sure. Someone from the team will reply here shortly. You can also call or WhatsApp ${PHONE}.`,
    ack: 'Thanks! A member of our team will reply here shortly.',
    closed: 'This conversation has been closed by the clinic. Send a message any time to start again.',
  },
  ar: {
    welcome: (name) => `مرحبًا ${name || ''}! شكرًا لتواصلك مع نور الزهراء. كيف يمكننا مساعدتك اليوم؟`,
    chips: { book: 'حجز موعد', hours: 'ساعات العمل', location: 'أين موقعكم؟', prices: 'الأسعار', team: 'التحدث مع الفريق' },
    book: 'رائع! اختر اليوم والوقت المناسبين لك أدناه، وسيؤكد الفريق موعدك هنا.',
    bookDone: 'شكرًا! سجّلنا طلبك {when}{for}. سيؤكد الفريق موعدك هنا قريبًا.',
    bookFor: ' لـ {service}',
    bookLabel: 'طلب موعد',
    bookConfirmed: '✅ تم تأكيد موعدك: {when}{for}{at}. نراك قريبًا! إذا أردت تغييره، راسلنا هنا.',
    bookMoved: '📅 تم تغيير موعدك إلى {when}{for}{at}. نراك قريبًا! إذا لم يناسبك هذا الوقت، راسلنا هنا.',
    bookAt: ' في عيادتنا في {clinic}',
    bookCancelled: '❌ تم إلغاء موعدك في {when}.',
    bookReason: 'السبب: {reason}',
    bookRebook: 'هل تود اختيار وقت آخر؟ اختر اليوم والوقت أدناه.',
    hours: 'جميع عياداتنا مفتوحة يوميًا من الساعة 10:00 صباحًا حتى 10:30 مساءً.',
    location: 'عيادتنا الرئيسية في الغبيبة، الفهيدي (بالقرب من محطة مترو الغبيبة)، ولدينا أيضًا عيادة في الضغاية، ديرة.',
    prices: 'تعتمد التكلفة على خطة العلاج. يفحصك الطبيب أولًا ويؤكد السعر معك قبل البدء. ما العلاج الذي يهمك؟',
    team: `بالتأكيد. سيرد عليك أحد أفراد الفريق هنا قريبًا. يمكنك أيضًا الاتصال أو مراسلتنا على واتساب ‎${PHONE}.`,
    ack: 'شكرًا لك! سيرد عليك أحد أفراد فريقنا هنا قريبًا.',
    closed: 'أغلقت العيادة هذه المحادثة. أرسل رسالة في أي وقت للبدء من جديد.',
  },
  hi: {
    welcome: (name) => `नमस्ते ${name || ''}! नूर अलज़हरा से संपर्क करने के लिए धन्यवाद। आज हम आपकी क्या मदद कर सकते हैं?`,
    chips: { book: 'अपॉइंटमेंट बुक करें', hours: 'खुलने का समय', location: 'आप कहाँ हैं?', prices: 'कीमतें', team: 'टीम से बात करें' },
    book: 'बढ़िया! नीचे अपनी सुविधा का दिन और समय चुनें, टीम यहीं आपका अपॉइंटमेंट पक्का करेगी।',
    bookDone: 'धन्यवाद! हमने {when}{for} नोट कर लिया है। टीम जल्द ही यहाँ आपका अपॉइंटमेंट पक्का करेगी।',
    bookFor: ' ({service} के लिए)',
    bookLabel: 'अपॉइंटमेंट अनुरोध',
    bookConfirmed: '✅ आपका अपॉइंटमेंट पक्का हो गया है: {when}{for}{at}। मिलते हैं! बदलना हो तो यहीं मैसेज करें।',
    bookMoved: '📅 आपका अपॉइंटमेंट {when}{for}{at} पर बदल दिया गया है। मिलते हैं! अगर यह समय ठीक न हो तो यहीं मैसेज करें।',
    bookAt: ' ({clinic} क्लिनिक में)',
    bookCancelled: '❌ {when} का आपका अपॉइंटमेंट रद्द कर दिया गया है।',
    bookReason: 'कारण: {reason}',
    bookRebook: 'क्या आप कोई दूसरा समय चाहेंगे? नीचे दिन और समय चुनें।',
    hours: 'हमारे सभी क्लिनिक हर दिन सुबह 10:00 बजे से रात 10:30 बजे तक खुले रहते हैं।',
    location: 'हमारा मुख्य क्लिनिक अल ग़ुबैबा, अल फ़हीदी (अल ग़ुबैबा मेट्रो स्टेशन के पास) में है, और देइरा के अल दग़ाया में भी हमारा क्लिनिक है।',
    prices: 'खर्च आपके इलाज की योजना पर निर्भर करता है। डेंटिस्ट पहले जाँच करते हैं और इलाज शुरू होने से पहले कीमत आपको बता देते हैं। आप किस इलाज में रुचि रखते हैं?',
    team: `ज़रूर। टीम का कोई सदस्य जल्द ही यहाँ जवाब देगा। आप ${PHONE} पर कॉल या WhatsApp भी कर सकते हैं।`,
    ack: 'धन्यवाद! हमारी टीम का कोई सदस्य जल्द ही यहाँ जवाब देगा।',
    closed: 'क्लिनिक ने यह बातचीत बंद कर दी है। दोबारा शुरू करने के लिए कभी भी मैसेज भेजें।',
  },
  ml: {
    welcome: (name) => `നമസ്കാരം ${name || ''}! നൂർ അൽസഹ്റയുമായി ബന്ധപ്പെട്ടതിന് നന്ദി. ഇന്ന് ഞങ്ങൾ എങ്ങനെ സഹായിക്കണം?`,
    chips: { book: 'അപ്പോയിന്റ്മെന്റ് ബുക്ക് ചെയ്യുക', hours: 'പ്രവർത്തന സമയം', location: 'നിങ്ങൾ എവിടെയാണ്?', prices: 'നിരക്കുകൾ', team: 'ടീമുമായി സംസാരിക്കുക' },
    book: 'നല്ലത്! സൗകര്യമുള്ള ദിവസവും സമയവും താഴെ തിരഞ്ഞെടുക്കൂ, ടീം ഇവിടെ അപ്പോയിന്റ്മെന്റ് ഉറപ്പിക്കും.',
    bookDone: 'നന്ദി! {when}{for} ഞങ്ങൾ രേഖപ്പെടുത്തി. ടീം ഉടൻ ഇവിടെ അപ്പോയിന്റ്മെന്റ് ഉറപ്പിക്കും.',
    bookFor: ' ({service})',
    bookLabel: 'അപ്പോയിന്റ്മെന്റ് അഭ്യർത്ഥന',
    bookConfirmed: '✅ നിങ്ങളുടെ അപ്പോയിന്റ്മെന്റ് ഉറപ്പായി: {when}{for}{at}. കാണാം! മാറ്റണമെങ്കിൽ ഇവിടെ സന്ദേശം അയച്ചാൽ മതി.',
    bookMoved: '📅 നിങ്ങളുടെ അപ്പോയിന്റ്മെന്റ് {when}{for}{at} ലേക്ക് മാറ്റി. കാണാം! ഈ സമയം സൗകര്യമല്ലെങ്കിൽ ഇവിടെ സന്ദേശം അയയ്ക്കൂ.',
    bookAt: ' ({clinic} ക്ലിനിക്കിൽ)',
    bookCancelled: '❌ {when} ലെ നിങ്ങളുടെ അപ്പോയിന്റ്മെന്റ് റദ്ദാക്കി.',
    bookReason: 'കാരണം: {reason}',
    bookRebook: 'മറ്റൊരു സമയം വേണോ? താഴെ ദിവസവും സമയവും തിരഞ്ഞെടുക്കൂ.',
    hours: 'ഞങ്ങളുടെ എല്ലാ ക്ലിനിക്കുകളും എല്ലാ ദിവസവും രാവിലെ 10:00 മുതൽ രാത്രി 10:30 വരെ തുറന്നിരിക്കും.',
    location: 'ഞങ്ങളുടെ പ്രധാന ക്ലിനിക് അൽ ഗുബൈബ, അൽ ഫഹീദിയിലാണ് (അൽ ഗുബൈബ മെട്രോ സ്റ്റേഷന് സമീപം). ദെയ്റയിലെ അൽ ദഗായയിലും ഞങ്ങൾക്ക് ക്ലിനിക്കുണ്ട്.',
    prices: 'ചെലവ് ചികിത്സാ പദ്ധതിയെ ആശ്രയിച്ചിരിക്കും. ഡെന്റിസ്റ്റ് ആദ്യം പരിശോധിച്ച് ചികിത്സ തുടങ്ങുന്നതിന് മുമ്പ് നിരക്ക് നിങ്ങളെ അറിയിക്കും. ഏത് ചികിത്സയിലാണ് താൽപ്പര്യം?',
    team: `തീർച്ചയായും. ടീമിലെ ഒരാൾ ഉടൻ ഇവിടെ മറുപടി നൽകും. ${PHONE} എന്ന നമ്പറിൽ വിളിക്കുകയോ WhatsApp ചെയ്യുകയോ ചെയ്യാം.`,
    ack: 'നന്ദി! ഞങ്ങളുടെ ടീമിലെ ഒരാൾ ഉടൻ ഇവിടെ മറുപടി നൽകും.',
    closed: 'ക്ലിനിക് ഈ സംഭാഷണം അവസാനിപ്പിച്ചു. വീണ്ടും തുടങ്ങാൻ എപ്പോൾ വേണമെങ്കിലും സന്ദേശം അയയ്ക്കാം.',
  },
  fr: {
    welcome: (name) => `Bonjour ${name || ''} ! Merci de contacter Noor Alzahra. Comment pouvons-nous vous aider aujourd’hui ?`,
    chips: { book: 'Prendre rendez-vous', hours: 'Horaires', location: 'Où êtes-vous ?', prices: 'Tarifs', team: 'Parler à l’équipe' },
    book: 'Parfait ! Choisissez ci-dessous le jour et l’heure qui vous conviennent, et l’équipe confirmera votre rendez-vous ici.',
    bookDone: 'Merci ! Nous avons noté {when}{for}. L’équipe confirmera votre rendez-vous ici très bientôt.',
    bookFor: ' pour {service}',
    bookLabel: 'Demande de rendez-vous',
    bookConfirmed: '✅ Votre rendez-vous est confirmé : {when}{for}{at}. À bientôt ! Pour le modifier, écrivez-nous simplement ici.',
    bookMoved: '📅 Votre rendez-vous a été déplacé au {when}{for}{at}. À bientôt ! Si ce créneau ne vous convient pas, écrivez-nous ici.',
    bookAt: ' à notre clinique de {clinic}',
    bookCancelled: '❌ Votre rendez-vous du {when} a été annulé.',
    bookReason: 'Motif : {reason}',
    bookRebook: 'Souhaitez-vous un autre créneau ? Choisissez un jour et une heure ci-dessous.',
    hours: 'Toutes nos cliniques sont ouvertes tous les jours, de 10 h à 22 h 30.',
    location: 'Notre clinique principale se trouve à Al Ghubaiba, Al Fahidi (près de la station de métro Al Ghubaiba), et nous avons aussi une clinique à Al Daghaya, Deira.',
    prices: 'Le coût dépend de votre plan de traitement. Un dentiste vous examine d’abord et vous confirme le prix avant de commencer. Quel soin vous intéresse ?',
    team: `Bien sûr. Un membre de l’équipe vous répondra ici sous peu. Vous pouvez aussi appeler ou écrire sur WhatsApp au ${PHONE}.`,
    ack: 'Merci ! Un membre de notre équipe vous répondra ici sous peu.',
    closed: 'La clinique a clôturé cette conversation. Envoyez un message à tout moment pour recommencer.',
  },
};

export const LANGS = Object.keys(T);
const pick = (lang) => T[lang] || T.en;

export const QUICK_IDS = ['book', 'hours', 'location', 'prices', 'team'];

export function welcome(lang, name) {
  const t = pick(lang);
  return {
    text: t.welcome(name).replace(/\s+([!！])/, '$1'),
    quickReplies: QUICK_IDS.map((id) => ({ id, label: t.chips[id] })),
  };
}

export function quickLabel(lang, id) {
  return pick(lang).chips[id];
}

export function quickAnswer(lang, id) {
  return pick(lang)[id] || null;
}

const KEYWORDS = [
  ['hours', /\b(hours?|open(ing)?|close|closing|timings?)\b|ساعات|دوام|متى|وقت|समय|खुल|സമയം|തുറ|horaires?|ouvert/i],
  ['location', /\b(where|location|address|directions?|map|metro)\b|عنوان|موقع|أين|وين|कहाँ|पता|എവിടെ|വിലാസം|adresse|où/i],
  ['prices', /\b(price|prices|cost|costs|how much|fee|fees|charges?|aed)\b|سعر|أسعار|تكلفة|بكم|كم يكلف|कीमत|खर्च|ചെലവ്|നിരക്ക്|prix|tarifs?|coût/i],
  ['book', /\b(book|booking|appointment|schedule|reserve)\b|موعد|حجز|अपॉइंटमेंट|बुक|അപ്പോയിന്റ്മെന്റ്|ബുക്ക്|rendez-vous|réserver/i],
];

/** Which quick topic a free-text message is about, or null. */
export function keywordId(text) {
  for (const [id, re] of KEYWORDS) if (re.test(text)) return id;
  return null;
}

/** Best automatic answer for a free-text message, or null. */
export function keywordAnswer(lang, text) {
  const id = keywordId(text);
  return id ? quickAnswer(lang, id) : null;
}

// ---- appointment requests (date YYYY-MM-DD, time HH:MM, Dubai time) ----
const LOCALE = { en: 'en-GB', ar: 'ar-AE', hi: 'hi-IN', ml: 'ml-IN', fr: 'fr-FR' };

/** e.g. "Fri 12 Dec, 6:30 pm" in the visitor's language. */
export function bookingWhen(lang, date, time) {
  const at = new Date(`${date}T${time}:00Z`);
  const loc = LOCALE[lang] || 'en-GB';
  const d = at.toLocaleDateString(loc, { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });
  const t = at.toLocaleTimeString(loc, { hour: 'numeric', minute: '2-digit', hour12: lang !== 'fr', timeZone: 'UTC' });
  return `${d}, ${t}`;
}

/** The visitor's side of the chat after they pick a slot. */
export function bookingSummary(lang, date, time, service) {
  const t = pick(lang);
  return `📅 ${t.bookLabel}\n${bookingWhen(lang, date, time)}${service ? `\n${service}` : ''}`;
}

/** The assistant's confirmation. */
export function bookingDone(lang, date, time, service) {
  const t = pick(lang);
  return t.bookDone
    .replace('{when}', bookingWhen(lang, date, time))
    .replace('{for}', service ? t.bookFor.replace('{service}', service) : '');
}

export function ack(lang) {
  return pick(lang).ack;
}

export function closedNotice(lang) {
  return pick(lang).closed;
}

/** Sent (as the staff member) when the team confirms an appointment. */
export function bookingConfirmed(lang, date, time, service, clinic, moved = false) {
  const t = pick(lang);
  return (moved ? t.bookMoved : t.bookConfirmed)
    .replace('{when}', bookingWhen(lang, date, time))
    .replace('{for}', service ? t.bookFor.replace('{service}', service) : '')
    .replace('{at}', clinic ? t.bookAt.replace('{clinic}', clinic) : '');
}

/** Sent (as the staff member) when the team cancels an appointment. */
export function bookingCancelled(lang, date, time, reason) {
  const t = pick(lang);
  const text = t.bookCancelled.replace('{when}', bookingWhen(lang, date, time));
  return reason ? `${text}\n${t.bookReason.replace('{reason}', reason)}` : text;
}

/** Follow-up that reopens the day/time picker after a cancellation. */
export function bookingRebook(lang) {
  return pick(lang).bookRebook;
}
