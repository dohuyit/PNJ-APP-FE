// src/views/admin/product-line/detail/tabs/products-tab.jsx

'use client';

import { SectionCard } from 'src/views/admin/_shared/section-card';
import { ProductsBulkTable, removeFromContainerAction } from 'src/views/admin/_shared/products-bulk-table';

export function ProductsTab({ line, cross }) {
  const products = cross.products ?? [];
  return (
    <SectionCard title={`Sản phẩm thuộc dòng (${products.length})`}>
      <ProductsBulkTable
        products={products}
        extraBulkActions={[
          removeFromContainerAction(
            'Gỡ khỏi dòng',
            (ids) => alert(`Gỡ ${ids.length} SP khỏi dòng "${line.name}"`),
          ),
        ]}
      />
    </SectionCard>
  );
}
