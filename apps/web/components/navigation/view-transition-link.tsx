"use client";

import * as React from "react";

import Link from "next/link";
import { useRouter } from "next/navigation";

type ViewTransitionDocument = Document & {
  startViewTransition?: (callback: () => void) => { finished: Promise<void> };
};

export type ViewTransitionLinkProps = Omit<React.ComponentProps<typeof Link>, "href"> & {
  href: string;
};

export function runViewTransition(callback: () => void) {
  const transitionDocument = document as ViewTransitionDocument;
  if (transitionDocument.startViewTransition) {
    transitionDocument.startViewTransition(() => {
      React.startTransition(callback);
    });
    return;
  }
  callback();
}

export function ViewTransitionLink({ href, onClick, target, ...props }: ViewTransitionLinkProps) {
  const router = useRouter();
  const isExternal = href.startsWith("http") || href.startsWith("mailto:") || href.startsWith("tel:");

  return (
    <Link
      href={href}
      target={target}
      onClick={(event) => {
        onClick?.(event);
        if (
          event.defaultPrevented ||
          isExternal ||
          target === "_blank" ||
          event.metaKey ||
          event.ctrlKey ||
          event.shiftKey ||
          event.altKey
        ) {
          return;
        }
        event.preventDefault();
        runViewTransition(() => router.push(href));
      }}
      {...props}
    />
  );
}
