import type { ImageMetadata } from 'astro';

/**
 * 相册数据：图片放 src/assets/photos/（走 astro:assets 优化），
 * 元数据在下面登记一行即可。字段参考 spring_blogs 的胶片档案。
 */
const images = import.meta.glob<{ default: ImageMetadata }>(
  '../assets/photos/*.jpg',
  { eager: true },
);

export interface Photo {
  id: string;
  title: string;
  date: string;
  camera: string;
  lens: string;
  filmStock: string;
  settings: string;
  location: string;
  description: string;
  src: ImageMetadata;
}

function photo(id: string, meta: Omit<Photo, 'id' | 'src'>): Photo {
  const img = images[`../assets/photos/${id}.jpg`];
  if (!img) throw new Error(`照片 ${id}.jpg 不存在于 src/assets/photos/`);
  return { id, src: img.default, ...meta };
}

export const photos: Photo[] = [
  photo('film-camera', {
    title: '老伙计',
    date: '2026.08.17',
    camera: 'Nikon FM2',
    lens: 'Nikkor 50mm f/1.4',
    filmStock: 'Kodak Tri-X 400',
    settings: 'f/2.8 · 1/250s',
    location: '家中窗台',
    description: '陪我五年的机械机身，快门声依然干脆。',
  }),
  photo('misty-mountain', {
    title: '晨雾过山',
    date: '2026.07.02',
    camera: 'Contax T2',
    lens: 'Sonnar 38mm f/2.8',
    filmStock: 'Kodak Portra 400',
    settings: 'f/5.6 · 1/125s',
    location: '黄山',
    description: '等了一个小时，雾终于让出一条缝。',
  }),
  photo('city-night', {
    title: '十一点的十字路口',
    date: '2026.06.21',
    camera: 'Nikon FM2',
    lens: 'Nikkor 35mm f/2',
    filmStock: 'CineStill 800T',
    settings: 'f/2 · 1/60s',
    location: '重庆·解放碑',
    description: '钨丝灯把雨后的柏油路染成蓝红色。',
  }),
  photo('coffee-desk', {
    title: '写作日的桌面',
    date: '2026.05.30',
    camera: 'Contax T2',
    lens: 'Sonnar 38mm f/2.8',
    filmStock: 'Ilford HP5 Plus',
    settings: 'f/4 · 1/30s',
    location: '楼下咖啡馆',
    description: '黑白的午后，只有咖啡是热的。',
  }),
  photo('sea-dawn', {
    title: '四点五十分的海',
    date: '2026.05.02',
    camera: 'Pentax 67',
    lens: '105mm f/2.4',
    filmStock: 'Kodak Gold 200',
    settings: 'f/8 · 1/125s',
    location: '青岛·石老人',
    description: '为了这十分钟，凌晨三点起床也值。',
  }),
  photo('forest-path', {
    title: '林间小径',
    date: '2026.04.12',
    camera: 'Olympus mju-II',
    lens: '35mm f/2.8',
    filmStock: 'Fuji Pro 400H',
    settings: 'f/5.6 · 自动',
    description: '口袋机随手一拍，颜色却很像记忆。',
    location: '杭州·九溪',
  }),
  photo('street-rain', {
    title: '阵雨过后',
    date: '2026.03.08',
    camera: 'Nikon FM2',
    lens: 'Nikkor 50mm f/1.4',
    filmStock: 'Kodak Portra 400',
    settings: 'f/1.8 · 1/500s',
    location: '上海·愚园路',
    description: '梧桐叶上的水还没干，行人先干了。',
  }),
];
