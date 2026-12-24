/** Görev YZ-ARKA-PLAN: yapay zekâ karar isteği. Ana sayfa da işçi de (`yzIsci.ts`) aynı işlevle karar verir (arayüz içe aktarmaz). */
import type { BattleState, Command } from '../battle';
import { chooseCommand, chooseEnemyCommand } from '../battle/ai';

/** Durum ve kimin adına (`dusman`: Game Master'ın "Düşmanı oynat"ı, `chooseEnemyCommand`). */
export interface KararIstegi { state: BattleState; dusman: boolean }
/** Kararı bu iş parçacığında hesaplar. */
export const kararVer = (k: KararIstegi): Command => (k.dusman ? chooseEnemyCommand(k.state) : chooseCommand(k.state));
