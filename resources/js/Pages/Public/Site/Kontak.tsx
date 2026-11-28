import { PageProps } from '@/Types';
import SiteLayout, { PageHeader, SiteTenant, useSiteConfig } from '@/Components/Landing/SiteLayout';
import { ContactSection } from '@/Components/Landing/Sections';

interface Props extends PageProps {
    tenant?: SiteTenant | null;
    canLogin?: boolean;
}

export default function Kontak({ tenant, canLogin = true }: Props) {
    const site = useSiteConfig(tenant);
    const brandTitle = (prefix: string, suffix = '') => `${prefix}${site.brandShort}${suffix}`;
    const title = 'Hubungi Kami';

    return (
        <SiteLayout tenant={tenant} active="kontak" title={title} canLogin={canLogin}>
            <PageHeader title={title} subtitle={'Kami siap membantu menjawab pertanyaan seputar umrah dan haji.'} crumb={title} />
            <ContactSection site={site} />
        </SiteLayout>
    );
}
