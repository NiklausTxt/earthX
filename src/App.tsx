import { useState, useEffect, useCallback } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from './theme/ThemeProvider';
import { scientificTheme } from './theme/themes/scientific';
import { I18nProvider } from './foundation/i18n/i18n';
import { dataAdapterManager } from './foundation/api/DataAdapterManager';
import { gbifAdapter } from './features/species/adapters/gbifAdapter';
import { fallbackAdapter } from './features/species/adapters/fallbackAdapter';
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
import type { SpeciesDetail, Species } from './foundation/types/species';

// Register data adapters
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

  // Handle species selection from marker clicks
  useEffect(() => {
    const handler = (data: { species: Species | null }) => {
      if (!data.species) return;
      const species = data.species;
      selectSpecies(species.id);
      toggleRightPanel();
      fallbackAdapter
        .getSpeciesDetail(species.id)
        .then((res) => setSelectedSpecies(res.data))
        .catch(console.error);
    };

    eventBus.on('species:select', handler);
    return () => eventBus.off('species:select', handler);
  }, [selectSpecies, toggleRightPanel]);

  const handleSelectBird = useCallback(
    (id: string) => {
      selectSpecies(id);
      fallbackAdapter
        .getOccurrences(id)
        .then((occRes) => {
          // Fly to the first occurrence position
          if (occRes.data.length > 0) {
            const pos = occRes.data[0].position;
            flyTo(pos.lat, pos.lng, 2.5);
          }
        })
        .catch(() => {});
      fallbackAdapter
        .getSpeciesDetail(id)
        .then((res) => {
          setSelectedSpecies(res.data);
          toggleRightPanel();
        })
        .catch(console.error);
    },
    [selectSpecies, toggleRightPanel, flyTo],
  );

  const handleCloseDetail = useCallback(() => {
    toggleRightPanel();
    setSelectedSpecies(null);
    selectSpecies(undefined);
    useGlobeStore.getState().resetToDefault();
  }, [toggleRightPanel, selectSpecies]);

  return (
    <QueryClientProvider client={queryClient}>
      <I18nProvider>
        <ThemeProvider themes={{ scientific: scientificTheme }}>
          <AppLayout
            leftPanel={
              leftPanelOpen ? (
                <BirdListPanel
                  species={speciesList}
                  selectedId={selectedSpeciesId ?? undefined}
                  onSelect={handleSelectBird}
                />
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
            {leftPanelOpen && <SearchPanel />}
          </AppLayout>

          {/* Detail panel rendered as a fixed overlay, NOT inside AppLayout */}
          {rightPanelOpen && selectedSpecies && (
            <BirdDetailPanel species={selectedSpecies} onClose={handleCloseDetail} />
          )}
        </ThemeProvider>
      </I18nProvider>
    </QueryClientProvider>
  );
}
