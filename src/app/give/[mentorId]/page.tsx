import { Suspense } from "react";
import { PageFallback } from "@/components/ui";
import GiveView from "./view";

export default function Page() {
  return (
    <Suspense fallback={<PageFallback />}>
      <GiveView />
    </Suspense>
  );
}
