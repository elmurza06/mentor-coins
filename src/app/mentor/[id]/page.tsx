import { Suspense } from "react";
import { PageFallback } from "@/components/ui";
import ProfileView from "./view";

export default function Page() {
  return (
    <Suspense fallback={<PageFallback />}>
      <ProfileView />
    </Suspense>
  );
}
