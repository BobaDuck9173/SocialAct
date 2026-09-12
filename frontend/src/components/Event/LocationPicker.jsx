import React, { useState, useEffect, useRef } from 'react';
import goongjs from '@goongmaps/goong-js';
import axios from 'axios';
import '@goongmaps/goong-js/dist/goong-js.css';
import { Navigation as NavigationIcon } from 'lucide-react'; // Import CSS của Goong
import { Toaster, toast } from 'react-hot-toast';

// --- CẤU HÌNH KEY ---
const GOONG_API_KEY = 'I5zlifBHrrgtbaiF7wxnyZrRbfFnMVB6WMr9h4oi';
const GOONG_MAPTILES_KEY = 'uYxyRKHdL1bmjbugP4WAW3wZGgXlaNbNAL0uISo0';

const LocationPicker = ({ inputValue, onLocationSelect, isReadOnly = false }) => {
  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);
  const markerRef = useRef(null);

  const isInternalUpdate = useRef(false);

  // State quản lý việc map đã load xong chưa
  const [mapLoaded, setMapLoaded] = useState(false);
  const [isLocating, setIsLocating] = useState(false);

  // Khởi tạo Map
  useEffect(() => {
    if (mapRef.current) return; // Nếu map đã có thì không tạo lại

    goongjs.accessToken = GOONG_MAPTILES_KEY;

    const map = new goongjs.Map({
      container: mapContainerRef.current,
      style: 'https://tiles.goong.io/assets/goong_map_web.json', // Style Vector chuẩn của Goong
      center: [106.660172, 10.762622], // Lưu ý: Goong/Mapbox dùng thứ tự [Lng, Lat] (Kinh độ trước)
      zoom: 12
    });

    // Thêm control zoom/nav
    map.addControl(new goongjs.NavigationControl(), 'top-right');

    map.on('load', () => {
      setMapLoaded(true);
      mapRef.current = map;
      setMapLoaded(true);
      map.resize();
    });

    // Xử lý sự kiện CLICK bản đồ
    if (!isReadOnly) {
      map.on('click', (e) => {
        const { lng, lat } = e.lngLat;

        // 1. Đánh dấu là update từ nội bộ (do click map)
        isInternalUpdate.current = true;

        updateMarker(lng, lat);

        const url = `https://rsapi.goong.io/Geocode?latlng=${lat},${lng}&api_key=${GOONG_API_KEY}`;
        axios.get(url)
          .then(res => {
            if (res.data?.results?.[0]) {
              // 2. Gửi địa chỉ ra ngoài cho cha
              onLocationSelect({
                address: res.data.results[0].formatted_address,
                lat, lng
              });
            }
          })
          .catch(err => console.error("Lỗi Goong Reverse:", err));

        // 3. Reset cờ sau 2 giây (đủ thời gian để cha update input và truyền ngược lại props)
        setTimeout(() => {
          isInternalUpdate.current = false;
        }, 2000);
      });
    }

    return () => map.remove();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isReadOnly]);

  // Hàm cập nhật Marker và di chuyển Map
  const updateMarker = (lng, lat) => {
    if (!mapRef.current) return;

    // Nếu chưa có marker thì tạo mới
    if (!markerRef.current) {
      const color = isReadOnly ? '#ef4444' : '#10b981';
      markerRef.current = new goongjs.Marker({ color: color }) // Màu emerald
        .setLngLat([lng, lat])
        .addTo(mapRef.current);
    } else {
      // Nếu có rồi thì chỉ di chuyển
      markerRef.current.setLngLat([lng, lat]);
    }

    // Fly to location
    mapRef.current.flyTo({ center: [lng, lat], zoom: 14 });
  };

  // Effect: Lắng nghe input thay đổi để tìm địa điểm (Forward Geocoding)
  useEffect(() => {
    if (!mapLoaded) return;
    if (isInternalUpdate.current) return;

    // --- TRƯỜNG HỢP 1: ReadOnly và inputValue là mảng [lat, lng] ---
    if (isReadOnly && Array.isArray(inputValue) && inputValue.length === 2) {
      const [lat, lng] = inputValue;
      // Kiểm tra toạ độ hợp lệ
      if (!isNaN(lat) && !isNaN(lng)) {
        updateMarker(lng, lat); // Goong dùng (lng, lat)
      }
      return;
    }

    // --- TRƯỜNG HỢP 2: Nhập địa chỉ (String) để tìm kiếm (Logic cũ) ---
    // Chỉ chạy khi inputValue là string
    if (!inputValue || inputValue.length < 3) return;

    const timer = setTimeout(() => {
      const url = `https://rsapi.goong.io/Geocode?address=${encodeURIComponent(inputValue)}&api_key=${GOONG_API_KEY}`;
      axios.get(url).then(res => {
        if (res.data?.results?.[0]?.geometry?.location) {
          const { lat, lng } = res.data.results[0].geometry.location;
          // Update map view & marker
          updateMarker(lng, lat);
          // 2. Gửi địa chỉ ra ngoài cho cha
              onLocationSelect({
                address: inputValue,
                lat, lng
              });
        }
      });
    }, 1000);

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inputValue, isReadOnly, mapLoaded]);

  // Fix lỗi resize khi mở modal (Mapbox hay bị lỗi không full width khi container thay đổi size)
  useEffect(() => {
    if (mapRef.current) {
      setTimeout(() => {
        mapRef.current.resize();
      }, 200);
    }
  }, []);

  const handleOpenDirections = () => {
    let destLat, destLng;

    // Ưu tiên lấy toạ độ từ Marker hiện tại
    if (markerRef.current) {
      const coords = markerRef.current.getLngLat();
      destLng = coords.lng;
      destLat = coords.lat;
    }
    // Fallback: Lấy từ input
    else if (Array.isArray(inputValue) && inputValue.length === 2) {
      destLat = inputValue[0];
      destLng = inputValue[1];
    }

    if (!destLat || !destLng) {
      toast.error("Chưa xác định được điểm đến.");
      return;
    }

    // 2. Xin quyền lấy VỊ TRÍ HIỆN TẠI (Origin)
    if (navigator.geolocation) {
      setIsLocating(true);

      navigator.geolocation.getCurrentPosition(
        (position) => {
          // THÀNH CÔNG: Có GPS -> Mở map với 2 đầu A -> B
          setIsLocating(false);
          const myLat = position.coords.latitude;
          const myLng = position.coords.longitude;
          const url = `https://www.google.com/maps/dir/?api=1&origin=${myLat},${myLng}&destination=${destLat},${destLng}`;
          window.open(url, '_blank');
        },
        (error) => {
          // THẤT BẠI: User từ chối hoặc lỗi -> KHÔNG CHẶN USER
          setIsLocating(false);
          console.warn("Không lấy được vị trí, chuyển sang chế độ fallback:", error);
          // Vẫn mở map, nhưng dùng phương án dự phòng
          // Chỉ truyền destination, để Google Maps tự định vị user
          const url = `https://www.google.com/maps/dir/?api=1&destination=${destLat},${destLng}`;
          window.open(url, '_blank');
        },
        { timeout: 5000 } // Chờ tối đa 5s, lâu hơn thì fallback luôn
      );
    } else {
      // Chỉ truyền destination, để Google Maps tự định vị user
      const url = `https://www.google.com/maps/dir/?api=1&destination=${destLat},${destLng}`;
      window.open(url, '_blank');
    }
  };

  return (
    <div className="w-full mb-2">
      <Toaster />
      <div className="flex flex-col gap-2">
        {/* Map Container */}
        <div className="relative h-87 w-full rounded-lg overflow-hidden border border-base-300 shadow-md">
          <div ref={mapContainerRef} className="absolute inset-0 w-full h-full" />

          {/* --- NÚT CHỈ ĐƯỜNG CÓ LOADING --- */}
          {isReadOnly && (
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10">
              <button
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  if (!isLocating) handleOpenDirections();
                }}
                disabled={isLocating}
                className={`btn btn-sm bg-white hover:bg-emerald-50 text-emerald-700 border border-emerald-200 shadow-lg gap-2 rounded-full normal-case font-bold animate-in fade-in slide-in-from-bottom-2 ${isLocating ? 'cursor-wait' : ''}`}
              >
                {isLocating ? (
                  <>
                    <span className="loading loading-spinner loading-xs"></span>
                    Đang định vị...
                  </>
                ) : (
                  <>
                    <NavigationIcon className="w-4 h-4" />
                    Xem chỉ đường
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default LocationPicker;