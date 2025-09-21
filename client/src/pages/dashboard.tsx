import { useQuery } from '@tanstack/react-query';
import { useState, useEffect } from 'react';
import Map from '@/components/Map';
import MainControlPanel from '@/components/MainControlPanel';
import TopRightControls from '@/components/TopRightControls';
import BottomRightControls from '@/components/BottomRightControls';
import { HazardReport, SosAlert } from '@shared/schema';

export default function Dashboard() {
  const [currentLocation, setCurrentLocation] = useState<{ lat: number; lng: number } | undefined>();

  // Get user's location
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        position => {
          setCurrentLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
        },
        () => {
          // Default to center of India if geolocation fails
          setCurrentLocation({ lat: 20.5937, lng: 78.9629 });
        }
      );
    } else {
      setCurrentLocation({ lat: 20.5937, lng: 78.9629 });
    }
  }, []);

  // Fetch hazard reports
  const { data: hazardReports = [] } = useQuery<HazardReport[]>({
    queryKey: ['/api/hazard-reports'],
    refetchInterval: 30000, // Refetch every 30 seconds for live updates
  });

  // Fetch SOS alerts
  const { data: sosAlerts = [] } = useQuery<SosAlert[]>({
    queryKey: ['/api/sos-alerts'],
    refetchInterval: 15000, // Refetch every 15 seconds
  });

  const handleMapClick = (lat: number, lng: number) => {
    setCurrentLocation({ lat, lng });
  };

  return (
    <div className="h-full bg-background text-foreground overflow-hidden" data-testid="dashboard">
      {/* Map Background */}
      <Map 
        hazardReports={hazardReports} 
        sosAlerts={sosAlerts}
        onMapClick={handleMapClick}
      />
      
      {/* Main Control Panel - Left Side */}
      <div className="absolute top-4 left-4 z-10">
        <MainControlPanel currentLocation={currentLocation} />
      </div>
      
      {/* Top Right Controls */}
      <div className="absolute top-4 right-4 z-10">
        <TopRightControls />
      </div>
      
      {/* Bottom Right Controls */}
      <div className="absolute bottom-4 right-4 z-10">
        <BottomRightControls />
      </div>
    </div>
  );
}
