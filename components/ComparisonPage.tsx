import DesignPage from '@/components/DesignPage';
import VsCompare from '@/components/redesign/VsCompare';
import comparisons from '@/lib/comparisons.json';

type Comparison = (typeof comparisons)[number];

/** A "ZenTrades vs" or "ZenFire vs" comparison page; its copy is in lib/comparisons.json. */
export default function ComparisonPage({ path }: { path: string }) {
  const data = comparisons.find((c) => c.path === path) as Comparison | undefined;
  if (!data) throw new Error('No comparison data for ' + path);
  const Design = ({ links }: { links: Record<string, string> }) => <VsCompare links={links} data={data} />;
  return (
    <DesignPage
      path={path}
      vertical={data.brand === 'ZenFire' ? '/zenfire' : '/'}
      Design={Design}
      seo={{ title: data.metaTitle, description: data.metaDesc }}
    />
  );
}
