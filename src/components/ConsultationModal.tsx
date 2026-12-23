import React from 'react';
import { ConsultationBooking } from './sections/ConsultationBooking';
import { ModalBackdrop } from './common/ModalBackdrop';
import { X } from 'lucide-react';

interface ConsultationModalProps {
  isOpen: boolean;
  onClose: () => void;
  prefilledService?: string;
  prefilledCity?: string;
}

export const ConsultationModal: React.FC<ConsultationModalProps> = ({
  isOpen,
  onClose,
  prefilledService,
  prefilledCity,
}) => {
  return (
    <ModalBackdrop
      isOpen={isOpen}
      onClose={onClose}
      zIndexClass="z-[80]"
      className="p-3 sm:p-5 bg-black/70 backdrop-blur-md animate-in fade-in duration-200"
      ariaLabel="Book a consultation"
    >
      <div className="relative w-full max-w-4xl max-h-[90dvh] overflow-y-auto overscroll-contain touch-pan-y cursor-auto rounded-3xl bg-[#F7F4EC] dark:bg-[#0E0F11] border border-[#E4DFD2] dark:border-[#26282E] shadow-2xl">
        {/* Sticky top bar keeps close button reachable while scrolling inside the form */}
        <div className="sticky top-0 z-20 flex justify-end px-4 pt-3 pb-1 pointer-events-none">
          <button
            type="button"
            onClick={onClose}
            className="pointer-events-auto p-2.5 rounded-full bg-[#EFECE3]/95 dark:bg-[#1A1C21]/95 border border-[#E4DFD2] dark:border-[#2E3138] text-[#4A4842] dark:text-[#C8C3B8] hover:text-[#0E0F11] dark:hover:text-white hover:bg-[#F6B042]/25 transition-colors shadow-sm cursor-pointer"
            aria-label="Close consultation modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-2 sm:px-4 pb-4 -mt-6">
          <ConsultationBooking
            prefilledService={prefilledService}
            prefilledCity={prefilledCity}
          />
        </div>
      </div>
    </ModalBackdrop>
  );
};

