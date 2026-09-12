import React from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';

// FIX: Leaflet's default marker icon often fails to load in React apps (Webpack/Vite issues).
// This manually sets the icon URLs to fix that.
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;

const SocialMap = ({ position = [10.762622, 106.660172], zoom = 13, popupText }) => {
    // Default position is set to Ho Chi Minh City (approx center)
    
    return (
        <div className="w-full h-64 rounded-lg overflow-hidden border border-base-300 shadow-sm">
            <MapContainer 
                center={position} 
                zoom={zoom} 
                scrollWheelZoom={false} 
                style={{ height: "100%", width: "100%" }}
            >
                {/* This TileLayer loads the OSM tiles */}
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                <Marker position={position}>
                    <Popup>
                        {popupText || "Event Location"}
                    </Popup>
                </Marker>
            </MapContainer>
        </div>
    );
};

export default SocialMap;