import DesignPage from '@/components/DesignPage';
import TemplateDesign from '@/components/redesign/TemplateDesign';
import { templatePageData } from '@/lib/template-pages';

/** A template page (/<vertical>/templates/<slug>) in the shared template design. */
export default function TemplatePage({ path }: { path: string }) {
  const data = templatePageData(path);
  if (!data) throw new Error('No template page data for ' + path);
  const Design = ({ links }: { links: Record<string, string> }) => <TemplateDesign links={links} data={data} />;
  return <DesignPage path={path} vertical={data.vertical} Design={Design} />;
}
