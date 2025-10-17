import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import tylerLogo from "@assets/generated_images/Tyler's_glowing_electric_blue_T_logo_410fd9b1.png";

const authSchema = z.object({
  username: z.string().min(2, "Username must be at least 2 characters"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

type AuthFormData = z.infer<typeof authSchema>;

export default function Auth() {
  const [isLogin, setIsLogin] = useState(true);
  const { toast } = useToast();

  const form = useForm<AuthFormData>({
    resolver: zodResolver(authSchema),
    defaultValues: {
      username: "",
      password: "",
    },
  });

  const authMutation = useMutation({
    mutationFn: async (data: AuthFormData) => {
      const endpoint = isLogin ? "/api/auth/login" : "/api/auth/signup";
      const res = await apiRequest("POST", endpoint, data);
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Authentication failed");
      }
      return res.json();
    },
    onSuccess: () => {
      toast({
        title: isLogin ? "Welcome back!" : "Account created!",
        description: isLogin ? "Tyler's ready to chat 🔥" : "Let's get this party started 🎉",
      });
      window.location.href = "/";
    },
    onError: (error: Error) => {
      toast({
        title: "Uh oh...",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: AuthFormData) => {
    authMutation.mutate(data);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-background">
      <div className="w-full max-w-md space-y-8">
        {/* Logo */}
        <div className="flex flex-col items-center space-y-4">
          <img 
            src={tylerLogo} 
            alt="Tyler Logo" 
            className="w-24 h-24 animate-glow-pulse"
            data-testid="img-tyler-logo"
          />
          <div className="text-center">
            <h1 className="text-3xl font-bold text-foreground" data-testid="text-app-title">Tyler</h1>
            <p className="text-muted-foreground mt-1" data-testid="text-app-subtitle">
              Your witty AI companion
            </p>
          </div>
        </div>

        {/* Auth Card */}
        <Card>
          <CardHeader>
            <CardTitle data-testid="text-auth-mode">{isLogin ? "Welcome back" : "Create account"}</CardTitle>
            <CardDescription>
              {isLogin ? "Tyler missed you 😏" : "No email needed, just vibes"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="username"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Username</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="Choose your name" 
                          {...field}
                          data-testid="input-username"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Password</FormLabel>
                      <FormControl>
                        <Input 
                          type="password" 
                          placeholder="Make it strong"
                          {...field}
                          data-testid="input-password"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button 
                  type="submit" 
                  className="w-full" 
                  disabled={authMutation.isPending}
                  data-testid="button-auth-submit"
                >
                  {authMutation.isPending ? "Loading..." : isLogin ? "Sign In" : "Create Account"}
                </Button>
              </form>
            </Form>

            <div className="mt-6 text-center">
              <button
                onClick={() => setIsLogin(!isLogin)}
                className="text-sm text-primary hover-elevate active-elevate-2 p-2 rounded-md"
                data-testid="button-toggle-auth-mode"
              >
                {isLogin ? "Need an account? Sign up" : "Already have an account? Sign in"}
              </button>
            </div>
          </CardContent>
        </Card>

        {/* Privacy Note */}
        <p className="text-xs text-center text-muted-foreground px-4">
          By continuing, you agree to Tyler being sassy, witty, and occasionally too honest.
        </p>
      </div>
    </div>
  );
}
