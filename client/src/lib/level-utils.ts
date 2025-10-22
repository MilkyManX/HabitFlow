export function calculateLevel(xp: number): number {
  // Level formula: level = floor(sqrt(xp / 100))
  // This means:
  // Level 1: 0-99 XP
  // Level 2: 100-399 XP
  // Level 3: 400-899 XP
  // Level 4: 900-1599 XP
  // etc.
  return Math.floor(Math.sqrt(xp / 100)) + 1;
}

export function getXPForLevel(level: number): number {
  // XP needed to reach the start of this level
  return (level - 1) * (level - 1) * 100;
}

export function getXPProgressInLevel(xp: number): {
  level: number;
  currentLevelXP: number;
  nextLevelXP: number;
  progress: number;
} {
  const level = calculateLevel(xp);
  const currentLevelXP = getXPForLevel(level);
  const nextLevelXP = getXPForLevel(level + 1);
  const xpInLevel = xp - currentLevelXP;
  const xpNeededForNextLevel = nextLevelXP - currentLevelXP;
  const progress = (xpInLevel / xpNeededForNextLevel) * 100;

  return {
    level,
    currentLevelXP: xpInLevel,
    nextLevelXP: xpNeededForNextLevel,
    progress,
  };
}

export const motivationalQuotes = [
  "Каждый день - это новый шанс стать лучше",
  "Маленькие шаги ведут к большим изменениям",
  "Постоянство важнее совершенства",
  "Ты сильнее, чем думаешь",
  "Прогресс, а не совершенство",
  "Верь в себя и свои привычки",
  "Сегодня — идеальный день для начала",
  "Твое будущее создается тем, что ты делаешь сегодня",
  "Успех — это сумма маленьких усилий",
  "Изменения начинаются с решения попробовать",
];

export function getRandomQuote(): string {
  return motivationalQuotes[Math.floor(Math.random() * motivationalQuotes.length)];
}
