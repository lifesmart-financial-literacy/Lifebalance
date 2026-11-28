import { LIFE_AREAS } from './lifeAreas';

export const MONEY_ACTIONS = {
  health:
    'See if you can set aside some money within your budget to spend on better nutrition and exercise.',
  family:
    'Create a "relationship fund" for trips, shared meals or meaningful gifts. Schedule one experience this month and pay for it upfront so it really happens.',
  career:
    'Invest in a skill course, mentor or certification that advances you toward a role you truly want. Treat it as a high-return asset, not an expense.',
  lifestyle:
    'Pre-plan fun experiences (concert, adventure day) instead of impulse buys to ensure lasting happiness.',
  housing:
    'Build or top-up an emergency fund (3-6 months expenses) or pay down high-interest debt. This single move reduces financial anxiety quickly.',
  giving:
    'Automate a monthly donation or set up a giving-pot for spontaneous causes. Align with values so generosity becomes a habit, not an after-thought.',
  growth:
    'Allocate a "growth pot" for books, courses or retreats that stretch your mind. Commit to one paid learning experience in the next quarter.',
};

export const TIME_ACTIONS = {
  health:
    'Block 3×30-minute exercise or meditation sessions into your calendar this week. Protect them like appointments.',
  family:
    'Schedule a weekly device-free meal or call with loved ones. Consistency matters more than extravagant plans.',
  career:
    'Dedicate one evening a week to career reflection, networking or portfolio projects that align with long-term goals.',
  lifestyle:
    'Reserve at least half a day each month for a low-cost hobby or local adventure you keep postponing.',
  housing:
    'Use a weekend block to review insurance, create a household emergency plan, or declutter to make your home feel safer.',
  giving:
    'Pledge two hours a month to a cause you care about (mentoring, community clean-up). Put the first date in your calendar now.',
  growth:
    'Book a regular "learning hour" each week for reading, journaling or an online course to keep purpose front-of-mind.',
};

export const getFallbackTimeAction = (averages, biggestTime) => {
  if (averages.now >= 8) {
    return "You're already doing great! Consider this a reminder to maintain your current time management habits and maybe share your wisdom with others who could benefit from your approach.";
  }

  if (biggestTime.value < 2) {
    return 'Your life areas are quite balanced! Focus on maintaining this equilibrium rather than making big changes. Small, consistent improvements in any area will compound over time.';
  }

  if (averages.now >= 6) {
    return 'You\'re on the right track! Look for small pockets of time in your day (commute, waiting rooms, meal prep) to invest in activities that align with your values and goals.';
  }

  return 'Start with small, manageable time commitments. Even 15 minutes daily in areas that matter to you can create meaningful change over time. Remember, consistency beats intensity.';
};

export const getFallbackMoneyAction = (averages, biggestMoney) => {
  if (averages.now >= 8) {
    return "You're already in a great financial position! Consider this a reminder to maintain your current spending habits and maybe help others develop similar financial discipline.";
  }

  if (biggestMoney.value < 2) {
    return 'Your financial priorities are quite balanced! Focus on maintaining this equilibrium rather than making big changes. Small, consistent financial habits will compound over time.';
  }

  if (averages.now >= 6) {
    return "You're on the right track! Look for small ways to optimize your spending and saving. Even small adjustments to daily habits can create meaningful financial change over time.";
  }

  return 'Start with small, manageable financial commitments. Even setting aside a small amount regularly can create meaningful change over time. Remember, consistency beats intensity.';
};

/** Resolve the shared area id from a jump object that may only have a legacy label. */
export function resolveAreaId(jump) {
  if (!jump) return null;
  if (jump.id && MONEY_ACTIONS[jump.id]) return jump.id;
  if (jump.area) {
    const match = LIFE_AREAS.find((area) => area.id === jump.area || area.label === jump.area);
    if (match) return match.id;
  }
  return null;
}

export function getMoneyAction(jump, averages = { now: 0 }) {
  const areaId = resolveAreaId(jump);
  if (areaId && MONEY_ACTIONS[areaId]) return MONEY_ACTIONS[areaId];
  return getFallbackMoneyAction(averages, jump || { value: 0 });
}

export function getTimeAction(jump, averages = { now: 0 }) {
  const areaId = resolveAreaId(jump);
  if (areaId && TIME_ACTIONS[areaId]) return TIME_ACTIONS[areaId];
  return getFallbackTimeAction(averages, jump || { value: 0 });
}
