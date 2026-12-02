'use client';

/**
 * Entry point for the hero's 3D Loop. The three.js scene is loaded only on desktop and never on the server,
 * so mobile and the first paint stay light.
 */

import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';

type Phase = { name: string; title: string };

const HeroScene = dynamic(() => import('./HeroScene'), { ssr: false });

export default function HeroLoop({ phases }: { phases: Phase[] }) {
  const [desktop, setDesktop] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const update = () => setDesktop(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  if (!desktop) return null;
  return <HeroScene phases={phases} />;
}
