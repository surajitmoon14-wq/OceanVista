import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { apiRequest } from '@/lib/queryClient';
import { useTheme } from './ThemeProvider';
import { AlertTriangle, Sun, Moon } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function TopRightControls() {
  const { theme, setTheme } = useTheme();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const sosMutation = useMutation({
    mutationFn: async (alertData: { latitude: number; longitude: number }) => {
      const response = await apiRequest('POST', '/api/sos-alerts', alertData);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/sos-alerts'] });
      toast({
        title: "SOS Alert Sent!",
        description: "Emergency authorities have been notified with your location.",
      });
    },
    onError: () => {
      toast({
        title: "SOS Failed",
        description: "Could not send SOS alert. Please try again or contact emergency services directly.",
        variant: "destructive"
      });
    }
  });

  const handleSOS = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        position => {
          const { latitude, longitude } = position.coords;
          sosMutation.mutate({ latitude, longitude });
        },
        () => {
          // If geolocation fails, use default India location
          sosMutation.mutate({ latitude: 20.5937, longitude: 78.9629 });
        }
      );
    } else {
      // Geolocation not supported, use default location
      sosMutation.mutate({ latitude: 20.5937, longitude: 78.9629 });
    }
  };

  const toggleTheme = () => {
    setTheme(theme === 'light' ? 'dark' : 'light');
  };

  return (
    <div className="flex flex-col gap-4" data-testid="top-right-controls">
      {/* SOS Button */}
      <Button
        onClick={handleSOS}
        disabled={sosMutation.isPending}
        variant="destructive"
        size="lg"
        className="px-6 py-3 font-bold text-lg shadow-lg hover:scale-105 transition-transform"
        data-testid="sos-button"
      >
        <AlertTriangle className="w-6 h-6 mr-2" />
        {sosMutation.isPending ? 'Sending...' : 'SOS'}
      </Button>
      
      {/* Theme Switcher */}
      <Card className="bg-card/80 backdrop-blur-md border border-border">
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <Moon className="w-4 h-4 text-muted-foreground" />
            <Label htmlFor="theme-toggle" className="sr-only">
              Toggle theme
            </Label>
            <Switch
              id="theme-toggle"
              checked={theme === 'light'}
              onCheckedChange={toggleTheme}
              data-testid="theme-toggle"
            />
            <Sun className="w-4 h-4 text-muted-foreground" />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
