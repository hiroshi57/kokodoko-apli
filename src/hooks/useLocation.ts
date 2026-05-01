import { useState } from 'react';
import * as Location from 'expo-location';
import { LocationInfo } from '../types';

// Google Maps Geocoding API（後で.envに移す）
const GOOGLE_API_KEY = 'YOUR_GOOGLE_API_KEY';

export function useLocation() {
  const [info, setInfo] = useState<LocationInfo>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchAll = async (selected: string[]) => {
    setLoading(true);
    setError(null);
    try {
      // GPS取得
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setError('位置情報の許可が必要です');
        return;
      }
      const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
      const { latitude, longitude } = loc.coords;

      const result: LocationInfo = {};

      // 住所・郵便番号（逆ジオコーディング）
      if (selected.includes('address') || selected.includes('postalCode')) {
        const address = await fetchAddress(latitude, longitude);
        if (selected.includes('address')) result.address = address.fullAddress;
        if (selected.includes('postalCode')) result.postalCode = address.postalCode;
      }

      // 最寄り駅
      if (selected.includes('station')) {
        result.station = await fetchNearestStation(latitude, longitude);
      }

      // 近くの目印
      if (selected.includes('landmark')) {
        result.landmarks = await fetchLandmarks(latitude, longitude);
      }

      setInfo(result);
    } catch (e) {
      setError('情報を取得できませんでした。もう一度試してください');
    } finally {
      setLoading(false);
    }
  };

  return { info, loading, error, fetchAll };
}

// 逆ジオコーディング（住所・郵便番号取得）
async function fetchAddress(lat: number, lng: number): Promise<{ fullAddress: string; postalCode: string }> {
  // Expo組み込みの逆ジオコーディング（APIキー不要）
  const result = await Location.reverseGeocodeAsync({ latitude: lat, longitude: lng });
  if (result.length === 0) throw new Error('住所が取得できませんでした');

  const r = result[0];
  const fullAddress = [r.region, r.city, r.district, r.street, r.streetNumber]
    .filter(Boolean)
    .join('');

  // zipcloud APIで郵便番号を取得
  const postalCode = await fetchPostalCode(lat, lng);

  return { fullAddress, postalCode };
}

// zipcloudで郵便番号取得（住所文字列から）
async function fetchPostalCode(lat: number, lng: number): Promise<string> {
  try {
    // Expo reverseGeocodeからpostalCodeを取得
    const result = await Location.reverseGeocodeAsync({ latitude: lat, longitude: lng });
    if (result[0]?.postalCode) {
      return result[0].postalCode;
    }
    return '取得できませんでした';
  } catch {
    return '取得できませんでした';
  }
}

// HeartRails Express APIで最寄り駅取得
async function fetchNearestStation(lat: number, lng: number): Promise<string> {
  try {
    const url = `https://express.heartrails.com/api/json?method=getStations&x=${lng}&y=${lat}`;
    const res = await fetch(url);
    const json = await res.json();
    const stations = json.response?.station;
    if (stations && stations.length > 0) {
      const s = stations[0];
      return `${s.name}駅（${s.line}・約${s.distance}）`;
    }
    return '近くに駅が見つかりませんでした';
  } catch {
    return '取得できませんでした';
  }
}

// Google Places APIで周辺ランドマーク取得（上位3件）
async function fetchLandmarks(lat: number, lng: number): Promise<string[]> {
  try {
    if (GOOGLE_API_KEY === 'YOUR_GOOGLE_API_KEY') {
      // APIキー未設定の場合はダミーデータ
      return ['（APIキー設定後に表示されます）'];
    }
    const url = `https://maps.googleapis.com/maps/api/place/nearbysearch/json?location=${lat},${lng}&rankby=prominence&type=establishment&key=${GOOGLE_API_KEY}`;
    const res = await fetch(url);
    const json = await res.json();
    return (json.results ?? [])
      .slice(0, 3)
      .map((p: { name: string }) => p.name);
  } catch {
    return ['取得できませんでした'];
  }
}
