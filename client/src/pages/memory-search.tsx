import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { type Message } from "@shared/schema";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Search, ArrowLeft, Calendar, Code, Image as ImageIcon, Link as LinkIcon } from "lucide-react";

interface MemorySearchProps {
  onBack: () => void;
}

export default function MemorySearch({ onBack }: MemorySearchProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState<string>("all");

  const { data: searchResults = [], isLoading } = useQuery<Message[]>({
    queryKey: ["/api/memory/search", searchQuery],
    enabled: searchQuery.length > 2,
  });

  const filters = [
    { id: "all", label: "All", icon: null },
    { id: "images", label: "Images", icon: ImageIcon },
    { id: "code", label: "Code", icon: Code },
  ];

  const highlightText = (text: string, query: string) => {
    if (!query) return text;
    const parts = text.split(new RegExp(`(${query})`, "gi"));
    return parts.map((part, i) =>
      part.toLowerCase() === query.toLowerCase() ? (
        <mark key={i} className="bg-primary/30 text-foreground">
          {part}
        </mark>
      ) : (
        part
      )
    );
  };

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
          Memory Search
        </h1>
      </div>

      {/* Search Bar */}
      <div className="p-4 border-b border-border">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search everything Tyler remembers..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
            data-testid="input-memory-search"
          />
        </div>

        {/* Filters */}
        <div className="flex gap-2 mt-3">
          {filters.map((filter) => {
            const Icon = filter.icon;
            return (
              <Button
                key={filter.id}
                size="sm"
                variant={activeFilter === filter.id ? "default" : "outline"}
                onClick={() => setActiveFilter(filter.id)}
                className="gap-2"
                data-testid={`button-filter-${filter.id}`}
              >
                {Icon && <Icon className="w-3 h-3" />}
                {filter.label}
              </Button>
            );
          })}
        </div>
      </div>

      {/* Results */}
      <ScrollArea className="flex-1">
        <div className="p-4 space-y-3">
          {!searchQuery && (
            <div className="text-center py-12">
              <Search className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground" data-testid="text-empty-state">
                Start typing to search through all your conversations
              </p>
              <p className="text-sm text-muted-foreground mt-2">
                Tyler remembers everything, word for word 🧠
              </p>
            </div>
          )}

          {searchQuery && searchQuery.length <= 2 && (
            <div className="text-center py-12">
              <p className="text-muted-foreground">
                Type at least 3 characters to search
              </p>
            </div>
          )}

          {isLoading && (
            <div className="text-center py-12">
              <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto" />
              <p className="text-muted-foreground mt-3">Searching memories...</p>
            </div>
          )}

          {searchQuery.length > 2 && !isLoading && searchResults.length === 0 && (
            <div className="text-center py-12">
              <p className="text-muted-foreground" data-testid="text-no-results">
                No memories found for "{searchQuery}"
              </p>
              <p className="text-sm text-muted-foreground mt-2">
                Try different keywords or check your spelling
              </p>
            </div>
          )}

          {searchResults.map((result) => (
            <Card
              key={result.id}
              className="hover-elevate active-elevate-2 cursor-pointer"
              data-testid={`card-result-${result.id}`}
            >
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-3 mb-2">
                  <Badge variant="outline" className="text-xs">
                    {result.role === "user" ? "You" : "Tyler"}
                  </Badge>
                  <span className="text-xs text-muted-foreground" data-testid="text-result-time">
                    {new Date(result.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <p className="text-sm text-foreground leading-relaxed" data-testid="text-result-content">
                  {highlightText(result.content, searchQuery)}
                </p>
                {result.model && (
                  <div className="mt-2 flex items-center gap-2">
                    <Badge variant="secondary" className="text-xs">
                      {result.model}
                    </Badge>
                    {result.hasImage && (
                      <Badge variant="secondary" className="text-xs gap-1">
                        <ImageIcon className="w-3 h-3" />
                        Image
                      </Badge>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}
