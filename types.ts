export interface CardType {
  id: number;
  imageId: number;
  src: string;
  matched: boolean;
}

export interface ModalProps {
  stage: number; // 1부터 시작
  nextCardCount: number | null; // 마지막 단계면 null
  turns: number;
  time: number;
  onNextStage: () => void;
  onRestart: () => void;
  onToMenu: () => void;
  onShowLeaderboard: () => void;
}

export interface CardProps {
  card: CardType;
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
  isOpen: boolean;
  onClose: () => void;
}