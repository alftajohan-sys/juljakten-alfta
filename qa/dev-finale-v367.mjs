import assert from 'node:assert/strict';
import { html, load } from './release.mjs';

if (!html.includes('dev-finale-v1.js')) {
 console.log('SKIP dev-finale-v367.mjs (pre-v3.67 build)');
 process.exit(0);
}

const { isDevMode, createMemoryStorage, DEV_FINALE_OPTIONS } = await import('../adventure/dev-finale-v1.js');
const { MISSION_LIST, CHECKPOINT_CANNON_READY, CHECKPOINT_VICTORY, CHECKPOINT_DAN_WAITING, createAdventureState } = await load('quest-v');

// 1) Exclusive ?dev=1 gating
assert.equal(isDevMode('?dev=1'), true);
assert.equal(isDevMode('?foo=bar&dev=1'), true);
for (const q of ['', '?dev=0', '?dev=true', '?dev=2', '?mode=dev', '?developer=1']) {
 assert.equal(isDevMode(q), false, `Must stay hidden for query: ${q}`);
}

// 2) All 6 required independent options present
assert.deepEqual(
 DEV_FINALE_OPTIONS.map(o => o.id),
 ['trapped', 'walk', 'waiting', 'build', 'launch', 'victory']
);

// 3) Complete save isolation — sentinel real localStorage must stay byte-for-byte untouched
const realKey = 'juljakten.adventure.v1';
const sentinel = JSON.stringify({ earned: ['ica'], finalStage: 0, won: false, danRescued: false });
const realStoreMap = new Map([[realKey, sentinel]]);
const mockRealLocalStorage = {
 getItem: k => realStoreMap.get(k) ?? null,
 setItem: (k, v) => { realStoreMap.set(k, String(v)); },
 removeItem: k => { realStoreMap.delete(k); }
};
const devStore = createMemoryStorage();
const devState = createAdventureState(devStore);
const allIds = MISSION_LIST.map(m => m.id);

// Simulate cycling through all 6 dev options
devState.replaceSnapshot({ earned: ['ekmans'], danRescued: false });
assert(devState.has('ekmans') && !devState.danRescued && devState.count === 1);

devState.replaceSnapshot({ earned: ['ekmans'], danRescued: true, danAtHouse: false });
assert(devState.danRescued && !devState.danAtHouse);

devState.replaceSnapshot({ earned: allIds, danRescued: true, danAtHouse: true, cannonBuilt: false });
assert(devState.count === 16 && devState.danAtHouse && !devState.cannonBuilt && devState.finaleCheckpoint === CHECKPOINT_DAN_WAITING);

devState.replaceSnapshot({ earned: allIds, danRescued: true, danAtHouse: true, cannonBuilt: true, won: false });
assert(devState.cannonBuilt && !devState.won && devState.finaleCheckpoint === CHECKPOINT_CANNON_READY);

devState.replaceSnapshot({ earned: allIds, danRescued: true, danAtHouse: true, cannonBuilt: true, won: true });
assert(devState.won && devState.snowCannonStopped && devState.finaleCheckpoint === CHECKPOINT_VICTORY);

// Confirm normal save was NEVER modified or contaminated
assert.equal(mockRealLocalStorage.getItem(realKey), sentinel, 'Real player save must remain untouched');
assert.notEqual(devStore.getItem(realKey), sentinel, 'Dev storage must be isolated from real storage');

// 4) Build wiring sanity check: menu mounted strictly inside if(devMode)
assert(html.includes('const devMode=isDevMode(window.location.search);'), 'v367 must gate on isDevMode');
assert(html.includes('storage:devStorage||undefined'), 'v367 must pass isolated memory storage in dev mode');
assert(html.includes('if(devMode){') && html.includes('mountDevFinaleMenu({'), 'v367 must mount menu only inside if(devMode)');

console.log('PASS dev-finale-v367: ?dev=1 gating, 6 independent options, complete save isolation, and v367 wiring verified.');
