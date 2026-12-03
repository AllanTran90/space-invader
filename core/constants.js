export const START_HEALTH = 3;
export const MAX_HEALTH = 5;
export const ENEMY_SCORE = 100;
export const POWERUP_DROP_CHANCE = 0.2;

// dt = 1 motsvarar en bildruta i 60 fps, så alla hastigheter
// är "pixlar per 60-dels sekund" oavsett skärmens Hz.
export const FRAME_MS = 1000 / 60;
export const MAX_DT = 3; // undvik stora hopp t.ex. efter tab-byte
