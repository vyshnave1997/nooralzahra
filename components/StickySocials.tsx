import Link from "next/link";

const StickySocials = () => {
  return (
    <div className="sticky-socials">
      <Link 
        href="https://wa.me/971562968753" 
        className="sticky-social-item whatsapp"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="WhatsApp"
      >
        <i className="fa-brands fa-whatsapp"></i>
      </Link>
      <Link 
        href="https://www.instagram.com/nooralzahraclinic?igsh=bW45NWgxNmhuOWM2" 
        className="sticky-social-item instagram"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Instagram"
      >
        <i className="fa-brands fa-instagram"></i>
      </Link>
      <Link 
        href="https://www.tiktok.com/@nooralzahramedical?_r=1&_t=ZS-96BGxDw4Njo" 
        className="sticky-social-item tiktok"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="TikTok"
      >
        <i className="fa-brands fa-tiktok"></i>
      </Link>
    </div>
  );
};

export default StickySocials;
