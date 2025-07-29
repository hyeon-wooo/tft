import { EDeckGrade } from 'src/deck/deck.enum';

export const EDeckGradeCutline = {
  [EDeckGrade.S]: 4.2,
  [EDeckGrade.A]: 4.5,
  [EDeckGrade.B]: 4.7,
  [EDeckGrade.C]: 5,
  [EDeckGrade.D]: 8,
};

export const getDeckGradeByPlacementSum = (
  placementSum: number,
  games: number,
) => {
  const avg = placementSum / games;
  if (avg < EDeckGradeCutline[EDeckGrade.S]) return EDeckGrade.S;
  if (avg < EDeckGradeCutline[EDeckGrade.A]) return EDeckGrade.A;
  if (avg < EDeckGradeCutline[EDeckGrade.B]) return EDeckGrade.B;
  if (avg < EDeckGradeCutline[EDeckGrade.C]) return EDeckGrade.C;
  return EDeckGrade.D;
};
export const getDeckGradeByPlacementAvg = (avg: number) => {
  if (avg < EDeckGradeCutline[EDeckGrade.S]) return EDeckGrade.S;
  if (avg < EDeckGradeCutline[EDeckGrade.A]) return EDeckGrade.A;
  if (avg < EDeckGradeCutline[EDeckGrade.B]) return EDeckGrade.B;
  if (avg < EDeckGradeCutline[EDeckGrade.C]) return EDeckGrade.C;
  return EDeckGrade.D;
};
