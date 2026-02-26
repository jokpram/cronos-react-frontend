import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for leaflet marker icons in React
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;

interface MapComponentProps {
    center?: [number, number];
    zoom?: number;
    onLocationSelect?: (lat: number, lng: number) => void;
    markers?: { lat: number, lng: number, label?: string }[];
    readonly?: boolean;
}

const LocationMarker = ({ onSelect }: { onSelect: (lat: number, lng: number) => void }) => {
    const [position, setPosition] = React.useState<L.LatLng | null>(null);

    useMapEvents({
        click(e) {
            setPosition(e.latlng);
            onSelect(e.latlng.lat, e.latlng.lng);
        },
    });

    return position === null ? null : (
        <Marker position={position}></Marker>
    );
};

const ChangeView = ({ center, zoom }: { center: [number, number], zoom: number }) => {
    const map = useMap();
    useEffect(() => {
        map.setView(center, zoom);
    }, [center, zoom, map]);
    return null;
};

const MapComponent: React.FC<MapComponentProps> = ({
    center = [-6.200000, 106.816666], // Default to Jakarta
    zoom = 13,
    onLocationSelect,
    markers = [],
    readonly = false
}) => {
    return (
        <div className="h-full w-full rounded-3xl overflow-hidden border border-slate-100 shadow-inner min-h-[300px]">
            <MapContainer
                center={center}
                zoom={zoom}
                scrollWheelZoom={true}
                className="h-full w-full z-0"
            >
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                {!readonly && onLocationSelect && (
                    <LocationMarker onSelect={onLocationSelect} />
                )}

                {markers.map((marker, idx) => (
                    <Marker key={idx} position={[marker.lat, marker.lng]} />
                ))}

                <ChangeView center={center} zoom={zoom} />
            </MapContainer>
        </div>
    );
};

export default MapComponent;
