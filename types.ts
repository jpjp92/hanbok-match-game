import type { Language } from './lib/i18n';

export interface CardType {
  id: number;
  imageId: number;
  src: string;
  matched: boolean;
}

// 'no-response'는 서버에 저장됐는지 알 수 없는 경우
export type SaveFailure = 'offline' | 'no-response' | 'server' | 'rejected';
export type SaveStatus = 'saving' | 'saved' | SaveFailure;
export type LoadStatus = 'loading' | 'ready' | 'error';

export interface ModalProps {
  stage: number; // 1부터 시작
  stageCount: number;
  turns: number;
  time: number;
  saveStatus: SaveStatus; // 마지막 단계에서만 표시
  onRetrySave: () => void;
  onNextStage: () => void;
  onRestart: () => void;
  onToMenu: () => void;
  onShowLeaderboard: () => void;
}

export interface CardProps {
  card: CardType;
  position: number; // 1부터 시작
  tabbable: boolean; // 카드 판에서 Tab으로 들어가는 카드는 한 장뿐이고, 나머지는 방향키로 이동
  onFocus: () => void;
  handleChoice: (card: CardType) => void;
  flipped: boolean;
  disabled: boolean;
  backColor: 'blue' | 'red';
  mismatched: boolean;
}

export interface ConfirmDialogProps {
  title: string;
  message: string;
  confirmLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export interface StartScreenProps {
  language: Language;
  onLanguageChange: (language: Language) => void;
  onStart: (name: string) => void;
  onShowLeaderboard: () => void;
}

export interface LeaderboardEntry {
  id: string;
  name: string;
  turns: number;
  time: number;
  timestamp: number;
}

export interface LeaderboardProps {
  entries: LeaderboardEntry[];
  status: LoadStatus;
  onRetry: () => void;
  onClose: () => void;
}