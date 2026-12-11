export interface ServiceFAQ {
  question: string;
  answer: string;
}

export interface ServiceTestimonial {
  quote: string;
  name: string;
}

export interface ServiceData {
  id: string;
  /** 'medical' = GP / laboratory care; anything else is dentistry. */
  category?: 'dental' | 'medical';
  slug: string;
  title: string;
  shortDescription: string;
  mainImage: string;
  quoteImage: string;
  heroHeading: string;
  heroDescription: string;
  aboutHeading: string;
  aboutDescription: string;
  procedure: string[];
  keyBenefits: string[];
  whyChooseUs: string[];
  testimonials: ServiceTestimonial[];
  faqs: ServiceFAQ[];
  callToActionHeading: string;
  callToActionDescription: string;
}

export const servicesData: ServiceData[] = [
  {
    id: "9",
    slug: "dental-implants",
    title: "Dental Implants",
    shortDescription: "Permanent and natural-looking solution for missing teeth.",
    mainImage: "/images/services/Dental Implants.jpg",
    quoteImage: "/images/misc/l3.webp",
    heroHeading: "Restore Your Smile with Permanent Dental Implants",
    heroDescription: "Regain the function and aesthetics of your natural teeth with our high-quality dental implants. At Noor Alzahra Clinic, we provide durable and life-changing solutions for missing teeth.",
    aboutHeading: "What are Dental Implants?",
    aboutDescription: "Dental implants are titanium posts that act as artificial tooth roots, providing a strong foundation for fixed or removable replacement teeth. They are the gold standard for tooth replacement, offering unmatched stability and longevity.",
    procedure: [
      "Initial Consultation & 3D Imaging",
      "Implant Placement Surgery",
      "Abutment & Final Crown Fitting"
    ],
    keyBenefits: [
      "Looks and feels like natural teeth",
      "Prevents bone loss and preserves facial structure",
      "No need to grind down adjacent teeth",
      "Superior durability and long-term success",
      "Restores full chewing power"
    ],
    whyChooseUs: [
      "Experienced implantologists",
      "Use of premium, globally recognized implant brands",
      "Pain-free procedures with local anesthesia",
      "Comprehensive post-operative support"
    ],
    testimonials: [
      { quote: "Getting implants was the best decision I ever made. I can eat anything again and I feel great!", name: "Ahmed S." },
      { quote: "The procedure was much easier than I expected. The results look so natural.", name: "Mary J." }
    ],
    faqs: [
      {
        question: "How long do dental implants last?",
        answer: "With proper care, dental implants can last a lifetime, making them a very cost-effective long-term solution."
      },
      {
        question: "Is the implant procedure painful?",
        answer: "The surgery is performed under local anesthesia, so you won't feel pain. Most patients report only mild discomfort during the healing phase."
      }
    ],
    callToActionHeading: "Ready to Reclaim Your Smile?",
    callToActionDescription: "Book your dental implant consultation today and start your journey to a complete smile."
  },
  {
    id: "10",
    slug: "orthodontics",
    title: "Orthodontics",
    shortDescription: "Braces and aligners to straighten your teeth and correct your bite.",
    mainImage: "/images/services/Orthodontics.jpg",
    quoteImage: "/images/services/Orthodontics.jpg",
    heroHeading: "Achieve Perfect Alignment for a Healthier Smile",
    heroDescription: "Straighten your teeth and improve your oral health with our comprehensive orthodontic treatments. From traditional braces to modern clear aligners, we have the right solution for you.",
    aboutHeading: "What is Orthodontics?",
    aboutDescription: "Orthodontics is a specialty of dentistry that focuses on correcting misaligned teeth and jaws. Proper alignment not only improves your appearance but also makes teeth easier to clean and reduces the risk of dental issues.",
    procedure: [
      "Orthodontic Evaluation & Digital Scans",
      "Customized Treatment Planning",
      "Regular Adjustment Appointments"
    ],
    keyBenefits: [
      "Improved smile aesthetics and facial symmetry",
      "Easier cleaning and reduced risk of decay",
      "Corrects bite issues and jaw alignment",
      "Prevents excessive wear on teeth",
      "Boosts long-term oral health and confidence"
    ],
    whyChooseUs: [
      "Expert orthodontists for all ages",
      "Variety of options including Metal, Ceramic, and Clear Aligners",
      "Flexible payment plans for orthodontic treatments",
      "Focus on both function and aesthetics"
    ],
    testimonials: [
      { quote: "The transformation of my teeth is incredible. I'm so happy with my clear aligners!", name: "Fatima A." },
      { quote: "Very professional team. They made the whole braces journey so easy for my daughter.", name: "Mark D." }
    ],
    faqs: [
      {
        question: "What is the best age for orthodontic treatment?",
        answer: "While treatment can start at any age, we recommend an initial evaluation by age 7 to identify any potential issues early."
      },
      {
        question: "How long does orthodontic treatment take?",
        answer: "Most treatments take between 12 to 24 months, depending on the complexity of the case."
      }
    ],
    callToActionHeading: "Start Your Journey to a Straighter Smile",
    callToActionDescription: "Schedule your orthodontic consultation today and discover your best smile."
  },
  {
    id: "7",
    slug: "pediatric-dentistry",
    title: "Pediatric Dentistry",
    shortDescription: "Gentle and personalized dental care for infants, children, and teens.",
    mainImage: "/images/misc/l4.webp",
    quoteImage: "/images/misc/l5.webp",
    heroHeading: "Comprehensive Oral Care for Every Stage of Life",
    heroDescription: "We specialize in gentle, personalized dental care for infants, children, and teens. From a child’s first tooth to their teenage years, our goal is to create a comfortable, fun, and educational environment for every visit.",
    aboutHeading: "Why Choose Us for Your Child?",
    aboutDescription: "At Noor Alzahra Clinic, we understand that a positive dental experience during childhood sets the foundation for a lifetime of healthy smiles. Our team is dedicated to providing compassionate care that makes children feel safe and excited about their oral health.",
    procedure: [
      "Infant Oral Health Exams",
      "Preventive Care & Cleanings",
      "Digital X-rays & Education",
      "Emergency Dental Care"
    ],
    keyBenefits: [
      "Kid-friendly and calming environment",
      "Experienced pediatric dental professionals",
      "Focus on building lifelong healthy habits",
      "Safe sedation options for anxious children"
    ],
    whyChooseUs: [
      "Personalized approach for every child",
      "Fun themes and comfortable treatment rooms",
      "Parents welcome during exams",
      "Flexible scheduling for busy families"
    ],
    testimonials: [
      { quote: "Dr. Sarah and her team are amazing with kids! My son actually looks forward to his check-ups now.", name: "Jessica M." },
      { quote: "The entire office is kid-friendly and welcoming. They made my daughter feel comfortable throughout.", name: "David K." }
    ],
    faqs: [
      {
        question: "When should I take my child to the dentist?",
        answer: "We recommend scheduling the first visit by your child’s first birthday or within 6 months of their first tooth erupting."
      },
      {
        question: "Are dental X-rays safe for children?",
        answer: "Yes, we use digital X-rays which emit significantly less radiation and are only taken when absolutely necessary."
      }
    ],
    callToActionHeading: "Ready to Book Your Child's Appointment?",
    callToActionDescription: "Contact us today to schedule a visit and take the first step toward your child's healthy smile."
  },
  {
    id: "1",
    slug: "hollywood-smile",
    title: "Hollywood Smile",
    shortDescription: "Premium veneers and smile design for a perfect, red-carpet ready look.",
    mainImage: "/images/services/Hollywood-Smile-Noor-Alzahra-1.webp",
    quoteImage: "/images/misc/l3.webp",
    heroHeading: "Transform Your Smile with Confidence and Glamour",
    heroDescription: "Looking for a radiant, flawless smile that lights up every room? At Noor Alzahra Dental Clinic, our Hollywood Smile makeover in Dubai combines advanced cosmetic dentistry techniques with expert precision to give you a smile worthy of the stars.",
    aboutHeading: "What is a Hollywood Smile?",
    aboutDescription: "A Hollywood Smile is a complete dental makeover that involves aligning, whitening, and reshaping your teeth using high-quality veneers, crowns, or whitening treatments. The result is a symmetrical, dazzling smile customized to suit your facial structure and personal style.",
    procedure: [
      "Consultation & Smile Design",
      "Preparation & Custom Veneers",
      "Final Placement"
    ],
    keyBenefits: [
      "Whiter, brighter teeth instantly",
      "Enhanced smile symmetry and alignment",
      "Long-lasting, stain-resistant veneers",
      "Boosted self-confidence and appearance",
      "Personalized treatment tailored to you"
    ],
    whyChooseUs: [
      "Experienced cosmetic dentists",
      "High-quality materials and modern technology",
      "Comfortable and safe environment",
      "Affordable Hollywood Smile in Dubai"
    ],
    testimonials: [
      { quote: "I never thought I’d love my smile this much. The veneers look so natural, and the process was surprisingly comfortable. I finally feel confident in every photo!", name: "Jessica M." },
      { quote: "From start to finish, I felt completely taken care of. My Hollywood Smile makeover was life-changing.", name: "Elena R." },
      { quote: "The results exceeded my expectations. The cosmetic work looks so natural, and the staff was supportive every step of the way.", name: "Aisha B." }
    ],
    faqs: [
      {
        question: "How long does it take to get a Hollywood Smile?",
        answer: "Typically, it takes 2–3 visits over one to two weeks, depending on your specific case."
      },
      {
        question: "Is the procedure painful?",
        answer: "The procedure is generally painless as it is performed under local anesthesia. You might experience some mild sensitivity for a few days after."
      },
      {
        question: "Are veneers permanent?",
        answer: "While not completely permanent, high-quality porcelain veneers can last 10 to 15 years or more with proper care and maintenance."
      },
      {
        question: "Will my teeth be shaved down completely?",
        answer: "No, only a very thin layer (about 0.5mm) of the enamel is gently removed to ensure the veneers fit naturally and comfortably without looking bulky."
      },
      {
        question: "How do I maintain my Hollywood Smile?",
        answer: "Maintain it by practicing good oral hygiene, brushing twice a day, flossing, avoiding hard foods that might chip the veneers, and visiting your dentist for regular check-ups."
      },
      {
        question: "What is the cost of a Hollywood Smile in Dubai?",
        answer: "The cost varies depending on the materials used and the number of teeth treated. Contact us for a personalized consultation and a detailed quote."
      }
    ],
    callToActionHeading: "Transform Your Smile, Transform Your Life",
    callToActionDescription: "Ready for a picture-perfect smile? Book your consultation today and take the first step toward your dream Hollywood smile."
  },
  {
    id: "2",
    slug: "teeth-whitening",
    title: "Teeth Whitening",
    shortDescription: "Safe and effective professional whitening for a brighter, whiter smile.",
    mainImage: "/images/services/Teeth-Whitening-Noor-Alzahra.webp",
    quoteImage: "/images/misc/s3.webp",
    heroHeading: "Achieve a Dazzling, Brighter Smile Instantly",
    heroDescription: "Regain your confidence with our professional teeth whitening services at Noor Alzahra Dental Clinic. We offer safe, fast, and highly effective whitening solutions to remove stubborn stains and give you a brilliant smile.",
    aboutHeading: "What is Professional Teeth Whitening?",
    aboutDescription: "Professional teeth whitening is a cosmetic dental procedure designed to lighten the color of your teeth and remove discoloration caused by food, drinks, smoking, or aging. Unlike over-the-counter products, our professional treatments deliver immediate, long-lasting, and significantly brighter results.",
    procedure: [
      "Initial Consultation & Shade Assessment",
      "Gum Protection & Gel Application",
      "Laser/Light Activation & Final Reveal"
    ],
    keyBenefits: [
      "Immediate and noticeable results",
      "Safe procedure with minimal sensitivity",
      "Removes deep-set stains and discoloration",
      "Boosts self-esteem and confidence",
      "Customized whitening levels to suit your preference"
    ],
    whyChooseUs: [
      "Use of advanced, enamel-safe whitening agents",
      "Treatment performed by experienced dental professionals",
      "Quick procedures taking less than an hour",
      "Comfortable environment with guaranteed results"
    ],
    testimonials: [
      { quote: "The team took the time to listen to what I wanted and made it happen. My whitening results were incredible, and I get compliments all the time.", name: "Darren K." },
      { quote: "I was always self-conscious about my teeth. After my whitening session, it’s like I have a brand-new smile.", name: "Carlos F." },
      { quote: "Absolutely painless and the results are stunning. I highly recommend Noor Alzahra for whitening.", name: "Sarah L." }
    ],
    faqs: [
      {
        question: "Is teeth whitening safe for my enamel?",
        answer: "Yes, professional teeth whitening is completely safe when performed by a dentist. We use approved gels that protect your enamel."
      },
      {
        question: "How long do the whitening results last?",
        answer: "Results typically last between 6 months to 2 years, depending on your diet, smoking habits, and oral hygiene routine."
      },
      {
        question: "Will my teeth feel sensitive after?",
        answer: "Some patients experience temporary mild sensitivity, which usually subsides within 24 to 48 hours. We also provide post-treatment care to minimize this."
      }
    ],
    callToActionHeading: "Ready to Light Up the Room?",
    callToActionDescription: "Don't let stained teeth hold back your smile. Book your professional teeth whitening session today!"
  },
  {
    id: "3",
    slug: "scaling-polishing",
    title: "Scaling & Polishing",
    shortDescription: "Professional cleaning to remove plaque and keep your gums healthy.",
    mainImage: "/images/services/Scaling-and-Polishing-Noor-Alzahra.webp",
    quoteImage: "/images/misc/p3.webp",
    heroHeading: "Refresh Your Smile with Professional Dental Cleaning",
    heroDescription: "Maintain optimal oral health and keep your smile fresh. Our professional scaling and polishing treatment removes hardened plaque and tartar, preventing gum disease and tooth decay.",
    aboutHeading: "What is Scaling & Polishing?",
    aboutDescription: "Scaling and polishing is a routine dental cleaning procedure. Scaling removes plaque and tartar buildup from the tooth surfaces and below the gumline, while polishing smooths the teeth, removing surface stains and leaving your mouth feeling incredibly clean and fresh.",
    procedure: [
      "Comprehensive Oral Examination",
      "Ultrasonic Scaling to Remove Tartar",
      "Professional Polishing & Fluoride Application"
    ],
    keyBenefits: [
      "Prevents cavities and gum disease",
      "Eliminates bad breath (halitosis)",
      "Removes unsightly surface stains",
      "Promotes healthier, pink gums",
      "Protects overall physical health by reducing oral bacteria"
    ],
    whyChooseUs: [
      "Gentle and thorough cleaning techniques",
      "State-of-the-art ultrasonic scalers for comfort",
      "Experienced hygienists and dentists",
      "Personalized oral hygiene advice"
    ],
    testimonials: [
      { quote: "The most gentle cleaning I've ever had. My teeth feel incredibly fresh and clean.", name: "Michael T." },
      { quote: "I always look forward to my scaling appointments. The staff is so friendly and makes sure you are comfortable.", name: "Laura W." },
      { quote: "Highly professional and meticulous. They really care about your gum health.", name: "James P." }
    ],
    faqs: [
      {
        question: "How often should I get scaling and polishing done?",
        answer: "Dentists recommend a professional cleaning every 6 months to maintain optimal oral health."
      },
      {
        question: "Does scaling damage the tooth enamel?",
        answer: "No, scaling does not damage the enamel. It safely removes the hard tartar deposits that regular brushing cannot eliminate."
      },
      {
        question: "Is the procedure painful?",
        answer: "Scaling is generally painless. You might feel slight vibrations or mild discomfort if you have sensitive teeth or inflamed gums."
      }
    ],
    callToActionHeading: "Experience the Feeling of a Truly Clean Smile",
    callToActionDescription: "Schedule your routine scaling and polishing appointment today to protect your oral health."
  },
  {
    id: "5",
    slug: "root-canal-treatment",
    title: "Root Canal Treatment",
    shortDescription: "Painless therapy to save infected teeth and relieve dental discomfort.",
    mainImage: "/images/services/Root-Canal-Treatment-Noor-Alzahra.webp",
    quoteImage: "/images/misc/s2.webp",
    heroHeading: "Save Your Natural Tooth with Painless Root Canal Therapy",
    heroDescription: "Suffering from severe toothache? Our expert endodontic team provides gentle, effective root canal treatments to eliminate infection, relieve pain, and save your natural tooth from extraction.",
    aboutHeading: "What is a Root Canal Treatment?",
    aboutDescription: "Root canal treatment is a procedure used to repair and save a tooth that is badly decayed or infected. It involves removing the damaged area of the tooth (the pulp), cleaning and disinfecting it, and then filling and sealing it to prevent future infections.",
    procedure: [
      "X-ray Diagnosis & Local Anesthesia",
      "Removal of Infected Pulp & Cleaning",
      "Filling the Canal & Sealing the Tooth"
    ],
    keyBenefits: [
      "Eliminates severe tooth pain and infection",
      "Saves your natural tooth from extraction",
      "Prevents the spread of infection to other teeth",
      "Restores normal biting and chewing forces",
      "Highly successful and long-lasting results"
    ],
    whyChooseUs: [
      "Highly experienced endodontists",
      "Use of advanced rotary endodontics for precision",
      "Painless procedure techniques",
      "Follow-up care to ensure proper healing"
    ],
    testimonials: [
      { quote: "I was terrified of getting a root canal, but the team made it completely painless. Highly skilled dentists!", name: "Robert B." },
      { quote: "They saved my tooth! The pain was gone immediately after the procedure. I am so grateful.", name: "Linda G." },
      { quote: "Very professional clinic. The root canal process was smooth and recovery was a breeze.", name: "Thomas C." }
    ],
    faqs: [
      {
        question: "Is a root canal painful?",
        answer: "Contrary to popular belief, modern root canal treatments are virtually painless and feel similar to having a routine filling, thanks to effective local anesthesia."
      },
      {
        question: "How many visits does a root canal take?",
        answer: "Most root canals can be completed in 1 to 2 visits, depending on the complexity of the infection."
      },
      {
        question: "Do I need a crown after a root canal?",
        answer: "Yes, usually a tooth that has had a root canal becomes fragile. A crown is highly recommended to protect the tooth and restore its full function."
      }
    ],
    callToActionHeading: "Get Relief from Tooth Pain Today",
    callToActionDescription: "Don't suffer in silence. Book your root canal consultation and save your natural tooth."
  },
  {
    id: "6",
    slug: "crowns-bridges",
    title: "Crowns & Bridges",
    shortDescription: "Durable and natural-looking restorations to replace missing teeth.",
    mainImage: "/images/services/Crowns-Bridges-Noor-Alzahra.webp",
    quoteImage: "/images/l3.webp",
    heroHeading: "Restore Your Smile's Strength and Beauty",
    heroDescription: "Whether you have a damaged tooth or are missing one or more teeth, our custom-crafted dental crowns and bridges offer a permanent, natural-looking solution to restore the function and aesthetics of your smile.",
    aboutHeading: "What are Crowns & Bridges?",
    aboutDescription: "A crown is a custom-made 'cap' placed over a damaged or weakened tooth to restore its shape, size, and strength. A bridge is used to replace one or more missing teeth by anchoring an artificial tooth to the adjacent natural teeth or implants.",
    procedure: [
      "Tooth Preparation & Impression Taking",
      "Placement of Temporary Crown/Bridge",
      "Fitting & Cementing of Final Restoration"
    ],
    keyBenefits: [
      "Restores the ability to chew and speak properly",
      "Prevents remaining teeth from shifting out of position",
      "Protects severely damaged or root canal-treated teeth",
      "Looks and feels exactly like natural teeth",
      "Durable, long-lasting dental solution"
    ],
    whyChooseUs: [
      "Premium materials like Zirconia and Porcelain",
      "Custom color-matching for a seamless look",
      "Precise fitting using digital impressions",
      "Expert restorative dentists"
    ],
    testimonials: [
      { quote: "My new crown looks absolutely identical to my real teeth. You can't even tell the difference!", name: "Olivia R." },
      { quote: "I finally have my confidence back after getting a bridge. Eating is comfortable again.", name: "Kevin T." },
      { quote: "The attention to detail is amazing. My crown fits perfectly and feels completely natural.", name: "Natalie P." }
    ],
    faqs: [
      {
        question: "How long do crowns and bridges last?",
        answer: "With good oral hygiene, they can last between 10 to 15 years, and sometimes even longer."
      },
      {
        question: "Are crowns and bridges noticeable?",
        answer: "No, we design them to match the color, shape, and size of your natural teeth, making them virtually invisible."
      },
      {
        question: "How do I care for my dental bridge?",
        answer: "Brush and floss daily just like natural teeth. We also recommend using a special floss threader or water flosser to clean underneath the bridge."
      }
    ],
    callToActionHeading: "Bridge the Gap in Your Smile",
    callToActionDescription: "Reclaim your confidence and chew with ease. Book your consultation for crowns and bridges today."
  },
  {
    id: "4",
    slug: "tooth-filling",
    title: "Tooth Filling",
    shortDescription: "High-quality composite fillings to restore and protect your teeth.",
    mainImage: "/images/services/Tooth-Filling-Noor-Alzahra.webp",
    quoteImage: "/images/misc/l3.webp",
    heroHeading: "Restore Your Teeth with Seamless, Durable Fillings",
    heroDescription: "Stop cavities in their tracks and restore the strength of your teeth. At Noor Alzahra Dental Clinic, we provide tooth-colored composite fillings that blend perfectly with your natural teeth.",
    aboutHeading: "What is a Tooth Filling?",
    aboutDescription: "A tooth filling is a restorative treatment used to repair minor to moderate tooth decay, cracks, or fractures. We use high-quality composite resin materials that match the exact shade of your tooth, providing a durable and aesthetically pleasing restoration.",
    procedure: [
      "Decay Removal & Cavity Preparation",
      "Application of Composite Resin",
      "Curing with Light & Final Shaping"
    ],
    keyBenefits: [
      "Prevents further tooth decay and infection",
      "Restores normal tooth function for chewing",
      "Natural-looking, tooth-colored appearance",
      "Strengthens the weakened tooth structure",
      "Long-lasting and durable materials"
    ],
    whyChooseUs: [
      "Mercury-free, safe composite materials",
      "Pain-free procedures with effective local anesthesia",
      "Precise color-matching technology",
      "Skilled restorative dentists"
    ],
    testimonials: [
      { quote: "I had a cavity filled and couldn't feel a thing. The color match is so perfect, I can't even tell which tooth it was!", name: "Emma S." },
      { quote: "Fast, efficient, and painless. The dentist was wonderful at explaining every step.", name: "David H." },
      { quote: "Excellent quality work. My filling feels just like my natural tooth.", name: "Sophia K." }
    ],
    faqs: [
      {
        question: "How long does a tooth filling take?",
        answer: "A standard filling usually takes between 30 to 45 minutes per tooth."
      },
      {
        question: "Do fillings hurt?",
        answer: "No, the procedure is done under local anesthesia, so you won't feel any pain during the treatment."
      },
      {
        question: "How long do composite fillings last?",
        answer: "With proper oral hygiene, composite fillings can last anywhere from 5 to 10 years or more."
      }
    ],
    callToActionHeading: "Don't Let Cavities Ruin Your Smile",
    callToActionDescription: "Protect your teeth from further damage. Book an appointment for a seamless tooth filling today."
  },
  {
    id: "8",
    slug: "tooth-extraction",
    title: "Tooth Extraction",
    shortDescription: "Gentle and safe extraction of damaged or problematic teeth.",
    mainImage: "/images/services/Tooth-Extraction-Noor-Alzahra.webp",
    quoteImage: "/images/misc/p2.webp",
    heroHeading: "Safe, Gentle, and Pain-Free Tooth Extractions",
    heroDescription: "When a tooth is beyond repair, severely infected, or causing crowding, extraction may be necessary. Our experienced team ensures that the procedure is as smooth, safe, and comfortable as possible.",
    aboutHeading: "What is a Tooth Extraction?",
    aboutDescription: "Tooth extraction is the removal of a tooth from its socket in the bone. We perform extractions only when absolutely necessary, such as in cases of severe decay, advanced gum disease, impacted wisdom teeth, or to prepare for orthodontic treatment.",
    procedure: [
      "X-ray Evaluation & Planning",
      "Application of Local Anesthesia",
      "Gentle Extraction & Recovery Care"
    ],
    keyBenefits: [
      "Prevents the spread of decay or infection",
      "Relieves pain caused by damaged teeth",
      "Creates space for proper alignment",
      "Quick procedure with guided recovery"
    ],
    whyChooseUs: [
      "Highly experienced oral surgeons",
      "Painless procedures with modern anesthetics",
      "Strict sterilization and safety protocols",
      "Comprehensive post-extraction care"
    ],
    testimonials: [
      { quote: "Having a tooth pulled sounded scary, but they made it so quick and completely painless.", name: "Brian C." },
      { quote: "The doctor explained everything before the extraction. I felt safe and comfortable the entire time.", name: "Nina L." }
    ],
    faqs: [
      {
        question: "Is tooth extraction painful?",
        answer: "No, the procedure is performed under local anesthesia, so you will only feel pressure, not pain."
      },
      {
        question: "How long does it take to heal?",
        answer: "Initial healing takes about 1 to 2 weeks, but full tissue recovery may take a few months."
      }
    ],
    callToActionHeading: "Experience Gentle Care When You Need It Most",
    callToActionDescription: "If you're in pain and need a tooth examined, book your appointment for a safe evaluation."
  },
  {
    id: "11",
    slug: "wisdom-tooth-removal",
    title: "Wisdom Tooth Removal",
    shortDescription: "Specialized extraction for impacted or painful wisdom teeth.",
    mainImage: "/images/misc/p1.webp",
    quoteImage: "/images/misc/p2.webp",
    heroHeading: "Expert Care for Pain-Free Wisdom Tooth Extraction",
    heroDescription: "Wisdom teeth can often cause pain, crowding, or infection. Our specialized oral surgery team provides safe and gentle removal of impacted or problematic wisdom teeth.",
    aboutHeading: "Why Wisdom Tooth Removal?",
    aboutDescription: "Wisdom teeth often don't have enough space to emerge properly. This can lead to them becoming 'impacted', causing significant pain and damage to surrounding teeth. Removing them early can prevent future complications.",
    procedure: [
      "Digital X-ray & Surgical Planning",
      "Surgical Extraction under Anesthesia",
      "Stitched Recovery & Post-Op Care"
    ],
    keyBenefits: [
      "Eliminates chronic jaw pain and pressure",
      "Prevents damage to adjacent molars",
      "Reduces the risk of gum infection (pericoronitis)",
      "Prevents future crowding of teeth"
    ],
    whyChooseUs: [
      "Advanced surgical techniques",
      "Comfort-focused approach to oral surgery",
      "Experienced surgical specialists",
      "Detailed recovery guidance"
    ],
    testimonials: [
      { quote: "I was nervous about the surgery, but it was over so quickly. The recovery was much smoother than I expected.", name: "Daniel K." },
      { quote: "Professional and caring. They made sure I was comfortable the entire time.", name: "Sophie M." }
    ],
    faqs: [
      {
        question: "How long is the recovery?",
        answer: "Most patients can return to normal activities within 3 to 5 days, though full healing takes a few weeks."
      },
      {
        question: "Is it done under sedation?",
        answer: "We offer various levels of anesthesia and sedation to ensure you are completely comfortable during the procedure."
      }
    ],
    callToActionHeading: "Say Goodbye to Wisdom Tooth Pain",
    callToActionDescription: "Don't wait for the pain to get worse. Schedule your wisdom tooth evaluation today."
  },
  {
    id: "12",
    slug: "dentures",
    title: "Dentures",
    shortDescription: "Custom-made removable appliances to replace missing teeth and tissue.",
    mainImage: "/images/services/Dentures-Noor-Alzahra.webp",
    quoteImage: "/images/misc/l4.webp",
    heroHeading: "Restore Your Smile with Comfortable, Custom Dentures",
    heroDescription: "Regain your smile and the ability to eat and speak with confidence. We provide high-quality, natural-looking dentures tailored to fit your mouth perfectly.",
    aboutHeading: "What are Modern Dentures?",
    aboutDescription: "Modern dentures are far more comfortable and natural-looking than those of the past. Whether you need full dentures to replace all teeth or partial dentures for just a few, we use the latest materials to ensure a secure and comfortable fit.",
    procedure: [
      "Mouth Impressions & Measurements",
      "Custom Fabrication in Dental Lab",
      "Fitting, Adjustments & Final Placement"
    ],
    keyBenefits: [
      "Restores facial appearance and smile",
      "Improves speech and chewing ability",
      "Cost-effective solution for multiple missing teeth",
      "Custom-fitted for maximum comfort"
    ],
    whyChooseUs: [
      "Precision measurement for a perfect fit",
      "Natural-looking materials",
      "Expert prosthetic dentists",
      "Repair and adjustment services"
    ],
    testimonials: [
      { quote: "My new dentures look so real, my friends can't even tell. They are very comfortable too.", name: "George L." },
      { quote: "The team was very patient and made sure the fit was exactly right. I can enjoy my favorite foods again.", name: "Margaret H." }
    ],
    faqs: [
      {
        question: "How long do dentures last?",
        answer: "Typically, dentures last 5 to 7 years. Your mouth changes shape over time, so they may need occasional adjustments or replacement."
      },
      {
        question: "Can I sleep with my dentures in?",
        answer: "It is recommended to remove your dentures at night to give your gums a rest and maintain good oral health."
      }
    ],
    callToActionHeading: "A Full Smile is Within Reach",
    callToActionDescription: "Restore your confidence and quality of life. Contact us to discuss your denture options."
  },
  {
    id: "30",
    category: "medical",
    slug: "general-practitioner",
    title: "General Practitioner (GP)",
    shortDescription: "Family doctor consultations for adults and children at every Noor Alzahra clinic.",
    mainImage: "/images/clinic/2.jpg",
    quoteImage: "/images/clinic/4.jpg",
    heroHeading: "A Family Doctor at Every Noor Alzahra Clinic",
    heroDescription: "See a General Practitioner for everyday illnesses, check-ups and ongoing health concerns. Our GPs are available at all of our clinics, seven days a week, and can arrange blood tests in the same visit.",
    aboutHeading: "What does a GP do?",
    aboutDescription: "A General Practitioner (GP) is your first point of contact for health problems that aren't emergencies. Your GP assesses symptoms, treats common illnesses, manages long-term conditions such as diabetes and blood pressure, orders laboratory tests, and refers you to a specialist when you need one.",
    procedure: [
      "Book online, by phone or WhatsApp, or walk in",
      "Consultation and examination with the GP",
      "Tests, prescription or referral if needed, then follow-up"
    ],
    keyBenefits: [
      "Treatment for fever, cough, cold, flu and infections",
      "General health check-ups and medical certificates",
      "Care for diabetes, blood pressure and cholesterol",
      "Blood tests ordered and collected in the same clinic",
      "Advice for the whole family, children included"
    ],
    whyChooseUs: [
      "GP available at all four clinics",
      "Open every day, 10:00 AM to 10:30 PM",
      "Doctors who speak English, Arabic, Hindi and Malayalam",
      "Laboratory on site for faster results"
    ],
    testimonials: [
      { quote: "I came in with a fever after work and was seen quickly. The doctor explained everything and did my blood test right there.", name: "Faisal K." },
      { quote: "Our whole family sees the GP here now. Convenient hours and very caring doctors.", name: "Priya R." }
    ],
    faqs: [
      {
        question: "Do I need an appointment to see the GP?",
        answer: "Walk-ins are welcome, but booking ahead means a shorter wait. You can book online, by phone or on WhatsApp at +971 56 296 8753."
      },
      {
        question: "Is the GP service available at every clinic?",
        answer: "Yes. General Practitioner consultations are offered at all Noor Alzahra clinics, including our new clinic when it opens."
      },
      {
        question: "What should I do in an emergency?",
        answer: "For chest pain, difficulty breathing, severe bleeding or loss of consciousness, call 998 (ambulance) or go to the nearest emergency department immediately."
      }
    ],
    callToActionHeading: "Feeling Unwell? See a Doctor Today",
    callToActionDescription: "Book a GP consultation at the Noor Alzahra clinic nearest to you."
  },
  {
    id: "31",
    category: "medical",
    slug: "laboratory",
    title: "Laboratory & Blood Tests",
    shortDescription: "Blood tests and health check packages, with samples taken at every clinic.",
    mainImage: "/images/clinic/4.jpg",
    quoteImage: "/images/clinic/2.jpg",
    heroHeading: "Blood Tests and Laboratory Services Close to You",
    heroDescription: "Get routine and specialised blood tests at any Noor Alzahra clinic. Our new clinic includes a full in-house laboratory, and samples from every clinic are processed there for quick, reliable results.",
    aboutHeading: "Which tests can I do?",
    aboutDescription: "We offer common blood and laboratory tests such as complete blood count (CBC), blood sugar and HbA1c, cholesterol and lipid profile, liver and kidney function, thyroid tests, vitamin D and B12, and urine tests. Tests can be ordered by our GPs or requested with a prescription from your own doctor.",
    procedure: [
      "Book a time, or bring your doctor's request",
      "Quick sample collection by trained staff",
      "Results shared with you and reviewed by a GP if needed"
    ],
    keyBenefits: [
      "Sample collection available at all clinics",
      "In-house laboratory at our new clinic",
      "Health check packages for routine screening",
      "Results explained by a doctor",
      "Open every day, including weekends"
    ],
    whyChooseUs: [
      "Trained phlebotomists and gentle sample collection",
      "Strict quality control and hygiene",
      "GP on site to review your results",
      "Clear instructions in your language"
    ],
    testimonials: [
      { quote: "The blood test was quick and painless, and the doctor called me to explain the results.", name: "Mariam A." },
      { quote: "I did my yearly check-up package here. Easy booking and fast results.", name: "Thomas J." }
    ],
    faqs: [
      {
        question: "Do I need to fast before a blood test?",
        answer: "Some tests, such as fasting blood sugar and the lipid profile, need 8 to 10 hours without food (water is fine). Our team will tell you when you book."
      },
      {
        question: "Can I do a blood test at any clinic?",
        answer: "Yes. Sample collection is available at all Noor Alzahra clinics; the new clinic also has a full laboratory on site."
      },
      {
        question: "How long do results take?",
        answer: "Most routine results are ready within 24 hours. Some specialised tests take longer, and we will tell you the expected time."
      }
    ],
    callToActionHeading: "Book Your Blood Test",
    callToActionDescription: "Choose a clinic and a time, and we'll tell you how to prepare."
  }
];
