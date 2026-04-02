import { Card, CardContent, CardHeader, CardTitle } from "../app/components/ui/card";
import { Skeleton } from "../app/components/ui/skeleton";

type PageSectionProps = {
  children: React.ReactNode;
  isLoading: boolean;
  title?: string;
  className?: string;
};

export function PageSection({
  children,
  isLoading,
  title,
  className = "",
}: PageSectionProps) {
  if (isLoading) {
    return (
      <Card className={`bg-slate-900 border-slate-800 ${className}`}>
        {title && (
          <CardHeader>
            <CardTitle>
              <Skeleton className="h-6 w-48" />
            </CardTitle>
          </CardHeader>
        )}
        <CardContent className="space-y-4">
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-20 w-full" />
        </CardContent>
      </Card>
    );
  }

  return children;
}
