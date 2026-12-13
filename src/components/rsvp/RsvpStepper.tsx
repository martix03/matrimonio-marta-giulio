import React, { useState, useEffect, useRef } from "react";
import confetti from "canvas-confetti";
import {
  CheckCircle2,
  XCircle,
  Users,
  Utensils,
  Music,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  Bus,
  Check,
  AlertCircle,
  Edit2,
  X,
} from "lucide-react";
import { Cluster, Guest, DietaryTag } from "../../types";
import { weddingApi } from "../../services/supabase";
import { useSettings } from "../../contexts/SettingsContext";
import { Rsvp, Aprile15, CarloFace } from "../home/GraficaElements";
import rombiBg from "../../assets/rombi.svg";

interface RsvpStepperProps {
  cluster: Cluster | null;
  onOpenAuth: () => void;
  onRsvpCompleted?: () => void;
}

const DIETARY_OPTIONS: { id: DietaryTag; label: string }[] = [
  { id: "none", label: "Nessuna intolleranza" },
  { id: "gluten_free", label: "Senza Glutine (Celiachia)" },
  { id: "lactose_free", label: "Senza Lattosio" },
  { id: "vegetarian", label: "Vegetariano" },
  { id: "vegan", label: "Vegano" },
  { id: "no_nuts", label: "Senza Frutta a Guscio" },
  { id: "no_shellfish", label: "No Crostacei / Frutti di mare" },
];

export const RsvpStepper: React.FC<RsvpStepperProps> = ({
  cluster,
  onOpenAuth,
  onRsvpCompleted,
}) => {
  const { settings } = useSettings();
  const [step, setStep] = useState<number>(1);
  const [declineMessage, setDeclineMessage] = useState<string>("");
  const [guestForms, setGuestForms] = useState<Guest[]>(() =>
    cluster?.guests ? JSON.parse(JSON.stringify(cluster.guests)) : [],
  );
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [savedSuccess, setSavedSuccess] = useState<boolean>(false);
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const guests = cluster?.guests || [];

  const welcomeGreeting = (() => {
    if (!cluster) return "Benvenuti";
    const familyName = cluster.family_name || "";
    const isFamily = familyName.toLowerCase().includes("famiglia");
    if (isFamily) return "Benvenuta";
    if (guests.length >= 2) return "Benvenuti";
    const singleGuest = guests[0];
    if (singleGuest?.gender) {
      return singleGuest.gender === "F" ? "Benvenuta" : "Benvenuto";
    }
    const firstName =
      (singleGuest?.first_name || familyName)
        .trim()
        .toLowerCase()
        .split(" ")[0] || "";
    const maleNamesEndingInA = ["andrea", "luca", "mattia", "elia", "nicola"];
    if (firstName.endsWith("a") && !maleNamesEndingInA.includes(firstName)) {
      return "Benvenuta";
    }
    return "Benvenuto";
  })();

  const centerRsvpCard = () => {
    requestAnimationFrame(() => {
      cardRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  };

  // Sync cluster guests into local form state
  useEffect(() => {
    if (cluster?.guests) {
      setGuestForms(JSON.parse(JSON.stringify(cluster.guests)));
      setIsEditing(false);
      setSavedSuccess(false);
    }
  }, [cluster]);

  const updateGuest = (guestId: string, updates: Partial<Guest>) => {
    setGuestForms((prev) =>
      prev.map((g) => (g.id === guestId ? { ...g, ...updates } : g)),
    );
  };

  const handleAttendanceChange = (guestId: string, attending: boolean) => {
    const currentGuest = guestForms.find((g) => g.id === guestId);
    if (!currentGuest || currentGuest.is_attending === attending) return;

    const updatedGuest: Guest = { ...currentGuest, is_attending: attending };
    setGuestForms((prev) =>
      prev.map((g) => (g.id === guestId ? updatedGuest : g)),
    );

    if (cluster) {
      void weddingApi.saveRsvp(cluster.id, [updatedGuest]);
    }
  };

  const setAllAttendance = (attending: boolean) => {
    setGuestForms((prev) =>
      prev.map((g) => ({
        ...g,
        is_attending: attending,
      })),
    );
  };

  const toggleDietaryTag = (guestId: string, tag: DietaryTag) => {
    setGuestForms((prev) =>
      prev.map((g) => {
        if (g.id !== guestId) return g;
        const currentTags = g.dietary_tags || [];

        if (tag === "none") {
          const isSelected = currentTags.includes("none");
          // If toggling 'none', clear all other specific tags
          return { ...g, dietary_tags: isSelected ? [] : ["none"] };
        } else {
          // If selecting a specific intolerance, remove 'none'
          const withoutNone = currentTags.filter((t) => t !== "none");
          const exists = withoutNone.includes(tag);
          const updated = exists
            ? withoutNone.filter((t) => t !== tag)
            : [...withoutNone, tag];
          return { ...g, dietary_tags: updated };
        }
      }),
    );
  };

  const clusterGuests = cluster?.guests || [];
  const attendingGuests = guestForms.filter((g) => g.is_attending === true);
  const declinedGuests = guestForms.filter((g) => g.is_attending === false);
  const unconfirmedGuests = guestForms.filter((g) => g.is_attending === null);
  const allAnswered =
    guestForms.length > 0 && guestForms.every((g) => g.is_attending !== null);
  const allDeclined =
    guestForms.length > 0 && guestForms.every((g) => g.is_attending === false);
  const hasAttending = attendingGuests.length > 0;
  const isSingleGuest = guestForms.length === 1;
  const hasAlreadyResponded =
    clusterGuests.length > 0 &&
    clusterGuests.some((g) => g.is_attending !== null);
  const showRecap = (hasAlreadyResponded && !isEditing) || savedSuccess;

  const triggerCelebration = () => {
    try {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ["#51101d", "#d7b8af", "#c59d5f", "#ffffff"],
      });
    } catch (e) {
      console.warn("Confetti error", e);
    }
  };

  const handleNextStep = async (nextStep: number) => {
    if (!cluster) {
      setStep(nextStep);
      centerRsvpCard();
      return;
    }
    setIsSaving(true);
    await weddingApi.saveRsvp(cluster.id, guestForms);
    setIsSaving(false);
    setStep(nextStep);
    centerRsvpCard();
  };

  const handlePrevStep = (prevStep: number) => {
    setStep(prevStep);
    centerRsvpCard();
  };

  const handleSaveRsvp = async () => {
    if (!cluster) return;
    setIsSaving(true);

    let finalGuests = [...guestForms];
    if (declineMessage && allDeclined) {
      finalGuests = finalGuests.map((g) => ({
        ...g,
        dietary_notes: g.dietary_notes
          ? `${g.dietary_notes} | Messaggio: ${declineMessage}`
          : `Messaggio: ${declineMessage}`,
      }));
    }

    const ok = await weddingApi.saveRsvp(cluster.id, finalGuests);
    setIsSaving(false);
    if (ok) {
      setSavedSuccess(true);
      setIsEditing(false);
      if (hasAttending) {
        triggerCelebration();
      }
      if (onRsvpCompleted) onRsvpCompleted();
    }
  };

  if (!cluster) {
    return (
      <section id="rsvp" className="relative bg-[#fbf5f4] overflow-hidden">
        {/* Sfondo rombi dietro a RsvpStepper */}
        <div
          className="absolute -inset-8 pointer-events-none z-0 bg-cover bg-no-repeat opacity-70 rsvp-bg-rombi"
          style={{
            backgroundImage: `url(${rombiBg})`,
          }}
        />

        <div className="relative z-10 text-left lg:text-center">
          <div className="relative overflow-hidden text-white pl-8 pr-8 pt-16 lg:pt-32 pb-16 lg:pb-32">
            {/* Organic soft pink blob at top right */}

            <div className="flex flex-col items-start lg:items-center mt-6">
              <Rsvp className="h-16 lg:h-20 w-auto mb-2" />
              <p className="body text-[#4a151d]/75 max-w-md mb-8 text-left lg:text-center">
                Per confermare la partecipazione per te e per i componenti del
                tuo nucleo familiare, accedi inserendo il tuo nome e cognome.{" "}
                <br />
                <br />
                <strong className="font-semibold text-[#4a151d] block">
                  Vi chiediamo gentilmente di confermare entro il
                </strong>
                <Aprile15 className="w-20 pt-2 block mx-0 lg:mx-auto" />
              </p>
              <button
                onClick={onOpenAuth}
                className="btn-primary px-8 py-3.5 body uppercase tracking-wider"
              >
                Accedi al tuo Invito
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="rsvp" className="relative bg-[#fbf5f4] overflow-hidden">
      {/* Sfondo rombi dietro a RsvpStepper */}
      <div
        className="absolute -inset-8 pointer-events-none z-0 bg-cover bg-no-repeat opacity-70 rsvp-bg-rombi"
        style={{
          backgroundImage: `url(${rombiBg})`,
        }}
      />

      {/* 1. Deep Burgundy Banner from grafica.svg */}
      <div className="relative z-10 overflow-hidden text-white pl-8 pr-8 pt-8 pb-10">
        <div className="flex flex-col items-start lg:items-center mt-6">
          <Rsvp className="h-16 lg:h-20 w-auto mb-2" />

          <p className="body text-bordeaux text-left lg:text-center">
            {welcomeGreeting},{" "}
            <strong className="font-bold">{cluster.family_name}</strong>! ·{" "}
            {clusterGuests.length}{" "}
            {clusterGuests.length === 1 ? "ospite" : "ospiti"}
          </p>
          {!showRecap && (
            <p className="body font-semibold text-bordeaux mt-2 text-left lg:text-center">
              <span className="block">
                {isSingleGuest ? "Ti" : "Vi"} chiediamo gentilmente di
                confermare entro il
              </span>
              <Aprile15 className="w-20 pt-2 block mx-0 lg:mx-auto" />
            </p>
          )}
        </div>
      </div>

      <div
        ref={cardRef}
        className="max-w-3xl mx-auto px-4 sm:px-6 relative z-10"
      >
        {/* Stepper Progress Indicator */}
        {!showRecap && (
          <div className="mb-8 max-w-lg mx-auto px-2">
            <div className="relative grid grid-cols-4 w-full">
              {/* Wave track connecting from Circle 1 to Circle 4 */}
              <div className="absolute left-[12.5%] right-[12.5%] top-5 -translate-y-1/2 h-6 pointer-events-none z-0">
                {/* Inactive background wave track */}
                <svg
                  viewBox="0 0 300 24"
                  fill="none"
                  preserveAspectRatio="none"
                  className="w-full h-full"
                  aria-hidden="true"
                >
                  <path
                    d="M 0 12 C 12.5 6, 37.5 6, 50 12 C 62.5 18, 87.5 18, 100 12 C 112.5 6, 137.5 6, 150 12 C 162.5 18, 187.5 18, 200 12 C 212.5 6, 237.5 6, 250 12 C 262.5 18, 287.5 18, 300 12"
                    stroke="#667b4e"
                    strokeOpacity="0.5"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>

                {/* Active filled wave track */}
                <svg
                  viewBox="0 0 300 24"
                  fill="none"
                  preserveAspectRatio="none"
                  className="absolute inset-0 w-full h-full transition-all duration-500 ease-in-out"
                  style={{
                    clipPath: `inset(0 ${100 - ((Math.min(step, 4) - 1) / 3) * 100}% 0 0)`,
                    WebkitClipPath: `inset(0 ${100 - ((Math.min(step, 4) - 1) / 3) * 100}% 0 0)`,
                  }}
                  aria-hidden="true"
                >
                  <path
                    d="M 0 12 C 12.5 6, 37.5 6, 50 12 C 62.5 18, 87.5 18, 100 12 C 112.5 6, 137.5 6, 150 12 C 162.5 18, 187.5 18, 200 12 C 212.5 6, 237.5 6, 250 12 C 262.5 18, 287.5 18, 300 12"
                    stroke="#4a151d"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                </svg>
              </div>

              {[
                { num: 1, label: "Presenze" },
                { num: 2, label: "Menu & Dettagli" },
                { num: 3, label: "DJ Set" },
                { num: 4, label: "Riepilogo" },
              ].map((s) => {
                const isActive = step === s.num;
                const isPassed = step > s.num;
                return (
                  <div
                    key={s.num}
                    className="relative z-10 flex flex-col items-center justify-start select-none"
                    aria-current={isActive ? "step" : undefined}
                    aria-label={`Step ${s.num}: ${s.label}`}
                  >
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold body transition-all shadow-sm ${
                        isPassed
                          ? "bg-burgundy text-paper"
                          : isActive
                            ? "bg-blush text-burgundy ring-blush/30"
                            : "bg-paper text-burgundy/60 border border-blush/40"
                      }`}
                    >
                      {isPassed ? (
                        <Check className="w-4 h-4 text-paper" />
                      ) : (
                        s.num
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Main Card */}
        <div className="relative p-6 mb-16 rounded-4xl bg-[#fffcf7] border-blush/30 overflow-hidden">
          <div className="relative z-10">
            {savedSuccess ? (
              /* Success Completion Screen */
              <div className="text-center py-6 animate-fade-in relative">
                <div className="w-16 h-16 rounded-full bg-blush-soft text-burgundy flex items-center justify-center mx-auto mb-4 border border-blush/40 shadow-sm">
                  <CarloFace className="w-8 h-8 object-contain" />
                </div>
                <p className="titolo font-semibold text-burgundy mb-2">
                  Grazie,{" "}
                  <strong className="font-bold">{cluster.family_name}</strong>!
                </p>
                <p className="body text-burgundy/80 max-w-md mx-auto mb-6">
                  {isSingleGuest
                    ? "Le tue risposte sono state salvate con successo."
                    : "Le vostre risposte sono state salvate con successo."}
                  {hasAttending ? (
                    <span className="block mt-2 font-medium text-burgundy">
                      Siamo felicissimi di {isSingleGuest ? "averti" : "avervi"}{" "}
                      con noi a Cascina Ranverso il 29 Maggio 2027!
                    </span>
                  ) : (
                    <span className="block mt-2">
                      {isSingleGuest
                        ? "Ci mancherai ma ti porteremo comunque nel cuore!"
                        : "Ci mancherete ma vi porteremo comunque nel cuore!"}
                    </span>
                  )}
                </p>
                <div className="pt-2">
                  <button
                    onClick={() => {
                      setSavedSuccess(false);
                      setIsEditing(true);
                      setStep(1);
                    }}
                    className="btn-secondary relative z-10"
                  >
                    Modifica risposte
                  </button>
                </div>
              </div>
            ) : hasAlreadyResponded && !isEditing ? (
              /* Already Responded Card */
              <div className="text-center py-6 animate-fade-in relative">
                <CarloFace className="w-20 h-20 rounded-full p-2 bg-[#FFF] text-burgundy flex items-center justify-center mx-auto mb-4 border border-blush/40 shadow-sm" />
                <h3 className="titolo font-semibold text-bordeaux mb-2">
                  {isSingleGuest
                    ? "Hai risposto all'invito!"
                    : "Avete risposto all'invito!"}
                </h3>
                <p className="body text-bordeaux/80 max-w-md mx-auto mb-6 leading-relaxed">
                  {hasAttending ? (
                    isSingleGuest ? (
                      <span>
                        La tua presenza è confermata. Non vediamo l'ora di
                        festeggiare insieme a Cascina Ranverso!
                      </span>
                    ) : (
                      <span>
                        Avete confermato la presenza per{" "}
                        <strong className="text-bordeaux">
                          {attendingGuests.length}{" "}
                          {attendingGuests.length === 1 ? "persona" : "persone"}
                        </strong>{" "}
                        su {guestForms.length}. Non vediamo l'ora di festeggiare
                        insieme!
                      </span>
                    )
                  ) : (
                    <span>
                      {isSingleGuest
                        ? "Hai indicato che non potrai esserci. Ci mancherai ma ti porteremo comunque nel cuore!"
                        : "Avete indicato che non potrete esserci. Ci mancherete ma vi porteremo comunque nel cuore!"}
                    </span>
                  )}
                </p>

                {/* Guest status recap chips */}
                <div className="flex flex-wrap justify-center gap-2 mb-8 max-w-md mx-auto">
                  {guestForms.map((g) => (
                    <span
                      key={g.id}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl body font-medium border shadow-xs ${
                        g.is_attending
                          ? "bg-blush-soft text-burgundy border-blush/40"
                          : "bg-cream text-burgundy/60 border-blush/20"
                      }`}
                    >
                      {g.is_attending ? (
                        <Check
                          className="w-3.5 h-3.5 text-burgundy"
                          strokeWidth={2.5}
                        />
                      ) : (
                        <X className="w-3.5 h-3.5 text-burgundy/50" />
                      )}
                      <span className="body">
                        {g.first_name} {g.last_name}
                      </span>
                      <span className="body opacity-75 italic">
                        {g.is_attending ? "(Presente)" : "(Assente)"}
                      </span>
                    </span>
                  ))}
                </div>

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setIsEditing(true);
                      setStep(1);
                    }}
                    className="btn-primary px-8 py-3 body uppercase tracking-wider relative z-10"
                  >
                    <span>Modifica le risposte</span>
                  </button>
                </div>
                {/*<StepperOnde className="absolute -bottom-8 -left-10 lg:-bottom-10 lg:-left-10 w-36 sm:w-44 pointer-events-none z-0 opacity-80" />*/}
              </div>
            ) : (
              <>
                {/* If isEditing is active, offer a cancel link back to already responded recap */}

                {/* STEP 1: Individual Member Attendance */}
                {step === 1 && (
                  <div className="animate-fade-in">
                    <h3 className="titolo font-semibold text-bordeaux">
                      Presenza
                    </h3>

                    {/* Individual Guest Cards */}
                    <div>
                      {guestForms.map((guest, idx) => {
                        const isAttending = guest.is_attending === true;
                        const isDeclined = guest.is_attending === false;

                        return (
                          <div
                            key={guest.id}
                            className={`pb-4 pt-4 rounded-2xl transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 `}
                          >
                            <div className="flex items-center gap-3">
                              <div>
                                <span className="sottotitolo font-semibold text-bordeaux block leading-tight">
                                  {guest.first_name} {guest.last_name}
                                </span>
                                <span className="body text-bordeaux/60 font-medium">
                                  {guest.is_child ? "Bambino" : "Adulto"}
                                </span>
                              </div>
                            </div>

                            {/* Attendance Options for this Member */}
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() =>
                                  handleAttendanceChange(guest.id, true)
                                }
                                className={`flex-1 sm:flex-initial px-4 py-2 rounded-xl body font-semibold flex items-center justify-center gap-1.5 transition-all ${
                                  isAttending
                                    ? "bg-burgundy text-paper shadow-sm"
                                    : "bg-paper text-bordeaux/80 border border-blush/40 hover:border-burgundy"
                                }`}
                              >
                                <CheckCircle2 className="w-4 h-4 text-blush" />
                                <span>Presente</span>
                              </button>

                              <button
                                type="button"
                                onClick={() =>
                                  handleAttendanceChange(guest.id, false)
                                }
                                className={`flex-1 sm:flex-initial px-4 py-2 rounded-xl body font-semibold flex items-center justify-center gap-1.5 transition-all ${
                                  isDeclined
                                    ? "bg-burgundy text-paper shadow-sm"
                                    : "bg-paper text-bordeaux/80 border border-blush/40 hover:border-burgundy"
                                }`}
                              >
                                <XCircle className="w-4 h-4 text-blush" />
                                <span>Non presente</span>
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Summary Status of Selections */}
                    <div className="body flex items-center justify-between px-2 pt-1 font-medium text-bordeaux">
                      <span>
                        Presenti:{" "}
                        <strong className="text-bordeaux font-semibold">
                          {attendingGuests.length}
                        </strong>{" "}
                        · Assenti:{" "}
                        <strong className="text-bordeaux font-semibold">
                          {declinedGuests.length}
                        </strong>
                      </span>
                      {unconfirmedGuests.length > 0 && (
                        <span className="text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200 body">
                          {unconfirmedGuests.length} da confermare
                        </span>
                      )}
                    </div>

                    {/* Case A: Everyone Declines */}
                    {allDeclined && (
                      <div className="mt-4 space-y-3 animate-fade-in">
                        <div className="pt-6 flex justify-end relative">
                          {/*<StepperOnde className="absolute -bottom-8 -left-10 lg:-left-15 w-36 sm:w-44 pointer-events-none z-0 opacity-80" />*/}
                          <button
                            onClick={handleSaveRsvp}
                            disabled={isSaving}
                            className="btn-primary relative z-10"
                          >
                            {isSaving
                              ? "Salvataggio in corso..."
                              : "Invia Risposta"}
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Case B: At least one person attending */}
                    {hasAttending && (
                      <div className="pt-6 flex justify-end relative">
                        {/*<StepperOnde className="absolute -bottom-8 -left-10 lg:-left-10 w-36 sm:w-44 pointer-events-none z-0 opacity-80" />*/}
                        <button
                          onClick={() => handleNextStep(2)}
                          disabled={!allAnswered || isSaving}
                          className="btn-primary relative z-10"
                        >
                          <span>
                            {isSaving ? "Salvataggio..." : "Continua"}
                          </span>
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* STEP 2: Menu & Dietary Details (ONLY FOR ATTENDING GUESTS) */}
                {step === 2 && (
                  <div className="relative z-10 space-y-4 animate-fade-in">
                    <div className="flex items-center justify-between">
                      <h3 className="titolo font-semibold text-bordeaux">
                        Esigenze Alimentari
                      </h3>
                    </div>

                    <div className="space-y-6">
                      {attendingGuests.map((guest, idx) => (
                        <div key={guest.id} className="space-y-4">
                          {/* Guest Header */}
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="sottotitolo font-semibold text-bordeaux">
                              {guest.first_name} {guest.last_name}
                            </span>
                          </div>

                          {/* Dietary Tags */}
                          <div>
                            <div className="flex flex-wrap gap-1.5">
                              {DIETARY_OPTIONS.map((opt) => {
                                const selected = (
                                  guest.dietary_tags || []
                                ).includes(opt.id);
                                return (
                                  <button
                                    key={opt.id}
                                    type="button"
                                    onClick={() =>
                                      toggleDietaryTag(guest.id, opt.id)
                                    }
                                    className={`px-3 py-1.5 rounded-xl body font-medium transition-all ${
                                      selected
                                        ? "bg-burgundy text-paper shadow-sm"
                                        : "bg-paper text-bordeaux/80 border border-blush/40 hover:border-burgundy"
                                    }`}
                                  >
                                    {opt.label}
                                  </button>
                                );
                              })}
                            </div>
                          </div>

                          {/* Notes input */}
                          <div className="w-full h-10 px-3.5 rounded-xl border border-blush/40 bg-paper flex items-center focus-within:border-burgundy transition-colors overflow-hidden">
                            <input
                              type="text"
                              value={guest.dietary_notes || ""}
                              onChange={(e) =>
                                updateGuest(guest.id, {
                                  dietary_notes: e.target.value,
                                })
                              }
                              placeholder="Altre allergie o note particolari..."
                              className="w-[125%] origin-left scale-[0.8] sottotitolo text-bordeaux bg-transparent border-0 outline-none p-0 placeholder:text-bordeaux/40"
                            />
                          </div>

                          {/* Bus seat checkbox (flag-controlled) */}
                          {settings.features?.enableShuttleBuses && (
                            <label className="flex items-center gap-2.5 cursor-pointer pt-1">
                              <input
                                type="checkbox"
                                checked={Boolean(guest.bus_seat_reserved)}
                                onChange={(e) =>
                                  updateGuest(guest.id, {
                                    bus_seat_reserved: e.target.checked,
                                  })
                                }
                                className="w-4 h-4 rounded text-burgundy focus:ring-burgundy accent-burgundy"
                              />
                              <span className="body text-burgundy/90 font-medium flex items-center gap-1">
                                <Bus className="w-3.5 h-3.5 text-blush" />
                                Riserva posto sulla navetta serale di rientro
                                per questo ospite
                              </span>
                            </label>
                          )}
                        </div>
                      ))}
                    </div>

                    <div className="pt-6 flex justify-between items-center relative">
                      {/*<StepperOnde className="absolute -bottom-8 -left-10 lg:-left-10 w-36 sm:w-44 pointer-events-none z-0 opacity-80" />*/}
                      <button
                        onClick={() => handlePrevStep(1)}
                        className="btn-secondary relative z-10"
                      >
                        <span>Indietro</span>
                      </button>
                      <button
                        onClick={() => handleNextStep(3)}
                        disabled={isSaving}
                        className="btn-primary relative z-10"
                      >
                        <span>{isSaving ? "Salvataggio..." : "Continua"}</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* STEP 3: DJ Set Songs (ONLY FOR ATTENDING GUESTS) */}
                {step === 3 && (
                  <div className="space-y-6 animate-fade-in">
                    <div className="text-left">
                      <h3 className="titolo font-semibold w-fit text-bordeaux">
                        La canzone per la festa
                      </h3>
                      <p className="body text-bordeaux/70 mt-1">
                        Quale canzone vi farà correre a ballare?
                      </p>
                    </div>

                    <div className="space-y-4">
                      {attendingGuests.map((guest) => (
                        <div key={guest.id} className="">
                          <label className="block body font-semibold text-bordeaux mb-1.5">
                            Canzone preferita di {guest.first_name}:
                          </label>
                          <div className="w-full h-10 px-3.5 rounded-xl border border-blush/50 bg-paper flex items-center focus-within:border-burgundy transition-colors overflow-hidden">
                            <input
                              type="text"
                              value={guest.song_request}
                              onChange={(e) =>
                                updateGuest(guest.id, {
                                  song_request: e.target.value,
                                })
                              }
                              placeholder="es. Gigi D'Agostino - L'Amour Toujours"
                              className="w-[125%] origin-left scale-[0.8] sottotitolo text-bordeaux bg-transparent border-0 outline-none p-0 placeholder:text-bordeaux/40"
                            />
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="pt-6 flex justify-between items-center relative">
                      {/*<StepperOnde className="absolute -bottom-8 -left-10 lg:-left-10 w-36 sm:w-44 pointer-events-none z-0 opacity-80" />*/}
                      <button
                        onClick={() => handlePrevStep(2)}
                        className="btn-secondary relative z-10"
                      >
                        <span>Indietro</span>
                      </button>
                      <button
                        onClick={() => handleNextStep(4)}
                        disabled={isSaving}
                        className="btn-primary relative z-10"
                      >
                        <span>{isSaving ? "Salvataggio..." : "Riepilogo"}</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* STEP 4: Review and Submit */}
                {step === 4 && (
                  <div className="space-y-6 animate-fade-in">
                    <div className="text-left mb-6">
                      <h3 className="titolo font-semibold text-bordeaux">
                        Riepilogo Risposte
                      </h3>
                      <p className="body text-bordeaux/70 mt-1">
                        Controlla le scelte prima di confermare.
                      </p>
                    </div>

                    <div className="pb-4">
                      {/* Attending guests list */}
                      {attendingGuests.length > 0 && (
                        <div className="body space-y-3">
                          <div className="body uppercase tracking-wider font-semibold text-bordeaux flex items-center gap-1.5">
                            <span>Ospiti Presenti:</span>
                          </div>
                          {attendingGuests.map((guest) => (
                            <div
                              key={guest.id}
                              className="text-s text-bordeaux space-y-1 pb-2 border-b border-blush/10"
                            >
                              <div className="font-semibold flex items-baseline">
                                <span>
                                  {guest.first_name} {guest.last_name}
                                </span>
                                <span className="body text-bordeaux pl-2">
                                  {guest.is_child ? "Bambino" : "Adulto"}
                                </span>
                              </div>
                              {(guest.dietary_tags || []).length > 0 && (
                                <div className="body text-bordeaux/70">
                                  Menu:{" "}
                                  {(guest.dietary_tags || []).includes("none")
                                    ? "Nessuna intolleranza"
                                    : (guest.dietary_tags || [])
                                        .map(
                                          (t) =>
                                            DIETARY_OPTIONS.find(
                                              (o) => o.id === t,
                                            )?.label || t,
                                        )
                                        .join(", ")}
                                </div>
                              )}
                              {guest.dietary_notes && (
                                <div className="body text-bordeaux/70 italic">
                                  Note: "{guest.dietary_notes}"
                                </div>
                              )}
                              {settings.features?.enableShuttleBuses &&
                                guest.bus_seat_reserved && (
                                  <div className="body text-bordeaux/80 font-medium flex items-center gap-1.5">
                                    <Bus className="w-3.5 h-3.5 text-bordeaux" />
                                    <span>Posto navetta riservato</span>
                                  </div>
                                )}
                              {guest.song_request && (
                                <div className="body text-bordeaux/80 flex items-center gap-1.5">
                                  <Music className="w-3.5 h-3.5 text-bordeaux" />
                                  <span>
                                    Brano per il DJ: "{guest.song_request}"
                                  </span>
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Declined guests list */}
                      {declinedGuests.length > 0 && (
                        <div className="space-y-1.5 pt-2 border-t border-blush/20">
                          <div className="body uppercase tracking-wider font-semibold text-burgundy/60 flex items-center gap-1.5">
                            <X className="w-3.5 h-3.5 text-burgundy/60" />
                            <span>
                              Ospiti Assenti ({declinedGuests.length}):
                            </span>
                          </div>
                          {declinedGuests.map((guest) => (
                            <div
                              key={guest.id}
                              className="body text-burgundy/70 pl-2 flex items-center justify-between"
                            >
                              <span>
                                {guest.first_name} {guest.last_name}
                              </span>
                              <span className="text-[10px] text-burgundy/50 italic">
                                Non parteciperà
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="pt-6 flex justify-between items-center relative">
                      {/*<StepperOnde className="absolute -bottom-8 -left-10 lg:-left-10 w-36 sm:w-44 pointer-events-none z-0 opacity-80" />*/}
                      <button
                        onClick={() => handlePrevStep(3)}
                        className="btn-secondary relative z-10"
                      >
                        <span>Modifica</span>
                      </button>
                      <button
                        onClick={handleSaveRsvp}
                        disabled={isSaving}
                        className="btn-primary px-8 py-3 body tracking-wider relative z-10"
                      >
                        <span>{isSaving ? "Salvataggio..." : "Invia"}</span>
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
