// 日本の主要都市データ（都道府県庁所在地 + 人口10万人以上の都市）
export const japaneseCities = [
  // 北海道
  { name: "札幌", region: "北海道", lat: 43.06417, lng: 141.34694, population: 1973395 },
  { name: "函館", region: "北海道", lat: 41.76879, lng: 140.72881, population: 265979 },
  { name: "旭川", region: "北海道", lat: 43.77087, lng: 142.36489, population: 339605 },
  { name: "釧路", region: "北海道", lat: 42.98497, lng: 144.38147, population: 174742 },
  { name: "帯広", region: "北海道", lat: 42.92401, lng: 143.19604, population: 169327 },
  { name: "北見", region: "北海道", lat: 43.80395, lng: 143.89060, population: 120284 },
  { name: "苫小牧", region: "北海道", lat: 42.63414, lng: 141.60569, population: 172737 },
  
  // 東北
  { name: "青森", region: "青森県", lat: 40.82444, lng: 140.74028, population: 287648 },
  { name: "八戸", region: "青森県", lat: 40.51222, lng: 141.48889, population: 231257 },
  { name: "盛岡", region: "岩手県", lat: 39.70361, lng: 141.15250, population: 297631 },
  { name: "仙台", region: "宮城県", lat: 38.26889, lng: 140.87194, population: 1096704 },
  { name: "石巻", region: "宮城県", lat: 38.43414, lng: 141.30287, population: 147214 },
  { name: "秋田", region: "秋田県", lat: 39.71861, lng: 140.10250, population: 318732 },
  { name: "山形", region: "山形県", lat: 38.24056, lng: 140.36333, population: 253832 },
  { name: "福島", region: "福島県", lat: 37.75000, lng: 140.46778, population: 294247 },
  { name: "郡山", region: "福島県", lat: 37.40000, lng: 140.38333, population: 335444 },
  { name: "いわき", region: "福島県", lat: 37.05000, lng: 140.88333, population: 344860 },
  
  // 関東
  { name: "水戸", region: "茨城県", lat: 36.34139, lng: 140.44667, population: 271589 },
  { name: "つくば", region: "茨城県", lat: 36.08344, lng: 140.07663, population: 238348 },
  { name: "宇都宮", region: "栃木県", lat: 36.56583, lng: 139.88361, population: 518594 },
  { name: "小山", region: "栃木県", lat: 36.31472, lng: 139.80083, population: 167023 },
  { name: "前橋", region: "群馬県", lat: 36.39111, lng: 139.06083, population: 336539 },
  { name: "高崎", region: "群馬県", lat: 36.32222, lng: 139.00333, population: 375233 },
  { name: "太田", region: "群馬県", lat: 36.29139, lng: 139.37528, population: 219807 },
  { name: "さいたま", region: "埼玉県", lat: 35.85694, lng: 139.64889, population: 1295607 },
  { name: "川越", region: "埼玉県", lat: 35.92139, lng: 139.48555, population: 352762 },
  { name: "川口", region: "埼玉県", lat: 35.80521, lng: 139.72067, population: 592373 },
  { name: "所沢", region: "埼玉県", lat: 35.79916, lng: 139.46820, population: 344194 },
  { name: "越谷", region: "埼玉県", lat: 35.89056, lng: 139.78333, population: 337498 },
  { name: "千葉", region: "千葉県", lat: 35.60472, lng: 140.12333, population: 971882 },
  { name: "船橋", region: "千葉県", lat: 35.69493, lng: 139.98311, population: 636790 },
  { name: "松戸", region: "千葉県", lat: 35.78298, lng: 139.90089, population: 492199 },
  { name: "市川", region: "千葉県", lat: 35.72080, lng: 139.93111, population: 485838 },
  { name: "柏", region: "千葉県", lat: 35.86436, lng: 139.97500, population: 426468 },
  { name: "東京", region: "東京都", lat: 35.68949, lng: 139.69222, population: 13515271 },
  { name: "新宿", region: "東京都", lat: 35.68944, lng: 139.69167, population: 346425 },
  { name: "渋谷", region: "東京都", lat: 35.66389, lng: 139.69806, population: 224533 },
  { name: "品川", region: "東京都", lat: 35.60906, lng: 139.73018, population: 386855 },
  { name: "横浜", region: "神奈川県", lat: 35.44778, lng: 139.64250, population: 3724844 },
  { name: "川崎", region: "神奈川県", lat: 35.52056, lng: 139.71722, population: 1475213 },
  { name: "相模原", region: "神奈川県", lat: 35.57107, lng: 139.37313, population: 722973 },
  { name: "横須賀", region: "神奈川県", lat: 35.28361, lng: 139.67167, population: 409478 },
  { name: "藤沢", region: "神奈川県", lat: 35.33917, lng: 139.49083, population: 423894 },
  
  // 中部
  { name: "新潟", region: "新潟県", lat: 37.90222, lng: 139.02361, population: 810157 },
  { name: "長岡", region: "新潟県", lat: 37.44639, lng: 138.85111, population: 275133 },
  { name: "富山", region: "富山県", lat: 36.69528, lng: 137.21139, population: 418686 },
  { name: "金沢", region: "石川県", lat: 36.59444, lng: 136.62556, population: 465699 },
  { name: "福井", region: "福井県", lat: 36.06528, lng: 136.22194, population: 266796 },
  { name: "甲府", region: "山梨県", lat: 35.66389, lng: 138.56833, population: 193125 },
  { name: "長野", region: "長野県", lat: 36.65139, lng: 138.18111, population: 377598 },
  { name: "松本", region: "長野県", lat: 36.23806, lng: 137.97194, population: 241145 },
  { name: "岐阜", region: "岐阜県", lat: 35.39111, lng: 136.72222, population: 413136 },
  { name: "静岡", region: "静岡県", lat: 34.97694, lng: 138.38306, population: 704989 },
  { name: "浜松", region: "静岡県", lat: 34.71028, lng: 137.72611, population: 797980 },
  { name: "沼津", region: "静岡県", lat: 35.09583, lng: 138.86333, population: 195633 },
  { name: "富士", region: "静岡県", lat: 35.16139, lng: 138.67639, population: 254027 },
  { name: "名古屋", region: "愛知県", lat: 35.18028, lng: 136.90667, population: 2295638 },
  { name: "豊橋", region: "愛知県", lat: 34.76917, lng: 137.39139, population: 374765 },
  { name: "岡崎", region: "愛知県", lat: 34.95528, lng: 137.17444, population: 381051 },
  { name: "一宮", region: "愛知県", lat: 35.30389, lng: 136.80301, population: 386410 },
  { name: "豊田", region: "愛知県", lat: 35.08333, lng: 137.15611, population: 422542 },
  { name: "春日井", region: "愛知県", lat: 35.24806, lng: 136.97194, population: 311811 },
  
  // 近畿
  { name: "津", region: "三重県", lat: 34.73028, lng: 136.50861, population: 279886 },
  { name: "四日市", region: "三重県", lat: 34.96528, lng: 136.62472, population: 311031 },
  { name: "大津", region: "滋賀県", lat: 35.00444, lng: 135.86833, population: 340973 },
  { name: "京都", region: "京都府", lat: 35.02139, lng: 135.75556, population: 1475183 },
  { name: "大阪", region: "大阪府", lat: 34.69374, lng: 135.50218, population: 2691185 },
  { name: "堺", region: "大阪府", lat: 34.57333, lng: 135.48306, population: 839310 },
  { name: "豊中", region: "大阪府", lat: 34.78194, lng: 135.46972, population: 395479 },
  { name: "吹田", region: "大阪府", lat: 34.75917, lng: 135.51667, population: 374468 },
  { name: "高槻", region: "大阪府", lat: 34.84833, lng: 135.61678, population: 351829 },
  { name: "枚方", region: "大阪府", lat: 34.81333, lng: 135.65000, population: 404152 },
  { name: "東大阪", region: "大阪府", lat: 34.67944, lng: 135.60056, population: 502784 },
  { name: "神戸", region: "兵庫県", lat: 34.69139, lng: 135.18306, population: 1537272 },
  { name: "姫路", region: "兵庫県", lat: 34.81528, lng: 134.68639, population: 536270 },
  { name: "西宮", region: "兵庫県", lat: 34.73758, lng: 135.34189, population: 488376 },
  { name: "尼崎", region: "兵庫県", lat: 34.73333, lng: 135.40625, population: 452563 },
  { name: "明石", region: "兵庫県", lat: 34.64306, lng: 134.99694, population: 293409 },
  { name: "加古川", region: "兵庫県", lat: 34.75685, lng: 134.84126, population: 267435 },
  { name: "奈良", region: "奈良県", lat: 34.68528, lng: 135.83278, population: 360310 },
  { name: "和歌山", region: "和歌山県", lat: 34.22611, lng: 135.16750, population: 364154 },
  
  // 中国
  { name: "鳥取", region: "鳥取県", lat: 35.50361, lng: 134.23833, population: 193717 },
  { name: "松江", region: "島根県", lat: 35.47222, lng: 133.04806, population: 206230 },
  { name: "岡山", region: "岡山県", lat: 34.66167, lng: 133.93500, population: 719474 },
  { name: "倉敷", region: "岡山県", lat: 34.60194, lng: 133.76583, population: 483901 },
  { name: "広島", region: "広島県", lat: 34.39639, lng: 132.45944, population: 1194034 },
  { name: "福山", region: "広島県", lat: 34.48333, lng: 133.36667, population: 464811 },
  { name: "呉", region: "広島県", lat: 34.24833, lng: 132.56583, population: 228552 },
  { name: "山口", region: "山口県", lat: 34.18583, lng: 131.47139, population: 197422 },
  { name: "下関", region: "山口県", lat: 33.95000, lng: 130.94000, population: 268517 },
  
  // 四国
  { name: "徳島", region: "徳島県", lat: 34.06583, lng: 134.55944, population: 258554 },
  { name: "高松", region: "香川県", lat: 34.34028, lng: 134.04333, population: 419133 },
  { name: "松山", region: "愛媛県", lat: 33.84167, lng: 132.76611, population: 514865 },
  { name: "高知", region: "高知県", lat: 33.55972, lng: 133.53111, population: 337190 },
  
  // 九州・沖縄
  { name: "福岡", region: "福岡県", lat: 33.60639, lng: 130.41806, population: 1538681 },
  { name: "北九州", region: "福岡県", lat: 33.88333, lng: 130.88333, population: 961286 },
  { name: "久留米", region: "福岡県", lat: 33.31667, lng: 130.50833, population: 304552 },
  { name: "佐賀", region: "佐賀県", lat: 33.24944, lng: 130.29889, population: 236372 },
  { name: "長崎", region: "長崎県", lat: 32.74472, lng: 129.87361, population: 429508 },
  { name: "佐世保", region: "長崎県", lat: 33.17944, lng: 129.71494, population: 255439 },
  { name: "熊本", region: "熊本県", lat: 32.78972, lng: 130.74167, population: 740822 },
  { name: "大分", region: "大分県", lat: 33.23806, lng: 131.61250, population: 478146 },
  { name: "宮崎", region: "宮崎県", lat: 31.91111, lng: 131.42389, population: 400034 },
  { name: "鹿児島", region: "鹿児島県", lat: 31.56028, lng: 130.55806, population: 599814 },
  { name: "那覇", region: "沖縄県", lat: 26.21250, lng: 127.68111, population: 317625 }
];

// 最も近い都市を見つける関数
export function findNearestCity(lat, lng) {
  let nearestCity = null;
  let minDistance = Infinity;
  
  for (const city of japaneseCities) {
    // ハバーサイン公式で距離を計算
    const distance = calculateDistance(lat, lng, city.lat, city.lng);
    if (distance < minDistance) {
      minDistance = distance;
      nearestCity = {
        city: city.name,
        region: city.region,
        distance: Math.round(distance)
      };
    }
  }
  
  return nearestCity;
}

// 2点間の距離を計算（km）
function calculateDistance(lat1, lng1, lat2, lng2) {
  const R = 6371; // 地球の半径（km）
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * 
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function toRad(deg) {
  return deg * (Math.PI / 180);
}