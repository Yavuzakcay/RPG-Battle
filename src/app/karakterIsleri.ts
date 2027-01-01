/**
 * Görev HAFIF-ACILIS: giriş ekranının kullanmadığı kural ve veri işleri tek tembel parçada. `App.tsx` açılışta boşta yükler
 * (`useClassData`); giriş dışındaki her ekran bu parçayı ve sınıf verisini bekler, yani orada `isler()` hep hazırdır. Bütün
 * ekranların stili (`styles.css`) de bununla gelir; giriş ekranı kendi küçük kopyasını kullanır (`giris.css`).
 */
import '../styles.css';

export { classDataLoaded, loadClassData, loadMonsters, monstersLoaded } from '../data';
export { loadWingData } from '../ui/wingData';
export { applyBattleResult } from './partyStatus';
export { savasiYaz } from './savasKaydi';
export { newCharacter } from '../rules/builder';
export { migrateLineages } from '../rules/lineage';
export { migrateBurc } from '../rules/burc';
export { migrateItemNames } from '../rules/itemRename';
export { repairSlots } from '../rules/characterRest';
export { kadroDuzenle, kadroIslemi, yolculukKadrosu } from '../rules/kadro';
export { sikCikar, sikEkle } from '../rules/duduk';
export { badgeChain, preloadImages } from '../ui/Avatar';
export { sheetAvatar } from '../battle/avatar';
export { WingFilterHost } from '../ui/WingFilter';
