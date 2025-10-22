import { db } from './db';
import { achievements, challenges } from '@shared/schema';

export async function seedAchievements() {
  const achievementData = [
    // Streak achievements
    {
      id: 'first_week',
      title: 'Первая неделя',
      description: 'Выполняйте привычку 7 дней подряд',
      icon: '🔥',
      category: 'streak',
      targetValue: 7,
      xpReward: 100,
    },
    {
      id: 'month_streak',
      title: 'Месяц подряд',
      description: 'Выполняйте привычку 30 дней подряд',
      icon: '🌟',
      category: 'streak',
      targetValue: 30,
      xpReward: 500,
    },
    {
      id: 'hundred_days',
      title: '100 дней',
      description: 'Выполняйте привычку 100 дней подряд',
      icon: '💯',
      category: 'streak',
      targetValue: 100,
      xpReward: 1000,
    },
    // Completion achievements
    {
      id: 'first_habit',
      title: 'Первая привычка',
      description: 'Создайте свою первую привычку',
      icon: '🎯',
      category: 'milestone',
      targetValue: 1,
      xpReward: 50,
    },
    {
      id: 'habit_collector',
      title: 'Коллекционер',
      description: 'Создайте 10 привычек',
      icon: '📚',
      category: 'milestone',
      targetValue: 10,
      xpReward: 200,
    },
    {
      id: 'perfect_week',
      title: 'Идеальная неделя',
      description: 'Выполните все привычки за неделю',
      icon: '✨',
      category: 'consistency',
      targetValue: 1,
      xpReward: 300,
    },
    {
      id: 'perfect_month',
      title: 'Идеальный месяц',
      description: 'Выполните все привычки за месяц',
      icon: '👑',
      category: 'consistency',
      targetValue: 1,
      xpReward: 1500,
    },
    // Category-specific achievements
    {
      id: 'health_master',
      title: 'Мастер здоровья',
      description: 'Выполните 50 раз привычку в категории "Здоровье"',
      icon: '💪',
      category: 'category',
      targetValue: 50,
      xpReward: 400,
    },
    {
      id: 'fitness_guru',
      title: 'Гуру фитнеса',
      description: 'Выполните 50 раз привычку в категории "Фитнес"',
      icon: '🏋️',
      category: 'category',
      targetValue: 50,
      xpReward: 400,
    },
    {
      id: 'mindful_master',
      title: 'Мастер медитации',
      description: 'Выполните 50 раз привычку в категории "Медитация"',
      icon: '🧘',
      category: 'category',
      targetValue: 50,
      xpReward: 400,
    },
    {
      id: 'productivity_king',
      title: 'Король продуктивности',
      description: 'Выполните 50 раз привычку в категории "Работа"',
      icon: '💼',
      category: 'category',
      targetValue: 50,
      xpReward: 400,
    },
  ];

  try {
    for (const achievement of achievementData) {
      await db
        .insert(achievements)
        .values(achievement)
        .onConflictDoNothing();
    }
    console.log('✅ Achievements seeded successfully');
  } catch (error) {
    console.error('❌ Error seeding achievements:', error);
  }
}

export async function seedChallenges() {
  const challengeData = [
    {
      id: 'challenge_21_days',
      title: '21-дневный вызов',
      description: 'Формирование привычки за 21 день',
      icon: '🎯',
      type: '21-day',
      durationDays: 21,
      xpReward: 500,
      startDate: null,
      endDate: null,
    },
    {
      id: 'challenge_66_days',
      title: '66-дневный марафон',
      description: 'Закрепление привычки за 66 дней',
      icon: '🏆',
      type: '66-day',
      durationDays: 66,
      xpReward: 1500,
      startDate: null,
      endDate: null,
    },
    {
      id: 'challenge_winter',
      title: 'Зимний вызов',
      description: 'Специальный вызов на зимний сезон',
      icon: '❄️',
      type: 'seasonal',
      durationDays: 90,
      xpReward: 2000,
      startDate: new Date('2025-12-01'),
      endDate: new Date('2026-03-01'),
    },
    {
      id: 'challenge_spring',
      title: 'Весенний вызов',
      description: 'Специальный вызов на весенний сезон',
      icon: '🌸',
      type: 'seasonal',
      durationDays: 90,
      xpReward: 2000,
      startDate: new Date('2026-03-01'),
      endDate: new Date('2026-06-01'),
    },
    {
      id: 'challenge_summer',
      title: 'Летний вызов',
      description: 'Специальный вызов на летний сезон',
      icon: '☀️',
      type: 'seasonal',
      durationDays: 90,
      xpReward: 2000,
      startDate: new Date('2026-06-01'),
      endDate: new Date('2026-09-01'),
    },
    {
      id: 'challenge_autumn',
      title: 'Осенний вызов',
      description: 'Специальный вызов на осенний сезон',
      icon: '🍂',
      type: 'seasonal',
      durationDays: 90,
      xpReward: 2000,
      startDate: new Date('2026-09-01'),
      endDate: new Date('2026-12-01'),
    },
  ];

  try {
    for (const challenge of challengeData) {
      await db
        .insert(challenges)
        .values(challenge)
        .onConflictDoNothing();
    }
    console.log('✅ Challenges seeded successfully');
  } catch (error) {
    console.error('❌ Error seeding challenges:', error);
  }
}

export async function seedAll() {
  await seedAchievements();
  await seedChallenges();
}
