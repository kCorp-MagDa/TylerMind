import { useState, useEffect, useRef } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { type Message, type AIModel, type Conversation } from "@shared/schema";
import { ChatMessage, TypingIndicator } from "@/components/chat-message";
import { ChatInput } from "@/components/chat-input";
import { ModelSelector } from "@/components/model-selector";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { MessageSquarePlus, Menu, Search, Crown } from "lucide-react";

interface ChatProps {
  onMenuClick: () => void;
  onSearchClick: () => void;
  onUpgradeClick: () => void;
}

export default function Chat({ onMenuClick, onSearchClick, onUpgradeClick }: ChatProps) {
  const [selectedModel, setSelectedModel] = useState<AIModel>("gpt-4o");
  const [currentConversationId, setCurrentConversationId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  // Fetch user data
  const { data: user } = useQuery({
    queryKey: ["/api/auth/me"],
  });

  // Fetch current conversation messages
  const { data: messages = [], isLoading: messagesLoading } = useQuery<Message[]>({
    queryKey: ["/api/conversations", currentConversationId, "messages"],
    enabled: !!currentConversationId,
  });

  // Create new conversation
  const createConversationMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/conversations", {});
      if (!res.ok) throw new Error("Failed to create conversation");
      return res.json();
    },
    onSuccess: (data: Conversation) => {
      setCurrentConversationId(data.id);
      queryClient.invalidateQueries({ queryKey: ["/api/conversations"] });
    },
  });

  // Send message mutation
  const sendMessageMutation = useMutation({
    mutationFn: async ({
      content,
      imageFile,
    }: {
      content: string;
      imageFile?: File;
    }) => {
      let conversationId = currentConversationId;

      // Create conversation if none exists
      if (!conversationId) {
        const convRes = await apiRequest("POST", "/api/conversations", {});
        if (!convRes.ok) throw new Error("Failed to create conversation");
        const conv = await convRes.json();
        conversationId = conv.id;
        setCurrentConversationId(conversationId);
      }

      // Handle image upload if present
      let imageUrl: string | undefined;
      if (imageFile) {
        const formData = new FormData();
        formData.append("image", imageFile);
        const uploadRes = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });
        if (uploadRes.ok) {
          const { url } = await uploadRes.json();
          imageUrl = url;
        }
      }

      // Send message
      const res = await apiRequest("POST", "/api/chat", {
        conversationId,
        content,
        model: selectedModel,
        imageUrl,
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Failed to send message");
      }

      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["/api/conversations", currentConversationId, "messages"],
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Tyler's having a moment",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Start new chat
  const handleNewChat = () => {
    setCurrentConversationId(null);
    queryClient.removeQueries({
      queryKey: ["/api/conversations", currentConversationId, "messages"],
    });
  };

  const handleSendMessage = (content: string, imageFile?: File) => {
    sendMessageMutation.mutate({ content, imageFile });
  };

  const typingVariants = [
    "Tyler is cooking...",
    "Tyler's pondering...",
    "Hold up, Tyler's thinking...",
    "Tyler's on it...",
    "Gimme a sec...",
  ];

  const randomTypingVariant =
    typingVariants[Math.floor(Math.random() * typingVariants.length)];

  return (
    <div className="flex flex-col h-full">
      {/* Top Bar */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-background">
        <div className="flex items-center gap-3">
          <Button
            size="icon"
            variant="ghost"
            onClick={onMenuClick}
            data-testid="button-menu"
          >
            <Menu className="w-5 h-5" />
          </Button>
          <h1 className="text-lg font-semibold" data-testid="text-page-title">
            Tyler
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <Button
            size="icon"
            variant="ghost"
            onClick={onSearchClick}
            data-testid="button-search-memory"
          >
            <Search className="w-5 h-5" />
          </Button>
          <Button
            size="icon"
            variant="ghost"
            onClick={handleNewChat}
            data-testid="button-new-chat"
          >
            <MessageSquarePlus className="w-5 h-5" />
          </Button>
          {!user?.isPremium && (
            <Button
              size="sm"
              variant="outline"
              onClick={onUpgradeClick}
              className="gap-2"
              data-testid="button-upgrade-premium"
            >
              <Crown className="w-4 h-4 text-premium-gold" />
              <span className="hidden sm:inline">Premium</span>
            </Button>
          )}
        </div>
      </div>

      {/* Model Selector */}
      <ModelSelector
        selectedModel={selectedModel}
        onSelectModel={setSelectedModel}
        isPremium={user?.isPremium || false}
        onUpgradeClick={onUpgradeClick}
      />

      {/* Messages */}
      <ScrollArea className="flex-1">
        <div className="py-4">
          {messages.length === 0 && !sendMessageMutation.isPending && (
            <div className="flex flex-col items-center justify-center h-full px-4 py-12 text-center">
              <h2 className="text-2xl font-bold mb-2" data-testid="text-empty-title">
                Hey there! 👋
              </h2>
              <p className="text-muted-foreground mb-6" data-testid="text-empty-subtitle">
                Tyler here. Ready to chat, create, or just vibe. What's good?
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-2xl w-full">
                {[
                  "Write a sci-fi short story",
                  "Explain quantum physics like I'm 5",
                  "Help me debug this code",
                  "Create a workout plan",
                ].map((prompt, i) => (
                  <Button
                    key={i}
                    variant="outline"
                    className="justify-start text-left h-auto py-3 px-4"
                    onClick={() => handleSendMessage(prompt)}
                    data-testid={`button-prompt-${i}`}
                  >
                    <span className="text-sm">{prompt}</span>
                  </Button>
                ))}
              </div>
            </div>
          )}

          {messages.map((message) => (
            <ChatMessage
              key={message.id}
              message={message}
              username={user?.username}
            />
          ))}

          {sendMessageMutation.isPending && (
            <TypingIndicator variant={randomTypingVariant} />
          )}

          <div ref={messagesEndRef} />
        </div>
      </ScrollArea>

      {/* Input */}
      <ChatInput
        onSendMessage={handleSendMessage}
        disabled={sendMessageMutation.isPending}
      />
    </div>
  );
}
