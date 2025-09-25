import { Job } from "@shared/schema";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Building, MapPin, Clock, DollarSign, Heart } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "wouter";

interface JobCardProps {
  job: Job;
  onSave?: (jobId: string) => void;
  isSaved?: boolean;
}

export function JobCard({ job, onSave, isSaved }: JobCardProps) {
  const { t } = useTranslation();

  const handleSave = (e: React.MouseEvent) => {
    e.preventDefault();
    onSave?.(job.id);
  };

  return (
    <Card className="hover:shadow-lg transition-all cursor-pointer" data-testid={`job-card-${job.id}`}>
      <CardContent className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-gradient-to-br from-primary to-accent rounded-xl flex items-center justify-center">
              <Building className="text-white text-lg" />
            </div>
            <div>
              <h3 className="font-semibold text-foreground text-lg" data-testid={`job-title-${job.id}`}>
                {job.title}
              </h3>
              <p className="text-sm text-muted-foreground">Company Name</p>
            </div>
          </div>
          {onSave && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleSave}
              data-testid={`job-save-${job.id}`}
            >
              <Heart className={`h-4 w-4 ${isSaved ? "fill-current text-red-500" : ""}`} />
            </Button>
          )}
        </div>

        <div className="space-y-3 mb-4">
          <div className="flex items-center text-sm text-muted-foreground">
            <MapPin className="h-4 w-4 mr-2" />
            <span data-testid={`job-location-${job.id}`}>{job.location}</span>
          </div>
          <div className="flex items-center text-sm text-muted-foreground">
            <Clock className="h-4 w-4 mr-2" />
            <span data-testid={`job-type-${job.id}`}>{job.type}</span>
          </div>
          {(job.salaryMin || job.salaryMax) && (
            <div className="flex items-center text-sm text-primary font-medium">
              <DollarSign className="h-4 w-4 mr-2" />
              <span data-testid={`job-salary-${job.id}`}>
                {job.salaryMin && job.salaryMax
                  ? `$${job.salaryMin} - $${job.salaryMax}`
                  : job.salaryMin
                  ? `From $${job.salaryMin}`
                  : `Up to $${job.salaryMax}`}
                {job.currency !== "USD" && ` ${job.currency}`}
              </span>
            </div>
          )}
        </div>

        {job.skills && job.skills.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-4">
            {job.skills.slice(0, 3).map((skill, index) => (
              <Badge key={index} variant="secondary" className="text-xs" data-testid={`job-skill-${job.id}-${index}`}>
                {skill}
              </Badge>
            ))}
            {job.skills.length > 3 && (
              <Badge variant="outline" className="text-xs">
                +{job.skills.length - 3} more
              </Badge>
            )}
          </div>
        )}

        <Link href={`/jobs/${job.id}`}>
          <Button className="w-full" data-testid={`job-apply-${job.id}`}>
            {t("job.apply")}
          </Button>
        </Link>
      </CardContent>
    </Card>
  );
}
