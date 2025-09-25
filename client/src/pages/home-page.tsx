import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { Link, useLocation } from "wouter";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { JobSearch } from "@/components/jobs/job-search";
import { CategoryGrid } from "@/components/jobs/category-grid";
import { JobCard } from "@/components/jobs/job-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Job } from "@shared/schema";
import { ArrowRight, Search, Briefcase } from "lucide-react";

export default function HomePage() {
  const { t } = useTranslation();
  const [, setLocation] = useLocation();
  
  const { data: featuredJobs, isLoading } = useQuery<Job[]>({
    queryKey: ["/api/jobs"],
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  const handleSearch = (filters: { search?: string; location?: string }) => {
    const params = new URLSearchParams();
    if (filters.search) params.set("search", filters.search);
    if (filters.location) params.set("location", filters.location);
    setLocation(`/jobs?${params.toString()}`);
  };

  const handleCategorySelect = (category: string) => {
    setLocation(`/jobs?category=${category}`);
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative py-20 px-4 sm:px-6 lg:px-8">
          <div className="absolute inset-0 bg-gradient-to-br from-secondary/20 to-accent/20 rounded-3xl mx-4"></div>
          <div className="relative max-w-7xl mx-auto">
            <div className="text-center mb-12">
              <h1 className="text-4xl md:text-6xl font-bold text-foreground mb-6 leading-tight">
                <span>{t("hero.title")}</span><br />
                <span className="text-primary">{t("hero.subtitle")}</span>
              </h1>
              <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
                {t("hero.description")}
              </p>
              
              <JobSearch onSearch={handleSearch} />
            </div>
          </div>
        </section>

        {/* Categories */}
        <CategoryGrid onCategorySelect={handleCategorySelect} />

        {/* Featured Jobs */}
        <section className="py-16 px-4 sm:px-6 lg:px-8 bg-muted/30">
          <div className="max-w-7xl mx-auto">
            <div className="flex justify-between items-center mb-8">
              <div>
                <h2 className="text-3xl font-bold text-foreground mb-2">
                  {t("featured.title")}
                </h2>
                <p className="text-muted-foreground">
                  {t("featured.subtitle")}
                </p>
              </div>
              <Link href="/jobs">
                <Button variant="ghost" className="text-primary hover:text-primary/80">
                  {t("featured.viewAll")} <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </div>

            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(6)].map((_, i) => (
                  <Card key={i} className="animate-pulse">
                    <CardContent className="p-6">
                      <div className="h-4 bg-muted rounded w-3/4 mb-4"></div>
                      <div className="h-3 bg-muted rounded w-1/2 mb-2"></div>
                      <div className="h-3 bg-muted rounded w-1/3"></div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {featuredJobs?.slice(0, 6).map((job) => (
                  <JobCard key={job.id} job={job} />
                ))}
              </div>
            )}
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-16 px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-3xl font-bold text-foreground mb-4">
              Ready to Get Started?
            </h2>
            <p className="text-xl text-muted-foreground mb-8">
              Choose your path and join thousands of users already using Aishga
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="bg-gradient-to-br from-primary/10 to-accent/10 border hover:shadow-lg transition-all cursor-pointer">
                <CardContent className="p-8">
                  <div className="w-16 h-16 bg-primary rounded-xl flex items-center justify-center mx-auto mb-6">
                    <Search className="text-primary-foreground h-8 w-8" />
                  </div>
                  <h3 className="text-xl font-bold text-foreground mb-3">
                    I'm Looking for Work
                  </h3>
                  <p className="text-muted-foreground mb-6">
                    Find local jobs that match your skills and schedule. Apply with one click.
                  </p>
                  <Link href="/auth">
                    <Button className="w-full" data-testid="cta-worker">
                      Find Jobs
                    </Button>
                  </Link>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-secondary/20 to-accent/10 border hover:shadow-lg transition-all cursor-pointer">
                <CardContent className="p-8">
                  <div className="w-16 h-16 bg-accent rounded-xl flex items-center justify-center mx-auto mb-6">
                    <Briefcase className="text-accent-foreground h-8 w-8" />
                  </div>
                  <h3 className="text-xl font-bold text-foreground mb-3">
                    I'm Hiring
                  </h3>
                  <p className="text-muted-foreground mb-6">
                    Post jobs and find qualified local workers quickly and efficiently.
                  </p>
                  <Link href="/auth">
                    <Button variant="secondary" className="w-full" data-testid="cta-employer">
                      Post Jobs
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
