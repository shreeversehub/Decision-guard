import api, { route } from '@forge/api';

// Jira descriptions are nested JSON; collect the plain text
const adfText = (node) =>
  !node ? '' : node.text || (node.content || []).map(adfText).join(' ');

export const getIssue = async ({ issueKey }) => {
  const res = await api.asUser().requestJira(
    route`/rest/api/3/issue/${issueKey}?fields=summary,description`
  );
  if (!res.ok) return { error: `Could not read ${issueKey} (${res.status})` };
  const { fields } = await res.json();
  return { issueKey, summary: fields.summary, description: adfText(fields.description) };
};

export const findDecisions = async ({ keywords }) => {
  const words = String(keywords || '')
    .split(',')
    .map((w) => w.replace(/["\\]/g, '').trim())
    .filter(Boolean)
    .slice(0, 4);
  if (!words.length) return { error: 'No keywords given' };

  // Only pages labelled "decision"
  const cql = `type = page AND label = "decision" AND (${words
    .map((w) => `text ~ "${w}"`)
    .join(' OR ')})`;

  const res = await api.asUser().requestConfluence(
    route`/wiki/rest/api/search?cql=${cql}&limit=5`
  );
  if (!res.ok) return { error: `Search failed (${res.status})` };
  const { results, _links } = await res.json();

  const pages = await Promise.all(
    results.map(async ({ content }) => {
      const p = await api.asUser().requestConfluence(
        route`/wiki/api/v2/pages/${content.id}?body-format=storage`
      );
      if (!p.ok) return null;
      const page = await p.json();
      return {
        title: page.title,
        url: `${_links.base}${page._links.webui}`,
        text: page.body.storage.value.replace(/<[^>]+>/g, ' ').slice(0, 3000),
      };
    })
  );
  return { pages: pages.filter(Boolean) };
};
