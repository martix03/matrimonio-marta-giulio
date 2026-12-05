import React from "react";
import { Heart, ArrowUp } from "lucide-react";
import { useSettings } from "../contexts/SettingsContext";
import martaGiulioTitle from "../assets/marta-giulio-title.svg";
import { CarloFace } from "./home/GraficaElements";

export const Footer: React.FC = () => {
  const { settings } = useSettings();
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="py-14 bg-[#fbf5f4] dark:bg-[#230e14] border-t border-blush/30 dark:border-blush/20 text-center relative overflow-hidden">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 relative z-10">
        {/* Carlo Face Icon */}
        <div className="mb-3">
          <div className="w-12 h-12 rounded-full bg-[#fde7e2] p-1 border border-[#dfb0b0]/60 mx-auto flex items-center justify-center shadow-xs">
            <CarloFace className="w-full h-full object-contain" />
          </div>
        </div>

        {/* Official Calligraphy Title */}
        <div className="mb-2">
          <img
            src={martaGiulioTitle}
            alt="Marta &amp; Giulio"
            className="h-12 sm:h-14 mx-auto object-contain select-none mix-blend-multiply dark:mix-blend-normal svg-calligraphy-adaptive"
          />
        </div>

        <p className="body uppercase tracking-widest text-[#4a151d]/70 dark:text-[#dfb0b0] mb-4 font-semibold">
          29 Maggio 2027 · Cascina Ranverso
        </p>

        <p className="body text-[#4a151d]/80 dark:text-[#fbf5f4]/85 flex items-center justify-center gap-1.5 font-medium">
          <span>Non vediamo l'ora di festeggiare con voi</span>
          <Heart className="w-3.5 h-3.5 text-[#8a1e32] dark:text-[#de868a] fill-[#8a1e32] dark:fill-[#de868a]" />
        </p>

        {/* Scroll To Top button */}
        <button
          onClick={scrollToTop}
          className="mt-8 p-3 rounded-2xl bg-paper dark:bg-[#2c131a] border border-blush/40 dark:border-blush/25 text-burgundy/60 dark:text-[#fbf5f4]/70 hover:text-burgundy dark:hover:text-[#fbf5f4] hover:bg-blush-soft dark:hover:bg-[#3b1923] transition-all shadow-sm mx-auto flex items-center justify-center"
          aria-label="Torna in cima"
          title="Torna in cima"
        >
          <ArrowUp className="w-4 h-4" />
        </button>
      </div>
    </footer>
  );
};
