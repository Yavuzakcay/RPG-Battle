import { defineConfig } from 'vitest/config';
import base from './vite.config';

/**
 * DENGE-SIFIR (D): simülasyon ve ölçüm betikleri (vite-node) için dosya izlemesiz yapılandırma. Varsayılan
 * yapılandırmada vite-node her süreçte bütün depoyu izler; birkaç ölçüm süreci aynı anda açılınca inotify sınırı
 * dolup ENOSPC ile çöküyordu. `server.watch: null` izlemeyi kapatır (Vite 5); geri kalan ayarlar aynı.
 */
export default defineConfig({ ...base, server: { ...base.server, watch: null } });
