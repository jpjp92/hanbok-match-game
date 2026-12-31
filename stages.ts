export interface Stage {
  pairs: number;
  columns: number;
  previewSeconds: number;
}

// 카드 판의 틀 크기는 모든 단계가 같고, 카드가 틀을 가득 채우도록 늘어난다.
// 카드 8장은 3×3으로 놓고 가운데 칸을 장식으로 채운다
export const STAGES: Stage[] = [
  { pairs: 3, columns: 3, previewSeconds: 3 },
  { pairs: 4, columns: 3, previewSeconds: 4 },
  { pairs: 6, columns: 4, previewSeconds: 6 },
  { pairs: 8, columns: 4, previewSeconds: 8 },
  { pairs: 10, columns: 5, previewSeconds: 10 },
];
