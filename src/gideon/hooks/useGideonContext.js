import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';

export function useGideonContext() {
  const location = useLocation();
  const [activeZone, setActiveZone] = useState('home');

  useEffect(() => {
    const clean = (location.pathname || '/').replace(/^\/+/, '').split('/')[0] || 'home';
    setActiveZone(clean);
  }, [location.pathname]);

  return {
    pathname: location.pathname,
    activeZone,
    setActiveZone,
  };
}
