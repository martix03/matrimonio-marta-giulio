import React, { useState, useEffect } from "react";
import { X, UserSearch, Check } from "lucide-react";

interface MagicLinkModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginCode: (code: string) => Promise<boolean>;
  onLoginName: (firstName: string, lastName: string) => Promise<boolean>;
  currentFamily?: string;
  error?: string | null;
  clearError?: () => void;
}

export const MagicLinkModal: React.FC<MagicLinkModalProps> = ({
  isOpen,
  onClose,
  onLoginCode,
  onLoginName,
  currentFamily,
  error,
  clearError,
}) => {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
      setSuccessMessage(null);
      if (clearError) clearError();
    } else {
      document.body.style.overflow = "";
      setFirstName("");
      setLastName("");
      if (clearError) clearError();
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleNameSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanFirst = firstName.trim().replace(/\s+/g, " ");
    const cleanLast = lastName.trim().replace(/\s+/g, " ");
    if (!cleanFirst || !cleanLast) return;
    setIsSubmitting(true);
    setSuccessMessage(null);
    const success = await onLoginName(cleanFirst, cleanLast);
    setIsSubmitting(false);
    if (success) {
      setSuccessMessage("Invito trovato!");
      setTimeout(() => {
        onClose();
        setSuccessMessage(null);
        setTimeout(() => {
          const banner = document.getElementById("banner-benvenuto");
          if (banner) {
            banner.scrollIntoView({ behavior: "smooth", block: "start" });
          }
        }, 120);
      }, 750);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-burgundy/60 dark:bg-black/75 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-md bg-paper dark:bg-[#2c131a] rounded-4xl shadow-wedding-lg p-6 sm:p-8 border border-blush/30 dark:border-blush/25 text-bordeaux dark:text-[#fbf5f4]">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-2xl text-bordeaux/60 dark:text-[#fbf5f4]/60 hover:text-bordeaux dark:hover:text-[#fbf5f4] hover:bg-cream dark:hover:bg-[#3b1923] transition-colors"
          aria-label="Chiudi"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-full bg-blush-soft dark:bg-[#3d101b] text-bordeaux dark:text-[#dfb0b0] flex items-center justify-center mx-auto mb-3">
            <UserSearch className="w-6 h-6 text-bordeaux dark:text-[#dfb0b0]" />
          </div>
          <h2 className="titolo font-semibold text-bordeaux dark:text-[#fbf5f4]">
            {currentFamily ? "Il tuo Invito Personale" : "Accedi al tuo Invito"}
          </h2>
          <p className="sottotitolo text-bordeaux/70 dark:text-[#fbf5f4]/75 mt-1">
            {currentFamily
              ? `Attualmente connesso come: ${currentFamily}`
              : "Inserisci il tuo nome e cognome per trovare il tuo invito."}
          </p>
        </div>

        {/* Feedback Messages */}
        {error && (
          <div className="mb-4 p-3 bg-red-50 dark:bg-red-950/60 text-red-700 dark:text-red-200 body rounded-xl border border-red-200 dark:border-red-800/60">
            {error}
          </div>
        )}
        {successMessage && (
          <div className="mb-4 p-3 bg-blush-soft dark:bg-[#3d4c31]/50 text-bordeaux dark:text-[#fbf5f4] body rounded-xl border border-blush/40 dark:border-[#9bb380]/40 flex items-center gap-2">
            <Check className="w-4 h-4 text-bordeaux dark:text-[#9bb380]" strokeWidth={2.5} />
            {successMessage}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleNameSubmit} className="flex flex-col">
          <div className="mb-3.5">
            <label className="block body font-semibold uppercase tracking-wider text-bordeaux/80 dark:text-[#dfb0b0] mb-1">
              Nome
            </label>
            <input
              type="text"
              value={firstName}
              onChange={(e) => {
                setFirstName(e.target.value);
                if (error && clearError) clearError();
              }}
              placeholder="es. Marco"
              className="w-full px-4 py-2.5 rounded-2xl bg-white dark:bg-[#1f0c11] border border-blush/60 dark:border-blush/30 focus:border-burgundy dark:focus:border-[#de868a] focus:ring-2 focus:ring-burgundy/10 sottotitolo text-bordeaux dark:text-[#fbf5f4] placeholder:text-bordeaux/40 dark:placeholder:text-[#fbf5f4]/40 outline-none transition-all"
            />
          </div>
          <div>
            <label className="block body font-semibold uppercase tracking-wider text-bordeaux/80 dark:text-[#dfb0b0] mb-1">
              Cognome
            </label>
            <input
              type="text"
              value={lastName}
              onChange={(e) => {
                setLastName(e.target.value);
                if (error && clearError) clearError();
              }}
              placeholder="es. Rossi"
              className="w-full px-4 py-2.5 rounded-2xl bg-white dark:bg-[#1f0c11] border border-blush/60 dark:border-blush/30 focus:border-burgundy dark:focus:border-[#de868a] focus:ring-2 focus:ring-burgundy/10 sottotitolo text-bordeaux dark:text-[#fbf5f4] placeholder:text-bordeaux/40 dark:placeholder:text-[#fbf5f4]/40 outline-none transition-all"
            />
          </div>
          <button
            type="submit"
            disabled={isSubmitting || !firstName.trim() || !lastName.trim()}
            className="btn-primary w-full mt-6 lg:mt-8 sm:mt-8 py-3 body sottotitolo cursor-pointer"
          >
            {isSubmitting ? "Ricerca in corso..." : "Trova il mio Invito"}
          </button>
        </form>
      </div>
    </div>
  );
};
