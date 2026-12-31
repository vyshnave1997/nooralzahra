"use client";

import { useState, useEffect } from "react";

const ImageModal = () => {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    // 5 seconds after preloader completes (preloader takes ~1s)
    const delay = 5000 + 1000; 
    
    const timer = setTimeout(() => {
      // Check if it was already closed in this session
      const isClosed = sessionStorage.getItem("promo_modal_closed");
      // Don't interrupt someone who is already chatting with the clinic.
      const chatOpen = document.querySelector('.nz-chat-panel.is-open');
      if (!isClosed && !chatOpen) {
        setIsOpen(true);
        document.body.classList.add("no-scroll");
      }
    }, delay);

    return () => {
      clearTimeout(timer);
      document.body.classList.remove("no-scroll");
    };
  }, []);

  const closeModal = () => {
    setIsOpen(false);
    sessionStorage.setItem("promo_modal_closed", "true");
    document.body.classList.remove("no-scroll");
  };

  if (!isOpen) return null;

  return (
    <div className="image-modal-overlay" onClick={closeModal}>
      <div className="image-modal-content" onClick={(e) => e.stopPropagation()}>
        <button className="image-modal-close" onClick={closeModal} aria-label="Close modal">
          &times;
        </button>
        <div className="image-modal-body">
          <img 
            src="/images/popup/pop.webp" 
            alt="Noor Alzahra promotion" 
            className="img-fluid"
          />
        </div>
      </div>
    </div>
  );
};

export default ImageModal;
