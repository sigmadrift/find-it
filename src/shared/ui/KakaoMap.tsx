import { useEffect, useRef, useState } from 'react';
import { MapPin } from 'lucide-react';

interface KakaoMapProps {
  /** 지도 위 표시와 안내문에 쓰는 장소 이름 */
  place: string;
  /** 지도 검색어. 없으면 장소 이름으로 찾는다. */
  query?: string;
  /** 지도 아래에 붙이는 설명 */
  note?: string;
  className?: string;
}

const KAKAO_SDK_URL =
  'https://dapi.kakao.com/v2/maps/sdk.js?appkey=81817b0c6c4ccb3a91340d84e5b8a3ac&libraries=services&autoload=false';

// 지도는 상세 화면에서만 쓴다. 첫 화면을 막지 않도록 SDK는 지도를 처음 그릴 때 한 번만 싣는다.
let kakaoSdk: Promise<void> | undefined;
const loadKakaoSdk = () => {
  kakaoSdk ??= new Promise<void>((resolve, reject) => {
    const script = document.createElement('script');
    script.src = KAKAO_SDK_URL;
    script.async = true;
    script.onload = () => (window as any).kakao.maps.load(() => resolve());
    script.onerror = () => {
      script.remove();
      kakaoSdk = undefined;
      reject(new Error('카카오 지도 SDK를 불러오지 못했습니다.'));
    };
    document.head.appendChild(script);
  });
  return kakaoSdk;
};

const KakaoMap = ({ place, query = place, note, className }: KakaoMapProps) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const [isKakaoLoaded, setIsKakaoLoaded] = useState(false);
  // 장소 검색이 실제로 성공해 지도를 표시했을 때만 true (그 전까지는 placeholder)
  const [mapReady, setMapReady] = useState(false);

  useEffect(() => {
    let canceled = false;
    loadKakaoSdk().then(
      () => {
        if (!canceled) setIsKakaoLoaded(true);
      },
      () => {} // 못 실으면 placeholder 유지
    );
    return () => {
      canceled = true;
    };
  }, []);

  useEffect(() => {
    if (!isKakaoLoaded || typeof window === 'undefined' || !query) {
      return;
    }

    const container = mapRef.current;
    if (!container) return;

    const kakao = (window as any).kakao;
    if (!kakao || !kakao.maps) {
      return;
    }

    let canceled = false;
    setMapReady(false);

    const renderMap = () => {
      if (canceled) return;
      try {
        const ps = new kakao.maps.services.Places();

        ps.keywordSearch(query, (data: any, status: any) => {
          if (
            canceled ||
            status !== kakao.maps.services.Status.OK ||
            !Array.isArray(data) ||
            data.length === 0
          ) {
            return; // 실패 → placeholder 유지
          }

          // 지도는 장소를 찾은 뒤에만 만든다. 먼저 만들면 못 찾았을 때 엉뚱한 곳의 지도가 안내문을 덮는다.
          const coords = new kakao.maps.LatLng(
            parseFloat(data[0].y),
            parseFloat(data[0].x)
          );

          const map = new kakao.maps.Map(container, {
            center: coords,
            level: 3
          });
          new kakao.maps.Marker({ map, position: coords });

          const content = document.createElement('div');
          content.className =
            'flex rounded-control border border-line bg-paper px-2 py-1';
          const label = document.createElement('span');
          label.className = 'text-caption text-ink';
          label.textContent = place;
          content.appendChild(label);

          new kakao.maps.CustomOverlay({
            map,
            position: coords,
            content,
            yAnchor: 2.8
          });

          setMapReady(true);
          // 설명 줄이 붙으면 지도 영역이 줄어든다. 줄어든 크기에 맞춰 다시 그린다.
          requestAnimationFrame(() => {
            if (canceled) return;
            map.relayout();
            map.setCenter(coords);
          });
        });
      } catch {
        // SDK 키/도메인 문제 등 → placeholder 유지
      }
    };

    renderMap();

    return () => {
      canceled = true;
      container.innerHTML = '';
    };
  }, [place, query, isKakaoLoaded]);

  return (
    <div className={`flex flex-col ${className ?? ''}`}>
      <div className="relative min-h-0 flex-1">
        <div ref={mapRef} className="absolute inset-0 h-full w-full" />
        {!mapReady && (
          <div className="bg-ground absolute inset-0 flex items-start gap-2 p-4">
            <MapPin
              aria-hidden
              size={18}
              strokeWidth={1.75}
              className="text-slate mt-0.5 shrink-0"
            />
            <div>
              <p className="text-body text-ink">{place || '위치 정보 없음'}</p>
              <p className="text-caption text-slate mt-0.5">
                지도를 표시하지 못했습니다.
              </p>
            </div>
          </div>
        )}
      </div>
      {mapReady && note && (
        <p className="text-caption text-slate border-line bg-paper border-t px-3 py-2">
          {note}
        </p>
      )}
    </div>
  );
};

export default KakaoMap;
