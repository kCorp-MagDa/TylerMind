import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Crown, Check, Sparkles, Zap, Brain, Code } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

interface PremiumModalProps {
  open: boolean;
  onClose: () => void;
  onUpgrade: () => void;
}

export function PremiumModal({ open, onClose, onUpgrade }: PremiumModalProps) {
  const [isLoading, setIsLoading] = useState(false);

  const handleUpgrade = async () => {
    setIsLoading(true);
    onUpgrade();
  };

  const features = [
    {
      icon: Brain,
      title: "GPT-5 & Claude Sonnet 4",
      description: "Access the most powerful AI models",
    },
    {
      icon: Sparkles,
      title: "Grok 2 with Personality",
      description: "Tyler's witty core personality unleashed",
    },
    {
      icon: Zap,
      title: "Priority Processing",
      description: "Faster responses, no waiting",
    },
    {
      icon: Code,
      title: "Advanced Code Generation",
      description: "Premium models for better code",
    },
  ];

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md" data-testid="modal-premium-upgrade">
        <DialogHeader>
          <div className="flex items-center gap-2 mb-2">
            <Crown className="w-6 h-6 text-premium-gold" />
            <DialogTitle className="text-2xl">Tyler Premium</DialogTitle>
          </div>
          <DialogDescription>
            Unlock Tyler's full potential with premium models and features
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Pricing */}
          <Card className="bg-gradient-to-br from-primary/10 to-premium-gold/10 border-primary/20">
            <CardContent className="p-6 text-center">
              <div className="text-4xl font-bold mb-1" data-testid="text-price">
                $20
                <span className="text-lg font-normal text-muted-foreground">/month</span>
              </div>
              <p className="text-sm text-muted-foreground">
                Cancel anytime, no questions asked
              </p>
            </CardContent>
          </Card>

          {/* Features */}
          <div className="space-y-3">
            {features.map((feature, i) => {
              const Icon = feature.icon;
              return (
                <div
                  key={i}
                  className="flex items-start gap-3"
                  data-testid={`feature-${i}`}
                >
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <Icon className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h4 className="font-medium text-sm">{feature.title}</h4>
                    <p className="text-xs text-muted-foreground">
                      {feature.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* What You Get */}
          <div className="border-t border-border pt-4 mt-4">
            <p className="text-sm font-medium mb-2">Premium includes:</p>
            <div className="space-y-2">
              {[
                "All premium AI models",
                "Unlimited conversations",
                "Priority support",
                "Early access to new features",
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-2 text-sm">
                  <Check className="w-4 h-4 text-success flex-shrink-0" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>

          {/* CTA */}
          <Button
            onClick={handleUpgrade}
            disabled={isLoading}
            className="w-full gap-2 bg-gradient-to-r from-primary to-premium-gold hover:opacity-90"
            size="lg"
            data-testid="button-subscribe"
          >
            <Crown className="w-5 h-5" />
            {isLoading ? "Loading..." : "Upgrade to Premium"}
          </Button>

          <p className="text-xs text-center text-muted-foreground">
            Secure payment powered by Stripe
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
