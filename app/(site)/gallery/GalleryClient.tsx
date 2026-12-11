'use client';

import Link from 'next/link';
import { useState } from 'react';

export default function GalleryClient() {
  const [filter, setFilter] = useState('*');

  const galleryItems = [
    { id: 1, category: 'facilities', image: '/images/gallery/DSC00002.jpg' },
    { id: 2, category: 'facilities', image: '/images/gallery/DSC00016.jpg' },
    { id: 3, category: 'facilities', image: '/images/gallery/DSC00021.jpg' },
    { id: 4, category: 'facilities', image: '/images/gallery/DSC00033.jpg' },
    { id: 5, category: 'facilities', image: '/images/gallery/DSC00034.jpg' },
    { id: 6, category: 'facilities', image: '/images/gallery/DSC00042.jpg' },
    { id: 7, category: 'facilities', image: '/images/gallery/DSC00053.jpg' },
    { id: 8, category: 'facilities', image: '/images/gallery/DSC00059.jpg' },
    { id: 9, category: 'facilities', image: '/images/gallery/DSC00060.jpg' },
    { id: 10, category: 'facilities', image: '/images/gallery/DSC00067.jpg' },
    { id: 11, category: 'facilities', image: '/images/gallery/DSC00068.jpg' },
    { id: 12, category: 'facilities', image: '/images/gallery/DSC00075.jpg' },
    { id: 13, category: 'facilities', image: '/images/gallery/DSC00078.jpg' },
    { id: 14, category: 'facilities', image: '/images/gallery/DSC00081.jpg' },
    { id: 15, category: 'facilities', image: '/images/gallery/DSC09971.jpg' },
    { id: 16, category: 'facilities', image: '/images/gallery/DSC09974.jpg' },
    { id: 17, category: 'facilities', image: '/images/gallery/DSC09978.jpg' },
    { id: 18, category: 'facilities', image: '/images/gallery/DSC09984.jpg' },
    { id: 19, category: 'facilities', image: '/images/gallery/DSC09987.jpg' },
    { id: 20, category: 'facilities', image: '/images/gallery/DSC09994.jpg' },
    { id: 21, category: 'facilities', image: '/images/gallery/DSC09996.jpg' },
    { id: 22, category: 'facilities', image: '/images/gallery/DSC09999.jpg' },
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
              <h1 className="wow fadeInUp">Gallery</h1>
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
              <div key={item.id} className={`col-md-3 col-sm-6 col-12 item ${item.category}`}>
                <a href={item.image} className="image-popup d-block hover">
                  <div className="relative overflow-hidden rounded-1">
                    <div className="absolute start-0 w-100 hover-op-1 p-5 abs-middle z-2 text-center text-white z-3">
                      View
                    </div>
                    <div className="absolute start-0 w-100 h-100 overlay-black-5 hover-op-1 z-2"></div>
                    <img src={item.image} className="w-100 hover-scale-1-2" alt="" />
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
