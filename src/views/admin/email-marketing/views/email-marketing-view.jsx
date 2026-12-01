'use client';

import { DashboardContent } from 'src/layouts/dashboard';

import { EmailMarketingList } from '../email-marketing-list';

export function EmailMarketingView() {
    return (
        <DashboardContent disablePadding>
            <EmailMarketingList />
        </DashboardContent>
    );
}
