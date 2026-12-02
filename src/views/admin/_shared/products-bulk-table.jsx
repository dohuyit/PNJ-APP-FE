// src/views/admin/_shared/products-bulk-table.jsx
// Bảng sản phẩm có checkbox + sticky bulk action bar — tái dùng cho detail BST / dòng hàng.

'use client';

import { useMemo, useState } from 'react';

import EditOutlined from '@mui/icons-material/EditOutlined';
import CloseOutlined from '@mui/icons-material/CloseOutlined';
import RemoveOutlined from '@mui/icons-material/RemoveOutlined';
import FileDownloadOutlined from '@mui/icons-material/FileDownloadOutlined';
import {
  Box, Chip, Link, Paper, Table, Button, Checkbox, TableRow, TableBody, TableCell, TableHead,
  Typography, TableContainer,
} from '@mui/material';

import { fCurrency } from 'src/utils/format-number';

import { ProductDetailDrawer } from 'src/views/admin/product/product-detail-drawer';

const STATUS_LABEL = { active: 'Đang bán', draft: 'Nháp', inactive: 'Tạm ẩn', out_of_stock: 'Hết hàng' };

export function ProductsBulkTable({ products = [], extraBulkActions = [] }) {
  const [selected, setSelected] = useState(new Set());
  const [viewing, setViewing] = useState(null);
  const ids = useMemo(() => products.map((p) => p._id ?? p.id), [products]);

  const allChecked = selected.size > 0 && selected.size === ids.length;
  const indeterminate = selected.size > 0 && selected.size < ids.length;

  const toggleAll = () => {
    if (allChecked) setSelected(new Set());
    else setSelected(new Set(ids));
  };
  const toggleOne = (id) => setSelected((prev) => {
    const next = new Set(prev);
    if (next.has(id)) next.delete(id); else next.add(id);
    return next;
  });
  const clearSelection = () => setSelected(new Set());

  if (products.length === 0) {
    return <Typography variant="caption" color="text.disabled">Chưa có sản phẩm nào.</Typography>;
  }

  return (
    <Box sx={{ position: 'relative' }}>
      {selected.size > 0 && (
        <Paper
          variant="outlined"
          sx={{
            position: 'sticky', top: 0, zIndex: 2,
            mb: 1, p: 1, borderRadius: 1,
            bgcolor: 'primary.lighter', borderColor: 'primary.light',
            display: 'flex', alignItems: 'center', gap: 1,
            opacity: 0,
            animation: 'barSlideDown 0.25s ease-out forwards',
            '@keyframes barSlideDown': {
              from: { opacity: 0, transform: 'translateY(-6px)' },
              to:   { opacity: 1, transform: 'translateY(0)' },
            },
          }}
        >
          <Typography variant="body2" sx={{ fontWeight: 600, color: 'primary.darker' }}>
            Đã chọn {selected.size} SP
          </Typography>
          <Box sx={{ flex: 1 }} />
          <Button size="small" color="inherit" startIcon={<EditOutlined sx={{ fontSize: 16 }} />}>
            Sửa hàng loạt
          </Button>
          <Button size="small" color="inherit" startIcon={<FileDownloadOutlined sx={{ fontSize: 16 }} />}>
            Xuất CSV
          </Button>
          {extraBulkActions.map((a, k) => (
            <Button
              key={k}
              size="small" color={a.danger ? 'error' : 'inherit'}
              startIcon={a.icon ? <a.icon sx={{ fontSize: 16 }} /> : null}
              onClick={() => a.onClick?.(Array.from(selected))}
            >
              {a.label}
            </Button>
          ))}
          <Button size="small" color="inherit" onClick={clearSelection} startIcon={<CloseOutlined sx={{ fontSize: 16 }} />}>
            Bỏ chọn
          </Button>
        </Paper>
      )}

      <TableContainer sx={{ '& .MuiTableBody-root .MuiTableCell-root': { borderBottom: 'none' } }}>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell padding="checkbox">
                <Checkbox size="small" checked={allChecked} indeterminate={indeterminate} onChange={toggleAll} />
              </TableCell>
              <TableCell sx={{ fontWeight: 600, fontSize: 12 }}>Mã SP</TableCell>
              <TableCell sx={{ fontWeight: 600, fontSize: 12 }}>Tên</TableCell>
              <TableCell sx={{ fontWeight: 600, fontSize: 12 }}>Trạng thái</TableCell>
              <TableCell align="right" sx={{ fontWeight: 600, fontSize: 12 }}>Giá bán</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {products.map((p) => {
              const id = p._id ?? p.id;
              const isSelected = selected.has(id);
              return (
                <TableRow key={id} hover selected={isSelected}>
                  <TableCell padding="checkbox">
                    <Checkbox size="small" checked={isSelected} onChange={() => toggleOne(id)} />
                  </TableCell>
                  <TableCell sx={{ fontFamily: 'monospace', fontSize: 12, fontWeight: 600 }}>
                    {p.display_code ?? p.code}
                  </TableCell>
                  <TableCell sx={{ fontSize: 12.5 }}>
                    <Link
                      component="button"
                      type="button"
                      underline="hover"
                      color="inherit"
                      onClick={() => setViewing(p)}
                      sx={{ textAlign: 'left', fontSize: 'inherit', fontWeight: 500 }}
                    >
                      {p.name}
                    </Link>
                  </TableCell>
                  <TableCell>
                    <Chip label={STATUS_LABEL[p.status] ?? p.status} size="small" variant="outlined" />
                  </TableCell>
                  <TableCell align="right" sx={{ fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>
                    {fCurrency(p.sale_price ?? 0)}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>

      <ProductDetailDrawer
        open={!!viewing}
        product={viewing}
        onClose={() => setViewing(null)}
        onEdit={(p) => { window.location.href = `/admin/product/${p._id ?? p.id}/edit`; }}
      />
    </Box>
  );
}

// Preset: remove-from-container action (dùng cho BST / dòng hàng)
export const removeFromContainerAction = (label, onConfirm) => ({
  label, icon: RemoveOutlined, danger: true,
  onClick: (ids) => onConfirm?.(ids),
});
