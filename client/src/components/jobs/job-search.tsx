import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, MapPin } from "lucide-react";
import { useTranslation } from "react-i18next";

interface JobSearchProps {
  onSearch: (filters: { search?: string; location?: string }) => void;
}

export function JobSearch({ onSearch }: JobSearchProps) {
  const { t } = useTranslation();
  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch({ search, location });
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-card border border-border rounded-2xl p-2 shadow-lg">
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-2">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              type="text"
              placeholder={t("search.keywords")}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-12 py-4 border-0 focus:ring-2 focus:ring-primary rounded-xl bg-transparent"
              data-testid="search-keywords"
            />
          </div>
          <div className="relative">
            <MapPin className="absolute left-4 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              type="text"
              placeholder={t("search.location")}
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="pl-12 py-4 border-0 focus:ring-2 focus:ring-primary rounded-xl bg-transparent"
              data-testid="search-location"
            />
          </div>
          <Button
            type="submit"
            className="py-4 font-semibold rounded-xl"
            data-testid="search-submit"
          >
            {t("search.button")}
          </Button>
        </form>
      </div>
    </div>
  );
}
