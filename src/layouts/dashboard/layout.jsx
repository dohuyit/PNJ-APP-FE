'use client';

import {merge} from 'es-toolkit';
import {useBoolean} from 'minimal-shared/hooks';
import {useEffect, useState} from 'react';

import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Menu from '@mui/material/Menu';
import Alert from '@mui/material/Alert';
import Stack from '@mui/material/Stack';
import Badge from '@mui/material/Badge';
import Divider from '@mui/material/Divider';
import Tooltip from '@mui/material/Tooltip';
import MenuItem from '@mui/material/MenuItem';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import HelpOutlineOutlined from '@mui/icons-material/HelpOutlineOutlined';
import FullscreenOutlined from '@mui/icons-material/FullscreenOutlined';
import RuleFolderOutlined from '@mui/icons-material/RuleFolderOutlined';
import FullscreenExitOutlined from '@mui/icons-material/FullscreenExitOutlined';
import {useTheme} from '@mui/material/styles';
import {iconButtonClasses} from '@mui/material/IconButton';


import {adminPaths} from 'src/routes/paths';
import {RouterLink} from 'src/routes/components';

import {useSettingsContext} from 'src/components/settings';
import {Iconify} from 'src/components/iconify';

import {NavMobile} from './nav-mobile';
import {NavVertical} from './nav-vertical';
import {layoutClasses} from '../core/classes';
import {NavHorizontal} from './nav-horizontal';
import {_account} from '../nav-config-account';
import {MainSection} from '../core/main-section';
import {Searchbar} from '../components/searchbar';
import {MenuButton} from '../components/menu-button';
import {HeaderSection} from '../core/header-section';
import {LayoutSection} from '../core/layout-section';
import {AccountDrawer} from '../components/account-drawer';
import {WorkspacesPopover} from '../components/workspaces-popover';
import {StoreSelectorPopover} from '../components/store-selector-popover';
import {navData as dashboardNavData} from '../nav-config-dashboard';
import {dashboardLayoutVars, dashboardNavColorVars} from './css-vars';
import {NotificationsDrawer} from '../components/notifications-drawer';

// Header approvals mock — số liệu công việc chờ xử lý.
const APPROVALS = [
    { href: adminPaths.returnRequest.root, label: 'Yêu cầu hậu mãi chờ duyệt', count: 7, icon: 'solar:box-minimalistic-linear', tone: 'warning' },
    { href: adminPaths.review.root,        label: 'Đánh giá chờ kiểm duyệt',   count: 12, icon: 'solar:star-shine-linear',      tone: 'info' },
    { href: adminPaths.lead.root,          label: 'Lead mới từ landing',       count: 4, icon: 'solar:user-plus-linear',       tone: 'success' },
    { href: adminPaths.post.root,          label: 'Bài viết chờ publish',      count: 3, icon: 'solar:document-text-linear',   tone: 'default' },
];
const APPROVAL_TOTAL = APPROVALS.reduce((s, a) => s + a.count, 0);

function HeaderClock() {
    const [now, setNow] = useState(() => new Date());
    useEffect(() => {
        const id = setInterval(() => setNow(new Date()), 30_000);
        return () => clearInterval(id);
    }, []);
    const time = now.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
    const date = now.toLocaleDateString('vi-VN', { weekday: 'short', day: '2-digit', month: '2-digit' });
    return (
        <Tooltip title="Giờ hệ thống · làm mới mỗi 30s">
            <Box sx={{ display: { xs: 'none', md: 'flex' }, flexDirection: 'column', alignItems: 'flex-end', mr: 0.5, lineHeight: 1 }}>
                <Typography sx={{ fontSize: 13, fontWeight: 700, fontVariantNumeric: 'tabular-nums', color: 'text.primary' }}>{time}</Typography>
                <Typography sx={{ fontSize: 10.5, color: 'text.secondary', textTransform: 'capitalize' }}>{date}</Typography>
            </Box>
        </Tooltip>
    );
}

// Approvals/pending queue — số lượng cross-module đang chờ duyệt.
function ApprovalsMenu() {
    const [anchor, setAnchor] = useState(null);
    return (
        <>
            <Tooltip title={`${APPROVAL_TOTAL} mục đang chờ xử lý`}>
                <IconButton size="small" onClick={(e) => setAnchor(e.currentTarget)}>
                    <Badge badgeContent={APPROVAL_TOTAL} color="warning" overlap="circular" max={99}>
                        <RuleFolderOutlined fontSize="small" />
                    </Badge>
                </IconButton>
            </Tooltip>
            <Menu
                open={!!anchor}
                anchorEl={anchor}
                onClose={() => setAnchor(null)}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                slotProps={{ paper: { sx: { mt: 0.5, minWidth: 300, overflow: 'hidden' } } }}
            >
                <Box sx={{ px: 1.75, pt: 1.25, pb: 1, bgcolor: 'grey.50', borderBottom: 1, borderColor: 'divider' }}>
                    <Stack direction="row" alignItems="center" spacing={1}>
                        <RuleFolderOutlined sx={{ fontSize: 15, color: 'warning.dark' }} />
                        <Typography sx={{ fontSize: 11.5, fontWeight: 700, letterSpacing: 0.3, textTransform: 'uppercase', flex: 1 }}>
                            Hàng chờ xử lý
                        </Typography>
                        <Chip label={APPROVAL_TOTAL} size="small" color="warning" sx={{ height: 18, fontSize: 10, fontWeight: 800 }} />
                    </Stack>
                </Box>
                {APPROVALS.map((a) => (
                    <MenuItem key={a.href} component={RouterLink} href={a.href} onClick={() => setAnchor(null)} sx={{ py: 1 }}>
                        <ListItemIcon sx={{ minWidth: 32 }}>
                            <Iconify icon={a.icon} width={18} sx={{ color: `${a.tone}.main` }} />
                        </ListItemIcon>
                        <ListItemText
                            primaryTypographyProps={{ fontSize: 13, fontWeight: 500 }}
                            secondaryTypographyProps={{ fontSize: 11, color: 'text.disabled' }}
                        >
                            {a.label}
                        </ListItemText>
                        <Typography sx={{ fontSize: 12, fontWeight: 800, color: `${a.tone}.dark`, fontVariantNumeric: 'tabular-nums', ml: 1 }}>
                            {a.count}
                        </Typography>
                    </MenuItem>
                ))}
            </Menu>
        </>
    );
}


function FullscreenButton() {
    const [isFull, setIsFull] = useState(false);
    useEffect(() => {
        const onChange = () => setIsFull(!!document.fullscreenElement);
        document.addEventListener('fullscreenchange', onChange);
        return () => document.removeEventListener('fullscreenchange', onChange);
    }, []);
    const toggle = () => {
        if (document.fullscreenElement) document.exitFullscreen?.();
        else document.documentElement.requestFullscreen?.();
    };
    return (
        <Tooltip title={isFull ? 'Thoát toàn màn hình' : 'Toàn màn hình'}>
            <IconButton size="small" onClick={toggle}>
                {isFull ? <FullscreenExitOutlined fontSize="small" /> : <FullscreenOutlined fontSize="small" />}
            </IconButton>
        </Tooltip>
    );
}

function HelpMenu() {
    const [anchor, setAnchor] = useState(null);
    return (
        <>
            <Tooltip title="Trợ giúp · Phím tắt">
                <IconButton size="small" onClick={(e) => setAnchor(e.currentTarget)}>
                    <HelpOutlineOutlined fontSize="small" />
                </IconButton>
            </Tooltip>
            <Menu
                open={!!anchor}
                anchorEl={anchor}
                onClose={() => setAnchor(null)}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                slotProps={{ paper: { sx: { mt: 0.5, minWidth: 260 } } }}
            >
                <Box sx={{ px: 1.5, py: 1 }}>
                    <Typography sx={{ fontSize: 10.5, fontWeight: 700, letterSpacing: 0.4, color: 'text.disabled', textTransform: 'uppercase' }}>
                        Phím tắt
                    </Typography>
                </Box>
                {[
                    { k: 'Ctrl + K', v: 'Mở tìm kiếm' },
                    { k: 'G then D',   v: 'Về Dashboard' },
                    { k: 'G then O',   v: 'Đơn hàng' },
                    { k: 'G then P',   v: 'Sản phẩm' },
                    { k: 'Shift + ?',  v: 'Hiện phím tắt' },
                ].map((row) => (
                    <MenuItem key={row.k} dense sx={{ cursor: 'default' }}>
                        <Chip label={row.k} size="small" sx={{ mr: 1, height: 18, fontSize: 10, fontFamily: 'monospace', bgcolor: 'grey.100' }} />
                        <Typography sx={{ fontSize: 12.5 }}>{row.v}</Typography>
                    </MenuItem>
                ))}
                <Divider sx={{ my: 0.5 }} />
                <MenuItem component="a" href="https://pnj.com.vn" target="_blank" rel="noreferrer" onClick={() => setAnchor(null)}>
                    <ListItemIcon sx={{ minWidth: 28 }}>
                        <Iconify icon="solar:book-linear" width={18} />
                    </ListItemIcon>
                    <ListItemText primaryTypographyProps={{ fontSize: 13 }}>Tài liệu Admin</ListItemText>
                </MenuItem>
                <MenuItem component="a" href="mailto:support@pnj.com.vn" onClick={() => setAnchor(null)}>
                    <ListItemIcon sx={{ minWidth: 28 }}>
                        <Iconify icon="solar:chat-round-dots-linear" width={18} />
                    </ListItemIcon>
                    <ListItemText primaryTypographyProps={{ fontSize: 13 }}>Liên hệ hỗ trợ</ListItemText>
                </MenuItem>
            </Menu>
        </>
    );
}

// Stubs — mock removed; data rỗng cho tới khi view migrate sang useGetXxx hook.
const _notifications = [];

// import { BrachPopover } from 'src/subs/layouts/change-branch';
// ----------------------------------------------------------------------

export function DashboardLayout({sx, cssVars, children, slotProps, layoutQuery = 'lg'}) {
    const theme = useTheme();

    const settings = useSettingsContext();

    const navVars = dashboardNavColorVars(theme, settings.state.navColor, settings.state.navLayout);

    const {value: open, onFalse: onClose, onTrue: onOpen} = useBoolean();

    const navData = slotProps?.nav?.data ?? dashboardNavData;

    const isNavMini = settings.state.navLayout === 'mini';
    const isNavHorizontal = settings.state.navLayout === 'horizontal';
    const isNavVertical = isNavMini || settings.state.navLayout === 'vertical';

    const renderHeader = () => {
        const headerSlotProps = {
            container: {
                maxWidth: false,
                sx: {
                    ...(isNavVertical && {px: {[layoutQuery]: 3}}),
                    ...(isNavHorizontal && {
                        bgcolor: 'var(--layout-nav-bg)',
                        height: {[layoutQuery]: 'var(--layout-nav-horizontal-height)'},
                        [`& .${iconButtonClasses.root}`]: {color: 'var(--layout-nav-text-secondary-color)'},
                    }),
                },
            },
        };

        const headerSlots = {
            topArea: (
                <Alert severity="info" sx={{display: 'none', borderRadius: 0}}>
                    This is an info Alert.
                </Alert>
            ),
            bottomArea: isNavHorizontal ? (
                <NavHorizontal data={navData} layoutQuery={layoutQuery} cssVars={navVars.section} />
            ) : null,
            leftArea: (
                <Box sx={{display: 'flex', alignItems: 'center', gap: 1.25, flex: 1}}>
                    {/** @slot Nav mobile */}
                    <MenuButton
                        onClick={onOpen}
                        sx={{mr: 1, ml: -1, [theme.breakpoints.up(layoutQuery)]: {display: 'none'}}}
                    />
                    <NavMobile data={navData} open={open} onClose={onClose} cssVars={navVars.section}/>

                    {/** @slot Store selector — admin multi-branch (moved to left) */}
                    <StoreSelectorPopover />

                    {/** @slot Searchbar (moved to left, wider) */}
                    <Searchbar data={navData}/>
                </Box>
            ),
            rightArea: (
                <Box sx={{display: 'flex', alignItems: 'center', gap: {xs: 0.5, sm: 1}}}>

                    {/** @slot Current time */}
                    <HeaderClock />

                    <Divider orientation="vertical" flexItem sx={{mx: 0.5, my: 1.25, display: {xs: 'none', md: 'flex'}}}/>

                    {/** @slot Pending approvals */}
                    <ApprovalsMenu />

                    {/** @slot Notifications popover */}
                    <NotificationsDrawer data={_notifications}/>

                    <Divider orientation="vertical" flexItem sx={{mx: 0.5, my: 1.25, display: {xs: 'none', md: 'flex'}}}/>

                    {/** @slot Fullscreen toggle */}
                    <FullscreenButton />

                    {/** @slot Help / shortcuts */}
                    <HelpMenu />

                    <Divider orientation="vertical" flexItem sx={{mx: 0.5, my: 1.25}}/>

                    {/** @slot Account drawer */}
                    <AccountDrawer data={_account}/>
                </Box>
            ),
        };

        return (
            <HeaderSection
                layoutQuery={layoutQuery}
                disableElevation={isNavVertical}
                {...slotProps?.header}
                slots={{...headerSlots, ...slotProps?.header?.slots}}
                slotProps={merge(headerSlotProps, slotProps?.header?.slotProps ?? {})}
                sx={[
                    {
                        bgcolor: 'grey.50',
                        borderBottom: 1,
                        borderColor: 'divider',
                        backdropFilter: 'none',
                        '&::before': { display: 'none' },
                    },
                    ...(Array.isArray(slotProps?.header?.sx) ? slotProps.header.sx : [slotProps?.header?.sx]),
                ]}
            />
        );
    };

    const renderSidebar = () => (
        <NavVertical
            data={navData}
            isNavMini={isNavMini}
            layoutQuery={layoutQuery}
            cssVars={navVars.section}
            onToggleNav={() =>
                settings.setField(
                    'navLayout',
                    settings.state.navLayout === 'vertical' ? 'mini' : 'vertical'
                )
            }
        />
    );

    const renderFooter = () => null;

    const renderMain = () => <MainSection {...slotProps?.main}>{children}</MainSection>;

    return (
        <LayoutSection
            /** **************************************
             * @Header
             *************************************** */
            headerSection={renderHeader()}
            /** **************************************
             * @Sidebar
             *************************************** */
            sidebarSection={isNavHorizontal ? null : renderSidebar()}
            /** **************************************
             * @Footer
             *************************************** */
            footerSection={renderFooter()}
            /** **************************************
             * @Styles
             *************************************** */
            cssVars={{...dashboardLayoutVars(theme), ...navVars.layout, ...cssVars}}
            sx={[
                {
                    [`& .${layoutClasses.sidebarContainer}`]: {
                        [theme.breakpoints.up(layoutQuery)]: {
                            pl: isNavMini ? 'var(--layout-nav-mini-width)' : 'var(--layout-nav-vertical-width)',
                            transition: theme.transitions.create(['padding-left'], {
                                easing: 'var(--layout-transition-easing)',
                                duration: 'var(--layout-transition-duration)',
                            }),
                        },
                    },
                },
                ...(Array.isArray(sx) ? sx : [sx]),
            ]}
        >
            {renderMain()}
        </LayoutSection>
    );
}
