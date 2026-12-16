export const USER = "Shrutijain-21";

export async function github(query) {
  const res = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: { authorization: `Bearer ${process.env.GITHUB_TOKEN}`, "user-agent": "profile-readme" },
    body: JSON.stringify({ query }),
  });
  const json = await res.json();
  if (!res.ok || json.errors) throw new Error(`GitHub answered ${res.status}: ${JSON.stringify(json.errors ?? json)}`);
  return json.data;
}

// Practice or sign-up repos that should never get a tower.
const SKIP = ["firstcontributions/first-contributions", "Rl0007/quotes", "meshery/meshery"];

// Optional nicer names. Anything not listed uses the organisation's own name.
const NAMES = {
  "c2siorg/imagelab": "ImageLab",
  "c2siorg/dataloom": "DataLoom",
  "c2siorg/agentic-cognitive-firewall": "Cognitive Firewall",
  "learningequality/kolibri": "Kolibri",
  "processing/p5.js": "p5.js",
};

// The three projects where I most recently opened a pull request (open or merged), newest first.
export async function currentProjects() {
  const { search } = await github(`{search(type:ISSUE,first:100,query:"is:pr is:public author:${USER} -user:${USER} sort:created-desc"){nodes{... on PullRequest{state repository{name nameWithOwner url owner{login ... on Organization{name}}}}}}}`);
  const found = new Map();
  for (const { state, repository: r } of search.nodes) {
    if (state === "CLOSED" || SKIP.includes(r.nameWithOwner)) continue;
    let name = NAMES[r.nameWithOwner] ?? (r.owner.name || r.owner.login);
    if (name.length > 22) name = r.owner.login;
    if (!found.has(name)) found.set(name, { name, url: r.url });
    if (found.size === 3) break;
  }
  return [...found.values()];
}

// My newest merged pull requests in other people's projects.
export async function latestMerged(howMany) {
  const { search } = await github(`{search(type:ISSUE,first:100,query:"is:pr is:public is:merged author:${USER} -user:${USER} sort:updated-desc"){nodes{... on PullRequest{title mergedAt repository{name nameWithOwner owner{login ... on Organization{name}}}}}}}`);
  return search.nodes
    .filter((p) => !SKIP.includes(p.repository.nameWithOwner))
    .sort((a, b) => b.mergedAt.localeCompare(a.mergedAt))
    .slice(0, howMany)
    .map(({ title, mergedAt, repository: r }) => ({
      title,
      date: new Date(mergedAt),
      project: NAMES[r.nameWithOwner] ?? (r.owner.name || r.owner.login),
    }));
}
