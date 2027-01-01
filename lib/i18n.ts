import { createContext, useContext } from 'react';
import { SaveFailure } from '../types';

export type Language = 'ko' | 'en';

const LANGUAGE_KEY = 'hanbok-lang';

// 게임 제목 Hanbok Match는 로고라서 언어와 상관없이 그대로 둔다
const en = {
  tagline: 'Flip cards. Find pairs.',
  nickname: 'Nickname',
  nicknamePlaceholder: 'Enter Nickname',
  nicknameRequired: 'Please enter a nickname',
  start: 'Start',
  leaderboard: 'Hall of Fame',

  stageProgress: (stage: number, count: number) => `Stage ${stage}/${count}`,
  turns: 'Turns',
  pairs: 'Pairs',
  time: 'Time',
  seconds: (seconds: number) => `${seconds}s`,
  loading: 'Loading...',
  memorize: 'Memorize!',
  skip: 'Skip',
  findPairs: 'Find the pairs!',
  backToMenu: 'Back to Menu',
  restart: 'Restart',

  restartTitle: 'Restart game?',
  restartMessage: 'You will start again from Stage 1.',
  leaveTitle: 'Leave game?',
  leaveMessage: 'Your current progress will be lost.',
  leave: 'Leave',
  keepPlaying: 'Keep Playing',

  stageClear: (stage: number) => `Stage ${stage} Clear!`,
  nextStage: 'Next Stage',
  allClear: 'All Clear!',
  result: (turns: number, seconds: number) => `${turns} turns · ${seconds}s`,
  playAgain: 'Play Again',
  mainMenu: 'Main Menu',

  saving: 'Saving...',
  saved: '✓ Saved',
  tryAgain: 'Try Again',
  saveFailures: {
    offline: { title: 'You are offline', message: 'Reconnect and try again.' },
    'no-response': { title: 'No response', message: "Retrying won't save it twice." },
    server: { title: 'Score not saved', message: 'The server had a problem.' },
    rejected: { title: 'Score not accepted', message: 'Refresh the page to play again.' },
  } as Record<SaveFailure, { title: string; message: string }>,

  leaderboardNote: 'Total turns and time for all stages',
  player: 'Player',
  loadingRecords: 'Loading records...',
  recordsFailed: "Couldn't load the latest records",
  showingCached: 'Showing the last records seen on this device.',
  checkConnection: 'Check your connection and try again.',
  noRecords: 'No records yet.',
  close: 'Close',

  // 아래는 화면 읽기 프로그램에만 알려주는 문구
  board: 'Cards. Use the arrow keys to move.',
  card: (position: number, name: string | null, matched: boolean) =>
    `Card ${position}, ${name ?? 'face down'}${matched ? ', matched' : ''}`,
  cardOpened: (position: number, name: string) => `Card ${position}, ${name}`,
  pairFound: (name: string, left: number) => `${name} pair found. ${left} pairs left`,
  noMatch: (name: string, other: string) => `${name}. No match with ${other}`,
  // constants.ts의 HANBOK_IMAGES와 같은 순서
  imageNames: [
    'Red panda', 'Husky', 'Fox', 'Hedgehog', 'Otter',
    'Cat', 'Penguin', 'Monkey', 'Lamb', 'Rabbit',
    'Cow', 'Leopard', 'Dog', 'Pig', 'Tiger',
    'Lion', 'Deer', 'Panda', 'Koala', 'Capybara',
    'Seal', 'Owl', 'Chipmunk', 'Elephant', 'Quokka',
  ],
};

export type Text = typeof en;

const ko: Text = {
  tagline: '같은 한복 친구를 찾아보세요',
  nickname: '닉네임',
  nicknamePlaceholder: '닉네임 입력',
  nicknameRequired: '닉네임을 입력해 주세요',
  start: '시작',
  leaderboard: '순위표',

  stageProgress: (stage, count) => `${stage}/${count}단계`,
  turns: '턴',
  pairs: '짝',
  time: '시간',
  seconds: (seconds) => `${seconds}초`,
  loading: '준비 중...',
  memorize: '카드를 기억하세요',
  skip: '건너뛰기',
  findPairs: '짝을 찾으세요',
  backToMenu: '메인으로',
  restart: '다시 시작',

  restartTitle: '다시 시작할까요?',
  restartMessage: '1단계부터 다시 시작해요.',
  leaveTitle: '그만할까요?',
  leaveMessage: '지금까지의 진행이 사라져요.',
  leave: '나가기',
  keepPlaying: '계속하기',

  stageClear: (stage) => `${stage}단계 완료!`,
  nextStage: '다음 단계',
  allClear: '완료!',
  result: (turns, seconds) => `${turns}턴 · ${seconds}초`,
  playAgain: '다시 하기',
  mainMenu: '메인으로',

  saving: '저장 중...',
  saved: '✓ 저장됨',
  tryAgain: '다시 시도',
  saveFailures: {
    offline: { title: '인터넷 연결이 끊겼어요', message: '연결한 뒤 다시 시도해 주세요.' },
    'no-response': { title: '응답이 없어요', message: '다시 시도해도 중복 저장되지 않아요.' },
    server: { title: '저장하지 못했어요', message: '서버에 문제가 있었어요.' },
    rejected: { title: '저장할 수 없는 기록이에요', message: '새로고침한 뒤 다시 해주세요.' },
  },

  leaderboardNote: '모든 단계의 턴과 시간을 더한 기록',
  player: '닉네임',
  loadingRecords: '불러오는 중...',
  recordsFailed: '최신 기록을 불러오지 못했어요',
  showingCached: '이 기기에서 마지막으로 본 기록이에요.',
  checkConnection: '연결을 확인하고 다시 시도해 주세요.',
  noRecords: '아직 기록이 없어요.',
  close: '닫기',

  board: '카드 판. 방향키로 이동하세요.',
  card: (position, name, matched) => `${position}번 카드, ${name ?? '뒷면'}${matched ? ', 맞춤' : ''}`,
  cardOpened: (position, name) => `${position}번 카드, ${name}`,
  pairFound: (name, left) => `${name}, 짝을 찾았어요. ${left}쌍 남았어요`,
  noMatch: (name, other) => `${name}, ${other}. 짝이 아니에요`,
  imageNames: [
    '레서판다', '허스키', '여우', '고슴도치', '수달',
    '고양이', '펭귄', '원숭이', '양', '토끼',
    '소', '표범', '강아지', '돼지', '호랑이',
    '사자', '사슴', '판다', '코알라', '카피바라',
    '물범', '부엉이', '다람쥐', '코끼리', '쿼카',
  ],
};

export const TEXT: Record<Language, Text> = { ko, en };

// 저장소를 쓸 수 없는 브라우저 설정에서는 기본값인 한국어로 시작한다
export const loadLanguage = (): Language => {
  try {
    return localStorage.getItem(LANGUAGE_KEY) === 'en' ? 'en' : 'ko';
  } catch {
    return 'ko';
  }
};

export const saveLanguage = (language: Language) => {
  try {
    localStorage.setItem(LANGUAGE_KEY, language);
  } catch {
    // 다음 방문 때 다시 고르면 된다
  }
};

export const TextContext = createContext<Text>(ko);
export const useText = () => useContext(TextContext);
