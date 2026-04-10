import { useState, useEffect, useCallback } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from './theme/ThemeProvider';
import { scientificTheme } from './theme/themes/scientific';
import { I18nProvider } from './foundation/i18n/i18n';
import { dataAdapterManager } from './foundation/api/DataAdapterManager';
import { gbifAdapter } from './features/species/adapters/gbifAdapter';
import { fallbackAdapter } from './features/species/adapters/fallbackAdapter';
import { searchXenoCantoRecordings } from './features/species/adapters/xenoCantoAdapter';
import { eventBus } from './foundation/events/EventBus';
import { useSpeciesStore, saveDiscoveredSpecies, mergeDiscoveredSpecies } from './foundation/store/speciesStore';
import { useUiStore } from './foundation/store/uiStore';
import { useGlobeStore } from './foundation/store/globeStore';
import { GlobeScene } from './core/GlobeScene';
import { AppLayout } from './ui/layout/AppLayout';
import { TopBar } from './ui/layout/TopBar';
import { BottomBar } from './ui/layout/BottomBar';
import { SearchPanel } from './ui/panels/SearchPanel';
import { BirdDetailPanel } from './features/species/bird/BirdDetailPanel';
import { BirdListPanel } from './features/species/bird/BirdListPanel';
import { BirdMarkersContainer } from './features/species/bird/BirdMarkersContainer';
import { CityPin } from './ui/controls/CityPin';
import { LoadingOverlay } from './ui/overlays/LoadingOverlay';
import { ZoomControls } from './ui/controls/ZoomControls';
import type { Species, SpeciesDetail } from './foundation/types/species';

// Register data adapters (priority order: GBIF first, local fallback)
dataAdapterManager.registerAdapter(gbifAdapter);
dataAdapterManager.registerAdapter(fallbackAdapter);

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 2,
      staleTime: 5 * 60 * 1000,
      refetchOnWindowFocus: false,
    },
  },
});

const XENO_CANTO_KEY = import.meta.env.VITE_XENO_CANTO_API_KEY ?? '';

export function App() {
  const [selectedSpecies, setSelectedSpecies] = useState<SpeciesDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const { selectedSpeciesId, speciesList, selectSpecies, setSpeciesList } = useSpeciesStore();
  const { rightPanelOpen, toggleRightPanel, leftPanelOpen, setCityPin } = useUiStore();
  const flyTo = useGlobeStore((s) => s.flyTo);

  // Load initial species data from local fallback (fast, no network)
  useEffect(() => {
    fallbackAdapter
      .searchSpecies('')
      .then((res) => {
        setSpeciesList(mergeDiscoveredSpecies(res.data));
      })
      .catch(console.error)
      .finally(() => setIsLoading(false));
  }, [setSpeciesList]);

  // Enrich detail with GBIF media + Xeno-Canto audio
  const enrichDetail = useCallback(
    (baseDetail: SpeciesDetail) => {
      // Try GBIF for richer media
      dataAdapterManager
        .getMedia(baseDetail.id)
        .then((mediaRes) => {
          if (mediaRes.data.length > 0) {
            setSelectedSpecies((prev) =>
              prev
                ? {
                    ...prev,
                    media: mediaRes.data,
                    source: mediaRes.source,
                  }
                : prev,
            );

            // Backfill image to species list + localStorage
            const firstImage = mediaRes.data.find((m) => m.type === 'image');
            if (firstImage && !baseDetail.image) {
              saveDiscoveredSpecies({ ...baseDetail, image: firstImage.url });
              const current = useSpeciesStore.getState().speciesList;
              useSpeciesStore.getState().setSpeciesList(
                current.map((s) =>
                  s.id === baseDetail.id ? { ...s, image: firstImage.url } : s,
                ),
              );
            }
          }
        })
        .catch(() => {});

      // Try Xeno-Canto for audio
      if (XENO_CANTO_KEY && baseDetail.scientificName) {
        searchXenoCantoRecordings(baseDetail.scientificName, XENO_CANTO_KEY)
          .then((audioItems) => {
            if (audioItems.length > 0) {
              setSelectedSpecies((prev) =>
                prev
                  ? {
                      ...prev,
                      audio: audioItems,
                    }
                  : prev,
              );
            }
          })
          .catch(() => {});
      }
    },
    [],
  );

  // Load species detail (from local first, then enrich)
  const loadSpeciesDetail = useCallback(
    (id: string) => {
      setDetailLoading(true);

      // Preserve existing Chinese name so GBIF doesn't overwrite it
      const current = selectedSpecies;

      // Try DataAdapterManager (GBIF → local fallback)
      dataAdapterManager
        .getSpeciesDetail(id)
        .then((res) => {
          const detail = res.data;
          // Keep original Chinese name if GBIF doesn't have one
          if (current && detail.name.zh === detail.scientificName && current.name.zh !== current.scientificName) {
            detail.name.zh = current.name.zh;
          }
          setSelectedSpecies(detail);
          enrichDetail(detail);
        })
        .catch(() => {
          // If both adapters fail, try local directly
          fallbackAdapter
            .getSpeciesDetail(id)
            .then((res) => {
              setSelectedSpecies(res.data);
              enrichDetail(res.data);
            })
            .catch(console.error);
        })
        .finally(() => setDetailLoading(false));
    },
    [enrichDetail, selectedSpecies],
  );

  // Handle marker clicks on the globe
  useEffect(() => {
    const handler = (data: {
      markerId: string;
      speciesId?: string;
      position: { lat: number; lng: number };
    }) => {
      if (!data.speciesId) return;
      const speciesId = data.speciesId;

      flyTo(data.position.lat, data.position.lng, 2.5);
      selectSpecies(speciesId);

      if (!rightPanelOpen) toggleRightPanel();
      loadSpeciesDetail(speciesId);
    };

    eventBus.on('marker:click', handler);
    return () => eventBus.off('marker:click', handler);
  }, [selectSpecies, toggleRightPanel, flyTo, rightPanelOpen, loadSpeciesDetail]);

  // Fly to first occurrence: try local first, then GBIF
  const flyToSpecies = useCallback(
    (id: string) => {
      fallbackAdapter
        .getOccurrences(id)
        .then((res) => res.data)
        .catch(() => [])
        .then((local) => {
          if (local.length > 0) {
            flyTo(local[0].position.lat, local[0].position.lng, 2.5);
            return;
          }
          dataAdapterManager
            .getOccurrences(id)
            .then((res) => {
              if (res.data.length > 0) {
                flyTo(res.data[0].position.lat, res.data[0].position.lng, 2.5);
              }
            })
            .catch(() => {});
        });
    },
    [flyTo],
  );

  const handleSelectBird = useCallback(
    (id: string) => {
      selectSpecies(id);
      flyToSpecies(id);
      if (!rightPanelOpen) toggleRightPanel();

      // Show panel immediately with basic info from the list
      const base = speciesList.find((s) => s.id === id);
      if (base) {
        setSelectedSpecies({
          ...base,
          description: { zh: '', en: '' },
          media: base.image ? [{ url: base.image, type: 'image' }] : [],
          audio: [],
        });
      }
      loadSpeciesDetail(id);
    },
    [selectSpecies, toggleRightPanel, flyToSpecies, loadSpeciesDetail, rightPanelOpen, speciesList, setCityPin],
  );

  const handleCloseDetail = useCallback(() => {
    toggleRightPanel();
    setSelectedSpecies(null);
    selectSpecies(undefined);
    setCityPin(null);
    useGlobeStore.getState().resetToDefault();
  }, [toggleRightPanel, selectSpecies, setCityPin]);

  const handleSearchSelectSpecies = useCallback(
    (species: Species) => {
      const { id } = species;
      selectSpecies(id);
      flyToSpecies(id);
      if (!rightPanelOpen) toggleRightPanel();

      // Show panel immediately with basic info from search result
      setSelectedSpecies({
        ...species,
        description: { zh: '', en: '' },
        media: species.image ? [{ url: species.image, type: 'image' }] : [],
        audio: [],
      });

      loadSpeciesDetail(id);

      // Persist discovered species to localStorage
      saveDiscoveredSpecies(species);
      const current = useSpeciesStore.getState().speciesList;
      if (!current.some((s) => s.scientificName === species.scientificName)) {
        setSpeciesList([...current, species]);
      }
    },
    [selectSpecies, toggleRightPanel, flyToSpecies, loadSpeciesDetail, rightPanelOpen, setSpeciesList],
  );

  return (
    <QueryClientProvider client={queryClient}>
      <I18nProvider>
        <ThemeProvider themes={{ scientific: scientificTheme }}>
          <AppLayout
            leftPanel={
              leftPanelOpen ? (
                <>
                  <SearchPanel onSelectSpecies={handleSearchSelectSpecies} />
                  <BirdListPanel
                    species={speciesList}
                    selectedId={selectedSpeciesId ?? undefined}
                    onSelect={handleSelectBird}
                  />
                </>
              ) : null
            }
          >
            <GlobeScene>
              <BirdMarkersContainer />
              <CityPin />
            </GlobeScene>
            <LoadingOverlay visible={isLoading} />
            <TopBar />
            <BottomBar />
            <ZoomControls />
          </AppLayout>

          {rightPanelOpen && selectedSpecies && (
            <BirdDetailPanel species={selectedSpecies} loading={detailLoading} onClose={handleCloseDetail} />
          )}
        </ThemeProvider>
      </I18nProvider>
    </QueryClientProvider>
  );
}
