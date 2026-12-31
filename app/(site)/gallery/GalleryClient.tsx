'use client';

import Link from 'next/link';
import { useState } from 'react';

export default function GalleryClient() {
  const [filter, setFilter] = useState('*');

  const galleryItems = [
    { id: 1, category: 'facilities', image: '/images/gallery/DSC00002.jpg', alt: 'Reception desk with the Noor Alzahra sign' },
    { id: 2, category: 'facilities', image: '/images/gallery/DSC00016.jpg', alt: 'Treatment room with a blue dental chair and a desk' },
    { id: 3, category: 'facilities', image: '/images/gallery/DSC00021.jpg', alt: 'Dental chair beside the sink and storage units' },
    { id: 4, category: 'facilities', image: '/images/gallery/DSC00033.jpg', alt: 'Treatment room with a blue dental chair and overhead light' },
    { id: 5, category: 'facilities', image: '/images/gallery/DSC00034.jpg', alt: 'Blue dental chair, screen and cabinet in a treatment room' },
    { id: 6, category: 'facilities', image: '/images/gallery/DSC00042.jpg', alt: 'Treatment room seen from above the dental chair' },
    { id: 8, category: 'facilities', image: '/images/gallery/DSC00059.jpg', alt: 'Reception and waiting area with sofas' },
    { id: 9, category: 'facilities', image: '/images/gallery/DSC00060.jpg', alt: 'Sofas facing the reception desk' },
    { id: 10, category: 'facilities', image: '/images/gallery/DSC00067.jpg', alt: 'Reception desk seen from the side' },
    { id: 11, category: 'facilities', image: '/images/gallery/DSC00068.jpg', alt: 'Reception desk and the clinic logo on the wall' },
    { id: 12, category: 'facilities', image: '/images/gallery/DSC00075.jpg', alt: 'Waiting area with sofas and plants' },
    { id: 13, category: 'facilities', image: '/images/gallery/DSC00078.jpg', alt: 'Waiting area looking towards the entrance' },
    { id: 14, category: 'facilities', image: '/images/gallery/DSC00081.jpg', alt: 'Waiting area with a sofa and the reception behind it' },
    { id: 15, category: 'facilities', image: '/images/gallery/DSC09971.jpg', alt: 'Treatment room with a purple dental chair' },
    { id: 16, category: 'facilities', image: '/images/gallery/DSC09974.jpg', alt: 'Purple dental chair and the dentist’s desk' },
    { id: 17, category: 'facilities', image: '/images/gallery/DSC09978.jpg', alt: 'Dental unit next to the dentist’s desk' },
    { id: 18, category: 'facilities', image: '/images/gallery/DSC09984.jpg', alt: 'Bright treatment room with a dental unit and cabinets' },
    { id: 19, category: 'facilities', image: '/images/gallery/DSC09987.jpg', alt: 'Purple dental chair prepared for a patient' },
    { id: 20, category: 'facilities', image: '/images/gallery/DSC09994.jpg', alt: 'Spacious treatment room with a dental chair and seating' },
    { id: 21, category: 'facilities', image: '/images/gallery/DSC09996.jpg', alt: 'Treatment room with a blue dental chair and a sofa' },
    { id: 22, category: 'facilities', image: '/images/gallery/DSC09999.jpg', alt: 'Dental chair with instruments and overhead light' },
  ];

  const filteredItems = filter === '*' 
    ? galleryItems 
    : galleryItems.filter(item => item.category === filter);

  return (
    <>
      <section id="subheader" className="bg-color-op-1 text-center">
        <div className="container relative z-2">
          <div className="row align-items-center">
            <div className="col-lg-12">
              <h1 className="wow fadeInUp">Inside Our Dubai Clinic</h1>
              <div className="border-bottom my-3"></div>
              <ul className="crumb wow fadeInDown">
                <li><Link href="/">Home</Link></li>
                <li className="active">Gallery</li>
              </ul>
            </div>
          </div>
        </div>
      </section>
      
      <section id="section-gallery" className="bg-light">
        <div className="container">



          <div id="gallery" className="row g-3 wow fadeIn" data-wow-delay=".3s">
            {filteredItems.map(item => (
              <div key={item.id} className={`col-md-3 col-6 item ${item.category}`}>
                <a href={item.image} className="image-popup d-block hover">
                  <div className="relative overflow-hidden rounded-1">
                    <div className="absolute start-0 w-100 hover-op-1 p-5 abs-middle z-2 text-center text-white z-3">
                      View
                    </div>
                    <div className="absolute start-0 w-100 h-100 overlay-black-5 hover-op-1 z-2"></div>
                    <img src={item.image} className="w-100 hover-scale-1-2" alt={item.alt} loading="lazy" />
                  </div>
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>    
    </>
  );
}
