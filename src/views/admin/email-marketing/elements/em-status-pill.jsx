import { ZPill } from 'src/components/z-pill';

import { EM_STATUS_META } from '../constants';

export function EmStatusPill({ status, sx }) {
    const meta = EM_STATUS_META[status];
    if (!meta) return null;
    return <ZPill tone={meta.tone} sx={sx}>{meta.label}</ZPill>;
}
