// src/views/admin/collection/detail/tabs/products-tab.jsx

'use client';

import { Stack, Button } from '@mui/material';
import AddCircleOutlineOutlined from '@mui/icons-material/AddCircleOutlineOutlined';

import { SectionCard } from 'src/views/admin/_shared/section-card';
import { ProductsBulkTable, removeFromContainerAction } from 'src/views/admin/_shared/products-bulk-table';

export function ProductsTab({ collection, cross }) {
  const products = cross.products ?? [];

  return (
    <SectionCard
      title={`Sản phẩm trong BST (${products.length})`}
      action={
        <Stack direction="row" spacing={0.5}>
          <Button size="small" startIcon={<AddCircleOutlineOutlined sx={{ fontSize: 16 }} />}>
            Thêm SP
          </Button>
        </Stack>
      }
    >
      <ProductsBulkTable
        products={products}
        extraBulkActions={[
          removeFromContainerAction(
            'Gỡ khỏi BST',
            (ids) => alert(`Gỡ ${ids.length} SP khỏi BST "${collection.name}"`),
          ),
        ]}
      />
    </SectionCard>
  );
}
