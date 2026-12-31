import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { DEFAULT_PROVIDER_ID } from '@/components/features/media/episode/providers/registry';

interface ProviderStore {
	selectedProvider: string;
	setProvider: (provider: string) => void;
}

const REMOVED_PROVIDER_IDS = new Set(['vidking', 'videasy', 'zxcstream', 'embedmaster']);

const useProviderStore = create<ProviderStore>()(
	persist(
		(set) => ({
			selectedProvider: DEFAULT_PROVIDER_ID,
			setProvider: (provider: string) => set({ selectedProvider: provider }),
		}),
		{
			name: 'watvg-provider-storage',
			storage: createJSONStorage(() => localStorage),
			version: 2,
			migrate: (persisted, version) => {
				const state = persisted as Partial<ProviderStore>;
				let selectedProvider = state?.selectedProvider ?? DEFAULT_PROVIDER_ID;
				if (version < 1 && selectedProvider === 'vidfast') {
					selectedProvider = DEFAULT_PROVIDER_ID;
				}
				if (version < 2 && selectedProvider === 'cinesrc') {
					selectedProvider = DEFAULT_PROVIDER_ID;
				}
				if (REMOVED_PROVIDER_IDS.has(selectedProvider) || !selectedProvider) {
					selectedProvider = DEFAULT_PROVIDER_ID;
				}
				return { selectedProvider };
			},
		}
	)
);

export default useProviderStore;
