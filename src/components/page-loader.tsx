"use client";

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { usePageTransition } from '@/context/page-transition-context';
import { Loader2 } from 'lucide-react';

export function PageLoader() {
  const { isTransitioning, setTransitioning } = usePageTransition();
  const pathname = usePathname();

  useEffect(() => {
    // Hide the loader when the route change is complete
    setTransitioning(false);
  }, [pathname, setTransitioning]);

  if (!isTransitioning) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-background/80 backdrop-blur-sm">
      <Loader2 className="h-10 w-10 animate-spin text-primary" />
    </div>
  );
}
