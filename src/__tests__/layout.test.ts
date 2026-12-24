import { isCompact, sceneLayout } from '@/domain/layout';

const none = { board: false, crowded: false };

test('phones are compact in both orientations and tablets are not', () => {
  expect([isCompact(360, 640), isCompact(740, 360), isCompact(768, 1024), isCompact(1024, 768)]).toEqual([true, true, false, false]);
});
test('uses two columns only when there is width for them', () => {
  expect([sceneLayout(360, 640, none), sceneLayout(740, 360, none), sceneLayout(768, 1024, none), sceneLayout(1024, 768, none)].map(l => l.columns)).toEqual([false, true, false, true]);
});
test('on phones the picture gives way when the activity needs the room', () => {
  expect(sceneLayout(360, 640, { board: true, crowded: true }).pictureHeight).toBe(0);
  expect(sceneLayout(740, 360, { board: true, crowded: false }).pictureHeight).toBe(0);
  expect(sceneLayout(320, 568, { board: true, crowded: false }).pictureHeight).toBe(0);
  expect(sceneLayout(1024, 768, { board: true, crowded: true }).pictureHeight).toBeGreaterThan(0);
});
test('on phones the picture is larger when it is alone', () => {
  expect(sceneLayout(360, 640, none).pictureHeight).toBeGreaterThan(sceneLayout(360, 640, { board: true, crowded: false }).pictureHeight);
});
