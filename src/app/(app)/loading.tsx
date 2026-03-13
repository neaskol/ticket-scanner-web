import { LoadingSkeleton } from "@/components/ui/loading-skeleton";

export default function AppLoading() {
  return (
    <div className="max-w-5xl mx-auto space-y-4 pt-6">
      <LoadingSkeleton className="h-10 w-48" />
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        <LoadingSkeleton className="h-20" />
        <LoadingSkeleton className="h-20" />
        <LoadingSkeleton className="h-20 hidden md:block" />
      </div>
      <LoadingSkeleton className="h-64" />
      <div className="space-y-3">
        <LoadingSkeleton className="h-16" />
        <LoadingSkeleton className="h-16" />
        <LoadingSkeleton className="h-16" />
      </div>
    </div>
  );
}
