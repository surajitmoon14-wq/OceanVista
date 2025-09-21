import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useTheme } from './ThemeProvider';
import { hazardTypes } from '@/lib/hazardTypes';
import { HazardReport, SosAlert } from '@shared/schema';

interface MapProps {
  hazardReports: HazardReport[];
  sosAlerts: SosAlert[];
  onMapClick?: (lat: number, lng: number) => void;
}

export default function Map({ hazardReports, sosAlerts, onMapClick }: MapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<L.Map | null>(null);
  const { theme } = useTheme();
  const darkLayer = useRef<L.TileLayer | null>(null);
  const lightLayer = useRef<L.TileLayer | null>(null);
  const markersRef = useRef<L.Layer[]>([]);

  useEffect(() => {
    if (!mapRef.current) return;

    // Initialize map
    mapInstance.current = L.map(mapRef.current).setView([20.5937, 78.9629], 5);

    // Dark theme layer
    darkLayer.current = L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
      subdomains: 'abcd',
      maxZoom: 19
    });

    // Light theme layer  
    lightLayer.current = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19
    });

    // Add default layer based on theme
    if (theme === 'light') {
      lightLayer.current.addTo(mapInstance.current);
    } else {
      darkLayer.current.addTo(mapInstance.current);
    }

    // Handle map clicks
    if (onMapClick) {
      mapInstance.current.on('click', (e: L.LeafletMouseEvent) => {
        onMapClick(e.latlng.lat, e.latlng.lng);
      });
    }

    return () => {
      if (mapInstance.current) {
        mapInstance.current.remove();
        mapInstance.current = null;
      }
    };
  }, []);

  // Update map tiles when theme changes
  useEffect(() => {
    if (!mapInstance.current || !darkLayer.current || !lightLayer.current) return;

    if (theme === 'light') {
      mapInstance.current.removeLayer(darkLayer.current);
      mapInstance.current.addLayer(lightLayer.current);
    } else {
      mapInstance.current.removeLayer(lightLayer.current);
      mapInstance.current.addLayer(darkLayer.current);
    }
  }, [theme]);

  // Update markers when data changes
  useEffect(() => {
    if (!mapInstance.current) return;

    // Clear existing markers
    markersRef.current.forEach(marker => {
      mapInstance.current?.removeLayer(marker);
    });
    markersRef.current = [];

    // Add hazard report markers
    hazardReports.forEach(report => {
      const hazardType = hazardTypes[report.hazardType] || hazardTypes.general;
      
      const marker = L.circleMarker([report.latitude, report.longitude], {
        color: hazardType.color,
        fillColor: hazardType.color,
        fillOpacity: 0.8,
        radius: 8,
        weight: 2
      });

      const timeAgo = getTimeAgo(report.reportedAt);
      
      marker.bindPopup(`
        <div class="text-sm max-w-48" data-testid="hazard-popup-${report.id}">
          <div class="font-semibold text-red-600 mb-1">${hazardType.label.toUpperCase()}</div>
          <div class="text-gray-700 mb-2">${report.description}</div>
          <div class="text-xs text-gray-500">
            <div>Priority: ${report.priority}</div>
            <div>Reported: ${timeAgo}</div>
            ${report.confidence ? `<div>Confidence: ${(report.confidence * 100).toFixed(1)}%</div>` : ''}
          </div>
        </div>
      `);

      marker.addTo(mapInstance.current!);
      markersRef.current.push(marker);
    });

    // Add SOS alert markers
    sosAlerts.forEach(alert => {
      if (alert.status !== 'Active') return;

      const marker = L.marker([alert.latitude, alert.longitude], {
        icon: L.divIcon({
          className: 'sos-marker',
          html: '<div style="background: #dc2626; color: white; padding: 4px 8px; border-radius: 4px; font-weight: bold; font-size: 12px;">SOS</div>',
          iconSize: [40, 20]
        })
      });

      const timeAgo = getTimeAgo(alert.alertedAt);
      
      marker.bindPopup(`
        <div class="text-sm" data-testid="sos-popup-${alert.id}">
          <div class="font-semibold text-red-600 mb-1">EMERGENCY SOS</div>
          <div class="text-xs text-gray-500">Reported: ${timeAgo}</div>
        </div>
      `);

      marker.addTo(mapInstance.current!);
      markersRef.current.push(marker);
    });
  }, [hazardReports, sosAlerts]);

  function getTimeAgo(date: Date | string): string {
    const now = new Date();
    const reportDate = typeof date === 'string' ? new Date(date) : date;
    const diffMs = now.getTime() - reportDate.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} min${diffMins === 1 ? '' : 's'} ago`;
    
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours} hour${diffHours === 1 ? '' : 's'} ago`;
    
    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays} day${diffDays === 1 ? '' : 's'} ago`;
  }

  return <div ref={mapRef} className="absolute inset-0 z-0" data-testid="hazard-map" />;
}
