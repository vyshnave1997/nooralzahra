// Questions the chat assistant answers by itself, in every site language (used by bot.mjs).
// To add one: give it an id, the words that point to it and an answer per language. The first match in the list wins,
// so keep specific topics above general ones. `chip` makes it a tappable question.
// Only state facts that are on the website; anything else goes to the team.

const PHONES = 'Al Ghubaiba: +971 56 296 8753\nDeira: +971 52 719 6363\nDubai Internet City: +971 58 562 7474';

export const FAQ = [
  {
    id: 'emergency',
    match: /\b(emergency|emergencies|urgent|pain|toothache|bleeding|swelling|swollen|broken tooth|knocked out|urgence|douleur|saigne)\b|طوارئ|ألم|وجع|نزيف|تورم|आपातकाल|इमरजेंसी|दर्द|सूजन|അടിയന്തര|വേദന|നീര്/i,
    chip: { en: 'I’m in pain', ar: 'أشعر بألم', hi: 'मुझे दर्द है', ml: 'എനിക്ക് വേദനയുണ്ട്', fr: 'J’ai mal' },
    text: {
      en: `Sorry to hear that. Please call us now so we can see you the same day:\n${PHONES}\nIf you have trouble breathing or swallowing, or bleeding that won’t stop, call an ambulance on 998.`,
      ar: `نأسف لذلك. يرجى الاتصال بنا الآن لنستقبلك في اليوم نفسه:\n${PHONES}\nإذا كنت تعاني من صعوبة في التنفس أو البلع أو نزيف لا يتوقف، فاتصل بالإسعاف على 998.`,
      hi: `यह सुनकर दुख हुआ। कृपया अभी कॉल करें ताकि हम आपको आज ही देख सकें:\n${PHONES}\nअगर साँस लेने या निगलने में दिक्कत हो, या खून न रुके, तो 998 पर एम्बुलेंस बुलाएँ।`,
      ml: `അത് കേട്ടതിൽ വിഷമമുണ്ട്. ഇന്നുതന്നെ നിങ്ങളെ കാണാൻ ദയവായി ഇപ്പോൾ വിളിക്കൂ:\n${PHONES}\nശ്വസിക്കാനോ വിഴുങ്ങാനോ ബുദ്ധിമുട്ടോ നിലയ്ക്കാത്ത രക്തസ്രാവമോ ഉണ്ടെങ്കിൽ 998-ൽ ആംബുലൻസ് വിളിക്കൂ.`,
      fr: `Nous en sommes désolés. Appelez-nous maintenant pour être reçu le jour même :\n${PHONES}\nEn cas de difficulté à respirer ou à avaler, ou de saignement qui ne s’arrête pas, appelez une ambulance au 998.`,
    },
  },
  {
    id: 'change',
    match: /\b(cancel|reschedul\w*|postpone|(change|move) (my|the) (appointment|booking|time|date)|annuler|reporter|déplacer)\b|إلغاء|تأجيل|تغيير الموعد|रद्द|समय बदल|റദ്ദാക്ക|സമയം മാറ്റ/i,
    text: {
      en: 'No problem. Tell us your name, your current appointment and the new day and time you prefer. The team will change it and confirm here.',
      ar: 'لا مشكلة. أخبرنا باسمك وموعدك الحالي واليوم والوقت الجديدين اللذين تفضلهما، وسيغيّره الفريق ويؤكده هنا.',
      hi: 'कोई बात नहीं। अपना नाम, मौजूदा अपॉइंटमेंट और नया दिन व समय बताइए। टीम उसे बदलकर यहीं पुष्टि करेगी।',
      ml: 'കുഴപ്പമില്ല. നിങ്ങളുടെ പേര്, നിലവിലെ അപ്പോയിന്റ്മെന്റ്, പുതിയ ദിവസവും സമയവും പറയൂ. ടീം അത് മാറ്റി ഇവിടെ ഉറപ്പിക്കും.',
      fr: 'Pas de problème. Indiquez votre nom, votre rendez-vous actuel et le nouveau créneau souhaité. L’équipe le modifiera et confirmera ici.',
    },
  },
  {
    id: 'insurance',
    match: /\b(insurance|insured|coverage|covered|assurance|mutuelle)\b|تأمين|बीमा|इंश्योरेंस|ഇൻഷുറൻസ്/i,
    chip: { en: 'Insurance', ar: 'التأمين', hi: 'बीमा', ml: 'ഇൻഷുറൻസ്', fr: 'Assurance' },
    text: {
      en: 'Cover depends on your plan. Tell us the name of your insurance company and the treatment you need, and the team will check it and reply here.',
      ar: 'تعتمد التغطية على خطتك. أخبرنا باسم شركة التأمين والعلاج الذي تحتاجه، وسيتحقق الفريق ويرد عليك هنا.',
      hi: 'कवर आपके प्लान पर निर्भर करता है। अपनी बीमा कंपनी का नाम और ज़रूरी इलाज बताइए, टीम जाँचकर यहीं जवाब देगी।',
      ml: 'കവറേജ് നിങ്ങളുടെ പ്ലാനിനെ ആശ്രയിച്ചിരിക്കും. ഇൻഷുറൻസ് കമ്പനിയുടെ പേരും വേണ്ട ചികിത്സയും പറയൂ, ടീം പരിശോധിച്ച് ഇവിടെ മറുപടി നൽകും.',
      fr: 'La prise en charge dépend de votre contrat. Indiquez votre assurance et le soin souhaité : l’équipe vérifiera et vous répondra ici.',
    },
  },
  {
    id: 'payment',
    match: /\b(installments?|instalments?|payment|pay|tabby|tamara|credit card|cash|paiement|payer|plusieurs fois)\b|تقسيط|الدفع|أقساط|किस्त|भुगतान|തവണ|പേയ്‌?മെന്റ്/i,
    text: {
      en: 'The team will tell you which ways to pay are available at your branch. Which treatment is it for?',
      ar: 'سيخبرك الفريق بطرق الدفع المتاحة في فرعك. لأي علاج؟',
      hi: 'टीम आपको बताएगी कि आपकी शाखा में भुगतान के कौन से तरीके उपलब्ध हैं। यह किस इलाज के लिए है?',
      ml: 'നിങ്ങളുടെ ശാഖയിൽ ലഭ്യമായ പേയ്മെന്റ് രീതികൾ ടീം പറഞ്ഞുതരും. ഏത് ചികിത്സയ്ക്കാണ്?',
      fr: 'L’équipe vous indiquera les moyens de paiement disponibles dans votre clinique. Pour quel soin ?',
    },
  },
  { id: 'prices', match: /\b(price|prices|cost|costs|how much|fee|fees|charges?|aed|prix|tarifs?|coût|combien)\b|سعر|أسعار|تكلفة|بكم|كم يكلف|कीमत|खर्च|कितने का|ചെലവ്|നിരക്ക്|എത്രയാ/i },
  { id: 'book', match: /\b(book|booking|app?oi\w*m[ae]n\w*|appt|schedule|reserve|rendez-vous|réserver)\b|موعد|حجز|अपॉइंटमेंट|बुक|അപ്പോയിന്റ്മെന്റ്|ബുക്ക്/i },
  { id: 'hours', match: /\b(hours?|open(ing)?|close|closing|timings?|friday|sunday|weekends?|horaires?|ouverte?s?|dimanche)\b|ساعات|دوام|متى|وقت|الجمعة|समय|खुल|रविवार|സമയം|തുറ|ഞായർ/i },
  {
    id: 'contact',
    match: /\b(phone|telephone|call you|contact|whats ?app|number|email|téléphone|numéro|appeler)\b|هاتف|رقم|واتساب|ايميل|फ़?ोन|नंबर|ഫോൺ|നമ്പർ|വാട്‌?സ്ആപ്പ്/i,
    text: {
      en: `You can call or WhatsApp the branch nearest you:\n${PHONES}\nEmail: care@nooralzahra.com`,
      ar: `يمكنك الاتصال أو مراسلة أقرب فرع إليك على واتساب:\n${PHONES}\nالبريد الإلكتروني: care@nooralzahra.com`,
      hi: `आप अपनी नज़दीकी शाखा को कॉल या WhatsApp कर सकते हैं:\n${PHONES}\nईमेल: care@nooralzahra.com`,
      ml: `അടുത്തുള്ള ശാഖയിലേക്ക് വിളിക്കുകയോ WhatsApp ചെയ്യുകയോ ചെയ്യാം:\n${PHONES}\nഇമെയിൽ: care@nooralzahra.com`,
      fr: `Appelez ou écrivez sur WhatsApp à la clinique la plus proche :\n${PHONES}\nE-mail : care@nooralzahra.com`,
    },
  },
  {
    id: 'location',
    match: /\b(where|location|address|directions?|map|metro|branch|branches|adresse|clinique la plus proche)\b|où|عنوان|موقع|أين|وين|فرع|فروع|कहाँ|पता|शाखा|എവിടെ|വിലാസം|ശാഖ/i,
    text: {
      en: 'We have three clinics in Dubai:\n• Al Ghubaiba: near Al Ghubaiba Metro Station, Al Fahidi (main clinic)\n• Deira: Al Sabkha Road, Al Daghaya\n• Dubai Internet City\nMaps and phone numbers are on the Branches page of this website.',
      ar: 'لدينا ثلاث عيادات في دبي:\n• الغبيبة: بالقرب من محطة مترو الغبيبة، الفهيدي (العيادة الرئيسية)\n• ديرة: شارع السبخة، الضغاية\n• مدينة دبي للإنترنت\nالخرائط وأرقام الهواتف موجودة في صفحة الفروع على هذا الموقع.',
      hi: 'दुबई में हमारे तीन क्लिनिक हैं:\n• अल ग़ुबैबा: अल ग़ुबैबा मेट्रो स्टेशन के पास, अल फ़हीदी (मुख्य क्लिनिक)\n• देइरा: अल सबखा रोड, अल दग़ाया\n• दुबई इंटरनेट सिटी\nनक्शे और फ़ोन नंबर इस वेबसाइट के शाखा पेज पर हैं।',
      ml: 'ദുബായിൽ ഞങ്ങൾക്ക് മൂന്ന് ക്ലിനിക്കുകളുണ്ട്:\n• അൽ ഗുബൈബ: അൽ ഗുബൈബ മെട്രോ സ്റ്റേഷന് സമീപം, അൽ ഫഹീദി (പ്രധാന ക്ലിനിക്)\n• ദെയ്റ: അൽ സബ്ഖ റോഡ്, അൽ ദഗായ\n• ദുബായ് ഇന്റർനെറ്റ് സിറ്റി\nമാപ്പും ഫോൺ നമ്പറും ഈ വെബ്സൈറ്റിലെ ശാഖകളുടെ പേജിലുണ്ട്.',
      fr: 'Nous avons trois cliniques à Dubaï :\n• Al Ghubaiba : près de la station de métro Al Ghubaiba, Al Fahidi (clinique principale)\n• Deira : Al Sabkha Road, Al Daghaya\n• Dubai Internet City\nPlans et téléphones sont sur la page Cliniques de ce site.',
    },
  },
  {
    id: 'laboratory',
    match: /\b(blood tests?|lab|laboratory|vitamin|health check|analyses?|prise de sang|laboratoire)\b|تحليل|تحاليل|مختبر|فحص دم|ब्लड|खून की जाँच|लैब|രക്തപരിശോധന|ലാബ്/i,
    text: {
      en: 'Yes, we do blood tests and health check packages, and samples are taken at every clinic. Which test do you need?',
      ar: 'نعم، نقدم تحاليل الدم وباقات الفحص الصحي، وتؤخذ العينات في جميع عياداتنا. ما التحليل الذي تحتاجه؟',
      hi: 'हाँ, हम खून की जाँच और हेल्थ चेक पैकेज करते हैं, और सैंपल हर क्लिनिक में लिए जाते हैं। आपको कौन सी जाँच चाहिए?',
      ml: 'അതെ, രക്തപരിശോധനയും ഹെൽത്ത് ചെക്ക് പാക്കേജുകളും ഉണ്ട്. എല്ലാ ക്ലിനിക്കിലും സാമ്പിൾ എടുക്കും. ഏത് പരിശോധനയാണ് വേണ്ടത്?',
      fr: 'Oui, nous faisons des analyses de sang et des bilans de santé, avec prélèvement dans chaque clinique. De quelle analyse avez-vous besoin ?',
    },
  },
  {
    id: 'gp',
    match: /\b(gp|general practitioner|family doctor|physician|fever|cough|flu|médecin|généraliste|fièvre)\b|طبيب عام|طبيب عائلة|حرارة|सामान्य डॉक्टर|फैमिली डॉक्टर|बुखार|ജനറൽ ഡോക്ടർ|ഫാമിലി ഡോക്ടർ|പനി/i,
    text: {
      en: 'Yes, every clinic has a general practitioner for adults and children. Would you like to book a visit?',
      ar: 'نعم، يوجد في كل عيادة طبيب عام للكبار والأطفال. هل تود حجز زيارة؟',
      hi: 'हाँ, हर क्लिनिक में बड़ों और बच्चों के लिए जनरल प्रैक्टिशनर हैं। क्या आप अपॉइंटमेंट लेना चाहेंगे?',
      ml: 'അതെ, എല്ലാ ക്ലിനിക്കിലും മുതിർന്നവർക്കും കുട്ടികൾക്കും ജനറൽ പ്രാക്ടീഷണർ ഉണ്ട്. ബുക്ക് ചെയ്യണോ?',
      fr: 'Oui, chaque clinique a un médecin généraliste pour adultes et enfants. Souhaitez-vous prendre rendez-vous ?',
    },
  },
  {
    id: 'children',
    match: /\b(kids?|child|children|baby|babies|son|daughter|pediatric|paediatric|enfants?|bébé)\b|طفل|أطفال|ابني|ابنتي|बच्च|കുട്ടി|കുഞ്ഞ/i,
    text: {
      en: 'Yes, we look after babies, children and teenagers, gently and without rushing. How old is your child?',
      ar: 'نعم، نعتني بالرضّع والأطفال والمراهقين بلطف ودون استعجال. كم عمر طفلك؟',
      hi: 'हाँ, हम शिशुओं, बच्चों और किशोरों का इलाज प्यार से और आराम से करते हैं। आपके बच्चे की उम्र क्या है?',
      ml: 'അതെ, കുഞ്ഞുങ്ങളെയും കുട്ടികളെയും കൗമാരക്കാരെയും ഞങ്ങൾ സൗമ്യമായി പരിചരിക്കും. കുട്ടിക്ക് എത്ര വയസ്സുണ്ട്?',
      fr: 'Oui, nous soignons les bébés, les enfants et les adolescents, en douceur et sans les presser. Quel âge a votre enfant ?',
    },
  },
  {
    id: 'whitening',
    match: /\b(whiten\w*|bleach\w*|blanchiment)\b|تبييض|व्हाइटनिंग|दाँत सफ़?ेद|വൈറ്റനിംഗ്|വെളുപ്പ/i,
    text: {
      en: 'Yes, we do professional teeth whitening. It is safe when done by a dentist, who first checks that your teeth and gums are healthy. Shall we book you in?',
      ar: 'نعم، نقدم تبييض الأسنان الاحترافي. وهو آمن عندما يجريه طبيب أسنان، ويفحص الطبيب أولًا سلامة أسنانك ولثتك. هل نحجز لك موعدًا؟',
      hi: 'हाँ, हम पेशेवर टीथ व्हाइटनिंग करते हैं। डेंटिस्ट के हाथों यह सुरक्षित है, और वे पहले आपके दाँत और मसूड़े जाँचते हैं। क्या बुक कर दें?',
      ml: 'അതെ, പ്രൊഫഷണൽ ടീത്ത് വൈറ്റനിംഗ് ഉണ്ട്. ഡെന്റിസ്റ്റ് ചെയ്യുമ്പോൾ അത് സുരക്ഷിതമാണ്; ആദ്യം പല്ലും മോണയും പരിശോധിക്കും. ബുക്ക് ചെയ്യട്ടെ?',
      fr: 'Oui, nous faisons le blanchiment professionnel. Il est sûr lorsqu’il est réalisé par un dentiste, qui vérifie d’abord vos dents et gencives. On vous réserve un créneau ?',
    },
  },
  {
    id: 'veneers',
    match: /\b(veneers?|hollywood|smile (design|makeover)|facettes?)\b|فينير|ابتسامة هوليوود|عدسات|विनियर|हॉलीवुड|വെനീർ|ഹോളിവുഡ്/i,
    text: {
      en: 'We do Hollywood smiles with veneers and smile design. At the first visit the dentist looks at your teeth, plans the shape and shade with you, and confirms the price.',
      ar: 'نقدم ابتسامة هوليوود بالفينير وتصميم الابتسامة. في الزيارة الأولى يفحص الطبيب أسنانك ويخطط الشكل واللون معك ويؤكد السعر.',
      hi: 'हम विनियर और स्माइल डिज़ाइन से हॉलीवुड स्माइल करते हैं। पहली मुलाकात में डेंटिस्ट दाँत देखते हैं, आपके साथ आकार और रंग तय करते हैं और कीमत बताते हैं।',
      ml: 'വെനീറും സ്മൈൽ ഡിസൈനും ഉപയോഗിച്ച് ഹോളിവുഡ് സ്മൈൽ ചെയ്യുന്നു. ആദ്യ സന്ദർശനത്തിൽ ഡെന്റിസ്റ്റ് പല്ലുകൾ നോക്കി ആകൃതിയും നിറവും നിങ്ങളോടൊപ്പം തീരുമാനിച്ച് നിരക്ക് അറിയിക്കും.',
      fr: 'Nous réalisons le Hollywood smile avec facettes et design du sourire. À la première visite, le dentiste examine vos dents, choisit avec vous la forme et la teinte, et confirme le prix.',
    },
  },
  {
    id: 'braces',
    match: /\b(braces?|aligners?|invisalign|orthodont\w*|straighten\w*|crooked|bagues|appareil dentaire|gouttières)\b|تقويم|ब्रेसेस|टेढ़े|अलाइनर|ബ്രേസ|കമ്പി|അലൈനർ/i,
    text: {
      en: 'We straighten teeth with braces and clear aligners, for teenagers and adults. The orthodontist checks your bite first, then tells you which suits you and how long it takes.',
      ar: 'نقوّم الأسنان بالتقويم التقليدي والتقويم الشفاف للمراهقين والبالغين. يفحص أخصائي التقويم إطباق أسنانك أولًا، ثم يخبرك بالأنسب لك ومدة العلاج.',
      hi: 'हम किशोरों और बड़ों के दाँत ब्रेसेस और क्लियर अलाइनर से सीधे करते हैं। ऑर्थोडॉन्टिस्ट पहले जाँच करते हैं, फिर बताते हैं कि आपके लिए क्या सही है और कितना समय लगेगा।',
      ml: 'കൗമാരക്കാർക്കും മുതിർന്നവർക്കും ബ്രേസുകളും ക്ലിയർ അലൈനറുകളും ഉപയോഗിച്ച് പല്ല് നേരെയാക്കുന്നു. ഓർത്തോഡോണ്ടിസ്റ്റ് ആദ്യം പരിശോധിച്ച് ഏതാണ് യോജിച്ചതെന്നും എത്ര സമയമെടുക്കുമെന്നും പറയും.',
      fr: 'Nous alignons les dents avec des bagues ou des gouttières transparentes, pour adolescents et adultes. L’orthodontiste examine d’abord votre occlusion, puis vous indique la solution adaptée et sa durée.',
    },
  },
  {
    id: 'missing',
    match: /\b(implants?|missing (tooth|teeth)|dentures?|false teeth|bridges?|prothèses?|dentier)\b|زراعة|زرع|أسنان مفقودة|طقم|इम्प्लांट|नकली दाँत|ഇംപ്ലാന്റ്|വെപ്പുപല്ല/i,
    text: {
      en: 'We replace missing teeth with dental implants, bridges or dentures. Which is best depends on your teeth and bone, so the dentist checks first. Would you like a visit?',
      ar: 'نعوّض الأسنان المفقودة بالزراعة أو الجسور أو أطقم الأسنان. يعتمد الخيار الأنسب على أسنانك والعظم، لذلك يفحصك الطبيب أولًا. هل تود زيارتنا؟',
      hi: 'हम गायब दाँतों की जगह इम्प्लांट, ब्रिज या डेंचर लगाते हैं। कौन सा सही है यह आपके दाँत और हड्डी पर निर्भर है, इसलिए डेंटिस्ट पहले जाँचते हैं। क्या आप आना चाहेंगे?',
      ml: 'നഷ്ടപ്പെട്ട പല്ലുകൾക്ക് പകരം ഇംപ്ലാന്റ്, ബ്രിഡ്ജ്, ഡെഞ്ചർ എന്നിവ വയ്ക്കുന്നു. ഏതാണ് നല്ലതെന്ന് പല്ലും എല്ലും നോക്കി ഡെന്റിസ്റ്റ് പറയും. വരാൻ താൽപ്പര്യമുണ്ടോ?',
      fr: 'Nous remplaçons les dents manquantes par des implants, des bridges ou des prothèses. Le meilleur choix dépend de vos dents et de l’os : le dentiste examine d’abord. Souhaitez-vous venir ?',
    },
  },
  {
    id: 'rootcanal',
    match: /\b(root canal|rct|nerve|canal radiculaire|dévitalis\w*)\b|عصب|रूट कैनाल|റൂട്ട് കനാൽ/i,
    text: {
      en: 'A root canal saves an infected tooth and stops the pain. The tooth is numbed first. If it hurts now, please call us so we can see you today.',
      ar: 'علاج العصب ينقذ السن الملتهب ويوقف الألم، ويتم تخدير السن أولًا. إذا كنت تشعر بألم الآن، فاتصل بنا لنراك اليوم.',
      hi: 'रूट कैनाल संक्रमित दाँत को बचाता है और दर्द रोकता है। पहले दाँत को सुन्न किया जाता है। अभी दर्द हो तो कॉल करें ताकि आज ही देख सकें।',
      ml: 'റൂട്ട് കനാൽ അണുബാധയുള്ള പല്ല് സംരക്ഷിക്കുകയും വേദന മാറ്റുകയും ചെയ്യുന്നു. ആദ്യം പല്ല് മരവിപ്പിക്കും. ഇപ്പോൾ വേദനയുണ്ടെങ്കിൽ ഇന്നുതന്നെ കാണാൻ വിളിക്കൂ.',
      fr: 'Un traitement de canal sauve une dent infectée et supprime la douleur. La dent est d’abord anesthésiée. Si vous avez mal maintenant, appelez-nous pour être reçu aujourd’hui.',
    },
  },
  {
    id: 'extraction',
    match: /\b(extract\w*|wisdom|remove (a |my )?tooth|pull (a |my )?tooth|dents? de sagesse|arracher)\b|خلع|ضرس العقل|अक्ल दाढ़|दाँत निकाल|വിസ്ഡം|പല്ലെടു|പല്ല് എടു/i,
    text: {
      en: 'Yes, we remove damaged teeth and wisdom teeth. The area is numbed first, and the dentist tells you how to look after it afterwards. Would you like to book?',
      ar: 'نعم، نخلع الأسنان التالفة وأضراس العقل. يتم تخدير المنطقة أولًا، ويشرح لك الطبيب كيفية العناية بها بعد ذلك. هل تود الحجز؟',
      hi: 'हाँ, हम खराब दाँत और अक्ल दाढ़ निकालते हैं। पहले जगह सुन्न की जाती है और बाद की देखभाल डेंटिस्ट समझाते हैं। क्या आप बुक करना चाहेंगे?',
      ml: 'അതെ, കേടായ പല്ലും വിസ്ഡം ടൂത്തും എടുക്കുന്നു. ആദ്യം മരവിപ്പിക്കും, ശേഷമുള്ള പരിചരണം ഡെന്റിസ്റ്റ് പറഞ്ഞുതരും. ബുക്ക് ചെയ്യണോ?',
      fr: 'Oui, nous retirons les dents abîmées et les dents de sagesse. La zone est d’abord anesthésiée et le dentiste vous explique les soins à suivre. Souhaitez-vous réserver ?',
    },
  },
  {
    id: 'cleaning',
    match: /\b(clean\w*|scaling|polish\w*|check-?up|tartar|plaque|gums?|détartrage|contrôle)\b|تنظيف|جير|لثة|सफ़?ाई|स्केलिंग|मसूड़|ക്ലീനിംഗ്|ക്ലീൻ|മോണ/i,
    text: {
      en: 'We recommend a check-up and cleaning every 6 months. Scaling and polishing removes plaque and keeps your gums healthy. Shall we find you a time?',
      ar: 'ننصح بالفحص والتنظيف كل 6 أشهر. إزالة الجير والتلميع يحافظان على صحة لثتك. هل نبحث لك عن موعد؟',
      hi: 'हम हर 6 महीने में चेक-अप और सफ़ाई की सलाह देते हैं। स्केलिंग और पॉलिशिंग प्लाक हटाती है और मसूड़े स्वस्थ रखती है। क्या समय तय करें?',
      ml: 'ഓരോ 6 മാസത്തിലും പരിശോധനയും ക്ലീനിംഗും നല്ലതാണ്. സ്കെയിലിംഗും പോളിഷിംഗും പ്ലാക്ക് നീക്കി മോണയെ ആരോഗ്യത്തോടെ നിലനിർത്തും. സമയം നോക്കട്ടെ?',
      fr: 'Nous conseillons un contrôle et un nettoyage tous les 6 mois. Le détartrage et le polissage gardent vos gencives saines. On vous trouve un créneau ?',
    },
  },
  {
    id: 'filling',
    match: /\b(fillings?|cavity|cavities|decay|crowns?|caps?|chipped|cracked|carie|plombage|couronnes?)\b|حشو|تسوس|تاج|فिलिंग|फिलिंग|कीड़ा|कैविटी|क्राउन|ഫില്ലിംഗ്|കേട്|ക്രൗൺ/i,
    text: {
      en: 'We repair decayed or chipped teeth with tooth-coloured fillings, and use crowns when more of the tooth is damaged. The dentist will tell you which one you need.',
      ar: 'نعالج الأسنان المتسوسة أو المكسورة بحشوات بلون السن، ونستخدم التيجان عندما يكون الضرر أكبر. سيخبرك الطبيب بما تحتاجه.',
      hi: 'हम सड़े या टूटे दाँतों को दाँत के रंग की फिलिंग से ठीक करते हैं, और ज़्यादा नुकसान होने पर क्राउन लगाते हैं। डेंटिस्ट बताएँगे कि आपको क्या चाहिए।',
      ml: 'കേടായതോ പൊട്ടിയതോ ആയ പല്ലുകൾ പല്ലിന്റെ നിറമുള്ള ഫില്ലിംഗ് കൊണ്ട് ശരിയാക്കുന്നു, കൂടുതൽ കേടുണ്ടെങ്കിൽ ക്രൗൺ വയ്ക്കും. ഏതാണ് വേണ്ടതെന്ന് ഡെന്റിസ്റ്റ് പറയും.',
      fr: 'Nous réparons les dents cariées ou ébréchées avec des obturations de la couleur de la dent, et des couronnes si la dent est plus abîmée. Le dentiste vous dira ce qu’il vous faut.',
    },
  },
  {
    id: 'doctors',
    match: /\b(dentists?|doctors?|dr|specialists?|female|lady doctor|dentistes?|docteurs?)\b|طبيب|طبيبة|دكتور|أطباء|डॉक्टर|डेंटिस्ट|ഡോക്ടർ|ഡെന്റിസ്റ്റ്/i,
    text: {
      en: 'You can meet our doctors on the Dentists page of this website. If you’d like to see someone in particular, tell us the name and the team will check when they are in.',
      ar: 'يمكنك التعرف على أطبائنا في صفحة الأطباء على هذا الموقع. إذا كنت تفضل طبيبًا معينًا، فاكتب اسمه وسيتحقق الفريق من مواعيده.',
      hi: 'हमारे डॉक्टरों के बारे में इस वेबसाइट के डेंटिस्ट पेज पर देखें। किसी खास डॉक्टर से मिलना हो तो नाम बताइए, टीम उनका समय देखकर बताएगी।',
      ml: 'ഞങ്ങളുടെ ഡോക്ടർമാരെ ഈ വെബ്സൈറ്റിലെ ഡെന്റിസ്റ്റ് പേജിൽ കാണാം. പ്രത്യേകിച്ച് ആരെയെങ്കിലും കാണണമെങ്കിൽ പേര് പറയൂ, ടീം സമയം നോക്കി പറയും.',
      fr: 'Nos médecins sont présentés sur la page Dentistes de ce site. Si vous souhaitez voir quelqu’un en particulier, donnez-nous son nom et l’équipe vérifiera ses disponibilités.',
    },
  },
  {
    id: 'treatments',
    match: /\b(services?|treatments?|what do you (do|offer)|soins?|traitements?)\b|خدمات|علاجات|सेवा|इलाज|സേവന|ചികിത്സ/i,
    chip: { en: 'Treatments', ar: 'العلاجات', hi: 'इलाज', ml: 'ചികിത്സകൾ', fr: 'Soins' },
    text: {
      en: 'We offer:\n• Check-ups, cleaning, fillings, crowns and root canals\n• Implants, bridges, dentures and extractions\n• Whitening, veneers and Hollywood smiles\n• Braces and clear aligners\n• Children’s dentistry\n• Family doctor (GP) and blood tests\nWhich one can we help you with?',
      ar: 'نقدم:\n• الفحص والتنظيف والحشوات والتيجان وعلاج العصب\n• الزراعة والجسور وأطقم الأسنان والخلع\n• التبييض والفينير وابتسامة هوليوود\n• التقويم التقليدي والشفاف\n• طب أسنان الأطفال\n• طبيب العائلة وتحاليل الدم\nبماذا يمكننا مساعدتك؟',
      hi: 'हम ये इलाज करते हैं:\n• चेक-अप, सफ़ाई, फिलिंग, क्राउन और रूट कैनाल\n• इम्प्लांट, ब्रिज, डेंचर और दाँत निकालना\n• व्हाइटनिंग, विनियर और हॉलीवुड स्माइल\n• ब्रेसेस और क्लियर अलाइनर\n• बच्चों के दाँतों का इलाज\n• फैमिली डॉक्टर (GP) और खून की जाँच\nहम किसमें मदद करें?',
      ml: 'ഞങ്ങൾ നൽകുന്നത്:\n• പരിശോധന, ക്ലീനിംഗ്, ഫില്ലിംഗ്, ക്രൗൺ, റൂട്ട് കനാൽ\n• ഇംപ്ലാന്റ്, ബ്രിഡ്ജ്, ഡെഞ്ചർ, പല്ലെടുക്കൽ\n• വൈറ്റനിംഗ്, വെനീർ, ഹോളിവുഡ് സ്മൈൽ\n• ബ്രേസ്, ക്ലിയർ അലൈനർ\n• കുട്ടികളുടെ ദന്തചികിത്സ\n• ഫാമിലി ഡോക്ടർ (GP), രക്തപരിശോധന\nഏതിലാണ് സഹായം വേണ്ടത്?',
      fr: 'Nous proposons :\n• Contrôles, détartrage, obturations, couronnes et traitements de canal\n• Implants, bridges, prothèses et extractions\n• Blanchiment, facettes et Hollywood smile\n• Bagues et gouttières transparentes\n• Dentisterie pour enfants\n• Médecin généraliste et analyses de sang\nPour quel soin pouvons-nous vous aider ?',
    },
  },
  { id: 'team', match: /\b(human|agent|real person|speak to|talk to|someone|parler à)\b|موظف|أتحدث|टीम|किसी से बात|ആരോടെങ്കിലും|സംസാരിക്ക/i },
  {
    id: 'thanks',
    match: /^\s*(thanks?( you)?( so much| very much)?|thank u|thx|ok(ay)? thanks?|merci( beaucoup)?|شكرا|شكرًا|धन्यवाद|शुक्रिया|നന്ദി)[\s.!🙏]*$/iu,
    text: {
      en: 'You’re welcome! Write here any time if you need anything else.',
      ar: 'على الرحب والسعة! راسلنا هنا في أي وقت إذا احتجت إلى أي شيء آخر.',
      hi: 'आपका स्वागत है! कुछ और चाहिए तो कभी भी यहाँ लिखें।',
      ml: 'സന്തോഷം! മറ്റെന്തെങ്കിലും വേണമെങ്കിൽ എപ്പോൾ വേണമെങ്കിലും ഇവിടെ എഴുതൂ.',
      fr: 'Avec plaisir ! Écrivez-nous ici à tout moment si besoin.',
    },
  },
  {
    id: 'hello',
    match: /^\s*(hi+|hello|hey|hlo|good (morning|afternoon|evening)|salam|assalamu? ?alaikum|bonjour|salut|bonsoir|مرحبا|مرحبًا|السلام عليكم|नमस्ते|हैलो|നമസ്കാരം|ഹലോ|ഹായ്)[\s.!👋]*$/iu,
    text: {
      en: 'Hello! What can we help you with? Tell us here, or pick one of these.',
      ar: 'مرحبًا! كيف يمكننا مساعدتك؟ اكتب لنا هنا، أو اختر أحد الخيارات.',
      hi: 'नमस्ते! हम आपकी क्या मदद करें? यहाँ लिखिए, या इनमें से चुनिए।',
      ml: 'നമസ്കാരം! എന്താണ് വേണ്ടത്? ഇവിടെ എഴുതൂ, അല്ലെങ്കിൽ ഇവയിൽ ഒന്ന് തിരഞ്ഞെടുക്കൂ.',
      fr: 'Bonjour ! Comment pouvons-nous vous aider ? Écrivez-nous ici, ou choisissez un sujet.',
    },
  },
];
