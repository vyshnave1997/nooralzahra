import Link from 'next/link';
import ExpandableBio from '@/components/ExpandableBio';
import { pageMeta } from '@/lib/seo';

export const metadata = pageMeta({
  path: "/dentists",
  title: "Our Dentists: Specialists & General Dentists in Dubai",
  description: "Meet the Noor Alzahra dental team in Dubai: an orthodontist, a periodontist and implantologist, and general dentists who speak English, Arabic, Hindi and Malayalam.",
  keywords: ["dentists in Dubai","orthodontist Dubai","periodontist Dubai","female dentist Dubai"],
});

export default function Dentists() {
  const dentists = [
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
      name: "Dr. Jyotsna Verma",
      role: "Specialist Orthodontist",
      image: "/images/DOC/dr.jyotsna-verma",
      qualification: "BDS, MDS (Orthodontics & Dentofacial Orthopedics), KLE Society's Institute of Dental Sciences, Belgaum & SDM College of Dental Sciences & Hospital, Dharwad, India",
      certifications: [
        "Clear Aligners (Invisible Orthodontics)",
        "Damon Braces — Metal & Ceramic Self-Ligating Systems",
        "Functional Appliances for Pediatric & Adolescent Jaw Correction",
        "Micro-Implants / TADs (Temporary Anchorage Devices)"
      ],
      awards: [],
      bio: `Dr. Jyotsna Verma is a highly accomplished Specialist Orthodontist with over 15 years of rich clinical experience across premier dental institutions in India and the United Arab Emirates (UAE). Known for her precision, empathetic patient care, and advanced clinical skills, she specializes in transforming smiles for both children and adults, utilizing modern, cutting-edge orthodontic technologies to provide comfortable, efficient, and world-class treatments tailored to each unique smile.

Her extensive clinical proficiency spans advanced interceptive, corrective, and cosmetic orthodontic treatments, including Clear Aligners for discreet invisible correction, Damon Braces (Metal & Ceramic) for faster results with fewer clinic visits, Functional Appliances for growth modulation in pediatric and adolescent jaw correction, and Micro-Implants (TADs) utilizing skeletal anchorage for highly precise and complex tooth movements.

Dr. Jyotsna completed her Master of Dental Surgery (MDS - Orthodontics) in 2011 from KLE Society's Institute of Dental Sciences, Belgaum, India, and her Bachelor of Dental Surgery (BDS) from SDM College of Dental Sciences & Hospital, Dharwad, India — widely recognized as one of India's premier dental colleges.`
    },
    {
      id: 4,
      name: "Dr. Malini Thomas",
      role: "Periodontist & Implantologist",
      image: "/images/DOC/dr-malini",
      qualification: "Master of Dental Surgery (MDS) in Periodontology and Oral Implantology / Bachelor of Dental Surgery (BDS) / Fellowship in Aesthetic Dentistry / Certification in AI in Healthcare – Royal College of Surgeons in Ireland (RCSI) / Currently pursuing: Membership in Implant Dentistry – Royal College of Surgeons of Edinburgh (RCSEd)",
      certifications: [
        "Advanced Implant Dentistry (Computer-guided implant surgery)",
        "Periodontal Surgery & Therapy (Gum treatments and bone grafting)",
        "Aesthetic Restorative Procedures (Cosmetic smile enhancements)",
        "Regenerative Dentistry (Soft-tissue biology and advanced healing techniques)",
        "Fellowship in Aesthetic Dentistry",
        "Certification in AI in Healthcare – RCSI"
      ],
      awards: [
        "DHA – Dubai Health Authority",
        "ITI – International Team for Implantology",
        "Osteology Foundation",
        "British Society of Gerodontology",
        "Indian Society of Periodontology",
        "Dental Isthmus Dubai"
      ],
      bio: `Dr. Malini Thomas is a highly accomplished Periodontist and Implantologist with over a decade of rich experience spanning clinical excellence, academic research, and global humanitarian dentistry. Committed to delivering evidence-based, high-quality care, she specializes in advanced periodontal surgeries, implantology, and aesthetic restorative procedures.

With a strong focus on the future of dental medicine, Dr. Malini integrates modern digital workflows and data-driven approaches into her daily practice, ensuring precise and comfortable treatments for her patients.

An avid researcher, Dr. Malini collaborates with the Oral Implantology Research Centre and the University of Ajman. Her clinical research focuses on regenerative concepts, peri-implantitis treatments, and the clinical application of surgical guides in computer-guided implantology to elevate patient outcomes.

Beyond the clinic, Dr. Malini is deeply passionate about community welfare. As the former Lead Dental Provider with Floating Doctors, she has spent years coordinating dental outreach programs, awareness campaigns, and fundraising activities to provide essential oral healthcare to underserved regions globally.

Languages Spoken: English (Fluent), Spanish (Basic), and three Indian languages.`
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
      image: "/images/DOC/Dr.Ajisa.webp",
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
      image: "/images/DOC/Dr-Asifa-naureen-pk",
      qualification: "Bachelor of Dental Surgery (BDS), KMCT Dental College, Kerala",
      certifications: [],
      awards: [],
      bio: `Dr. Asifa Naureen is a passionate and detail-oriented dentist with over 2 years of clinical experience in providing comprehensive dental care with a strong focus on patient comfort. Proficient in preventive care, restorative procedures, extractions, and patient education. With a focus on minimally invasive techniques, she aims to create a comfortable, anxiety-free experience for every patient.`
    }
  ];

  return (
    <>
      <section id="subheader" className="bg-color-op-1 text-center">
        <div className="container relative z-2">
          <div className="row align-items-center">
            <div className="col-lg-12">
              <h1 className="wow fadeInUp">Our Team</h1>
              <div className="border-bottom my-3"></div>
              <ul className="crumb wow fadeInDown">
                <li><Link href="/">Home</Link></li>
                <li className="active">Our Team</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section>
        <div className="container">
          <div className="row g-4 gy-5">
            {dentists.map((doc) => (
              <div 
                className="col-md-12" 
                key={doc.id} 
                id={doc.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')}
                style={{ scrollMarginTop: '120px' }}
              >
                <div className="bg-light rounded-1 relative overflow-hidden">
                  <div className="abs end-0 bottom-0 p-5 fs-150 fw-bold op-1 lh-1 id-color">
                    {doc.id}
                  </div>
                  <div className="row g-0 align-items-center">
                    <div className="col-md-4">
                      <img src={doc.image} className="w-100 rounded" alt={doc.name} />
                    </div>
                    <div className="col-md-8">
                      <div className="h-100 p-40">
                        <h3 className="mb-0">{doc.name}</h3>
                        <p className="id-color">{doc.role}</p>

                        <h4>Qualification</h4>
                        <p>{doc.qualification}</p>

                        {doc.bio && (
                          <div className="mb-4">
                            <h4>About</h4>
                            <ExpandableBio bio={doc.bio} />
                          </div>
                        )}

                        {doc.certifications.length > 0 && (
                          <>
                            <h4>Certifications</h4>
                            <ul className="ul-check">
                              {doc.certifications.map((cert, index) => (
                                <li key={index}>{cert}</li>
                              ))}
                            </ul>
                          </>
                        )}

                        {doc.awards.length > 0 && (
                          <>
                            <h4>Awards</h4>
                            <ul className="ul-check">
                              {doc.awards.map((award, index) => (
                                <li key={index}>{award}</li>
                              ))}
                            </ul>
                          </>
                        )}

                        <div className="sc-icons mt-4">
                          <Link href="#"><i className="fa-brands fa-facebook-f"></i></Link>
                          <Link href="#"><i className="fa-brands fa-x-twitter"></i></Link>
                          <Link href="#"><i className="fa-brands fa-youtube"></i></Link>
                        </div>

                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
