/**
 * Extra patient information for each treatment page: a short answer, who it suits, limits and risks, aftercare,
 * a comparison and sources. Shown by components/TreatmentGuide.tsx and included in llms-full.txt.
 *
 * MEDICAL CONTENT: general information, written from the sources listed with each entry.
 * A qualified dentist (or the GP, for the two medical services) must check it before it is published and after any change.
 * Don't add prices, guarantees or success rates that the clinic can't document.
 */
export type TreatmentGuide = {
  /** Direct answer in two or three sentences; must make sense on its own. */
  answer: string;
  suits: string[];
  limits: string[];
  aftercareTitle?: string;
  aftercare: string[];
  compare?: { title: string; head: string[]; rows: string[][] };
  /** Slugs from data/services.ts. */
  related: string[];
  sources: { label: string; url: string }[];
};

const NHS = 'https://www.nhs.uk';
const ADA = 'https://www.mouthhealthy.org/all-topics-a-z';

export const TREATMENT_GUIDES: Record<string, TreatmentGuide> = {
  'dental-implants': {
    answer: 'A dental implant is a small post placed in the jawbone to replace the root of a missing tooth. Once the bone has healed around it, it holds a crown, bridge or denture. Treatment usually takes several months, because the bone needs time to heal.',
    suits: [
      'Adults missing one or more teeth, with healthy gums',
      'People with enough jawbone to hold the implant, or who can have bone added first',
      'People who want a fixed replacement and prefer not to trim the neighbouring teeth',
    ],
    limits: [
      'It involves minor surgery, so there is a small risk of infection, bleeding, or injury to nearby nerves, teeth or sinuses',
      'An implant can fail to join with the bone, or loosen later',
      'Smoking, uncontrolled diabetes and gum disease raise the risk of problems; tell the dentist about these and any medicines you take',
      'The whole process takes longer than a bridge or a denture',
    ],
    aftercare: [
      'Follow the cleaning and eating instructions you are given after surgery',
      'Brush twice a day and clean around the implant every day',
      'Avoid smoking, especially while the bone is healing',
      'Come to your check-ups; call us if the implant feels loose or the area is painful or swollen',
    ],
    compare: {
      title: 'Implant, bridge or denture: what is the difference?',
      head: ['', 'Dental implant', 'Dental bridge', 'Removable denture'],
      rows: [
        ['Held in place by', 'A post in the jawbone', 'The teeth on either side, or implants', 'The gums and any remaining teeth'],
        ['Surgery', 'Yes', 'Usually not', 'Usually not'],
        ['Neighbouring teeth', 'Not trimmed', 'Usually trimmed to hold crowns', 'Not trimmed for crowns'],
        ['Time to finish', 'Usually several months', 'Usually a few weeks', 'Usually several visits'],
        ['Daily care', 'Brush, and clean around it', 'Brush, and clean under the bridge', 'Take out, clean and rest the gums'],
      ],
    },
    related: ['crowns-bridges', 'dentures', 'tooth-extraction'],
    sources: [
      { label: 'US Food and Drug Administration: Dental Implants, What You Should Know', url: 'https://www.fda.gov/medical-devices/dental-devices/dental-implants-what-you-should-know' },
      { label: 'American Dental Association, MouthHealthy: Implants', url: `${ADA}/implants` },
    ],
  },
  orthodontics: {
    answer: 'Orthodontic treatment moves teeth gradually with braces or clear aligners, to straighten them and improve the bite. Most treatments take 12 to 24 months, followed by a retainer to keep the teeth in their new position.',
    suits: [
      'Children and teenagers with crowded, crooked or protruding teeth, or a bite problem',
      'Adults with healthy teeth and gums who want straighter teeth',
      'People who can keep their teeth very clean and come to regular appointments',
    ],
    limits: [
      'Teeth and gums can feel sore for a few days after each adjustment',
      'Food collects around braces, so the risk of decay is higher if teeth are not cleaned well',
      'Clear aligners work only if they are worn as instructed, and may not suit complex cases',
      'Teeth can move back if the retainer is not worn',
    ],
    aftercare: [
      'Brush after meals and clean between the teeth every day',
      'Cut down on hard, sticky and sugary food and drinks while you wear braces',
      'Call us if a bracket or wire breaks; don’t wait for your next visit',
      'Wear your retainer for as long as you are told to',
    ],
    compare: {
      title: 'Metal braces, ceramic braces or clear aligners?',
      head: ['', 'Metal braces', 'Ceramic braces', 'Clear aligners'],
      rows: [
        ['How they look', 'Visible', 'Tooth-coloured, less visible', 'Nearly invisible'],
        ['Removable', 'No', 'No', 'Yes, for eating and cleaning'],
        ['Cleaning', 'Needs extra care around brackets', 'Needs extra care around brackets', 'Brush as usual, and clean the aligners'],
        ['Suited to', 'Simple to complex cases', 'Many cases', 'Often mild to moderate cases'],
        ['Depends on you', 'Regular visits and cleaning', 'Regular visits and cleaning', 'Wearing them as instructed every day'],
      ],
    },
    related: ['pediatric-dentistry', 'teeth-whitening', 'scaling-polishing'],
    sources: [{ label: 'NHS: Braces', url: `${NHS}/tests-and-treatments/braces/` }],
  },
  'pediatric-dentistry': {
    answer: 'Children should see a dentist by their first birthday, or within six months of the first tooth. Early visits are short: the dentist checks the teeth and gums, shows you how to clean them and helps your child get used to the clinic.',
    suits: [
      'Babies and toddlers, for a first check and advice for parents',
      'School-age children, for check-ups, fluoride, sealants and fillings',
      'Teenagers, including those who may need braces',
    ],
    limits: [
      'Some children need more than one visit before they are comfortable with treatment',
      'Fluoride and sealants lower the risk of decay but don’t replace brushing and a low-sugar diet',
      'Not every treatment suits every age; the dentist will explain the options for your child',
    ],
    aftercareTitle: 'Caring for your child’s teeth at home',
    aftercare: [
      'Start brushing when the first tooth appears, twice a day, with fluoride toothpaste',
      'Use a smear of toothpaste under age 3, and a pea-sized amount from 3 to 6',
      'Help or supervise until your child is at least 7',
      'Keep sugary food and drinks to mealtimes, and avoid sweet drinks in a bottle',
    ],
    related: ['orthodontics', 'scaling-polishing', 'tooth-filling'],
    sources: [{ label: 'NHS: Children’s teeth', url: `${NHS}/live-well/healthy-teeth-and-gums/taking-care-of-childrens-teeth/` }],
  },
  'hollywood-smile': {
    answer: 'A Hollywood smile is a cosmetic makeover that changes the colour, shape and evenness of the teeth you see when you smile, usually with veneers and sometimes with whitening or crowns. It typically takes two to three visits over one to two weeks.',
    suits: [
      'Adults with healthy teeth and gums who want to change colour, shape or small gaps',
      'Teeth with stains that whitening can’t remove',
      'Chipped, worn or slightly uneven teeth',
    ],
    limits: [
      'Preparing teeth for veneers usually removes some enamel, which does not grow back, so it can’t be undone',
      'Teeth can be sensitive for a while afterwards',
      'Veneers can chip or come off and will need replacing in time',
      'Decay and gum disease must be treated first, and tooth grinding should be managed',
    ],
    aftercare: [
      'Brush twice a day and clean between your teeth every day; teeth with veneers can still decay',
      'Don’t bite nails, ice, pens or other hard objects',
      'If you grind your teeth, ask about a night guard',
      'Come for regular check-ups and cleaning',
    ],
    compare: {
      title: 'Veneers, whitening or bonding: which one do you need?',
      head: ['', 'Veneers', 'Whitening', 'Bonding'],
      rows: [
        ['What it changes', 'Colour, shape, small gaps', 'Colour only', 'Small chips and gaps'],
        ['Enamel removed', 'Usually a thin layer', 'No', 'Little or none'],
        ['How long it lasts', 'Often 10 to 15 years', 'Months to about 2 years', 'Usually less than veneers'],
        ['Reversible', 'No', 'The colour fades over time', 'Often'],
      ],
    },
    related: ['teeth-whitening', 'orthodontics', 'crowns-bridges'],
    sources: [{ label: 'American Dental Association, MouthHealthy: Veneers', url: `${ADA}/veneers` }],
  },
  'teeth-whitening': {
    answer: 'Professional whitening uses a bleaching gel, applied by a dentist, to lighten the natural colour of your teeth. Results usually last from six months to two years, depending on diet, smoking and cleaning. It does not change the colour of crowns, veneers or fillings.',
    suits: [
      'Adults with healthy teeth and gums and stains from food, drink, smoking or age',
      'People who want a brighter colour without changing the shape of their teeth',
    ],
    limits: [
      'It does not work on crowns, veneers, fillings or dentures, so colours may no longer match',
      'It is not suitable for under-18s, and is normally postponed during pregnancy',
      'Teeth and gums can be sensitive for a few days',
      'Some kinds of discolouration don’t respond well; the dentist will tell you before you start',
    ],
    aftercare: [
      'For the first days, avoid coffee, tea, red wine, curry and other strongly coloured food',
      'Avoid smoking, which stains teeth again quickly',
      'Use a toothpaste for sensitive teeth if you need it',
      'Tell us if sensitivity is strong or doesn’t settle',
    ],
    related: ['scaling-polishing', 'hollywood-smile', 'orthodontics'],
    sources: [{ label: 'NHS: Teeth whitening', url: `${NHS}/tests-and-treatments/teeth-whitening/` }],
  },
  'scaling-polishing': {
    answer: 'Scaling removes plaque and hardened tartar that brushing can’t, and polishing smooths the teeth and lifts surface stains. Many people have it about every six months, but your dentist may suggest a different interval depending on your gums.',
    suits: [
      'Anyone with a build-up of tartar or surface stains',
      'People whose gums bleed when they brush, which can be an early sign of gum disease',
      'People with braces, bridges or implants that are harder to clean',
    ],
    limits: [
      'It removes surface stains but does not bleach the teeth',
      'Gums may be tender or bleed a little, and teeth can be sensitive for a few days',
      'Advanced gum disease needs deeper cleaning and follow-up, not only a scale and polish',
    ],
    aftercare: [
      'Brush twice a day with fluoride toothpaste, for about two minutes',
      'Clean between your teeth every day with floss or interdental brushes',
      'Avoid smoking, which makes gum disease worse',
      'Come back if bleeding gums or bad breath don’t improve',
    ],
    related: ['teeth-whitening', 'tooth-filling', 'pediatric-dentistry'],
    sources: [
      { label: 'NHS: Gum disease', url: `${NHS}/conditions/gum-disease/` },
      { label: 'US National Institute of Dental and Craniofacial Research: Periodontal (Gum) Disease', url: 'https://www.nidcr.nih.gov/health-info/gum-disease' },
    ],
  },
  'root-canal-treatment': {
    answer: 'Root canal treatment removes infected or damaged tissue from inside a tooth, then cleans and seals it so the tooth can stay in place. It is done under local anaesthetic and usually takes one or two visits. The usual alternative is to remove the tooth.',
    suits: [
      'A tooth with deep decay, a crack or an infection that has reached the pulp',
      'Signs such as pain when biting, lingering pain with hot or cold, swelling, or a tooth that has darkened',
      'A tooth with enough healthy structure left to restore',
    ],
    limits: [
      'The tooth may be sore for a few days afterwards',
      'Infection can sometimes come back, and the treatment may need to be repeated',
      'Back teeth usually need a crown afterwards, because the tooth is weaker',
      'Some teeth are too damaged to save',
    ],
    aftercare: [
      'Avoid chewing hard food on the tooth until the final filling or crown is in place',
      'Ask us which painkiller is suitable for you',
      'Brush and clean between your teeth as usual',
      'Contact us quickly if you have strong pain, swelling or fever',
    ],
    compare: {
      title: 'Root canal or extraction?',
      head: ['', 'Root canal treatment', 'Extraction'],
      rows: [
        ['Your natural tooth', 'Stays in place', 'Is removed'],
        ['Afterwards', 'A filling or crown', 'A gap, or an implant, bridge or denture'],
        ['Visits', 'Usually 1 to 2, plus the crown', 'Usually 1, plus any replacement'],
        ['Best when', 'The tooth can still be restored', 'The tooth is too damaged to save'],
      ],
    },
    related: ['crowns-bridges', 'tooth-extraction', 'tooth-filling'],
    sources: [{ label: 'NHS: Root canal treatment', url: `${NHS}/tests-and-treatments/root-canal-treatment/` }],
  },
  'crowns-bridges': {
    answer: 'A crown covers and protects one damaged tooth. A bridge fills the gap left by one or more missing teeth and is fixed to the teeth on either side, or to implants. With good care, both often last 10 to 15 years.',
    suits: [
      'Crown: a tooth that is cracked, badly worn, heavily filled or has had a root canal',
      'Bridge: a gap with strong, healthy teeth on both sides',
      'People who want a fixed replacement instead of a removable denture',
    ],
    limits: [
      'The tooth under a crown, or the teeth holding a bridge, must be trimmed, and this can’t be undone',
      'A tooth under a crown can still decay at the edge',
      'Crowns and bridges can chip, loosen or need replacing in time',
    ],
    aftercare: [
      'Brush twice a day, paying attention to the edge near the gum',
      'Clean under a bridge every day with a floss threader or water flosser',
      'Avoid chewing ice and other very hard things',
      'Call us if a crown or bridge feels loose or your bite feels wrong',
    ],
    compare: {
      title: 'Crown or bridge: what is the difference?',
      head: ['', 'Crown', 'Bridge'],
      rows: [
        ['Purpose', 'Protects a damaged tooth', 'Replaces one or more missing teeth'],
        ['Fixed to', 'Your own tooth, or an implant', 'Teeth beside the gap, or implants'],
        ['Teeth trimmed', 'The tooth being covered', 'Usually the teeth on either side'],
        ['Extra cleaning', 'Around the edge', 'Under the replacement tooth'],
      ],
    },
    related: ['dental-implants', 'root-canal-treatment', 'dentures'],
    sources: [
      { label: 'American Dental Association, MouthHealthy: Crowns', url: `${ADA}/crowns` },
      { label: 'American Dental Association, MouthHealthy: Bridges', url: `${ADA}/bridges` },
    ],
  },
  'tooth-filling': {
    answer: 'A filling repairs a tooth after decay or a small chip. The dentist removes the decay and builds the tooth back up with tooth-coloured composite resin, usually in one visit of 30 to 45 minutes per tooth.',
    suits: [
      'Small to medium cavities',
      'Small chips and worn edges',
      'Old fillings that are broken or leaking',
    ],
    limits: [
      'Composite fillings can wear, stain or chip and will need replacing in time',
      'The tooth may be sensitive to hot, cold or pressure for a short time',
      'If much of the tooth is lost, a crown may protect it better',
      'If decay has reached the pulp, the tooth may need root canal treatment first',
    ],
    aftercare: [
      'Wait until the numbness has gone before you eat, so you don’t bite your cheek or tongue',
      'Brush twice a day with fluoride toothpaste',
      'Cut down on how often you have sugary food and drinks',
      'Come back if your bite feels high or the pain gets worse',
    ],
    compare: {
      title: 'Filling or crown?',
      head: ['', 'Filling', 'Crown'],
      rows: [
        ['Used for', 'Small to medium damage', 'Large damage or a weak tooth'],
        ['Tooth removed', 'Only the damaged part', 'The outer layer all around'],
        ['Visits', 'Usually 1', 'Usually 2 or more'],
      ],
    },
    related: ['scaling-polishing', 'crowns-bridges', 'root-canal-treatment'],
    sources: [
      { label: 'US National Institute of Dental and Craniofacial Research: Dental Fillings', url: 'https://www.nidcr.nih.gov/health-info/dental-fillings' },
      { label: 'NHS: Tooth decay', url: `${NHS}/conditions/tooth-decay/` },
    ],
  },
  'tooth-extraction': {
    answer: 'Tooth extraction is the removal of a tooth that can’t be saved or is causing problems. It is done under local anaesthetic: you may feel pressure, but you should not feel sharp pain. The gum usually heals over within one to two weeks.',
    suits: [
      'Teeth with decay or breakage too severe to repair',
      'Teeth loosened by advanced gum disease',
      'Crowded teeth that must make room for orthodontic treatment',
    ],
    limits: [
      'Some bleeding, swelling and soreness is normal for a few days',
      'Dry socket, when the blood clot is lost, can cause strong pain a few days later and needs treatment',
      'A gap can let other teeth move, so ask about replacement options',
      'Tell the dentist if you take blood thinners or medicines for bone problems',
    ],
    aftercare: [
      'Bite gently on the gauze as instructed, and rest on the first day',
      'Don’t rinse, spit forcefully, smoke or use a straw for the first 24 hours',
      'Eat soft food and keep the rest of your mouth clean',
      'Contact us if bleeding doesn’t stop, or if pain, swelling or fever gets worse',
    ],
    related: ['wisdom-tooth-removal', 'dental-implants', 'crowns-bridges'],
    sources: [{ label: 'American Dental Association, MouthHealthy: Extractions', url: `${ADA}/extractions` }],
  },
  'wisdom-tooth-removal': {
    answer: 'Wisdom teeth are usually removed only when they cause problems, such as pain, repeated gum infection, decay or damage to the next tooth. Many people are back to normal activities within a few days, although full healing takes longer.',
    suits: [
      'Impacted wisdom teeth that cause pain, swelling or infection',
      'Decay in the wisdom tooth or in the tooth next to it',
      'Gum infection around the tooth that keeps coming back',
    ],
    limits: [
      'Wisdom teeth that are healthy and cause no problems often don’t need to be removed',
      'Swelling, a stiff jaw and soreness are common for several days',
      'Possible complications include infection, dry socket and bleeding',
      'Numbness of the lip, tongue or chin is uncommon and usually temporary, but it can be permanent; the dentist will discuss your own risk',
    ],
    aftercare: [
      'Rest on the first day and use a cold pack on the cheek',
      'Don’t rinse, smoke or drink hot liquids for the first 24 hours',
      'Eat soft food and start gentle rinsing when you are told to',
      'Call us if pain or swelling gets worse after the first few days, or if bleeding doesn’t stop',
    ],
    related: ['tooth-extraction', 'orthodontics', 'root-canal-treatment'],
    sources: [{ label: 'NHS: Wisdom tooth removal', url: `${NHS}/tests-and-treatments/wisdom-tooth-removal/` }],
  },
  dentures: {
    answer: 'Dentures are removable false teeth. Full dentures replace all the upper or lower teeth, and partial dentures fill the gaps between remaining teeth. They are made to fit your mouth over several visits, and typically last five to seven years.',
    suits: [
      'People missing several or all of their teeth',
      'People who can’t have implants, or prefer not to have surgery',
      'People who need a replacement for teeth that must be removed',
    ],
    limits: [
      'They can feel strange at first, and eating and speaking take practice',
      'The gums and jaw change shape over time, so dentures become loose and need adjusting',
      'They are less stable than implants when you chew',
      'Dentures that rub can cause sores',
    ],
    aftercare: [
      'Brush your gums, tongue and any remaining teeth every day',
      'Clean the dentures daily with a soft brush and a cleaner made for dentures',
      'Take them out at night to rest your gums, unless you are told otherwise',
      'Don’t adjust them yourself; come in if they are loose or sore',
    ],
    related: ['dental-implants', 'crowns-bridges', 'tooth-extraction'],
    sources: [{ label: 'NHS: Dentures', url: `${NHS}/tests-and-treatments/dentures/` }],
  },
  'general-practitioner': {
    answer: 'A GP (general practitioner) is the doctor to see first for illnesses and health concerns that aren’t emergencies. At Noor Alzahra you can see a GP every day from 10:00 AM to 10:30 PM, with or without an appointment, and have blood taken at the same visit.',
    suits: [
      'Fever, cough, cold, flu and other common infections',
      'Follow-up for diabetes, blood pressure or cholesterol',
      'Health check-ups, medical certificates and general health advice',
      'Anyone unsure which specialist they need',
    ],
    limits: [
      'The clinic is not an emergency department: for chest pain, trouble breathing, severe bleeding or loss of consciousness, call 998',
      'Some conditions need a specialist or a hospital, and the GP will refer you',
    ],
    aftercareTitle: 'What to bring to your visit',
    aftercare: [
      'Your Emirates ID or passport, and your insurance card if you have one',
      'A list of your medicines and any allergies',
      'Recent test results or hospital reports',
      'A note of your symptoms and when they started',
    ],
    related: ['laboratory'],
    sources: [],
  },
  laboratory: {
    answer: 'You can have blood taken at any Noor Alzahra clinic, any day of the week. Most routine results are ready within 24 hours, and a doctor can explain them to you. Some tests need 8 to 10 hours of fasting, so ask when you book.',
    suits: [
      'People whose doctor has asked for a blood or urine test',
      'Regular checks for diabetes, cholesterol or thyroid conditions',
      'Routine health screening',
    ],
    limits: [
      'A result outside the normal range doesn’t always mean you are ill; it needs to be read by a doctor',
      'Food, exercise and some medicines can affect results',
      'You may have a small bruise where the needle went in',
    ],
    aftercareTitle: 'How to prepare for a blood test',
    aftercare: [
      'Ask whether you need to fast; plain water is normally fine',
      'Don’t stop any medicine unless your doctor tells you to',
      'Tell the staff if you take blood thinners or have fainted during a blood test before',
      'Wear sleeves that roll up easily, and drink some water beforehand',
    ],
    related: ['general-practitioner'],
    sources: [
      { label: 'MedlinePlus: Fasting for a Blood Test', url: 'https://medlineplus.gov/lab-tests/fasting-for-a-blood-test/' },
      { label: 'NHS: Blood tests', url: `${NHS}/tests-and-treatments/blood-tests/` },
    ],
  },
};
