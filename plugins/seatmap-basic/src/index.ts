import {
  Plugin,
  PluginMetadata,
  PluginHooks,
  PluginType,
  PluginSettingDefinition,
} from '../../_core/src/plugin.interface';

export default function createSeatmapBasicPlugin(): Plugin {
  const metadata: PluginMetadata = {
    id: 'seatmap-basic',
    name: 'Basic Seatmap',
    slug: 'seatmap-basic',
    description: 'Basit kategori bazli bilet siniflandirmasi (VIP, Normal, Ayakta)',
    version: '1.0.0',
    type: PluginType.SEATMAP,
    author: 'Event Platform',
  };

  const settings: PluginSettingDefinition[] = [
    {
      key: 'defaultCategories',
      label: 'Varsayilan Kategoriler',
      type: 'string',
      required: false,
      defaultValue: 'VIP,Normal,Ayakta',
      description: 'Varsayilan bilet kategorileri (virgullu ayirin)',
    },
    {
      key: 'allowCustomCategories',
      label: 'Ozel Kategoriye Izin Ver',
      type: 'boolean',
      required: false,
      defaultValue: true,
      description: 'Organizatorlerin ozel kategori olusturmasina izin ver',
    },
  ];

  const hooks: PluginHooks = {
    onEventCreate: async (data) => {
      console.log(`[SeatmapBasic] Event created: ${data.title} (${data.eventId})`);
    },
  };

  return {
    metadata,
    settings,
    hooks,
    install: async () => {
      console.log('[SeatmapBasic] Plugin installed');
    },
    uninstall: async () => {
      console.log('[SeatmapBasic] Plugin uninstalled');
    },
  };
}
