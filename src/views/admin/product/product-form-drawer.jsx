// src/views/admin/product/product-form-drawer.jsx
// Right-anchored drawer bọc ProductForm — dùng chung FormDrawer với dòng hàng để lock scroll ngoài.

'use client';

import { FormDrawer } from 'src/components/common/form-drawer';

import { ProductForm } from './product-form';

export function ProductFormDrawer({ open, onClose, mode = 'new', initial }) {
  return (
    <FormDrawer
      open={open}
      onClose={onClose}
      width="90vw"
      title={mode === 'new' ? 'Tạo sản phẩm mới' : `Sửa sản phẩm · ${initial?.display_code ?? initial?.name ?? ''}`}
      subtitle={mode === 'new'
        ? 'Điền đầy đủ các bước, bấm Lưu để hoàn tất.'
        : `Mã: ${initial?.display_code ?? '—'}`}
      bodyPadding={0}
    >
      <ProductForm mode={mode} initial={initial ?? {}} embedded onClose={onClose} />
    </FormDrawer>
  );
}
