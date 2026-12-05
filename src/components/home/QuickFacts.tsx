import React, { useState } from "react";
import {
  Navigation,
  MapPin,
  ExternalLink,
  Calendar,
  Clock,
  Church,
  Sparkles,
} from "lucide-react";
import { useSettings } from "../../contexts/SettingsContext";
import {
  Data,
  Ore17,
  CascinaRanverso,
  Martini,
  Dettagli,
} from "./GraficaElements";
import { SectionBanner } from "../common/SectionBanner";

export const QuickFacts: React.FC = () => {
  const { settings } = useSettings();
  const [navModalPlace, setNavModalPlace] = useState<{
    name: string;
    google: string;
    apple: string;
    waze: string;
  } | null>(null);

  const ceremonyNav =
    settings.locations.ceremony.googleMapsUrl ||
    settings.locations.ceremony.appleMapsUrl ||
    settings.locations.ceremony.wazeUrl
      ? {
          name: settings.locations.ceremony.name,
          google: settings.locations.ceremony.googleMapsUrl,
          apple: settings.locations.ceremony.appleMapsUrl,
          waze: settings.locations.ceremony.wazeUrl,
        }
      : undefined;

  const receptionNav =
    settings.locations.reception.googleMapsUrl ||
    settings.locations.reception.appleMapsUrl ||
    settings.locations.reception.wazeUrl
      ? {
          name: settings.locations.reception.name,
          google: settings.locations.reception.googleMapsUrl,
          apple: settings.locations.reception.appleMapsUrl,
          waze: settings.locations.reception.wazeUrl,
        }
      : undefined;

  return (
    <section id="dettagli" className="bg-white dark:bg-[#1b0a0e] border-y border-blush/20 dark:border-blush/15">
      <div className="pb-12 lg:pb-24 bg-[#fffcf7] dark:bg-[#1b0a0e]">
        {/* Banner testata con titolo grafico e sottotitolo */}
        <SectionBanner
          title={Dettagli}
          subtitle={
            <>
              Tutte le informazioni chiave
              <br />
              per raggiungere le sedi dell'evento.
            </>
          }
        />

        {/* 2. Timeline Card (Centered and enlarged for desktop) */}
        <div className="bg-avorio dark:bg-[#1b0a0e]">
          <div className="max-w-2xl mx-auto flex flex-col items-center text-center">
            <div className="w-full mt-4 space-y-8 lg:space-y-14 my-2">
              {/* Stop 1: La Data */}
              <div className=" relative flex flex-col items-center text-center">
                <span className="body uppercase tracking-widest text-bordeaux/70 dark:text-[#dfb0b0] font-bold block mb-1">
                  La data
                </span>
                <Data className="h-6 sm:h-8 lg:h-10 w-auto mx-auto" />
              </div>

              {/* Stop 2: Gli Orari */}
              <div className="flex flex-col items-center text-center">
                <span className="body uppercase tracking-widest text-bordeaux/70 dark:text-[#dfb0b0] font-bold block mb-1">
                  L'orario
                </span>
                <Ore17 className=" mb-2 h-6 sm:h-6 lg:h-8 w-auto mx-auto" />
                <p className="body text-bordeaux/75 dark:text-[#fbf5f4]/80 max-w-md">
                  {settings.event.ceremonyTime ||
                    "Arrivo gradito entro le 16:45"}
                </p>
              </div>

              {/* Stop 3: La Cerimonia */}
              <div className="flex flex-col items-center text-center">
                <span className="body uppercase tracking-widest text-bordeaux/70 dark:text-[#dfb0b0] font-bold block mb-1">
                  La cerimonia
                </span>
                <CascinaRanverso className="h-8 sm:h-9 lg:h-12 w-auto mx-auto" />
                <p className="body text-[#4a151d]/75 dark:text-[#fbf5f4]/80 mt-1 max-w-md">
                  {settings.locations.ceremony.address.includes(", ") ? (
                    <>
                      <span>
                        {settings.locations.ceremony.address.split(", ")[0]}
                      </span>
                      <span className="hidden sm:inline">, </span>
                      <br className="sm:hidden" />
                      <span>
                        {settings.locations.ceremony.address
                          .split(", ")
                          .slice(1)
                          .join(", ")}
                      </span>
                    </>
                  ) : (
                    settings.locations.ceremony.address
                  )}
                </p>
              </div>

              {/* Stop 4: La Festa / Il Ricevimento */}
              <div className="relative flex flex-col items-center text-center">
                <Martini className="absolute right-4 top-0 lg:-top-36 sm:-top-36 lg:-right-8 sm:-right-8 w-[20%] h-auto pointer-events-none" />

                <span className="body uppercase tracking-widest text-bordeaux/70 dark:text-[#dfb0b0] font-bold block mb-1">
                  La festa
                </span>
                <CascinaRanverso className="h-8 sm:h-9 lg:h-12 w-auto mx-auto" />
                <p className="body text-[#4a151d]/75 dark:text-[#fbf5f4]/80 mt-1 max-w-md">
                  {(() => {
                    const text =
                      settings.event.receptionTime ||
                      "A seguire, aperitivo, cena e festa nello stesso luogo";
                    const target = "cena";
                    const idx = text.indexOf(target);
                    if (idx !== -1) {
                      const before = text.slice(0, idx + target.length);
                      const after = text.slice(idx + target.length).trimStart();
                      return (
                        <>
                          <span>{before}</span>
                          <br className="sm:hidden" />
                          <span className="hidden sm:inline"> </span>
                          <span>{after}</span>
                        </>
                      );
                    }
                    return text;
                  })()}
                </p>
                {receptionNav && (
                  <button
                    onClick={() => setNavModalPlace(receptionNav)}
                    className="mt-3.5 inline-flex items-center gap-2 px-5 py-2 lg:px-6 lg:py-2.5 rounded-xl bg-white dark:bg-[#2c131a] hover:bg-[#e5edd8] dark:hover:bg-[#3b1923] border border-[#667b4e]/30 dark:border-[#9bb380]/40 text-[#4a151d] dark:text-[#fbf5f4] body font-semibold tracking-wide transition-all shadow-xs hover:shadow-sm"
                  >
                    <Navigation className="w-3.5 h-3.5 lg:w-4 lg:h-4 text-[#667b4e] dark:text-[#9bb380]" />
                    <span>Apri Navigatore</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {navModalPlace && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#4a151d]/60 dark:bg-black/70 backdrop-blur-sm animate-fade-in"
          onClick={() => setNavModalPlace(null)}
        >
          <div
            className="relative w-full max-w-sm bg-white dark:bg-[#2c131a] rounded-2xl p-6 shadow-wedding-lg border border-blush/40 dark:border-blush/25 text-center"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-12 h-12 rounded-full bg-[#e5edd8] dark:bg-[#3d4c31]/60 flex items-center justify-center mx-auto mb-3">
              <MapPin className="w-6 h-6 text-[#667b4e] dark:text-[#9bb380]" />
            </div>
            <h3 className="titolo font-semibold text-[#4a151d] dark:text-[#fbf5f4] mb-1">
              Naviga verso
            </h3>
            <p className="body text-[#4a151d]/80 dark:text-[#fbf5f4]/80 mb-5 font-medium">
              {navModalPlace.name}
            </p>

            <div className="flex flex-col gap-2.5">
              {[
                { url: navModalPlace.google, label: "Apri in Google Maps" },
                { url: navModalPlace.apple, label: "Apri in Apple Maps" },
                { url: navModalPlace.waze, label: "Apri in Waze" },
              ]
                .filter((o) => o.url)
                .map((o) => (
                  <a
                    key={o.label}
                    href={o.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-3 px-4 rounded-2xl bg-cream dark:bg-[#1f0c11] hover:bg-[#e5edd8] dark:hover:bg-[#3b1923] border border-blush/30 dark:border-blush/25 text-[#4a151d] dark:text-[#fbf5f4] body font-semibold flex items-center justify-between transition-colors"
                  >
                    <span>{o.label}</span>
                    <ExternalLink className="w-4 h-4 text-[#4a151d]/60 dark:text-[#fbf5f4]/60" />
                  </a>
                ))}
            </div>

            <button
              onClick={() => setNavModalPlace(null)}
              className="mt-5 body text-[#4a151d]/60 dark:text-[#fbf5f4]/70 hover:text-[#4a151d] dark:hover:text-[#fbf5f4] underline transition-colors"
            >
              Chiudi
            </button>
          </div>
        </div>
      )}
    </section>
  );
};
