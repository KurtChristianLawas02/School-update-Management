import React, { useEffect } from "react";
import { X } from "lucide-react";

const Modal = ({ isOpen, onClose, title, children, size = "md" }) => {
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === "Escape") {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener("keydown", handleEscape);
      document.body.style.overflow = "hidden";
    }

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "unset";
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const sizeClasses = {
    sm: "max-w-md",
    md: "max-w-2xl",
    lg: "max-w-4xl",
    xl: "max-w-5xl",
    "2xl": "max-w-6xl",
  };

  const maxW = sizeClasses[size] ?? sizeClasses.md;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center p-0 sm:p-4 bg-black/50 overflow-y-auto overscroll-contain">
      <div
        role="dialog"
        aria-modal="true"
        className={`bg-white rounded-t-xl sm:rounded-lg shadow-xl w-full max-h-[min(92dvh,100vh)] sm:max-h-[90vh] flex flex-col min-h-0 ${maxW} my-auto`}
      >
        <div className="p-4 sm:p-6 border-b flex items-start sm:items-center justify-between gap-3 sticky top-0 bg-white z-10 shrink-0">
          <h3 className="text-lg sm:text-xl font-semibold pr-2 leading-tight">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors shrink-0 min-h-[44px] min-w-[44px] flex items-center justify-center"
            aria-label="Close modal"
          >
            <X size={20} />
          </button>
        </div>
        <div className="p-4 sm:p-6 overflow-y-auto min-h-0 flex-1">{children}</div>
      </div>
    </div>
  );
};

export default Modal;

