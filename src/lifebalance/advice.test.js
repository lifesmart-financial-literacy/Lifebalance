import { LIFE_AREAS } from './lifeAreas';
import {
  MONEY_ACTIONS,
  TIME_ACTIONS,
  getMoneyAction,
  getTimeAction,
  getFallbackMoneyAction,
  getFallbackTimeAction,
  resolveAreaId,
} from './advice';

const averages = { now: 4, money: 7, time: 7 };
const jump = (id) => ({ id, area: LIFE_AREAS.find((a) => a.id === id).label, value: 3 });

test('every life area has specific money and time advice', () => {
  LIFE_AREAS.forEach(({ id }) => {
    expect(MONEY_ACTIONS[id]).toBeTruthy();
    expect(TIME_ACTIONS[id]).toBeTruthy();
    expect(getMoneyAction(jump(id), averages)).toBe(MONEY_ACTIONS[id]);
    expect(getTimeAction(jump(id), averages)).toBe(TIME_ACTIONS[id]);
  });
});

test('Health & Well-being and Personal Growth & Purpose get specific advice, not the generic fallback', () => {
  const healthMoney = getMoneyAction(jump('health'), averages);
  const healthTime = getTimeAction(jump('health'), averages);
  const growthMoney = getMoneyAction(jump('growth'), averages);
  const growthTime = getTimeAction(jump('growth'), averages);
  const fallbackMoney = getFallbackMoneyAction(averages, { value: 3 });
  const fallbackTime = getFallbackTimeAction(averages, { value: 3 });

  expect(healthMoney).toMatch(/nutrition and exercise/);
  expect(healthTime).toMatch(/exercise or meditation/);
  expect(growthMoney).toMatch(/growth pot/);
  expect(growthTime).toMatch(/learning hour/);

  expect(healthMoney).not.toBe(fallbackMoney);
  expect(healthTime).not.toBe(fallbackTime);
  expect(growthMoney).not.toBe(fallbackMoney);
  expect(growthTime).not.toBe(fallbackTime);
});

test('advice is looked up by shared id, even when the display label does not match', () => {
  // These are the historical mismatched labels that used to always miss the map.
  expect(getMoneyAction({ id: 'health', area: 'Health & Wellbeing', value: 3 }, averages)).toBe(
    MONEY_ACTIONS.health,
  );
  expect(getTimeAction({ id: 'health', area: 'Health & Wellbeing', value: 3 }, averages)).toBe(
    TIME_ACTIONS.health,
  );
  expect(getMoneyAction({ id: 'growth', area: 'Growth & Purpose', value: 3 }, averages)).toBe(
    MONEY_ACTIONS.growth,
  );
  expect(getTimeAction({ id: 'growth', area: 'Growth & Purpose', value: 3 }, averages)).toBe(
    TIME_ACTIONS.growth,
  );
});

test('canonical labels still resolve when an older caller only passes the area name', () => {
  expect(resolveAreaId({ area: 'Health & Well-being' })).toBe('health');
  expect(resolveAreaId({ area: 'Personal Growth & Purpose' })).toBe('growth');
  expect(getMoneyAction({ area: 'Health & Well-being', value: 3 }, averages)).toBe(MONEY_ACTIONS.health);
  expect(getMoneyAction({ area: 'Personal Growth & Purpose', value: 3 }, averages)).toBe(
    MONEY_ACTIONS.growth,
  );
});

test('unknown areas fall back to generic advice', () => {
  const unknown = { id: 'not-an-area', area: 'Something Else', value: 3 };
  expect(getMoneyAction(unknown, averages)).toBe(getFallbackMoneyAction(averages, unknown));
  expect(getTimeAction(unknown, averages)).toBe(getFallbackTimeAction(averages, unknown));
});
