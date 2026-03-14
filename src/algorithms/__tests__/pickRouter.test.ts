import test from 'node:test';
import assert from 'node:assert/strict';
import { parseCoords, manhattanDistance, nearestNeighbour } from '../pickRouter';

test('parseCoords correctly extracts row and col', () => {
  const coordA1 = parseCoords('A1');
  assert.deepEqual(coordA1, { row: 0, col: 1 });

  const coordB5 = parseCoords('B5');
  assert.deepEqual(coordB5, { row: 1, col: 5 });

  const coordAA12 = parseCoords('AA12');
  assert.deepEqual(coordAA12, { row: 26, col: 12 });
});

test('manhattanDistance calculates correct distances', () => {
  const start = { locationId: '1', shortCode: 'A1', name: 'Rack A-1', row: 0, col: 1 };
  const dest1 = { locationId: '2', shortCode: 'A5', name: 'Rack A-5', row: 0, col: 5 };
  const dest2 = { locationId: '3', shortCode: 'C3', name: 'Rack C-3', row: 2, col: 3 };

  assert.equal(manhattanDistance(start, dest1), 4);
  assert.equal(manhattanDistance(start, dest2), 4);
});

test('nearestNeighbour returns correct naive optimised order', () => {
  const start = { locationId: 'OUT', shortCode: 'OUT', name: 'Output', row: 999, col: 0 };
  const racks = [
    { locationId: '1', shortCode: 'Z1', name: 'Rack Z-1', row: 25, col: 1 },
    { locationId: '2', shortCode: 'A1', name: 'Rack A-1', row: 0, col: 1 },
    { locationId: '3', shortCode: 'M5', name: 'Rack M-5', row: 12, col: 5 },
  ];

  const route = nearestNeighbour(racks, start);

  // Expected order: Z1 (nearest to OUT), M5, A1
  assert.equal(route.length, 3);
  assert.equal(route[0].shortCode, 'Z1');
  assert.equal(route[1].shortCode, 'M5');
  assert.equal(route[2].shortCode, 'A1');
});
