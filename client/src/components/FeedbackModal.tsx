import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { X } from 'lucide-react';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';

interface FeedbackModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function FeedbackModal({ open, onOpenChange }: FeedbackModalProps) {
  const [feedback, setFeedback] = useState('');
  const { toast } = useToast();

  const feedbackMutation = useMutation({
    mutationFn: async (message: string) => {
      const response = await apiRequest('POST', '/api/feedback', { message });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Feedback Submitted",
        description: "Thank you for your feedback! We'll use it to improve WAVIX.",
      });
      setFeedback('');
      onOpenChange(false);
    },
    onError: () => {
      toast({
        title: "Submission Failed",
        description: "Could not submit feedback. Please try again.",
        variant: "destructive"
      });
    }
  });

  const handleSubmit = () => {
    if (!feedback.trim()) {
      toast({
        title: "No Feedback",
        description: "Please enter your feedback before submitting.",
        variant: "destructive"
      });
      return;
    }
    feedbackMutation.mutate(feedback);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md" data-testid="feedback-modal">
        <DialogHeader>
          <div className="flex justify-between items-center">
            <DialogTitle>Send Feedback</DialogTitle>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onOpenChange(false)}
              data-testid="close-feedback-button"
            >
              <X className="w-5 h-5" />
            </Button>
          </div>
        </DialogHeader>
        
        <div className="space-y-4">
          <Textarea
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
            placeholder="Your feedback helps us improve WAVIX..."
            className="h-24 resize-none"
            data-testid="feedback-textarea"
          />
          <Button
            onClick={handleSubmit}
            disabled={feedbackMutation.isPending}
            className="w-full"
            data-testid="submit-feedback-button"
          >
            {feedbackMutation.isPending ? 'Submitting...' : 'Submit Feedback'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
