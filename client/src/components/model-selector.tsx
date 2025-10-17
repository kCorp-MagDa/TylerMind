import { availableModels, type ModelInfo, type AIModel } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { Crown, Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface ModelSelectorProps {
  selectedModel: AIModel;
  onSelectModel: (model: AIModel) => void;
  isPremium: boolean;
  onUpgradeClick: () => void;
}

export function ModelSelector({ selectedModel, onSelectModel, isPremium, onUpgradeClick }: ModelSelectorProps) {
  const handleModelClick = (model: ModelInfo) => {
    if (model.isPremium && !isPremium) {
      onUpgradeClick();
      return;
    }
    onSelectModel(model.id);
  };

  return (
    <div className="px-4 py-3 border-b border-border">
      <ScrollArea className="w-full">
        <div className="flex gap-2 pb-2">
          {availableModels.map((model) => {
            const isSelected = selectedModel === model.id;
            const isLocked = model.isPremium && !isPremium;

            return (
              <Button
                key={model.id}
                variant={isSelected ? "default" : "outline"}
                size="sm"
                onClick={() => handleModelClick(model)}
                className={cn(
                  "flex items-center gap-2 whitespace-nowrap transition-all",
                  isSelected && "ring-2 ring-primary ring-offset-2 ring-offset-background"
                )}
                data-testid={`button-model-${model.id}`}
              >
                <div 
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: model.color }}
                />
                <span>{model.name}</span>
                {model.isPremium && (
                  <Crown className="w-3 h-3 text-premium-gold" />
                )}
                {isSelected && <Check className="w-3 h-3" />}
              </Button>
            );
          })}
        </div>
        <ScrollBar orientation="horizontal" />
      </ScrollArea>
      <p className="text-xs text-muted-foreground mt-2" data-testid="text-model-description">
        {availableModels.find(m => m.id === selectedModel)?.description || "Select a model"}
      </p>
    </div>
  );
}
