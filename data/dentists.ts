/**
 * The clinic's doctors, in the order shown on /dentists. Also used for the structured data
 * (lib/seo.ts) and llms.txt. The homepage team strip has its own short list in components/HomeClient.tsx.
 */
export type Doctor = {
  id: number;
  name: string;
  role: string;
  image: string;
  qualification: string;
  /** Heading for the `certifications` list (default "Certifications"). */
  listTitle?: string;
  certifications: string[];
  awards: string[];
  bio: string;
};

export const dentistsData: Doctor[] = [
  {
    id: 1,
    name: "Dr. Deviprabha",
    role: "Co-Founder & Medical Director",
    image: "/images/DOC/devi.jpeg",
    qualification: "Co-Founder & Medical Director / General Dentist",
    certifications: ["General Dentistry Practice"],
    awards: [],
    bio: `Dr. Deviprabha is the Co-Founder & Medical Director of Noor Al Zahra Clinic and a passionate, experienced dental professional with over 7 years of clinical expertise in delivering advanced and patient-focused dental care. As a Co-Founder, she plays a key role in shaping the clinic’s clinical standards, aesthetic vision, and patient-care philosophy.

She is well known for her aesthetic approach to dentistry, with special expertise in smile design and Hollywood smile makeovers, helping patients achieve confident, natural, and harmonious smiles.

She also has extensive experience in managing difficult and complex extractions with precision, comfort, and care. Her approach combines modern dental techniques with a strong focus on patient satisfaction and long-term oral health.

Dr. Deviprabha is particularly interested in biomimetic tooth restorations and tooth-colored fillings that preserve the natural strength, function, and appearance of teeth. She believes in minimally invasive dentistry and aims to restore teeth in the most natural and conservative way possible.

Committed to continuous learning and excellence, she strives to provide personalized treatment solutions in a comfortable and compassionate environment, ensuring the highest standards of care for her patients.`
  },
  {
    id: 2,
    name: "Dr. Arya N S",
    role: "Medical Director (Al Ghubaiba Branch)",
    image: "/images/DOC/DR-ARYA-e1777893641789.webp",
    qualification: "Bachelor of Dental Surgery (BDS), PSM Dental College, India / Master of Dental Surgery (MDS) in Prosthodontics and Crown & Bridge, MES Dental College, India",
    certifications: ["Invisalign Certified Provider", "Microscopic Endodontics"],
    awards: ["Young Dentist Achievement Award", "Clinical Research Recognition"],
    bio: `Dr. Arya N S is a skilled General and Cosmetic Dentist with a specialization in Prosthodontics, dedicated to restoring function, aesthetics, and confidence in every patient’s smile. With 4 years of clinical experience, Dr. Arya combines advanced knowledge with a patient-focused approach to deliver comprehensive dental care. She completed her Bachelor of Dental Surgery (BDS) from PSM Dental College, India, and went on to pursue her Master of Dental Surgery (MDS) in Prosthodontics and Crown & Bridge from MES Dental College, India. Her expertise lies in managing complex restorative and rehabilitative cases with precision and care.

Dr. Arya’s scope of practice includes full mouth rehabilitation, veneers, implant restorations, crowns and fixed partial dentures (FPD), removable and cast partial dentures (RPD), and prosthodontic rehabilitation of maxillofacial defects. She is also experienced in routine and advanced procedures such as extractions, root canal treatments (RCT), cast post restorations, TMJ evaluation and splint therapy, as well as preventive treatments like scaling, polishing, and teeth whitening.

Known for her gentle approach and attention to detail, Dr. Arya prioritizes patient comfort and clear communication. She is fluent in English, Hindi, Malayalam, and Tamil, enabling her to connect with a diverse patient community. Dr. Arya is committed to continuous learning and staying updated with the latest advancements in dentistry to provide the highest standard of care.`
  },
  {
    id: 3,
    name: "Dr. Aparna S.",
    role: "Medical Director (Internet City Branch)",
    image: "/images/DOC/dr-aparna-s.webp",
    qualification: "Medical Director (Internet City Branch) / General Dentist / Bachelor of Dental Surgery (BDS), Asan Memorial Dental College, Chennai, Tamil Nadu, India (2023)",
    listTitle: "Areas of Clinical Interest",
    certifications: [
      "General and Restorative Dentistry",
      "Endodontics (Root Canal Treatment)",
      "Fixed Prosthodontics (Crowns and Bridges)",
      "Preventive and Conservative Dentistry",
      "Dental Extractions and Minor Oral Surgical Procedures",
      "Diagnosis and Comprehensive Treatment Planning",
      "Oral Health Education and Patient Counselling"
    ],
    awards: [],
    bio: `Dr. Aparna S. is a dedicated General Dentist who completed her Bachelor of Dental Surgery (BDS) from Asan Memorial Dental College, Chennai, Tamil Nadu, in 2023. With over two years of clinical experience, she is committed to providing comprehensive, high-quality dental care with a strong emphasis on patient comfort, safety and satisfaction.

Her clinical expertise includes general and restorative dentistry, root canal treatments, crowns and bridges, dental extractions, preventive dentistry and comprehensive treatment planning. She believes in a patient-centred approach, taking the time to understand each patient's needs and providing personalised treatment to achieve optimal oral health.

Passionate about dentistry and continuous professional development, Dr. Aparna strives to stay updated with modern dental techniques and practices. She is dedicated to promoting oral health awareness and helping patients maintain healthy, confident smiles.

Languages Spoken: English, Malayalam, Hindi and Tamil.`
  },
  {
    id: 4,
    name: "Dr. Almass Ahamed",
    role: "General Practitioner (GP), Internet City Branch",
    image: "/images/DOC/dr-almass-ahamed.webp",
    listTitle: "Areas of Interest",
    qualification: "General Practitioner (GP), Internet City Branch / Bachelor of Medicine and Bachelor of Surgery (MBBS), Dubai Medical University (2022) / Currently pursuing: Diploma in Obstetrics & Gynaecology, Royal College of Physicians of Ireland, University of Warwick",
    certifications: [
      "General and Family Medicine",
      "Acute and Chronic Disease Management",
      "Diabetes and Hypertension Management",
      "Women's Health",
      "Preventive Healthcare and Health Screening",
      "Minor Surgical Procedures and Wound Management",
      "Initial Assessment and Management of Medical Emergencies"
    ],
    awards: [],
    bio: `Dr. Almass Ahamed obtained her Bachelor of Medicine and Bachelor of Surgery (MBBS) from Dubai Medical University in 2022. She completed her internship in government hospitals in Dubai, including the Thalassemia Centre and a Primary Health Care Centre.

She has experience in medicine, surgery (plastic, reconstructive and cosmetic) and outpatient care, managing acute and chronic health conditions, medical and surgical emergencies, preventive healthcare and patient counselling.

She is currently pursuing her Diploma in Obstetrics and Gynaecology from the Royal College of Physicians of Ireland, University of Warwick.`
  },
  {
    id: 5,
    name: "Dr. Beema Thasneem",
    role: "General Dentist",
    image: "/images/DOC/Dr.-Beema-Thasneem.webp",
    qualification: "Bachelor of Dental Surgery (BDS), Noorul Islam College of Dental Sciences, Kerala",
    certifications: ["Cosmetic Dentistry Certification", "Advanced Aesthetic Procedures"],
    awards: ["Top Performer in Clinical Excellence 2022", "Professional Merit Award"],
    bio: `Dr. Beema Thasneem is a dedicated general dentist with over three years of clinical experience in providing comprehensive dental care to a wide range of patients.

A graduate of Noorul Islam College of Dental Sciences, Kerala, Dr. Beema is highly skilled in the diagnosis and treatment of various oral health conditions. Passionate about delivering patient-centered, gentle, and effective treatment, she strives to make every dental visit a comfortable and positive experience.

Her experience in both public and private sectors has helped shape her strong focus on preventive care and patient education. Dr. Beema utilizes state-of-the-art facilities equipped with the latest in dental technology and research, ensuring that each patient receives the best that modern dentistry has to offer.`
  },
  {
    id: 6,
    name: "Dr. Henna KM",
    role: "General Dentist",
    image: "/images/DOC/Dr-Henna-KM.webp",
    qualification: "Bachelor of Dental Surgery (BDS), PMS College of Dental Science and Research",
    certifications: ["Certified in Advanced Endodontics", "DHA Licensed General Dentist"],
    awards: ["Excellence in Patient Care 2023", "Community Health Service Award"],
    bio: `Dr. Henna KM is a dedicated and compassionate dentist with over 4 years of experience providing exceptional dental care. With a strong focus on patient comfort and maintaining the highest standards of oral health, Dr. Henna is skilled in a wide range of dental services, including preventive care, restorative procedures, cosmetic dentistry, and pediatric dentistry.

After earning her degree in Dentistry from PMS College of Dental Science and Research, Dr. Henna has continued to enhance her expertise through ongoing education and training in the latest dental techniques and technologies.

A firm believer in the importance of patient education, she is committed to helping individuals achieve and maintain healthy, beautiful smiles for a lifetime. Known for her gentle approach and attention to detail, Dr. Henna works closely with each patient to develop personalized treatment plans tailored to their unique needs.`
  },
  {
    id: 7,
    name: "Dr. Ajisa",
    role: "General Dentist",
    image: "/images/DOC/dr-ajisa.webp",
    qualification: "Bachelor of Dental Surgery (BDS), KMCT Dental College, Calicut, Kerala",
    certifications: ["Oral Surgery Fundamentals", "Certified Laser Dentist"],
    awards: ["Distinguished Clinician Award", "Best Dental Practice Contributor"],
    bio: `Dr. Ajisa is a skilled general dentist with over 3 years of experience in preventive and cosmetic dentistry. A graduate of KMCT Dental college Calicut, Kerala. She is committed to providing gentle, patient-focused care using modern techniques. She has a strong interest in procedures such as root canal treatment, extraction and smile design. Her goal is to help patients achieve healthy, confident smiles.`
  },
  {
    id: 8,
    name: "Dr. Venkata Amitha",
    role: "General Dentist",
    image: "/images/DOC/Dr.Venkata-Amitha.webp",
    qualification: "Bachelor of Dental Surgery (BDS), NTR University of Health Sciences",
    certifications: ["Implantology Specialist Certification", "Orthodontic Pre-Specialist"],
    awards: ["Innovation in Dentistry 2021", "Outstanding Achievement in Oral Health"],
    bio: `With 14 years of clinical expertise, Dr. Amitha is a skilled Cosmetic and General Dentist dedicated to blending precision with patient comfort. She specializes in Rotary Endodontics for efficient, pain-free root canals and Laser Dentistry for minimally invasive treatments. A passionate smile architect, Dr. Amitha excels in transforming aesthetics through high-end Veneers and restorative care. Her extensive experience also covers complex Extractions, ensuring a gentle and seamless experience for every patient. Whether you're seeking a total smile makeover or essential dental care, Dr. Amitha combines advanced technology with over a decade of trusted hands-on experience.`
  },
  {
    id: 9,
    name: "Dr. Sreelekshmi S.",
    role: "General Dentist",
    image: "/images/DOC/Dr.Sreelekshmi.webp",
    qualification: "Bachelor of Dental Surgery (BDS), KMCT Dental College, Calicut, Kerala",
    certifications: [
      "Pediatric Dentistry",
      "Restorative Dental Procedures",
      "Rotary Endodontics",
      "Extractions",
      "Prosthetic Rehabilitation"
    ],
    awards: [
      "Excellence in Restorative Dentistry",
      "Patient Choice Award"
    ],
    bio: `Dr. Sreelekshmi S. is a skilled General Dentist with more than 5 years of clinical experience and expertise in pediatric dentistry, restorative procedures, rotary endodontics, extractions, and prosthetic rehabilitation. She graduated from KMCT Dental College, Calicut, Kerala.

Adept at providing comprehensive dental care with a patient-centric approach and a commitment to excellence, she is dedicated to delivering high-quality treatments and ensuring a comfortable, positive experience for every patient.`
  },
  {
    id: 10,
    name: "Dr. Asifa Naureen PK",
    role: "General Dentist",
    image: "/images/DOC/dr-asifa-naureen-pk.webp",
    qualification: "Bachelor of Dental Surgery (BDS), KMCT Dental College, Kerala",
    certifications: [],
    awards: [],
    bio: `Dr. Asifa Naureen is a passionate and detail-oriented dentist with over 2 years of clinical experience in providing comprehensive dental care with a strong focus on patient comfort. Proficient in preventive care, restorative procedures, extractions, and patient education. With a focus on minimally invasive techniques, she aims to create a comfortable, anxiety-free experience for every patient.`
  }
];

/** Anchor id used on /dentists (e.g. "dr-aparna-s"). */
export const doctorSlug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
