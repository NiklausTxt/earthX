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
import { useSpeciesStore } from './foundation/store/speciesStore';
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
import { LoadingOverlay } from './ui/overlays/LoadingOverlay';
import { ZoomControls } from './ui/controls/ZoomControls';
import type { SpeciesDetail } from './foundation/types/species';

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
  const [isLoading, setIsLoading] = useState(true);
  const { selectedSpeciesId, speciesList, selectSpecies, setSpeciesList } = useSpeciesStore();
  const { rightPanelOpen, toggleRightPanel, leftPanelOpen } = useUiStore();
  const flyTo = useGlobeStore((s) => s.flyTo);

  // Load initial species data from local fallback (fast, no network)
  useEffect(() => {
    fallbackAdapter
      .searchSpecies('')
      .then((res) => {
        setSpeciesList(res.data);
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
      // Try DataAdapterManager (GBIF → local fallback)
      dataAdapterManager
        .getSpeciesDetail(id)
        .then((res) => {
          setSelectedSpecies(res.data);
          enrichDetail(res.data);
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
        });
    },
    [enrichDetail],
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
      loadSpeciesDetail(id);
      flyToSpecies(id);
      if (!rightPanelOpen) toggleRightPanel();
    },
    [selectSpecies, toggleRightPanel, flyToSpecies, loadSpeciesDetail, rightPanelOpen],
  );

  const handleCloseDetail = useCallback(() => {
    toggleRightPanel();
    setSelectedSpecies(null);
    selectSpecies(undefined);
    useGlobeStore.getState().resetToDefault();
  }, [toggleRightPanel, selectSpecies]);

  const handleSearchSelectSpecies = useCallback(
    (id: string) => {
      selectSpecies(id);
      loadSpeciesDetail(id);
      flyToSpecies(id);
      if (!rightPanelOpen) toggleRightPanel();
    },
    [selectSpecies, toggleRightPanel, flyToSpecies, loadSpeciesDetail, rightPanelOpen],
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
            </GlobeScene>
            <LoadingOverlay visible={isLoading} />
            <TopBar />
            <BottomBar />
            <ZoomControls />
          </AppLayout>

          {rightPanelOpen && selectedSpecies && (
            <BirdDetailPanel species={selectedSpecies} onClose={handleCloseDetail} />
          )}
        </ThemeProvider>
      </I18nProvider>
    </QueryClientProvider>
  );
}
