'use client';

import { useMemo, useState } from 'react';

import { Stack, IconButton, Typography } from '@mui/material';

import { adminPaths } from 'src/routes/paths';

import { useGetStoreList } from 'src/actions/admin/store';
import { SimpleListView } from 'src/views/admin/_shared/simple-list-view';
import { COMMON_STATUS_COLOR, COMMON_STATUS_LABEL } from 'src/theme/pnj/status-colors';

import { Iconify } from 'src/components/iconify';
import { Label } from 'src/components/common/label';
import { StatusBadge } from 'src/components/common/status-badge';

import { usePermission } from 'src/auth/pnj/use-auth-context';

import { StoreFormDrawer } from './store-create-drawer';
import { StoreDetailDrawer } from './store-detail-drawer';


const SERVICE_LABEL = { pickup: 'Nhận', pos: 'POS', buy_gold_raw: 'Mua vàng', diamond_check: 'KT KC', engraving: 'Khắc', repair: 'Sửa', express_3h: '3H' };

const STATUS_OPTS = [
  { value: 'all',      label: 'Mọi trạng thái', icon: 'solar:layers-minimalistic-linear' },
  { value: 'active',   label: 'Đang hoạt động', dot: 'success.main' },
  { value: 'inactive', label: 'Tạm ngưng',      dot: 'warning.main' },
  { value: 'closed',   label: 'Đã đóng',        dot: 'error.main' },
];

const SERVICE_OPTS = [
  { value: 'all',           label: 'Mọi dịch vụ',  icon: 'solar:layers-minimalistic-linear' },
  { value: 'pos',           label: 'POS',          icon: 'solar:card-linear' },
  { value: 'pickup',        label: 'Nhận tại CH',  icon: 'solar:box-linear' },
  { value: 'repair',        label: 'Sửa chữa',     icon: 'solar:tool-linear' },
  { value: 'engraving',     label: 'Khắc chữ',     icon: 'solar:pen-new-square-linear' },
  { value: 'buy_gold_raw',  label: 'Mua vàng',     icon: 'solar:dollar-linear' },
  { value: 'diamond_check', label: 'Kiểm định KC', icon: 'solar:star-shine-linear' },
  { value: 'express_3h',    label: 'Giao 3H',      icon: 'solar:delivery-linear' },
];

export function StoreListView({ embedded = false } = {}) {
  const { searchResults: storesList, searchLoading: storesLoading } = useGetStoreList();
  const [editing, setEditing] = useState(null);
  const [viewing, setViewing] = useState(null);
  const { has } = usePermission();
  const canUpdate = has('store.update');
  const canCreate = has('store.create');

  const provinceOpts = useMemo(() => {
    const seen = new Set();
    const list = [];
    storesList.forEach((s) => {
      const p = s.province ?? s.province_name;
      if (p && !seen.has(p)) { seen.add(p); list.push(p); }
    });
    list.sort((a, b) => a.localeCompare(b, 'vi'));
    return [
      { value: 'all', label: 'Mọi tỉnh/TP', icon: 'solar:map-point-linear' },
      ...list.map((p) => ({ value: p, label: p, icon: 'solar:map-point-wave-linear' })),
    ];
  }, [storesList]);

  const columns = [
    { field: 'code', headerName: 'Mã', width: 90, renderCell: (p) => <code>{p.row.code ?? '-'}</code> },
    {
      field: 'name', headerName: 'Cửa hàng', flex: 1, minWidth: 260,
      renderCell: (p) => (
        <Stack>
          <Typography variant="subtitle2" noWrap>{p.row.name ?? '-'}</Typography>
          <Typography variant="caption" color="text.secondary" noWrap>{p.row.address ?? '-'}</Typography>
        </Stack>
      ),
    },
    {
      field: 'province', headerName: 'Tỉnh / Quận', width: 170,
      renderCell: (p) => (
        <Stack>
          <Typography variant="body2" noWrap>{p.row.province ?? p.row.province_name ?? '-'}</Typography>
          <Typography variant="caption" color="text.secondary" noWrap>{p.row.district ?? p.row.ward_name ?? '-'}</Typography>
        </Stack>
      ),
    },
    { field: 'phone', headerName: 'SĐT', width: 140, renderCell: (p) => <Typography sx={{ fontFamily: 'monospace' }}>{p.row.phone ?? '-'}</Typography> },
    {
      field: 'hours', headerName: 'Giờ mở', width: 130, sortable: false,
      renderCell: (p) => (
        <Typography sx={{ fontFamily: 'monospace', fontSize: 12.5 }}>
          {p.row.open_time && p.row.close_time ? `${p.row.open_time}–${p.row.close_time}` : '—'}
        </Typography>
      ),
    },
    {
      field: 'services', headerName: 'Dịch vụ', width: 240, sortable: false,
      renderCell: (p) => {
        const list = p.row.services ?? [];
        const shown = list.slice(0, 3);
        const extra = list.length - shown.length;
        return (
          <Stack direction="row" spacing={0.5} alignItems="center">
            {shown.map((s) => <Label key={s} variant="filled">{SERVICE_LABEL[s] ?? s}</Label>)}
            {extra > 0 && <Label variant="outlined">+{extra}</Label>}
          </Stack>
        );
      },
    },
    {
      field: 'coords', headerName: 'Toạ độ', width: 150, sortable: false,
      renderCell: (p) => {
        const lat = Number(p.row.lat);
        const lng = Number(p.row.lng);
        if (!Number.isFinite(lat) || !Number.isFinite(lng)) return <Typography variant="caption" color="text.disabled">—</Typography>;
        return (
          <Typography sx={{ fontFamily: 'monospace', fontSize: 11.5 }} color="text.secondary">
            {lat.toFixed(3)}, {lng.toFixed(3)}
          </Typography>
        );
      },
    },
    {
      field: 'status', headerName: 'Trạng thái', width: 130,
      renderCell: (p) => <StatusBadge status={p.row.status} colorMap={COMMON_STATUS_COLOR} labelMap={COMMON_STATUS_LABEL} />,
    },
    {
      field: 'actions', headerName: '', width: 60, sortable: false,
      renderCell: (p) => canUpdate ? (
        <IconButton size="small" onClick={(e) => { e.stopPropagation(); setEditing(p.row); }}>
          <Iconify icon="solar:pen-linear" width={16} />
        </IconButton>
      ) : null,
    },
  ];

  return (
    <>
      <SimpleListView
        embedded={embedded}
        fullBleed
        title="Cửa hàng"
        subtitle={`${storesList.length} cửa hàng`}
        breadcrumbs={[{ label: 'PNJ Admin', href: adminPaths.dashboard }, { label: 'Cửa hàng' }]}
        rows={storesList}
        loading={storesLoading}
        columns={columns}
        createLabel={canCreate ? 'Tạo cửa hàng' : undefined}
        createDrawer={canCreate ? (close) => (
          <StoreFormDrawer open onClose={close} onSubmit={(v) => console.log('create store', v)} />
        ) : undefined}
        searchKeys={['code', 'name', 'address']}
        onRowClick={(params) => setViewing(params.row)}
        filters={[
          { key: 'status',   options: STATUS_OPTS,   predicate: (r, v) => r.status === v,                        minWidth: 170 },
          { key: 'province', options: provinceOpts,  predicate: (r, v) => (r.province ?? r.province_name) === v, minWidth: 180 },
          { key: 'service',  options: SERVICE_OPTS,  predicate: (r, v) => (r.services ?? []).includes(v),        minWidth: 170 },
        ]}
      />

      <StoreDetailDrawer
        open={!!viewing}
        store={viewing}
        onClose={() => setViewing(null)}
        onEdit={canUpdate ? (s) => setEditing(s) : undefined}
      />

      <StoreFormDrawer
        open={!!editing}
        initial={editing}
        onClose={() => setEditing(null)}
        onSubmit={(v) => console.log('update store', v)}
      />
    </>
  );
}
