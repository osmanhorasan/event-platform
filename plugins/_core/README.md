# Deprecated — do not use

Plugin core runtime lives in [`apps/api/src/plugins/core`](../../apps/api/src/plugins/core).

This folder previously duplicated the Nest plugin manager with a different discovery list
(including non-existent `event-concert` / `event-sports` plugins). Keep payment/seatmap/sms
plugin packages under `plugins/*`; load them via the API PluginManager only.
