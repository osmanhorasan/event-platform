import {
  Plugin,
  PluginMetadata,
  PluginHooks,
  PluginType,
  PluginSettingDefinition,
} from '../../_core/src/plugin.interface';

export default function createSeatmapVenuePlugin(): Plugin {
  const metadata: PluginMetadata = {
    id: 'seatmap-venue',
    name: 'Venue Seatmap',
    slug: 'seatmap-venue',
    description: 'Mekan bazli oturma plani ile koltuk secimi (SVG tabanli)',
    version: '1.0.0',
    type: PluginType.SEATMAP,
    author: 'Event Platform',
    homepage: 'https://event-platform.com',
  };

  const settings: PluginSettingDefinition[] = [
    {
      key: 'maxRows',
      label: 'Maksimum Sira Sayisi',
      type: 'number',
      required: false,
      defaultValue: 50,
      description: 'Mekanda maksimum sira sayisi',
    },
    {
      key: 'maxSeatsPerRow',
      label: 'Sira Basi Maksimum Koltuk',
      type: 'number',
      required: false,
      defaultValue: 100,
      description: 'Her sirada maksimum koltuk sayisi',
    },
    {
      key: 'enableSeatSelection',
      label: 'Koltuk Secimini Aktiflesir',
      type: 'boolean',
      required: false,
      defaultValue: true,
      description: 'Musterilerin belirli koltuklari secmesine izin ver',
    },
    {
      key: 'svgMapEnabled',
      label: 'SVG Harita Destegi',
      type: 'boolean',
      required: false,
      defaultValue: true,
      description: 'SVG tabanli interaktif koltuk haritasini aktiflesir',
    },
  ];

  const hooks: PluginHooks = {
    onEventCreate: async (data) => {
      console.log(`[SeatmapVenue] Event created with venue seating: ${data.title}`);
    },

    onEventUpdate: async (data) => {
      console.log(`[SeatmapVenue] Event updated: ${data.title}`);
    },
  };

  return {
    metadata,
    settings,
    hooks,
    install: async () => {
      console.log('[SeatmapVenue] Plugin installed');
    },
    uninstall: async () => {
      console.log('[SeatmapVenue] Plugin uninstalled');
    },
  };
}
