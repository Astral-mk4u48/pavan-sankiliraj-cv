import { getSyncedBuilds } from "@/lib/github";
import { EditorialCvClient } from "@/components/cv/EditorialCvClient";

export default async function HomePage() {
  const { items, isLiveSync, syncedAt } = await getSyncedBuilds();
  return (
    <EditorialCvClient
      builds={items}
      isLiveSync={isLiveSync}
      syncedAt={syncedAt}
    />
  );
}
