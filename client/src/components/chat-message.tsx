import { type Message } from "@shared/schema";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card } from "@/components/ui/card";
import tylerLogo from "@assets/generated_images/Tyler's_glowing_electric_blue_T_logo_410fd9b1.png";
import { User } from "lucide-react";

interface ChatMessageProps {
  message: Message;
  username?: string;
}

export function ChatMessage({ message, username }: ChatMessageProps) {
  const isUser = message.role === "user";

  return (
    <div
      className={cn(
        "flex gap-3 px-4 py-4 animate-slide-up",
        isUser ? "flex-row-reverse" : "flex-row"
      )}
      data-testid={`message-${message.id}`}
    >
      {/* Avatar */}
      <Avatar className="w-8 h-8 flex-shrink-0">
        {isUser ? (
          <>
            <AvatarFallback className="bg-primary text-primary-foreground">
              <User className="w-4 h-4" />
            </AvatarFallback>
          </>
        ) : (
          <>
            <AvatarImage src={tylerLogo} alt="Tyler" />
            <AvatarFallback className="bg-card">T</AvatarFallback>
          </>
        )}
      </Avatar>

      {/* Message Content */}
      <div className={cn("flex flex-col gap-1 max-w-[85%]", isUser && "items-end")}>
        <div className="flex items-center gap-2 px-1">
          <span className="text-xs font-medium text-foreground" data-testid="text-sender-name">
            {isUser ? username || "You" : "Tyler"}
          </span>
          {!isUser && message.model && (
            <span className="text-xs text-muted-foreground" data-testid="text-message-model">
              {message.model}
            </span>
          )}
        </div>

        <div
          className={cn(
            "rounded-lg px-4 py-3 text-sm leading-relaxed",
            isUser
              ? "bg-primary/15 text-foreground"
              : "bg-card text-card-foreground"
          )}
          data-testid="text-message-content"
        >
          {message.hasImage && message.imageUrl && (
            <img
              src={message.imageUrl}
              alt="User uploaded image"
              className="rounded-md mb-2 max-w-full"
              data-testid="img-message-attachment"
            />
          )}
          <p className="whitespace-pre-wrap break-words">{message.content}</p>
        </div>

        <span className="text-xs text-muted-foreground px-1" data-testid="text-message-time">
          {new Date(message.createdAt).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          })}
        </span>
      </div>
    </div>
  );
}

interface TypingIndicatorProps {
  variant?: string;
}

export function TypingIndicator({ variant = "Tyler is cooking..." }: TypingIndicatorProps) {
  return (
    <div className="flex gap-3 px-4 py-4 animate-fade-in" data-testid="indicator-typing">
      <Avatar className="w-8 h-8 flex-shrink-0">
        <AvatarImage src={tylerLogo} alt="Tyler" />
        <AvatarFallback className="bg-card">T</AvatarFallback>
      </Avatar>
      <div className="flex flex-col gap-1">
        <span className="text-xs font-medium text-foreground px-1">Tyler</span>
        <div className="bg-card text-card-foreground rounded-lg px-4 py-3 flex items-center gap-1">
          <span className="text-sm text-muted-foreground">{variant}</span>
          <div className="flex gap-1 ml-2">
            <div className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
            <div className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
            <div className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
          </div>
        </div>
      </div>
    </div>
  );
}
