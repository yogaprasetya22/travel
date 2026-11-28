import { PageProps } from '@/Types';
import SiteLayout, { PageHeader, SiteTenant, useSiteConfig } from '@/Components/Landing/SiteLayout';
import { TeamSection } from '@/Components/Landing/Sections';

interface Props extends PageProps {
    tenant?: SiteTenant | null;
    canLogin?: boolean;
}

export default function Tim({ tenant, canLogin = true }: Props) {
    const site = useSiteConfig(tenant);
    const brandTitle = (prefix: string, suffix = '') => `${prefix}${site.brandShort}${suffix}`;
    const title = brandTitle('Tim ');

    return (
        <SiteLayout tenant={tenant} active="tim" title={title} canLogin={canLogin}>
            <PageHeader title={title} subtitle={'Pengurus dan pembimbing yang siap mendampingi ibadah Anda.'} crumb={title} />
            <TeamSection site={site} />
        </SiteLayout>
    );
}
