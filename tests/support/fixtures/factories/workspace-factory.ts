import { faker } from '@faker-js/faker';
import type { Graph, RepoNode, DependencyEdge, CascadePreview } from '../../../../src/lib/types';

export function buildRepoNode(overrides: Partial<RepoNode> = {}): RepoNode {
  const name = overrides.name ?? faker.helpers.slugify(faker.commerce.productName()).toLowerCase();

  return {
    name,
    full_name: overrides.full_name ?? `org/${name}`,
    status: overrides.status ?? 'up_to_date',
    default_branch: overrides.default_branch ?? 'main',
    tags: overrides.tags ?? ['generated'],
    local_path: overrides.local_path ?? `C:/workspace/${name}`,
    ...overrides,
  };
}

export function buildEdge(from: string, to: string, overrides: Partial<DependencyEdge> = {}): DependencyEdge {
  return {
    from_repo: from,
    to_repo: to,
    dep_type: overrides.dep_type ?? 'manual',
    current_commit: overrides.current_commit ?? faker.git.commitSha({ length: 7 }),
    latest_commit: overrides.latest_commit ?? faker.git.commitSha({ length: 7 }),
    is_stale: overrides.is_stale ?? false,
    ...overrides,
  };
}

export function buildGraph(repoCount: number = 3): Graph {
  const nodes = Array.from({ length: repoCount }).map(() => buildRepoNode());
  const edges = nodes.slice(0, -1).map((node, idx) => buildEdge(node.name, nodes[idx + 1].name));

  return {
    nodes,
    edges,
    last_updated: new Date().toISOString(),
  };
}

export function buildCascadePreview(triggerRepo: string, downstreamRepo: string): CascadePreview {
  return {
    cascade_id: faker.string.uuid(),
    trigger_repo: triggerRepo,
    total_prs: 1,
    paths: [
      {
        from_repo: triggerRepo,
        to_repo: downstreamRepo,
        branch_name: `cascade/${triggerRepo}-to-${downstreamRepo}`,
        pr_title: `chore: propagate ${triggerRepo} to ${downstreamRepo}`,
      },
    ],
  };
}
