import { useEffect, useRef, useState } from 'react';

// 열린 순서대로 쌓인 창. 맨 위 창만 키 입력을 받는다
const openDialogs: symbol[] = [];

// 창이 열려 있는 동안 Tab이 창 안에서만 돌고, 닫히면 원래 있던 곳으로 포커스를 돌려준다.
// onEscape가 없으면 Esc로 닫히지 않는다
export const useDialog = (onEscape?: () => void) => {
  const dialogRef = useRef<HTMLDivElement>(null);
  const onEscapeRef = useRef(onEscape);
  onEscapeRef.current = onEscape;
  // autoFocus가 포커스를 옮기기 전, 첫 렌더링 때 기억
  const [previousFocus] = useState(() => document.activeElement as HTMLElement | null);

  useEffect(() => {
    const id = Symbol();
    const dialog = dialogRef.current!;
    openDialogs.push(id);
    if (!dialog.contains(document.activeElement)) dialog.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (openDialogs.at(-1) !== id) return;
      if (e.key === 'Escape') onEscapeRef.current?.();
      if (e.key !== 'Tab') return;

      const buttons = [...dialog.querySelectorAll<HTMLElement>('button')];
      const first = buttons[0];
      const last = buttons.at(-1);
      const current = document.activeElement;
      const outside = !dialog.contains(current);
      if (e.shiftKey && (outside || current === first || current === dialog)) {
        e.preventDefault();
        last?.focus();
      } else if (!e.shiftKey && (outside || current === last)) {
        e.preventDefault();
        first?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      openDialogs.splice(openDialogs.indexOf(id), 1);
      if (previousFocus?.isConnected) previousFocus.focus({ preventScroll: true });
    };
  }, []);

  return dialogRef;
};
