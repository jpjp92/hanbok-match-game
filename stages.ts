export interface Stage {
  pairs: number;
  columns: number;
  previewSeconds: number;
}

// 카드 판의 틀 크기는 모든 단계가 같고, 열 수에 따라 카드 크기만 달라진다
export const STAGES: Stage[] = [
  { pairs: 3, columns: 3, previewSeconds: 3 },
  { pairs: 4, columns: 4, previewSeconds: 4 },
  { pairs: 6, columns: 4, previewSeconds: 6 },
  { pairs: 8, columns: 4, previewSeconds: 8 },
  { pairs: 10, columns: 5, previewSeconds: 10 },
];
