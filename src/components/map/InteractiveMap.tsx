import React, { useState, useEffect, useRef } from "react";
import {
  APIProvider,
  Map,
  AdvancedMarker,
  Pin,
  useMap,
} from "@vis.gl/react-google-maps";
import {
  MapPin,
  Navigation,
  ExternalLink,
  Heart,
  Sparkles,
  Church,
  Castle,
  Bed,
  Scissors,
  Camera,
  UtensilsCrossed,
  Coffee,
  Wine,
} from "lucide-react";
import { PlacePOI, PlaceCategory } from "../../types";
import { weddingApi } from "../../services/supabase";
import { mockPlaces } from "../../services/mockData";
import {
  Data,
  LuoghiUtili,
  Orchidea,
  CarloCina,
} from "../home/GraficaElements";
import { SectionBanner } from "../common/SectionBanner";
import { useSystemTheme } from "../../hooks/useSystemTheme";

const DEFAULT_CATEGORIES: PlaceCategory[] = [
  {
    id: "all",
    label: "Tutti i Luoghi",
    marker_color: "#51101d",
    parent_id: null,
    sort_order: 0,
  },
  {
    id: "primary",
    label: "Cerimonia & Cascina",
    marker_color: "#51101d",
    parent_id: null,
    sort_order: 1,
  },
  {
    id: "hotel",
    label: "Hotel & Alloggi",
    marker_color: "#1e3a8a",
    parent_id: null,
    sort_order: 2,
  },
  {
    id: "beauty",
    label: "Beauty & Parrucchieri",
    marker_color: "#c026d3",
    parent_id: null,
    sort_order: 3,
  },
  {
    id: "food",
    label: "Food & Relax",
    marker_color: "#9f1239",
    parent_id: null,
    sort_order: 4,
  },
  {
    id: "sightseeing",
    label: "Da Non Perdere",
    marker_color: "#d97706",
    parent_id: null,
    sort_order: 5,
  },
];

const DEFAULT_FOOD_CATEGORIES = [
  {
    id: "all_food",
    label: "Tutti i Locali",
    marker_color: "#9f1239",
    parent_id: "food",
    sort_order: 10,
  },
  {
    id: "colazione",
    label: "Colazione & Bakery",
    marker_color: "#9f1239",
    parent_id: "food",
    sort_order: 11,
  },
  {
    id: "pizza",
    label: "Pizzerie",
    marker_color: "#9f1239",
    parent_id: "food",
    sort_order: 12,
  },
  {
    id: "cena",
    label: "Cucina Piemontese",
    marker_color: "#9f1239",
    parent_id: "food",
    sort_order: 13,
  },
  {
    id: "pub",
    label: "Pub & Burger",
    marker_color: "#9f1239",
    parent_id: "food",
    sort_order: 14,
  },
];

class MapErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch(error: any) {
    console.warn("MapErrorBoundary captured error:", error);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="w-full h-full min-h-[360px] sm:min-h-[460px] flex flex-col items-center justify-center bg-cream/70 dark:bg-[#2c131a] text-bordeaux dark:text-[#fbf5f4] p-6 text-center rounded-2xl">
          <MapPin className="w-8 h-8 text-bordeaux dark:text-[#dfb0b0] mb-2 opacity-60" />
          <p className="titolo mb-1">Mappa dei Luoghi</p>
          <p className="body text-bordeaux/70 dark:text-[#fbf5f4]/70 max-w-xs mb-4">
            Puoi consultare tutti i dettagli dei luoghi nell'elenco laterale.
          </p>
          <button
            onClick={() => this.setState({ hasError: false })}
            className="btn-primary"
          >
            Ricarica mappa
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

const MapMarkers: React.FC<{
  places: PlacePOI[];
  activePlace: PlacePOI | null;
  onSelectPlace: (place: PlacePOI) => void;
  renderPlaceIcon: (place: PlacePOI, className?: string) => React.ReactNode;
  getPinColor: (place: PlacePOI) => string;
}> = ({ places, activePlace, onSelectPlace, renderPlaceIcon, getPinColor }) => {
  const map = useMap();
  // Do NOT render markers until the map instance is fully created and attached to DOM
  if (!map) return null;

  return (
    <>
      {places.map((place) => {
        const isSelected = activePlace?.id === place.id;
        const isPrimary =
          place.category === "ceremony" || place.category === "reception";
        const pinColor = getPinColor(place);

        return (
          <AdvancedMarker
            key={place.id}
            position={{ lat: place.latitude, lng: place.longitude }}
            onClick={() => onSelectPlace(place)}
            zIndex={isSelected ? 100 : isPrimary ? 50 : 10}
          >
            <div
              style={{
                width: isSelected ? 42 : isPrimary ? 36 : 30,
                height: isSelected ? 42 : isPrimary ? 36 : 30,
                background: pinColor,
                border: "2px solid #ffffff",
                borderRadius: "9999px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#ffffff",
                boxShadow: "0 4px 14px rgba(0, 0, 0, 0.35)",
                transition: "all 0.2s ease",
              }}
            >
              {renderPlaceIcon(
                place,
                isSelected
                  ? "w-5 h-5 text-white"
                  : isPrimary
                    ? "w-4 h-4 text-white"
                    : "w-3.5 h-3.5 text-white",
              )}
            </div>
          </AdvancedMarker>
        );
      })}
    </>
  );
};

const MapController: React.FC<{
  effect: { type: "fitBounds" | "panTo"; data: any };
}> = ({ effect }) => {
  const map = useMap();
  useEffect(() => {
    if (!map || !window.google) return;

    if (effect.type === "fitBounds" && effect.data.length > 0) {
      const bounds = new window.google.maps.LatLngBounds();
      effect.data.forEach((p: PlacePOI) => {
        bounds.extend({ lat: p.latitude, lng: p.longitude });
      });
      map.fitBounds(bounds, { top: 40, right: 40, bottom: 40, left: 40 });
      // If there's only one pin, zooming too far in might happen.
      if (effect.data.length === 1) {
        setTimeout(() => map.setZoom(14), 100);
      }
    } else if (effect.type === "panTo" && effect.data) {
      map.panTo({ lat: effect.data.latitude, lng: effect.data.longitude });
      map.setZoom(14);
    }
  }, [map, effect]);
  return null;
};

export const InteractiveMap: React.FC = () => {
  const systemTheme = useSystemTheme();
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [foodSubFilter, setFoodSubFilter] = useState<string>("all_food");
  const [places, setPlaces] = useState<PlacePOI[]>(mockPlaces);
  const [activePlace, setActivePlace] = useState<PlacePOI | null>(
    mockPlaces[0] || null,
  );
  const [mapEffect, setMapEffect] = useState<{
    type: "fitBounds" | "panTo";
    data: any;
  }>({ type: "fitBounds", data: mockPlaces });
  const [categories, setCategories] =
    useState<PlaceCategory[]>(DEFAULT_CATEGORIES);
  const [foodCategories, setFoodCategories] = useState<any[]>(
    DEFAULT_FOOD_CATEGORIES,
  );

  const mapContainerRef = useRef<HTMLDivElement>(null);
  const googleMapsApiKey =
    import.meta.env.VITE_GOOGLE_MAPS_API_KEY ||
    "AIzaSyDummyKeyForDevelopmentAndDemo";
  const poiListRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<{ [key: string]: HTMLElement | null }>({});

  useEffect(() => {
    weddingApi.getPlaces().then((p) => {
      if (p && p.length > 0) {
        setPlaces(p);
        setActivePlace(p[0]);
        setMapEffect({ type: "fitBounds", data: p });
      }
    });
    weddingApi.getPlaceCategories().then((cats) => {
      if (cats && cats.length > 0) {
        setCategories(cats);
      }
    });
    weddingApi.getFoodCategories().then((foodCats) => {
      if (foodCats && foodCats.length > 0) {
        setFoodCategories(foodCats);
      }
    });
  }, []);

  const primaryCategories = (
    categories && categories.length > 0 ? categories : DEFAULT_CATEGORIES
  )
    .filter((c) => !c.parent_id || c.parent_id === null)
    .sort((a, b) => a.sort_order - b.sort_order);

  const renderPlaceIcon = (place: PlacePOI, className = "w-4 h-4") => {
    if (place.category === "ceremony") return <Church className={className} />;
    if (place.category === "reception") return <Castle className={className} />;
    if (place.category === "hotel") return <Bed className={className} />;
    if (place.category === "beauty") return <Scissors className={className} />;
    if (place.category === "sightseeing")
      return <Camera className={className} />;
    if (place.category === "food") {
      if (place.food_type === "colazione")
        return <Coffee className={className} />;
      if (place.food_type === "cena") return <Wine className={className} />;
      return <UtensilsCrossed className={className} />;
    }
    return <MapPin className={className} />;
  };

  const getPlaceCategoryBadge = (place: PlacePOI): string => {
    if (place.category === "ceremony") return "Sede Cerimonia";
    if (place.category === "reception") return "Sede Ricevimento";
    if (place.category === "hotel") return "Hotel & Alloggi";
    if (place.category === "beauty") return "Beauty & Parrucchieri";
    if (place.category === "sightseeing") return "Da Non Perdere";
    if (place.category === "food") {
      const sub = foodCategories.find((c) => c.id === place.food_type);
      if (sub) return sub.label.replace(/[\u{1F300}-\u{1F9FF}]/gu, "").trim();
      switch (place.food_type) {
        case "colazione":
          return "Colazione & Bakery";
        case "pizza":
          return "Pizzeria";
        case "pub":
          return "Pub & Burger";
        case "cena":
          return "Cucina Piemontese";
        default:
          return "Food & Wine";
      }
    }
    const cat = categories.find((c) => c.id === place.category);
    if (cat) return cat.label.replace(/[\u{1F300}-\u{1F9FF}]/gu, "").trim();
    return "Punto d'Interesse";
  };

  const getPinColor = (place: PlacePOI): string => {
    const cat = categories.find((c) => c.id === place.category);
    if (cat) return cat.marker_color;
    return "#51101d";
  };

  const filteredPlaces = places.filter((place) => {
    if (selectedCategory === "all") return true;
    if (selectedCategory === "primary")
      return place.category === "ceremony" || place.category === "reception";
    if (selectedCategory === "food") {
      if (foodSubFilter === "all_food") return place.category === "food";
      return place.category === "food" && place.food_type === foodSubFilter;
    }
    return place.category === selectedCategory;
  });

  const scrollToPlace = (placeId: string) => {
    setTimeout(() => {
      const container = poiListRef.current;
      const item = itemRefs.current[placeId];
      if (container && item) {
        let itemTop = item.offsetTop;
        if (item.offsetParent !== container) {
          const containerRect = container.getBoundingClientRect();
          const itemRect = item.getBoundingClientRect();
          itemTop = container.scrollTop + (itemRect.top - containerRect.top);
        }
        const targetTop = Math.max(0, itemTop - 4);
        container.scrollTo({
          top: targetTop,
          behavior: "smooth",
        });
      }
    }, 40);
  };

  const handleSelectPlace = (place: PlacePOI) => {
    setActivePlace(place);
    scrollToPlace(place.id);
  };

  const handleCategoryChange = (catId: string) => {
    setSelectedCategory(catId);
    setFoodSubFilter("all_food");
    const placesInCat = places.filter((place) => {
      if (catId === "all") return true;
      if (catId === "primary")
        return place.category === "ceremony" || place.category === "reception";
      return place.category === catId;
    });

    if (placesInCat.length > 0) {
      setActivePlace(placesInCat[0]);
      setMapEffect({ type: "fitBounds", data: placesInCat });
      setTimeout(() => {
        poiListRef.current?.scrollTo({ top: 0, behavior: "smooth" });
      }, 50);
    }
  };

  const handleFoodSubFilterChange = (subId: string) => {
    setFoodSubFilter(subId);
    const subPlaces = places.filter(
      (p) =>
        p.category === "food" &&
        (subId === "all_food" || p.food_type === subId),
    );
    if (subPlaces.length > 0) {
      setActivePlace(subPlaces[0]);
    }
  };

  const cleanLabel = (text: string) => {
    return text
      ? text
          .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, "")
          .trim()
      : "";
  };

  return (
    <section id="mappa" className="bg-[#fffcf7] dark:bg-[#1b0a0e]">
      <div className="relative overflow-hidden">
        <SectionBanner
          title={LuoghiUtili}
          subtitle={
            <>
              La cascina, qualche indirizzo utile
              <br />e i nostri posti del cuore.
            </>
          }
        />

        <div className=" relative z-10 max-w-6xl mx-auto px-4 sm:px-6 py-4 sm:py-14">
          {/* Category Filter Pills */}
          <div className="flex items-center justify-start sm:justify-center gap-2 overflow-x-auto pb-3 mb-2 no-scrollbar mb-8">
            {primaryCategories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => handleCategoryChange(cat.id)}
                className={`px-4 py-2 rounded-xl body font-semibold whitespace-nowrap transition-all cursor-pointer ${
                  selectedCategory === cat.id
                    ? "bg-[#de868a] text-paper shadow-sm"
                    : "bg-paper dark:bg-[#2c131a] text-bordeaux dark:text-[#fbf5f4]/85 border border-blush/40 dark:border-blush/25 hover:border-burgundy dark:hover:border-[#de868a]"
                }`}
              >
                {cleanLabel(cat.label)}
              </button>
            ))}
          </div>

          {places.length === 0 ? (
            <div className="text-center text-bordeaux dark:text-[#fbf5f4] py-10">
              Caricamento mappa in corso...
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              <div className="lg:col-span-7 rounded-4xl overflow-hidden shadow-wedding border border-blush/30 dark:border-blush/25 min-h-[360px] sm:min-h-[460px] relative bg-paper dark:bg-[#2c131a] flex flex-col">
                <div className="absolute top-3 right-3 z-30 flex items-center gap-1.5 px-3 py-1.5 bg-paper/90 dark:bg-[#2c131a]/90 backdrop-blur-md rounded-full shadow-md border border-blush/40 dark:border-blush/30 body font-semibold text-bordeaux dark:text-[#fbf5f4]">
                  <MapPin className="w-3.5 h-3.5 text-bordeaux dark:text-[#dfb0b0]" />
                  <span>Mappa Google Maps</span>
                </div>
                <div className="w-full h-full min-h-[360px] sm:min-h-[460px] z-10">
                  <MapErrorBoundary>
                    <APIProvider apiKey={googleMapsApiKey}>
                      <Map
                        defaultZoom={11}
                        defaultCenter={{ lat: 45.075, lng: 7.55 }}
                        mapId="DEMO_MAP_ID"
                        colorScheme={systemTheme === "dark" ? "DARK" : "LIGHT"}
                        disableDefaultUI={true}
                        zoomControl={true}
                        gestureHandling="greedy"
                      >
                        <MapController effect={mapEffect} />
                        <MapMarkers
                          places={filteredPlaces}
                          activePlace={activePlace}
                          onSelectPlace={handleSelectPlace}
                          renderPlaceIcon={renderPlaceIcon}
                          getPinColor={getPinColor}
                        />
                      </Map>
                    </APIProvider>
                  </MapErrorBoundary>
                </div>
              </div>

              {activePlace && (
                <div className="lg:col-span-5 flex flex-col justify-between space-y-4">
                  <div className="relative overflow-hidden p-6 rounded-2xl bg-paper dark:bg-[#2c131a] shadow-wedding border border-blush/40 dark:border-blush/25 animate-fade-in space-y-4">
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="body uppercase tracking-wider px-2.5 py-0.5 rounded-lg bg-[#de868a] text-white font-semibold">
                          {getPlaceCategoryBadge(activePlace)}
                        </span>
                      </div>
                      <h3 className="titolo text-bordeaux dark:text-[#fbf5f4] font-semibold leading-tight">
                        {activePlace.name}
                      </h3>
                      <p className="body text-bordeaux/70 dark:text-[#fbf5f4]/75 mt-1 flex items-start gap-1">
                        <span>{activePlace.address}</span>
                      </p>
                    </div>

                    <div className="relative flex items-center gap-2 pt-2">
                      <a
                        href={`https://maps.google.com/?q=${encodeURIComponent(activePlace.name + " " + activePlace.address)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-primary flex-1 z-10"
                      >
                        <Navigation className="w-3.5 h-3.5" />
                        <span>Indicazioni</span>
                      </a>
                      {activePlace.website_url && (
                        <a
                          href={activePlace.website_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-secondary z-10 px-3"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-col min-h-0">
                    <div className="body font-semibold uppercase tracking-wider text-bordeaux/60 dark:text-[#dfb0b0] px-1 mb-2">
                      Tutti i punti consigliati ({filteredPlaces.length}):
                    </div>
                    <div
                      ref={poiListRef}
                      className="space-y-2 max-h-56 overflow-y-auto pt-1 pr-1 pb-1 relative"
                    >
                      {filteredPlaces.map((place) => (
                        <button
                          key={place.id}
                          ref={(el) => {
                            itemRefs.current[place.id] = el;
                          }}
                          onClick={() => handleSelectPlace(place)}
                          className={`w-full p-3 rounded-xl text-left body transition-all flex items-center justify-between ${
                            activePlace.id === place.id
                              ? "bg-burgundy text-paper font-semibold shadow-sm"
                              : "bg-paper dark:bg-[#2c131a] hover:bg-cream dark:hover:bg-[#3b1923] border border-blush/30 dark:border-blush/25 text-burgundy dark:text-[#fbf5f4]"
                          }`}
                        >
                          <span className="flex items-center gap-2 truncate pr-2">
                            <span
                              className={`shrink-0 ${activePlace.id === place.id ? "text-blush" : "text-burgundy dark:text-[#dfb0b0]"}`}
                            >
                              {renderPlaceIcon(place, "w-3.5 h-3.5")}
                            </span>
                            <span className="truncate">{place.name}</span>
                          </span>
                          <span className="text-[10px] opacity-70 shrink-0">
                            {place.category === "ceremony"
                              ? "cascina"
                              : place.category === "reception"
                                ? "Cascina"
                                : place.food_type
                                  ? place.food_type
                                  : place.category}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
