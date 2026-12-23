import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

// Tracks stacked open modals so Escape closes only the topmost overlay
// and body scroll lock is restored strictly after the last modal closes.
const modalStack: Array<{ close: () => void }> = [];
let savedOverflowState: {
  docOverflow: string;
  docOverscroll: string;
  bodyOverflow: string;
  bodyOverscroll: string;
  bodyPaddingRight: string;
} | null = null;

interface ModalBackdropProps {
  isOpen: boolean;
  onClose: () => void;
  zIndexClass?: string;
  className?: string;
  ariaLabel?: string;
  children: React.ReactNode;
}

export const ModalBackdrop: React.FC<ModalBackdropProps> = ({
  isOpen,
  onClose,
  zIndexClass = 'z-[80]',
  className = 'p-4 bg-black/70 backdrop-blur-md',
  ariaLabel,
  children,
}) => {
  const overlayRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const pointerDownOnBackdropRef = useRef(false);

  useEffect(() => {
    if (!isOpen) return;

    const entry = { close: () => onCloseRef.current() };
    modalStack.push(entry);

    if (modalStack.length === 1) {
      const docEl = document.documentElement;
      const body = document.body;
      savedOverflowState = {
        docOverflow: docEl.style.overflow,
        docOverscroll: docEl.style.overscrollBehavior,
        bodyOverflow: body.style.overflow,
        bodyOverscroll: body.style.overscrollBehavior,
        bodyPaddingRight: body.style.paddingRight,
      };
      const scrollbarWidth = window.innerWidth - docEl.clientWidth;
      docEl.style.overflow = 'hidden';
      docEl.style.overscrollBehavior = 'none';
      body.style.overflow = 'hidden';
      body.style.overscrollBehavior = 'none';
      if (scrollbarWidth > 0) {
        body.style.paddingRight = `${scrollbarWidth}px`;
      }
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && modalStack[modalStack.length - 1] === entry) {
        entry.close();
      }
    };

    const preventBackdropScroll = (e: WheelEvent | TouchEvent) => {
      if (modalStack[modalStack.length - 1] !== entry) return;
      const overlayEl = overlayRef.current;
      if (!overlayEl) return;
      if (e.target === overlayEl) {
        e.preventDefault();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('wheel', preventBackdropScroll, { passive: false });
    document.addEventListener('touchmove', preventBackdropScroll, { passive: false });

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('wheel', preventBackdropScroll);
      document.removeEventListener('touchmove', preventBackdropScroll);

      const idx = modalStack.indexOf(entry);
      if (idx !== -1) {
        modalStack.splice(idx, 1);
      }

      if (modalStack.length === 0 && savedOverflowState) {
        const docEl = document.documentElement;
        const body = document.body;
        docEl.style.overflow = savedOverflowState.docOverflow;
        docEl.style.overscrollBehavior = savedOverflowState.docOverscroll;
        body.style.overflow = savedOverflowState.bodyOverflow;
        body.style.overscrollBehavior = savedOverflowState.bodyOverscroll;
        body.style.paddingRight = savedOverflowState.bodyPaddingRight;
        savedOverflowState = null;
      }
    };
  }, [isOpen]);

  if (!isOpen || typeof document === 'undefined') return null;

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    pointerDownOnBackdropRef.current = e.target === overlayRef.current;
  };

  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === overlayRef.current && pointerDownOnBackdropRef.current) {
      onCloseRef.current();
    }
    pointerDownOnBackdropRef.current = false;
  };

  return createPortal(
    <div
      ref={overlayRef}
      role="dialog"
      aria-modal="true"
      aria-label={ariaLabel}
      onPointerDown={handlePointerDown}
      onClick={handleClick}
      className={`fixed inset-0 ${zIndexClass} flex items-center justify-center overscroll-none cursor-pointer ${className}`}
    >
      {children}
    </div>,
    document.body
  );
};
