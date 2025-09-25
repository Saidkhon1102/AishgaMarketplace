import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { useAuth } from "@/hooks/use-auth";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Job, Application, insertJobSchema } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { 
  Plus, 
  Briefcase, 
  Users, 
  Eye,
  Edit,
  Trash2,
  MapPin,
  Clock,
  DollarSign,
  Building,
  FileText
} from "lucide-react";

const jobFormSchema = insertJobSchema.omit({ employerId: true });
type JobFormData = z.infer<typeof jobFormSchema>;

export default function DashboardPage() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { toast } = useToast();
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [isJobDialogOpen, setIsJobDialogOpen] = useState(false);
  const [editingJob, setEditingJob] = useState<Job | null>(null);

  const { data: jobs, isLoading: jobsLoading } = useQuery<Job[]>({
    queryKey: ["/api/employer/jobs"],
    enabled: user?.role === "employer",
  });

  const { data: applications, isLoading: applicationsLoading } = useQuery<Application[]>({
    queryKey: ["/api/worker/applications"],
    enabled: user?.role === "worker",
  });

  const { data: jobApplications } = useQuery<Application[]>({
    queryKey: ["/api/jobs", selectedJob?.id, "applications"],
    enabled: !!selectedJob && user?.role === "employer",
  });

  const createJobMutation = useMutation({
    mutationFn: async (data: JobFormData) => {
      const res = await apiRequest("POST", "/api/jobs", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/employer/jobs"] });
      setIsJobDialogOpen(false);
      toast({ title: "Job created successfully" });
    },
    onError: (error) => {
      toast({
        title: "Failed to create job",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const updateJobMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<JobFormData> }) => {
      const res = await apiRequest("PUT", `/api/jobs/${id}`, data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/employer/jobs"] });
      setIsJobDialogOpen(false);
      setEditingJob(null);
      toast({ title: "Job updated successfully" });
    },
    onError: (error) => {
      toast({
        title: "Failed to update job",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const deleteJobMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/jobs/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/employer/jobs"] });
      toast({ title: "Job deleted successfully" });
    },
    onError: (error) => {
      toast({
        title: "Failed to delete job",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const updateApplicationStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const res = await apiRequest("PUT", `/api/applications/${id}/status`, { status });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ 
        queryKey: ["/api/jobs", selectedJob?.id, "applications"] 
      });
      toast({ title: "Application status updated" });
    },
    onError: (error) => {
      toast({
        title: "Failed to update application",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const jobForm = useForm<JobFormData>({
    resolver: zodResolver(jobFormSchema),
    defaultValues: {
      title: "",
      description: "",
      category: "",
      location: "",
      type: "full-time",
      skills: [],
      salaryMin: undefined,
      salaryMax: undefined,
      currency: "USD",
      isActive: true,
    },
  });

  const onJobSubmit = (data: JobFormData) => {
    const jobData = {
      ...data,
      skills: data.skills || "",
    };

    if (editingJob) {
      updateJobMutation.mutate({ id: editingJob.id, data: jobData });
    } else {
      createJobMutation.mutate(jobData);
    }
  };

  const handleEditJob = (job: Job) => {
    setEditingJob(job);
    jobForm.reset({
      title: job.title,
      description: job.description,
      category: job.category,
      location: job.location,
      type: job.type,
      skills: Array.isArray(job.skills) ? job.skills.join(', ') : '',
      salaryMin: job.salaryMin || undefined,
      salaryMax: job.salaryMax || undefined,
      currency: job.currency || 'USD',
      isActive: job.isActive,
    });
    setIsJobDialogOpen(true);
  };

  const handleNewJob = () => {
    setEditingJob(null);
    jobForm.reset();
    setIsJobDialogOpen(true);
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">
            {t("navigation.dashboard")}
          </h1>
          <p className="text-muted-foreground">
            {user.role === "employer" 
              ? "Manage your job postings and applications"
              : "Track your applications and opportunities"
            }
          </p>
        </div>

        {user.role === "employer" ? (
          <div className="space-y-6">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center">
                      <Briefcase className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Active Jobs</p>
                      <p className="text-2xl font-bold text-foreground" data-testid="stat-active-jobs">
                        {jobs?.filter(job => job.isActive).length || 0}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-accent/10 rounded-xl flex items-center justify-center">
                      <Users className="h-6 w-6 text-accent" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Total Applications</p>
                      <p className="text-2xl font-bold text-foreground" data-testid="stat-total-applications">
                        0
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-secondary/20 rounded-xl flex items-center justify-center">
                      <Eye className="h-6 w-6 text-secondary-foreground" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Total Jobs</p>
                      <p className="text-2xl font-bold text-foreground" data-testid="stat-total-jobs">
                        {jobs?.length || 0}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Jobs Management */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>{t("dashboard.myJobs")}</CardTitle>
                <Button onClick={handleNewJob} data-testid="button-post-job">
                  <Plus className="h-4 w-4 mr-2" />
                  {t("dashboard.postJob")}
                </Button>
              </CardHeader>
              <CardContent>
                {jobsLoading ? (
                  <div className="space-y-4">
                    {[...Array(3)].map((_, i) => (
                      <div key={i} className="animate-pulse border rounded-lg p-4">
                        <div className="h-4 bg-muted rounded w-1/3 mb-2"></div>
                        <div className="h-3 bg-muted rounded w-2/3"></div>
                      </div>
                    ))}
                  </div>
                ) : jobs && jobs.length > 0 ? (
                  <div className="space-y-4">
                    {jobs.map((job) => (
                      <div key={job.id} className="border rounded-lg p-4 hover:bg-muted/50 transition-colors" data-testid={`job-item-${job.id}`}>
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center space-x-3 mb-2">
                              <h3 className="font-semibold text-foreground" data-testid={`job-title-${job.id}`}>
                                {job.title}
                              </h3>
                              <Badge variant={job.isActive ? "default" : "secondary"}>
                                {job.isActive ? "Active" : "Inactive"}
                              </Badge>
                            </div>
                            
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-muted-foreground mb-3">
                              <div className="flex items-center">
                                <MapPin className="h-4 w-4 mr-2" />
                                <span data-testid={`job-location-${job.id}`}>{job.location}</span>
                              </div>
                              <div className="flex items-center">
                                <Clock className="h-4 w-4 mr-2" />
                                <span data-testid={`job-type-${job.id}`}>{job.type}</span>
                              </div>
                              {(job.salaryMin || job.salaryMax) && (
                                <div className="flex items-center">
                                  <DollarSign className="h-4 w-4 mr-2" />
                                  <span data-testid={`job-salary-${job.id}`}>
                                    {job.salaryMin && job.salaryMax
                                      ? `$${job.salaryMin} - $${job.salaryMax}`
                                      : job.salaryMin
                                      ? `From $${job.salaryMin}`
                                      : `Up to $${job.salaryMax}`
                                    }
                                  </span>
                                </div>
                              )}
                            </div>

                            {job.skills && job.skills.length > 0 && (
                              <div className="flex flex-wrap gap-2 mb-3">
                                {job.skills.map((skill, index) => (
                                  <Badge key={index} variant="outline" className="text-xs">
                                    {skill}
                                  </Badge>
                                ))}
                              </div>
                            )}
                          </div>

                          <div className="flex items-center space-x-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setSelectedJob(job)}
                              data-testid={`button-view-applications-${job.id}`}
                            >
                              <Eye className="h-4 w-4 mr-2" />
                              View Applications
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleEditJob(job)}
                              data-testid={`button-edit-job-${job.id}`}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="destructive"
                              size="sm"
                              onClick={() => deleteJobMutation.mutate(job.id)}
                              data-testid={`button-delete-job-${job.id}`}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <Building className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-foreground mb-2">
                      No jobs posted yet
                    </h3>
                    <p className="text-muted-foreground mb-4">
                      Create your first job posting to start finding candidates
                    </p>
                    <Button onClick={handleNewJob}>
                      <Plus className="h-4 w-4 mr-2" />
                      Post Your First Job
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        ) : (
          // Worker Dashboard
          <Card>
            <CardHeader>
              <CardTitle>{t("dashboard.applications")}</CardTitle>
            </CardHeader>
            <CardContent>
              {applicationsLoading ? (
                <div className="space-y-4">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="animate-pulse border rounded-lg p-4">
                      <div className="h-4 bg-muted rounded w-1/3 mb-2"></div>
                      <div className="h-3 bg-muted rounded w-2/3"></div>
                    </div>
                  ))}
                </div>
              ) : applications && applications.length > 0 ? (
                <div className="space-y-4">
                  {applications.map((application) => (
                    <div key={application.id} className="border rounded-lg p-4" data-testid={`application-item-${application.id}`}>
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="font-semibold text-foreground mb-2" data-testid={`application-job-${application.id}`}>
                            Job Application
                          </h3>
                          <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                            <span data-testid={`application-status-${application.id}`}>
                              Status: {application.status}
                            </span>
                            <span data-testid={`application-date-${application.id}`}>
                              Applied: {application.createdAt ? new Date(application.createdAt).toLocaleDateString() : 'N/A'}
                            </span>
                          </div>
                        </div>
                        <Badge
                          variant={
                            application.status === "accepted" 
                              ? "default" 
                              : application.status === "rejected" 
                              ? "destructive" 
                              : "secondary"
                          }
                        >
                          {application.status}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-foreground mb-2">
                    No applications yet
                  </h3>
                  <p className="text-muted-foreground">
                    Start applying to jobs to see them here
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Job Form Dialog */}
        <Dialog open={isJobDialogOpen} onOpenChange={setIsJobDialogOpen}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingJob ? "Edit Job" : "Post New Job"}
              </DialogTitle>
            </DialogHeader>
            
            <form onSubmit={jobForm.handleSubmit(onJobSubmit)} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="title">Job Title</Label>
                  <Input
                    id="title"
                    {...jobForm.register("title")}
                    data-testid="input-job-title"
                  />
                  {jobForm.formState.errors.title && (
                    <p className="text-sm text-destructive">
                      {jobForm.formState.errors.title.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="category">Category</Label>
                  <Input
                    id="category"
                    {...jobForm.register("category")}
                    data-testid="input-job-category"
                  />
                  {jobForm.formState.errors.category && (
                    <p className="text-sm text-destructive">
                      {jobForm.formState.errors.category.message}
                    </p>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  rows={4}
                  {...jobForm.register("description")}
                  data-testid="textarea-job-description"
                />
                {jobForm.formState.errors.description && (
                  <p className="text-sm text-destructive">
                    {jobForm.formState.errors.description.message}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="location">Location</Label>
                  <Input
                    id="location"
                    {...jobForm.register("location")}
                    data-testid="input-job-location"
                  />
                  {jobForm.formState.errors.location && (
                    <p className="text-sm text-destructive">
                      {jobForm.formState.errors.location.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="type">Job Type</Label>
                  <Select
                    value={jobForm.watch("type")}
                    onValueChange={(value) => jobForm.setValue("type", value as any)}
                  >
                    <SelectTrigger data-testid="select-job-type">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="full-time">Full-time</SelectItem>
                      <SelectItem value="part-time">Part-time</SelectItem>
                      <SelectItem value="freelance">Freelance</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="skills">Skills (comma-separated)</Label>
                <Input
                  id="skills"
                  {...jobForm.register("skills")}
                  placeholder="e.g. React, TypeScript, Node.js"
                  data-testid="input-job-skills"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="salaryMin">Min Salary</Label>
                  <Input
                    id="salaryMin"
                    type="number"
                    {...jobForm.register("salaryMin", { valueAsNumber: true })}
                    data-testid="input-salary-min"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="salaryMax">Max Salary</Label>
                  <Input
                    id="salaryMax"
                    type="number"
                    {...jobForm.register("salaryMax", { valueAsNumber: true })}
                    data-testid="input-salary-max"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="currency">Currency</Label>
                  <Select
                    value={jobForm.watch("currency") || "USD"}
                    onValueChange={(value) => jobForm.setValue("currency", value)}
                  >
                    <SelectTrigger data-testid="select-currency">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="USD">USD</SelectItem>
                      <SelectItem value="UZS">UZS</SelectItem>
                      <SelectItem value="RUB">RUB</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsJobDialogOpen(false)}
                  data-testid="button-cancel-job"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={createJobMutation.isPending || updateJobMutation.isPending}
                  data-testid="button-save-job"
                >
                  {createJobMutation.isPending || updateJobMutation.isPending
                    ? "Saving..."
                    : editingJob
                    ? "Update Job"
                    : "Post Job"
                  }
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>

        {/* Applications View Dialog */}
        {selectedJob && (
          <Dialog open={!!selectedJob} onOpenChange={() => setSelectedJob(null)}>
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Applications for {selectedJob.title}</DialogTitle>
              </DialogHeader>
              
              <div className="space-y-4">
                {jobApplications && jobApplications.length > 0 ? (
                  jobApplications.map((application) => (
                    <div key={application.id} className="border rounded-lg p-4" data-testid={`job-application-${application.id}`}>
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h4 className="font-semibold text-foreground mb-2">
                            Applicant ID: {application.workerId}
                          </h4>
                          <p className="text-sm text-muted-foreground mb-2">
                            Applied: {new Date(application.createdAt).toLocaleDateString()}
                          </p>
                          {application.coverLetter && (
                            <div className="mb-3">
                              <Label className="text-sm font-medium">Cover Letter:</Label>
                              <p className="text-sm text-muted-foreground mt-1">{application.coverLetter}</p>
                            </div>
                          )}
                        </div>
                        <div className="flex items-center space-x-2">
                          <Badge
                            variant={
                              application.status === "accepted" 
                                ? "default" 
                                : application.status === "rejected" 
                                ? "destructive" 
                                : "secondary"
                            }
                          >
                            {application.status}
                          </Badge>
                          {application.status === "applied" && (
                            <div className="flex space-x-2">
                              <Button
                                size="sm"
                                onClick={() => updateApplicationStatusMutation.mutate({
                                  id: application.id,
                                  status: "accepted"
                                })}
                                data-testid={`button-accept-${application.id}`}
                              >
                                Accept
                              </Button>
                              <Button
                                size="sm"
                                variant="destructive"
                                onClick={() => updateApplicationStatusMutation.mutate({
                                  id: application.id,
                                  status: "rejected"
                                })}
                                data-testid={`button-reject-${application.id}`}
                              >
                                Reject
                              </Button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8">
                    <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <h4 className="text-lg font-semibold text-foreground mb-2">
                      No applications yet
                    </h4>
                    <p className="text-muted-foreground">
                      Applications will appear here when candidates apply
                    </p>
                  </div>
                )}
              </div>
            </DialogContent>
          </Dialog>
        )}
      </main>

      <Footer />
    </div>
  );
}
