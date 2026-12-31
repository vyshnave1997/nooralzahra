'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';

export default function Preloader() {
  const pathname = usePathname();
  const [show, setShow] = useState(true);

  useEffect(() => {
    // Show preloader on route change
    setShow(true);
    const loader = document.getElementById('de-loader');
    if (loader) loader.style.display = 'flex';

    const hidePreloader = () => {
      if (loader) loader.style.display = 'none';
      setShow(false);
    };

    // Just long enough for ScriptHandler's first pass (100 ms). A longer cover only delays the page.
    const timeout = setTimeout(hidePreloader, 300);

    return () => clearTimeout(timeout);
  }, [pathname]);

  return <div id="de-loader"></div>;
}
