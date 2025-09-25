import { Card, CardContent } from "@/components/ui/card";
import { useTranslation } from "react-i18next";
import { 
  Code, 
  Palette, 
  TrendingUp, 
  Hammer, 
  UtensilsCrossed, 
  GraduationCap,
  Briefcase,
  Heart
} from "lucide-react";

const categories = [
  {
    id: "technology",
    name: "Technology",
    icon: Code,
    count: 245,
    color: "text-blue-500 bg-blue-500/10",
  },
  {
    id: "design",
    name: "Design",
    icon: Palette,
    count: 189,
    color: "text-purple-500 bg-purple-500/10",
  },
  {
    id: "marketing",
    name: "Marketing",
    icon: TrendingUp,
    count: 156,
    color: "text-green-500 bg-green-500/10",
  },
  {
    id: "construction",
    name: "Construction",
    icon: Hammer,
    count: 203,
    color: "text-orange-500 bg-orange-500/10",
  },
  {
    id: "food-service",
    name: "Food Service",
    icon: UtensilsCrossed,
    count: 167,
    color: "text-red-500 bg-red-500/10",
  },
  {
    id: "education",
    name: "Education",
    icon: GraduationCap,
    count: 134,
    color: "text-indigo-500 bg-indigo-500/10",
  },
  {
    id: "business",
    name: "Business",
    icon: Briefcase,
    count: 178,
    color: "text-gray-500 bg-gray-500/10",
  },
  {
    id: "healthcare",
    name: "Healthcare",
    icon: Heart,
    count: 142,
    color: "text-pink-500 bg-pink-500/10",
  },
];

interface CategoryGridProps {
  onCategorySelect?: (category: string) => void;
}

export function CategoryGrid({ onCategorySelect }: CategoryGridProps) {
  const { t } = useTranslation();

  return (
    <section className="py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-foreground mb-4">
            {t("categories.title")}
          </h2>
          <p className="text-muted-foreground">
            {t("categories.subtitle")}
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-4 gap-4">
          {categories.map((category) => {
            const IconComponent = category.icon;
            return (
              <Card
                key={category.id}
                className="hover:shadow-lg transition-all cursor-pointer group"
                onClick={() => onCategorySelect?.(category.id)}
                data-testid={`category-${category.id}`}
              >
                <CardContent className="p-6">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform ${category.color}`}>
                    <IconComponent className="h-6 w-6" />
                  </div>
                  <h3 className="font-semibold text-foreground mb-2" data-testid={`category-name-${category.id}`}>
                    {category.name}
                  </h3>
                  <p className="text-sm text-muted-foreground" data-testid={`category-count-${category.id}`}>
                    {category.count} jobs
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}
