
// 사용자가 public/images 폴더에 이미지를 넣으면 이 경로들이 작동합니다.
// 이미지가 로드되지 않으면 Card 컴포넌트의 onError에 의해 대체 이미지가 표시됩니다.

export const HANBOK_IMAGES = [
  "/images/1.jpg",
  "/images/2.jpg",
  "/images/3.jpg",
  "/images/4.jpg",
  "/images/5.jpg",
  "/images/6.jpg",
  "/images/7.jpg",
  "/images/8.jpg",
  "/images/9.jpg",
  "/images/10.jpg",
  "/images/11.jpg",
  "/images/12.jpg",
  "/images/13.jpg",
  "/images/14.jpg",
  "/images/15.jpg"
];

// 화면 읽기 프로그램에 알려줄 이름. HANBOK_IMAGES와 같은 순서
const IMAGE_NAMES = [
  'Red panda', 'Husky', 'Fox', 'Hedgehog', 'Otter',
  'Cat', 'Penguin', 'Monkey', 'Lamb', 'Rabbit',
  'Cow', 'Leopard', 'Dog', 'Pig', 'Tiger',
];

export const imageName = (src: string) => IMAGE_NAMES[HANBOK_IMAGES.indexOf(src)] ?? 'Unknown';
