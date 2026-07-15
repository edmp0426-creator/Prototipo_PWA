'use client';

import { Capacitor } from '@capacitor/core';
import { Geolocation } from '@capacitor/geolocation';
import L from 'leaflet';
import { useEffect, useState } from 'react';
import { MapContainer, Marker, Popup, TileLayer, useMap, useMapEvents } from 'react-leaflet';
import { supabase } from '@/lib/supabase';

type Place = { id: string; name: string; latitude: number; longitude: number };
type Coordinates = [number, number];
const marker = L.icon({ iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png', iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png', shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png', iconSize: [25, 41], iconAnchor: [12, 41] });
const userMarker = L.divIcon({ className: 'user-location-marker', html: '<span></span>', iconSize: [20, 20], iconAnchor: [10, 10] });

function ClickHandler({ onAdd }: { onAdd: (lat: number, lng: number) => void }) { useMapEvents({ click: event => onAdd(event.latlng.lat, event.latlng.lng) }); return null; }
function CenterOnLocation({ position }: { position: Coordinates | null }) { const map = useMap(); useEffect(() => { if (position) map.flyTo(position, 16); }, [map, position]); return null; }

async function readUserLocation(): Promise<Coordinates> {
  if (Capacitor.isNativePlatform()) {
    const permission = await Geolocation.requestPermissions();
    if (permission.location !== 'granted') throw new Error('Permiso de ubicacion no concedido.');
    const result = await Geolocation.getCurrentPosition({ enableHighAccuracy: true, timeout: 15000, maximumAge: 0 });
    return [result.coords.latitude, result.coords.longitude];
  }
  return new Promise((resolve, reject) => navigator.geolocation.getCurrentPosition(result => resolve([result.coords.latitude, result.coords.longitude]), () => reject(new Error('No fue posible obtener tu ubicacion.')), { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }));
}

export default function Map() {
  const [places, setPlaces] = useState<Place[]>([]);
  const [userLocation, setUserLocation] = useState<Coordinates | null>(null);
  const [locationMessage, setLocationMessage] = useState('Buscando tu ubicacion...');
  const geoapifyKey = process.env.NEXT_PUBLIC_GEOAPIFY_API_KEY;
  const [useGeoapify, setUseGeoapify] = useState(Boolean(geoapifyKey));
  useEffect(() => {
    readUserLocation().then(location => { setUserLocation(location); setLocationMessage('Tu ubicacion actual.'); }).catch(error => setLocationMessage(error.message));
    supabase.from('places').select('*').then(({ data }) => setPlaces((data as Place[]) ?? []));
    const channel = supabase.channel('places-live').on('postgres_changes', { event: '*', schema: 'public', table: 'places' }, () => supabase.from('places').select('*').then(({ data }) => setPlaces((data as Place[]) ?? []))).subscribe();
    return () => { supabase.removeChannel(channel); };
  }, []);
  async function addPlace(latitude: number, longitude: number) { const name = window.prompt('Nombre del punto:'); if (!name) return; await supabase.from('places').insert({ name, latitude, longitude }); }
  const tileUrl = useGeoapify ? `https://maps.geoapify.com/v1/tile/osm-carto/{z}/{x}/{y}.png?apiKey=${geoapifyKey}` : 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
  return <><div className="mb-2 text-sm text-slate-600">{locationMessage} {!useGeoapify && geoapifyKey && 'Geoapify no respondio; se usa OpenStreetMap. '}Toca el mapa para agregar un punto.</div><MapContainer center={[19.4326, -99.1332]} zoom={12}><TileLayer key={useGeoapify ? 'geoapify' : 'openstreetmap'} attribution="&copy; OpenStreetMap &copy; Geoapify" url={tileUrl} eventHandlers={useGeoapify ? { tileerror: () => setUseGeoapify(false) } : undefined} /><ClickHandler onAdd={addPlace} /><CenterOnLocation position={userLocation} />{userLocation && <Marker position={userLocation} icon={userMarker}><Popup>Esta es tu ubicacion actual.</Popup></Marker>}{places.map(place => <Marker key={place.id} position={[place.latitude, place.longitude]} icon={marker}><Popup>{place.name}</Popup></Marker>)}</MapContainer></>;
}
