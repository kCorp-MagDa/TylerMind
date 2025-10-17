import { useQuery } from "@tanstack/react-query";
import { type Conversation } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ArrowLeft, MessageSquare, Trash2 } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

interface ConversationsProps {
  onBack: () => void;
  onSelectConversation: (id: string) => void;
}

export default function Conversations({ onBack, onSelectConversation }: ConversationsProps) {
  const { data: conversations = [], isLoading } = useQuery<Conversation[]>({
    queryKey: ["/api/conversations"],
  });

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-3 border-b border-border bg-background">
        <Button
          size="icon"
          variant="ghost"
          onClick={onBack}
          data-testid="button-back"
        >
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <h1 className="text-lg font-semibold" data-testid="text-page-title">
          Conversations
        </h1>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-4 space-y-2">
          {isLoading && (
            <div className="text-center py-12">
              <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto" />
              <p className="text-muted-foreground mt-3">Loading conversations...</p>
            </div>
          )}

          {!isLoading && conversations.length === 0 && (
            <div className="text-center py-12">
              <MessageSquare className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground" data-testid="text-empty-state">
                No conversations yet
              </p>
              <p className="text-sm text-muted-foreground mt-2">
                Start a new chat to see it here
              </p>
            </div>
          )}

          {conversations.map((conversation) => (
            <Card
              key={conversation.id}
              className="hover-elevate active-elevate-2 cursor-pointer"
              onClick={() => onSelectConversation(conversation.id)}
              data-testid={`card-conversation-${conversation.id}`}
            >
              <CardContent className="p-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <MessageSquare className="w-5 h-5 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium truncate" data-testid="text-conversation-title">
                      {conversation.title}
                    </h3>
                    <p className="text-xs text-muted-foreground" data-testid="text-conversation-time">
                      {formatDistanceToNow(new Date(conversation.updatedAt), {
                        addSuffix: true,
                      })}
                    </p>
                  </div>
                </div>
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={(e) => {
                    e.stopPropagation();
                    // Delete conversation logic
                  }}
                  data-testid="button-delete-conversation"
                >
                  <Trash2 className="w-4 h-4 text-muted-foreground" />
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}
