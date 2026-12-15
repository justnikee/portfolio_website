import { fetchRegistryHealth } from "@/lib/registry/registry-health";
import { RegistryStatusPills } from "@/components/showcase/registry-status-pills";

/**
 * The credentials strip under the component catalog on `/components`.
 *
 * Only show health for a configured namespace with a verified directory entry.
 */
export async function RegistryStatus() {
  const health = await fetchRegistryHealth();
  if (!health) return null;

  return (
    <section
      aria-label="Registry status"
      className="border-t border-dashed px-6 pt-4 pb-2"
    >
      <RegistryStatusPills health={health} />
    </section>
  );
}
