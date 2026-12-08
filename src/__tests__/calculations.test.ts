import { describe, it, expect } from 'vitest';
import { calculateRoomHeating } from '../algorithms/heatingEngine';
import { calculateRoomCooling } from '../algorithms/coolingEngine';
import { analyzeInsolation, angleToCardinal, calculateSolarGeometry } from '../algorithms/insolationCalculator';
import { generateSmetaForProject } from '../services/smetaService';
import { DEFAULT_PRICES_UZS } from '../config/constants';

const project = {
  regionId: 'tashkent',
  compassNorthAngle: 0,
  wallMaterial: 'brick',
  insulationQuality: 'standard',
  defaultCeilingHeight: 3,
};

const room = {
  _id: 'r1',
  name: 'Mehmonxona',
  roomType: 'living_room',
  area: 32,
  perimeter: 24,
  ceilingHeight: 3,
  points: [
    { x: 0, y: 0 },
    { x: 8, y: 0 },
    { x: 8, y: 4 },
    { x: 0, y: 4 },
  ],
  walls: [
    { id: 'w1', startPoint: { x: 0, y: 0 }, endPoint: { x: 8, y: 0 }, isExternal: true, orientation: 'SOUTH', length: 8 },
    { id: 'w2', startPoint: { x: 8, y: 0 }, endPoint: { x: 8, y: 4 }, isExternal: true, orientation: 'EAST', length: 4 },
  ],
  windows: [{ id: 'win1', wallId: 'w1', position: { x: 2, y: 0 }, width: 2, height: 1.5, orientation: 'SOUTH', type: 'ordinary' }],
  doors: [],
  furniture: [],
  manifoldPosition: { x: 0.4, y: 0.4 },
};

describe('insolation', () => {
  it('maps angles to cardinal directions', () => {
    expect(angleToCardinal(0)).toBe('NORTH');
    expect(angleToCardinal(90)).toBe('EAST');
    expect(angleToCardinal(180)).toBe('SOUTH');
    expect(angleToCardinal(270)).toBe('WEST');
    expect(angleToCardinal(-90)).toBe('WEST');
    expect(angleToCardinal(360)).toBe('NORTH');
  });

  it('summer noon sun is higher than winter noon sun', () => {
    const sun = calculateSolarGeometry(41.3);
    expect(sun.solarNoonAltitude).toBeGreaterThan(sun.winterNoonAltitude);
    expect(sun.daylightHoursSummer).toBeGreaterThan(sun.daylightHoursWinter);
  });

  it('falls back to Tashkent for an unknown region and handles no walls', () => {
    const a = analyzeInsolation('unknown-region', 0, [], []);
    expect(a.heatingMultiplier).toBeGreaterThan(0);
    expect(a.wallBreakdown).toHaveLength(0);
  });
});

describe('heating', () => {
  it('returns positive heat loss, pipe length and boiler power', () => {
    const r = calculateRoomHeating(room, project);
    expect(r.totalHeatLossW).toBeGreaterThan(0);
    expect(r.pipeLengthM).toBeGreaterThan(0);
    expect(r.circuitsCount).toBeGreaterThan(0);
    expect(r.boilerPowerKw).toBeCloseTo((r.totalHeatLossW / 1000) * 1.25, 1);
  });

  it('adds a 10% reserve to the pipe length', () => {
    const r = calculateRoomHeating(room, project);
    expect(r.pipeLengthWithReserveM).toBe(Math.round(r.pipeLengthM * 1.1));
  });

  it('colder region and poor insulation lose more heat', () => {
    const base = calculateRoomHeating(room, project);
    const cold = calculateRoomHeating(room, { ...project, regionId: 'qoraqalpogiston' });
    const poor = calculateRoomHeating(room, { ...project, insulationQuality: 'poor' });
    expect(poor.totalHeatLossW).toBeGreaterThan(base.totalHeatLossW);
    expect(cold.totalHeatLossW).toBeGreaterThanOrEqual(base.totalHeatLossW);
  });
});

describe('cooling', () => {
  it('computes a load and picks an AC size', () => {
    const r = calculateRoomCooling(room, project);
    expect(r.totalCoolingLoadW).toBeGreaterThan(0);
    expect([7000, 9000, 12000, 18000, 24000, 36000]).toContain(r.recommendedBtu);
    expect(r.copperRouteLengthM).toBeGreaterThan(0);
  });

  it('low-E windows reduce the cooling load vs ordinary glass', () => {
    const lowE = { ...room, windows: [{ ...room.windows[0], type: 'low_e' }] };
    expect(calculateRoomCooling(lowE, project).totalCoolingLoadW).toBeLessThan(
      calculateRoomCooling(room, project).totalCoolingLoadW
    );
  });

  it('builds an airflow cone starting at the AC position', () => {
    const r = calculateRoomCooling(room, project);
    expect(r.airflowCone.polygonPoints[0]).toEqual(r.airflowCone.origin);
    expect(r.airflowCone.polygonPoints.length).toBeGreaterThan(3);
  });
});

describe('smeta', () => {
  const heating = calculateRoomHeating(room, project);
  const cooling = calculateRoomCooling(room, project);
  const smeta = generateSmetaForProject('p1', [{ roomId: 'r1', roomName: room.name, area: room.area, heating, cooling }]);

  it('grand total equals the sum of category totals', () => {
    expect(smeta.grandTotalUzs).toBe(
      smeta.totalHeatingCostUzs! + smeta.totalCoolingCostUzs! + smeta.totalInstallationCostUzs!
    );
  });

  it('every item total equals quantity x unit price', () => {
    for (const it of smeta.items!) {
      if (it.id === 'pipe_pex' || it.id === 'eps_insulation' || it.id === 'damping_tape' || it.id === 'install_underfloor') continue; // rounded totals
      expect(it.totalPriceUzs).toBe(it.quantity * it.unitPriceUzs);
    }
  });

  it('converts to USD with the fixed exchange rate', () => {
    expect(smeta.usdExchangeRate).toBe(12850);
    expect(smeta.grandTotalUsd).toBe(Math.round(smeta.grandTotalUzs! / 12850));
  });

  it('prices PEX pipe from the reserve-adjusted length', () => {
    const pipe = smeta.items!.find((i) => i.id === 'pipe_pex')!;
    expect(pipe.quantity).toBe(Math.round(heating.pipeLengthWithReserveM));
    expect(pipe.unitPriceUzs).toBe(DEFAULT_PRICES_UZS.PEX_PIPE_PER_M);
  });
});
