import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { MessageCircle, Globe } from 'lucide-react';
import FeedbackModal from './FeedbackModal';

export default function BottomRightControls() {
  const [showFeedback, setShowFeedback] = useState(false);
  const [currentLang, setCurrentLang] = useState<'en' | 'hi'>('en');

  return (
    <>
      <div className="flex flex-col gap-4" data-testid="bottom-right-controls">
        {/* Feedback Button */}
        <Button
          onClick={() => setShowFeedback(true)}
          variant="outline"
          className="bg-card/80 backdrop-blur-md border border-border hover:bg-muted/50 text-foreground"
          data-testid="feedback-button"
        >
          <MessageCircle className="w-5 h-5 mr-2" />
          Feedback
        </Button>
        
        {/* Language Selector */}
        <Card className="bg-card/80 backdrop-blur-md border border-border">
          <CardContent className="p-3">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Globe className="w-4 h-4" />
              <button
                onClick={() => setCurrentLang('en')}
                className={`hover:text-foreground transition-colors ${currentLang === 'en' ? 'text-foreground font-medium' : ''}`}
                data-testid="lang-english-button"
              >
                English
              </button>
              <span>|</span>
              <button
                onClick={() => setCurrentLang('hi')}
                className={`hover:text-foreground transition-colors ${currentLang === 'hi' ? 'text-foreground font-medium' : ''}`}
                data-testid="lang-hindi-button"
              >
                हिंदी
              </button>
            </div>
          </CardContent>
        </Card>
      </div>

      <FeedbackModal open={showFeedback} onOpenChange={setShowFeedback} />
    </>
  );
}
