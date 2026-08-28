/** 足迹数据：新增一行即可在地图上多一个点（免 Key，Leaflet + CARTO 底图）。 */
export interface Place {
  name: string;
  lat: number;
  lng: number;
  date: string;
  description: string;
}

export const places: Place[] = [
  {
    name: '青岛',
    lat: 36.07,
    lng: 120.38,
    date: '2026.05',
    description: '在海边住了一周，每天早起看日出。',
  },
  {
    name: '上海',
    lat: 31.23,
    lng: 121.47,
    date: '2026.03',
    description: '愚园路扫街，胶卷拍完了三卷。',
  },
  {
    name: '杭州',
    lat: 30.27,
    lng: 120.16,
    date: '2025.11',
    description: '九溪烟树，秋天最好的绿。',
  },
  {
    name: '黄山',
    lat: 29.71,
    lng: 118.34,
    date: '2025.07',
    description: '夜爬看日出，山顶的雾像海。',
  },
  {
    name: '重庆',
    lat: 29.56,
    lng: 106.55,
    date: '2025.04',
    description: '8D 城市的立体夜景，LatLng 都会迷路。',
  },
  {
    name: '敦煌',
    lat: 40.14,
    lng: 94.66,
    date: '2024.10',
    description: '莫高窟与鸣沙山，河西走廊的高光时刻。',
  },
];
