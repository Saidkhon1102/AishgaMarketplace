import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useTranslation } from "react-i18next";
import { useAuth } from "@/hooks/use-auth";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Profile, insertProfileSchema } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { 
  User, 
  MapPin, 
  Phone, 
  Globe, 
  Star, 
  Edit,
  Save,
  X
} from "lucide-react";
import { useState, useEffect } from "react";

const profileFormSchema = insertProfileSchema.partial().omit({ userId: true }).extend({
  skillsInput: z.string().optional(),
}).omit({ skills: true });
type ProfileFormData = z.infer<typeof profileFormSchema>;

export default function ProfilePage() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { toast } = useToast();
  const [isEditing, setIsEditing] = useState(false);

  const { data: profile, isLoading } = useQuery<Profile>({
    queryKey: ["/api/profile"],
    enabled: !!user,
  });

  const updateProfileMutation = useMutation({
    mutationFn: async (data: ProfileFormData) => {
      const profileData = {
        ...data,
        skills: data.skills || "",
      };

      const res = await apiRequest("PUT", "/api/profile", profileData);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/profile"] });
      setIsEditing(false);
      toast({ title: "Profile updated successfully" });
    },
    onError: (error) => {
      toast({
        title: "Failed to update profile",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const profileForm = useForm<ProfileFormData>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: {
      bio: "",
      skills: "",
      location: "",
      phone: "",
      website: "",
    },
  });

  // Update form when profile data loads
  useEffect(() => {
    if (profile) {
      profileForm.reset({
        bio: profile.bio || "",
        skills: Array.isArray(profile.skills) ? profile.skills.join(', ') : "",
        location: profile.location || "",
        phone: profile.phone || "",
        website: profile.website || "",
      });
    }
  }, [profile, profileForm]);

  const onProfileSubmit = (data: ProfileFormData) => {
    updateProfileMutation.mutate(data);
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    if (profile) {
      profileForm.reset({
        bio: profile.bio || "",
        skills: Array.isArray(profile.skills) ? profile.skills.join(', ') : "",
        location: profile.location || "",
        phone: profile.phone || "",
        website: profile.website || "",
      });
    }
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">
            {t("navigation.profile")}
          </h1>
          <p className="text-muted-foreground">
            Manage your profile information and preferences
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Profile Summary Card */}
          <Card className="lg:col-span-1">
            <CardContent className="p-6">
              <div className="text-center">
                <Avatar className="w-24 h-24 mx-auto mb-4">
                  <AvatarImage src={profile?.avatarUrl || undefined} />
                  <AvatarFallback className="text-lg">
                    <User className="h-12 w-12" />
                  </AvatarFallback>
                </Avatar>
                
                <h2 className="text-xl font-semibold text-foreground mb-2" data-testid="profile-name">
                  {user.name}
                </h2>
                
                <Badge variant="secondary" className="mb-4" data-testid="profile-role">
                  {user.role}
                </Badge>

                {profile?.rating && parseFloat(profile.rating) > 0 && (
                  <div className="flex items-center justify-center space-x-2 mb-4">
                    <Star className="h-4 w-4 fill-current text-yellow-500" />
                    <span className="font-medium" data-testid="profile-rating">
                      {profile.rating}
                    </span>
                  </div>
                )}

                <div className="space-y-2 text-sm text-muted-foreground">
                  {profile?.location && (
                    <div className="flex items-center justify-center space-x-2">
                      <MapPin className="h-4 w-4" />
                      <span data-testid="profile-location">{profile.location}</span>
                    </div>
                  )}
                  
                  {profile?.phone && (
                    <div className="flex items-center justify-center space-x-2">
                      <Phone className="h-4 w-4" />
                      <span data-testid="profile-phone">{profile.phone}</span>
                    </div>
                  )}
                  
                  {profile?.website && (
                    <div className="flex items-center justify-center space-x-2">
                      <Globe className="h-4 w-4" />
                      <a 
                        href={profile.website} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="hover:text-foreground transition-colors"
                        data-testid="profile-website"
                      >
                        Website
                      </a>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Profile Details Card */}
          <Card className="lg:col-span-2">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Profile Information</CardTitle>
              {!isEditing ? (
                <Button
                  variant="outline"
                  onClick={() => setIsEditing(true)}
                  data-testid="button-edit-profile"
                >
                  <Edit className="h-4 w-4 mr-2" />
                  {t("dashboard.editProfile")}
                </Button>
              ) : (
                <div className="flex space-x-2">
                  <Button
                    variant="outline"
                    onClick={handleCancelEdit}
                    data-testid="button-cancel-edit"
                  >
                    <X className="h-4 w-4 mr-2" />
                    Cancel
                  </Button>
                  <Button
                    onClick={profileForm.handleSubmit(onProfileSubmit)}
                    disabled={updateProfileMutation.isPending}
                    data-testid="button-save-profile"
                  >
                    <Save className="h-4 w-4 mr-2" />
                    {updateProfileMutation.isPending ? "Saving..." : "Save"}
                  </Button>
                </div>
              )}
            </CardHeader>

            <CardContent className="space-y-6">
              {isLoading ? (
                <div className="space-y-4">
                  {[...Array(5)].map((_, i) => (
                    <div key={i} className="space-y-2">
                      <div className="h-4 bg-muted rounded w-1/4"></div>
                      <div className="h-10 bg-muted rounded"></div>
                    </div>
                  ))}
                </div>
              ) : (
                <form className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="bio">Bio</Label>
                    {isEditing ? (
                      <Textarea
                        id="bio"
                        rows={4}
                        {...profileForm.register("bio")}
                        placeholder="Tell us about yourself..."
                        data-testid="textarea-bio"
                      />
                    ) : (
                      <div className="min-h-[100px] p-3 border rounded-lg bg-muted/30" data-testid="display-bio">
                        {profile?.bio || "No bio provided"}
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="location">Location</Label>
                      {isEditing ? (
                        <Input
                          id="location"
                          {...profileForm.register("location")}
                          placeholder="City, Country"
                          data-testid="input-location"
                        />
                      ) : (
                        <div className="p-3 border rounded-lg bg-muted/30" data-testid="display-location">
                          {profile?.location || "Not specified"}
                        </div>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="phone">Phone</Label>
                      {isEditing ? (
                        <Input
                          id="phone"
                          {...profileForm.register("phone")}
                          placeholder="+1 (555) 123-4567"
                          data-testid="input-phone"
                        />
                      ) : (
                        <div className="p-3 border rounded-lg bg-muted/30" data-testid="display-phone">
                          {profile?.phone || "Not provided"}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="website">Website</Label>
                    {isEditing ? (
                      <Input
                        id="website"
                        {...profileForm.register("website")}
                        placeholder="https://yourwebsite.com"
                        data-testid="input-website"
                      />
                    ) : (
                      <div className="p-3 border rounded-lg bg-muted/30" data-testid="display-website">
                        {profile?.website || "Not provided"}
                      </div>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="skills">Skills</Label>
                    {isEditing ? (
                      <Input
                        id="skills"
                        {...profileForm.register("skills")}
                        placeholder="React, TypeScript, Node.js, etc."
                        data-testid="input-skills"
                      />
                    ) : (
                      <div className="min-h-[60px] p-3 border rounded-lg bg-muted/30">
                        {profile?.skills && profile.skills.length > 0 ? (
                          <div className="flex flex-wrap gap-2" data-testid="display-skills">
                            {profile.skills.map((skill, index) => (
                              <Badge key={index} variant="secondary">
                                {skill}
                              </Badge>
                            ))}
                          </div>
                        ) : (
                          <span className="text-muted-foreground">No skills listed</span>
                        )}
                      </div>
                    )}
                  </div>

                  {profileForm.formState.errors && Object.keys(profileForm.formState.errors).length > 0 && (
                    <div className="space-y-1">
                      {Object.entries(profileForm.formState.errors).map(([field, error]) => (
                        <p key={field} className="text-sm text-destructive">
                          {error?.message}
                        </p>
                      ))}
                    </div>
                  )}
                </form>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Account Information */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Account Information</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label>Email</Label>
                <div className="p-3 border rounded-lg bg-muted/30" data-testid="display-email">
                  {user.email}
                </div>
              </div>
              
              <div className="space-y-2">
                <Label>Account Type</Label>
                <div className="p-3 border rounded-lg bg-muted/30" data-testid="display-account-type">
                  {user.role === "worker" ? "Job Seeker" : "Employer"}
                </div>
              </div>
              
              <div className="space-y-2">
                <Label>Member Since</Label>
                <div className="p-3 border rounded-lg bg-muted/30" data-testid="display-member-since">
                  {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>

      <Footer />
    </div>
  );
}
