
import RepositoryDetailsClient from "./repository-details-client";

// Allow this route to render dynamically instead of blocking prerendering.
export const instant = false;

export default async function RepositoryDetailsPage({
  params,
}: {
  params: Promise<{ owner: string; repo: string }>;
}) {
  const { owner, repo } = await params;

  return (
    <RepositoryDetailsClient
      owner={decodeURIComponent(owner)}
      repo={decodeURIComponent(repo)}
    />
  );
}
