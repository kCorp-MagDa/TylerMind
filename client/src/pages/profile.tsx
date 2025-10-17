import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  ArrowLeft, 
  Crown, 
  MessageSquare, 
  Database, 
  Sparkles, 
  LogOut,
  User as UserIcon
} from "lucide-react";

interface ProfileProps {
  onBack: () => void;
}

export default function Profile({ onBack }: ProfileProps) {
  const { toast } = useToast();

  const { data: user } = useQuery({
    queryKey: ["/api/auth/me"],
  });

  const { data: stats } = useQuery({
    queryKey: ["/api/stats"],
  });

  const logoutMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/auth/logout", {});
      if (!res.ok) throw new Error("Logout failed");
      return res.json();
    },
    onSuccess: () => {
      window.location.href = "/auth";
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to log out",
        variant: "destructive",
      });
    },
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
          Profile
        </h1>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-4 space-y-4">
          {/* User Info Card */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
                    <UserIcon className="w-8 h-8 text-primary" />
                  </div>
                  <div>
                    <CardTitle data-testid="text-username">{user?.username}</CardTitle>
                    <CardDescription>Tyler's companion</CardDescription>
                  </div>
                </div>
                {user?.isPremium && (
                  <Badge className="gap-1 bg-gradient-to-r from-primary to-premium-gold">
                    <Crown className="w-3 h-3" />
                    Premium
                  </Badge>
                )}
              </div>
            </CardHeader>
          </Card>

          {/* Stats */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Your Tyler Stats</CardTitle>
              <CardDescription>All-time numbers</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-4">
              <div className="flex items-center gap-3 p-3 bg-card rounded-lg border border-border">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <MessageSquare className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold" data-testid="text-stat-messages">
                    {stats?.totalMessages || 0}
                  </p>
                  <p className="text-xs text-muted-foreground">Messages</p>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3 bg-card rounded-lg border border-border">
                <div className="w-10 h-10 rounded-lg bg-success/10 flex items-center justify-center">
                  <Database className="w-5 h-5 text-success" />
                </div>
                <div>
                  <p className="text-2xl font-bold" data-testid="text-stat-conversations">
                    {stats?.totalConversations || 0}
                  </p>
                  <p className="text-xs text-muted-foreground">Chats</p>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3 bg-card rounded-lg border border-border col-span-2">
                <div className="w-10 h-10 rounded-lg bg-premium-gold/10 flex items-center justify-center">
                  <Sparkles className="w-5 h-5 text-premium-gold" />
                </div>
                <div>
                  <p className="text-2xl font-bold" data-testid="text-stat-images">
                    {stats?.totalImages || 0}
                  </p>
                  <p className="text-xs text-muted-foreground">Images analyzed</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* About */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">About Tyler</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm text-muted-foreground">
              <p>
                <strong className="text-foreground">Version:</strong> 1.0.0 Beta
              </p>
              <p>
                <strong className="text-foreground">Powered by:</strong> GPT-5, Claude Sonnet 4,
                Gemini 2.5, Grok 2
              </p>
              <p className="pt-2 border-t border-border">
                Tyler is your witty, sassy AI companion with a personality. Built with love and a
                bit of sass 💙
              </p>
            </CardContent>
          </Card>

          {/* Actions */}
          <div className="space-y-2 pb-safe">
            <Button
              variant="outline"
              className="w-full justify-start gap-2 text-destructive hover:text-destructive"
              onClick={() => logoutMutation.mutate()}
              disabled={logoutMutation.isPending}
              data-testid="button-logout"
            >
              <LogOut className="w-4 h-4" />
              {logoutMutation.isPending ? "Logging out..." : "Log Out"}
            </Button>
          </div>
        </div>
      </ScrollArea>
    </div>
  );
}
