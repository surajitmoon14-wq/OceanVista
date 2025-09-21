import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Input } from '@/components/ui/input';
import { apiRequest } from '@/lib/queryClient';
import { hazardTypes, priorityColors } from '@/lib/hazardTypes';
import { HazardReport, HazardAnalysis } from '@shared/schema';
import { Brain, Send, MessageCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface MainControlPanelProps {
  currentLocation?: { lat: number; lng: number };
}

export default function MainControlPanel({ currentLocation }: MainControlPanelProps) {
  const [reportText, setReportText] = useState('');
  const [analysisResult, setAnalysisResult] = useState<HazardAnalysis | null>(null);
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState<Array<{ type: 'user' | 'bot'; message: string }>>([
    { type: 'bot', message: '🤖 Hello! I\'m here to help with ocean safety information. Type "help" or "safety" for guidance.' }
  ]);
  const [currentLanguage, setCurrentLanguage] = useState<'en' | 'hi'>('en');

  const queryClient = useQueryClient();
  const { toast } = useToast();

  // Fetch hazard reports for live updates
  const { data: hazardReports = [] } = useQuery<HazardReport[]>({
    queryKey: ['/api/hazard-reports'],
  });

  // AI Analysis mutation
  const analyzeHazardMutation = useMutation({
    mutationFn: async (text: string) => {
      const response = await apiRequest('POST', '/api/analyze-hazard', { text });
      return response.json();
    },
    onSuccess: (result: HazardAnalysis) => {
      setAnalysisResult(result);
      toast({
        title: "Analysis Complete",
        description: `Detected: ${result.predicted_category.replace('-', ' ').toUpperCase()} (${(result.confidence * 100).toFixed(1)}% confidence)`
      });
    },
    onError: () => {
      toast({
        title: "Analysis Failed",
        description: "Could not analyze the report. Please try again.",
        variant: "destructive"
      });
    }
  });

  // Submit hazard report mutation
  const submitReportMutation = useMutation({
    mutationFn: async (reportData: any) => {
      const response = await apiRequest('POST', '/api/hazard-reports', reportData);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/hazard-reports'] });
      setReportText('');
      setAnalysisResult(null);
      toast({
        title: "Report Submitted",
        description: "Your hazard report has been submitted successfully. Emergency authorities have been notified.",
      });
    },
    onError: () => {
      toast({
        title: "Submission Failed", 
        description: "Could not submit the report. Please try again.",
        variant: "destructive"
      });
    }
  });

  // Chat mutation
  const chatMutation = useMutation({
    mutationFn: async (message: string) => {
      const response = await apiRequest('POST', '/api/chat', { 
        message, 
        language: currentLanguage 
      });
      return response.json();
    },
    onSuccess: (result: any) => {
      setChatMessages(prev => [...prev, 
        { type: 'user', message: chatInput },
        { type: 'bot', message: result.response }
      ]);
      setChatInput('');
    },
    onError: () => {
      setChatMessages(prev => [...prev, 
        { type: 'user', message: chatInput },
        { type: 'bot', message: 'Sorry, I couldn\'t process your message. Please try again.' }
      ]);
      setChatInput('');
    }
  });

  const handleAnalyze = () => {
    if (!reportText.trim()) {
      toast({
        title: "No Text",
        description: "Please enter a report description.",
        variant: "destructive"
      });
      return;
    }
    analyzeHazardMutation.mutate(reportText);
  };

  const handleSubmit = () => {
    if (!reportText.trim()) {
      toast({
        title: "No Text",
        description: "Please enter a report description.",
        variant: "destructive"
      });
      return;
    }

    // Use analysis result or default location
    const hazardType = analysisResult?.predicted_category || 'general';
    const priority = analysisResult?.is_hazard ? 
      (hazardTypes[hazardType]?.priority || 'Medium') : 'Low';

    const reportData = {
      description: reportText,
      latitude: currentLocation?.lat || 20.5937,
      longitude: currentLocation?.lng || 78.9629,
      hazardType,
      priority,
      confidence: analysisResult?.confidence || 0.5,
      isHazard: analysisResult?.is_hazard ? 1 : 0,
      userId: null
    };

    submitReportMutation.mutate(reportData);
  };

  const handleChat = () => {
    if (!chatInput.trim()) return;
    chatMutation.mutate(chatInput);
  };

  const getTimeAgo = (date: Date | string): string => {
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
  };

  return (
    <Card className="w-80 h-[calc(100vh-2rem)] bg-card/80 backdrop-blur-md shadow-2xl flex flex-col" data-testid="main-control-panel">
      {/* Header */}
      <CardHeader className="border-b border-border">
        <CardTitle className="text-2xl font-bold text-primary">WAVIX</CardTitle>
        <p className="text-sm text-muted-foreground">Welcome back, Coastal Observer</p>
      </CardHeader>

      <CardContent className="flex-1 p-0 flex flex-col">
        {/* Quick Report Section */}
        <div className="p-6 border-b border-border">
          <h2 className="text-lg font-semibold mb-4 text-foreground">Report Ocean Hazards</h2>
          <div className="space-y-4">
            <Textarea
              value={reportText}
              onChange={(e) => setReportText(e.target.value)}
              placeholder="Describe the ocean hazard you've observed..."
              className="h-24 resize-none text-sm"
              data-testid="report-textarea"
            />
            
            <div className="flex gap-2">
              <Button
                onClick={handleAnalyze}
                disabled={analyzeHazardMutation.isPending}
                variant="secondary"
                className="flex-1"
                data-testid="analyze-button"
              >
                <Brain className="w-4 h-4 mr-2" />
                {analyzeHazardMutation.isPending ? 'Analyzing...' : 'Analyze with AI'}
              </Button>
              <Button
                onClick={handleSubmit}
                disabled={submitReportMutation.isPending}
                className="flex-1"
                data-testid="submit-button"
              >
                {submitReportMutation.isPending ? 'Submitting...' : 'Submit Report'}
              </Button>
            </div>
          </div>
          
          {/* AI Analysis Results */}
          {analysisResult && (
            <div className="mt-4" data-testid="analysis-results">
              <Card className="bg-muted/50 border border-border">
                <CardContent className="p-3">
                  <h3 className="text-sm font-medium mb-2">AI Analysis Results:</h3>
                  <div className="text-xs space-y-1">
                    <div><strong>Category:</strong> {analysisResult.predicted_category.replace('-', ' ').toUpperCase()}</div>
                    <div><strong>Confidence:</strong> {(analysisResult.confidence * 100).toFixed(1)}%</div>
                    <div><strong>Hazard Detected:</strong> {analysisResult.is_hazard ? 'Yes' : 'No'}</div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
        
        {/* Live Updates Section */}
        <div className="flex-1 p-6 border-b border-border">
          <h2 className="text-lg font-semibold mb-4 text-foreground">Live Updates</h2>
          <ScrollArea className="max-h-64" data-testid="live-updates">
            <div className="space-y-3">
              {hazardReports.slice(0, 5).map((report) => {
                const hazardType = hazardTypes[report.hazardType] || hazardTypes.general;
                const priorityColor = priorityColors[report.priority as keyof typeof priorityColors];
                
                return (
                  <div
                    key={report.id}
                    className="bg-muted/30 border-l-4 p-3 rounded-r-md"
                    style={{ borderLeftColor: priorityColor }}
                    data-testid={`update-${report.id}`}
                  >
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-sm font-medium" style={{ color: priorityColor }}>
                        {hazardType.label}
                      </span>
                      <span className="text-xs text-muted-foreground">{report.priority} Priority</span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {getTimeAgo(report.reportedAt)}
                    </p>
                  </div>
                );
              })}
              
              {hazardReports.length === 0 && (
                <div className="text-center text-muted-foreground text-sm py-4">
                  No recent hazard reports
                </div>
              )}
            </div>
          </ScrollArea>
        </div>
        
        {/* AI Assistant */}
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-foreground">AI Assistant</h2>
            <div className="flex text-xs gap-2">
              <button
                onClick={() => setCurrentLanguage('en')}
                className={`px-2 py-1 rounded ${currentLanguage === 'en' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground'}`}
                data-testid="lang-en-button"
              >
                EN
              </button>
              <button
                onClick={() => setCurrentLanguage('hi')}
                className={`px-2 py-1 rounded ${currentLanguage === 'hi' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground'}`}
                data-testid="lang-hi-button"
              >
                हिं
              </button>
            </div>
          </div>
          
          <Card className="bg-muted/30 mb-3">
            <ScrollArea className="h-32 p-3" data-testid="chat-messages">
              <div className="space-y-2">
                {chatMessages.map((msg, index) => (
                  <div
                    key={index}
                    className={`text-xs ${
                      msg.type === 'user' 
                        ? 'text-right text-primary' 
                        : 'text-muted-foreground'
                    }`}
                    data-testid={`chat-message-${index}`}
                  >
                    {msg.type === 'user' ? `You: ${msg.message}` : msg.message}
                  </div>
                ))}
              </div>
            </ScrollArea>
          </Card>
          
          <div className="flex gap-2">
            <Input
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder={currentLanguage === 'hi' ? 'समुद्री सुरक्षा के बारे में पूछें...' : 'Ask about ocean safety...'}
              className="flex-1 text-sm"
              onKeyPress={(e) => e.key === 'Enter' && handleChat()}
              data-testid="chat-input"
            />
            <Button
              onClick={handleChat}
              disabled={chatMutation.isPending}
              size="sm"
              variant="secondary"
              data-testid="chat-send-button"
            >
              <Send className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
