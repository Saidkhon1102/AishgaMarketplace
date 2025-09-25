import { Link } from "wouter";
import { useTranslation } from "react-i18next";
import { Briefcase } from "lucide-react";

export function Footer() {
  const { t } = useTranslation();

  return (
    <footer className="bg-muted/50 border-t border-border">
      <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-4">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <Briefcase className="text-primary-foreground h-4 w-4" />
              </div>
              <span className="text-lg font-bold text-foreground">Aishga</span>
            </div>
            <p className="text-muted-foreground">
              {t("footer.description")}
            </p>
          </div>

          <div>
            <h4 className="font-semibold text-foreground mb-4">
              {t("footer.forWorkers")}
            </h4>
            <ul className="space-y-2 text-muted-foreground">
              <li>
                <Link
                  href="/jobs"
                  className="hover:text-foreground transition-colors"
                >
                  {t("footer.findJobs")}
                </Link>
              </li>
              <li>
                <Link
                  href="/workers"
                  className="hover:text-foreground transition-colors"
                >
                  {t("footer.browseCompanies")}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-foreground mb-4">
              {t("footer.forEmployers")}
            </h4>
            <ul className="space-y-2 text-muted-foreground">
              <li>
                <Link
                  href="/dashboard"
                  className="hover:text-foreground transition-colors"
                >
                  {t("footer.postJobs")}
                </Link>
              </li>
              <li>
                <Link
                  href="/workers"
                  className="hover:text-foreground transition-colors"
                >
                  {t("footer.findWorkers")}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-foreground mb-4">
              {t("footer.company")}
            </h4>
            <ul className="space-y-2 text-muted-foreground">
              <li>
                <a href="#" className="hover:text-foreground transition-colors">
                  {t("footer.aboutUs")}
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-foreground transition-colors">
                  {t("footer.contact")}
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-foreground transition-colors">
                  {t("footer.privacy")}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-border mt-8 pt-8 text-center text-muted-foreground">
          <p>{t("footer.copyright")}</p>
        </div>
      </div>
    </footer>
  );
}
