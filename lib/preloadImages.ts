// 일부 이미지가 응답하지 않아도 게임이 멈추지 않도록 하는 최대 대기 시간
const MAX_WAIT_MS = 8000;

// 같은 이미지를 다시 요청하지 않도록 로드 결과를 보관
const loaded = new Map<string, Promise<void>>();

const loadImage = (src: string): Promise<void> => {
  const existing = loaded.get(src);
  if (existing) return existing;

  const img = new Image();
  img.src = src;
  const promise = img.decode().catch(() => {
    // 실패한 이미지는 다음 게임에서 다시 시도 (화면에는 Card의 대체 이미지가 표시됨)
    loaded.delete(src);
  });
  loaded.set(src, promise);
  return promise;
};

// 모든 이미지가 화면에 그릴 준비가 되면 완료. 실패하거나 시간이 지나도 완료 처리
export const preloadImages = async (srcs: string[]): Promise<void> => {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<void>((resolve) => {
    timer = setTimeout(resolve, MAX_WAIT_MS);
  });
  await Promise.race([Promise.all(srcs.map(loadImage)), timeout]);
  clearTimeout(timer);
};
