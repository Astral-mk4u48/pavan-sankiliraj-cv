import { getSyncedBuilds } from "@/lib/github";
import { EditorialCvClient } from "@/components/cv/EditorialCvClient";

export default async function HomePage() {
  const { items, mode, syncedAt } = await getSyncedBuilds();
  return (
    <EditorialCvClient builds={items} syncMode={mode} syncedAt={syncedAt} />
  );
}
