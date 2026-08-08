export const CARD_WIDTH = 220;
export const CARD_HEIGHT = 104;

// relatives-tree lays nodes out on a grid where each cell is exactly
// `width`×`height` (the props given to ReactFamilyTree) — if that equals the
// card's own size, adjacent cards touch edge-to-edge and connector lines
// (drawn in the space between cells) have nowhere to show. Cells are made
// bigger than the card and the card is centered inside, leaving GRID_GAP of
// breathing room — and room for the connector lines — on every side.
export const GRID_GAP = 28;
export const CELL_WIDTH = CARD_WIDTH + GRID_GAP;
export const CELL_HEIGHT = CARD_HEIGHT + GRID_GAP;
