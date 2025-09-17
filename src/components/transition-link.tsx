"use client";

import Link, { LinkProps } from 'next/link';
import { usePageTransition } from '@/context/page-transition-context';
import { ReactNode } from 'react';

interface TransitionLinkProps extends LinkProps {
  children: ReactNode;
  className?: string;
}

export function TransitionLink({ children, href, ...props }: TransitionLinkProps) {
  const { setTransitioning } = usePageTransition();

  const handleClick = () => {
    setTransitioning(true);
  };

  return (
    <Link href={href} onClick={handleClick} {...props}>
      {children}
    </Link>
  );
}
