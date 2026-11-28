import { PageProps } from '@/Types';
import SiteLayout, { PageHeader, SiteTenant, useSiteConfig } from '@/Components/Landing/SiteLayout';
import { LegalSection } from '@/Components/Landing/Sections';

interface Props extends PageProps {
    tenant?: SiteTenant | null;
    canLogin?: boolean;
}

export default function Legalitas({ tenant, canLogin = true }: Props) {
    const site = useSiteConfig(tenant);
    const brandTitle = (prefix: string, suffix = '') => `${prefix}${site.brandShort}${suffix}`;
    const title = 'Legalitas';

    return (
        <SiteLayout tenant={tenant} active="legalitas" title={title} canLogin={canLogin}>
            <PageHeader title={title} subtitle={site.cfg.legalitas.subtitle} crumb={title} />
            <LegalSection site={site} />
        </SiteLayout>
    );
}
