import prisma from '../config/database';

interface RackCoordinate {
  locationId:   string;
  shortCode:    string;
  name:         string;
  row:          number;   // 0-indexed: A=0, B=1, C=2...
  col:          number;   // 1-indexed: matches shortCode number
}

interface PickStop {
  stopNumber:   number;
  locationId:   string;
  locationName: string;
  shortCode:    string;
  products:     Array<{ productId: string; productName: string; sku: string; qty: number; uom: string }>;
  distanceFromPrev: number;   // Manhattan steps from previous stop
}

interface PickRoute {
  stops:            PickStop[];
  totalDistance:    number;
  naiveDistance:    number;   // Unoptimised order distance
  savingsPct:       number;   // Percentage improvement
}

export function parseCoords(shortCode: string): { row: number; col: number } {
  const match = shortCode.match(/^([A-Z]+)(\d+)$/);
  if (!match) return { row: 0, col: 0 };

  // Convert letter to row index: A=0, B=1, ..., Z=25, AA=26...
  const letters = match[1];
  let row = 0;
  for (let i = 0; i < letters.length; i++) {
    row = row * 26 + (letters.charCodeAt(i) - 65 + 1);
  }
  row -= 1; // 0-indexed

  const col = parseInt(match[2], 10);
  return { row, col };
}

export function manhattanDistance(a: RackCoordinate, b: RackCoordinate): number {
  return Math.abs(a.row - b.row) + Math.abs(a.col - b.col);
}

export function nearestNeighbour(
  racks: RackCoordinate[],
  startCoord: RackCoordinate
): RackCoordinate[] {
  const unvisited = [...racks];
  const route:    RackCoordinate[] = [];
  let current = startCoord;

  while (unvisited.length > 0) {
    let nearestIdx = 0;
    let nearestDist = Infinity;

    for (let i = 0; i < unvisited.length; i++) {
      const d = manhattanDistance(current, unvisited[i]);
      if (d < nearestDist) {
        nearestDist = d;
        nearestIdx = i;
      }
    }

    route.push(unvisited[nearestIdx]);
    current = unvisited[nearestIdx];
    unvisited.splice(nearestIdx, 1);
  }

  return route;
}

function calcTotalDistance(route: RackCoordinate[], start: RackCoordinate): number {
  let total = 0;
  let prev  = start;
  for (const rack of route) {
    total += manhattanDistance(prev, rack);
    prev = rack;
  }
  // Return to start (output zone)
  total += manhattanDistance(prev, start);
  return total;
}

export async function computePickRoute(operationId: string): Promise<PickRoute> {
  // 1. Fetch operation lines with product and location details
  const lines = await prisma.operationLine.findMany({
    where: { operationId },
    include: {
      product:  { select: { id: true, name: true, sku: true, unitOfMeasure: true } },
      location: { select: { id: true, name: true, shortCode: true, type: true } }
    }
  });

  if (lines.length === 0) return { stops: [], totalDistance: 0, naiveDistance: 0, savingsPct: 0 };

  // 2. Parse rack coordinates from shortCodes
  const locationMap = new Map<string, { rack: RackCoordinate; products: PickStop['products'] }>();

  for (const line of lines) {
    const loc = line.location;
    if (loc.type === 'output' || loc.type === 'virtual') continue; // Skip non-pickable locations

    const { row, col } = parseCoords(loc.shortCode);
    const rack: RackCoordinate = {
      locationId: loc.id, shortCode: loc.shortCode, name: loc.name, row, col
    };

    const entry = locationMap.get(loc.id) ?? { rack, products: [] };
    entry.products.push({
      productId:   line.product.id,
      productName: line.product.name,
      sku:         line.product.sku,
      qty:         line.qtyDone > 0 ? line.qtyDone : line.qtyExpected,
      uom:         line.product.unitOfMeasure,
    });
    locationMap.set(loc.id, entry);
  }

  const uniqueRacks = Array.from(locationMap.values()).map(e => e.rack);

  // 3. Define start = Output Zone (col: 0, row: max row + 1 — at the bottom of the grid)
  const outputZone: RackCoordinate = { locationId: 'OUT', shortCode: 'OUT', name: 'Output Zone', row: 999, col: 0 };

  // 4. Nearest neighbour optimisation
  const optimisedOrder = nearestNeighbour(uniqueRacks, outputZone);

  // 5. Calculate distances
  const totalDistance  = calcTotalDistance(optimisedOrder, outputZone);
  const naiveOrder     = uniqueRacks; // Original insertion order
  const naiveDistance  = calcTotalDistance(naiveOrder, outputZone);
  const savingsPct     = naiveDistance > 0
    ? Math.round((1 - totalDistance / naiveDistance) * 100)
    : 0;

  // 6. Build stop list
  let prev = outputZone;
  const stops: PickStop[] = optimisedOrder.map((rack, idx) => {
    const d = manhattanDistance(prev, rack);
    prev = rack;
    const entry = locationMap.get(rack.locationId)!;
    return {
      stopNumber:   idx + 1,
      locationId:   rack.locationId,
      locationName: rack.name,
      shortCode:    rack.shortCode,
      products:     entry.products,
      distanceFromPrev: d,
    };
  });

  return { stops, totalDistance, naiveDistance, savingsPct };
}
