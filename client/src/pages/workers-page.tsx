import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { User, Profile } from "@shared/schema";
import { Search, MapPin, Star, User as UserIcon } from "lucide-react";

type WorkerWithProfile = User & { profile: Profile };

export default function WorkersPage() {
  const { t } = useTranslation();
  const [filters, setFilters] = useState({
    search: "",
    location: "",
  });

  const { data: workers, isLoading } = useQuery<WorkerWithProfile[]>({
    queryKey: ["/api/workers", filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value) params.set(key, value);
      });
      
      const response = await fetch(`/api/workers?${params.toString()}`);
      if (!response.ok) throw new Error("Failed to fetch workers");
      return response.json();
    },
  });

  const handleFilterChange = (key: string, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">
            {t("navigation.workers")}
          </h1>
          <p className="text-muted-foreground">
            Find talented workers for your projects
          </p>
        </div>

        {/* Filters */}
        <Card className="mb-8">
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <Input
                  placeholder="Search workers by name or skills"
                  value={filters.search}
                  onChange={(e) => handleFilterChange("search", e.target.value)}
                  className="pl-10"
                  data-testid="filter-search-workers"
                />
              </div>

              <Input
                placeholder={t("search.location")}
                value={filters.location}
                onChange={(e) => handleFilterChange("location", e.target.value)}
                data-testid="filter-location-workers"
              />

              <Button
                variant="outline"
                onClick={() => setFilters({ search: "", location: "" })}
                data-testid="button-reset-worker-filters"
              >
                {t("filters.reset")}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Results */}
        <div className="mb-4">
          <p className="text-muted-foreground">
            {workers ? `${workers.length} workers found` : "Loading..."}
          </p>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <Card key={i} className="animate-pulse">
                <CardContent className="p-6">
                  <div className="flex items-center space-x-4 mb-4">
                    <div className="w-12 h-12 bg-muted rounded-full"></div>
                    <div className="flex-1">
                      <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
                      <div className="h-3 bg-muted rounded w-1/2"></div>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="h-3 bg-muted rounded"></div>
                    <div className="h-3 bg-muted rounded w-2/3"></div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : workers && workers.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {workers.map((worker) => (
              <Card key={worker.id} className="hover:shadow-lg transition-all" data-testid={`worker-card-${worker.id}`}>
                <CardContent className="p-6">
                  <div className="flex items-center space-x-4 mb-4">
                    <Avatar className="w-12 h-12">
                      <AvatarImage src={worker.profile.avatarUrl || undefined} />
                      <AvatarFallback>
                        <UserIcon className="h-6 w-6" />
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <h3 className="font-semibold text-foreground" data-testid={`worker-name-${worker.id}`}>
                        {worker.name}
                      </h3>
                      <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                        {worker.profile.location && (
                          <div className="flex items-center">
                            <MapPin className="h-3 w-3 mr-1" />
                            <span data-testid={`worker-location-${worker.id}`}>{worker.profile.location}</span>
                          </div>
                        )}
                        {worker.profile.rating && parseFloat(worker.profile.rating) > 0 && (
                          <div className="flex items-center">
                            <Star className="h-3 w-3 mr-1 fill-current text-yellow-500" />
                            <span data-testid={`worker-rating-${worker.id}`}>{worker.profile.rating}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {worker.profile.bio && (
                    <p className="text-sm text-muted-foreground mb-4 line-clamp-3" data-testid={`worker-bio-${worker.id}`}>
                      {worker.profile.bio}
                    </p>
                  )}

                  {worker.profile.skills && worker.profile.skills.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-4">
                      {worker.profile.skills.slice(0, 3).map((skill, index) => (
                        <Badge key={index} variant="secondary" className="text-xs" data-testid={`worker-skill-${worker.id}-${index}`}>
                          {skill}
                        </Badge>
                      ))}
                      {worker.profile.skills.length > 3 && (
                        <Badge variant="outline" className="text-xs">
                          +{worker.profile.skills.length - 3} more
                        </Badge>
                      )}
                    </div>
                  )}

                  <Button className="w-full" data-testid={`worker-hire-${worker.id}`}>
                    {t("worker.hire")}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="p-12 text-center">
              <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                <Search className="h-8 w-8 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">
                No workers found
              </h3>
              <p className="text-muted-foreground">
                Try adjusting your search terms or location
              </p>
            </CardContent>
          </Card>
        )}
      </main>

      <Footer />
    </div>
  );
}
