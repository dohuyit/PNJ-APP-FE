// src/views/admin/order/detail/tabs/products-cert-tab.jsx — chi tiết SP + action bar mỗi item

'use client';

import EditOutlined from '@mui/icons-material/EditOutlined';
import PrintOutlined from '@mui/icons-material/PrintOutlined';
import DiamondOutlined from '@mui/icons-material/DiamondOutlined';
import InventoryOutlined from '@mui/icons-material/InventoryOutlined';
import OpenInNewOutlined from '@mui/icons-material/OpenInNewOutlined';
import CardGiftcardOutlined from '@mui/icons-material/CardGiftcardOutlined';
import FileDownloadOutlined from '@mui/icons-material/FileDownloadOutlined';
import {
  Box, Chip, Grid, Stack, Button, Divider, Typography,
} from '@mui/material';

import { fCurrency } from 'src/utils/format-number';

import { ImgWire } from 'src/views/admin/_shared/img-wire';
import { SectionCard } from 'src/views/admin/_shared/section-card';

// shortcut: hard-coded gold spot — upgrade khi nối useGetGoldPrice real-time
const GOLD_SPOT = 9_020_000;

function MetaBlock({ label, children }) {
  return (
    <Box>
      <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.disabled', letterSpacing: 0.3, textTransform: 'uppercase', fontSize: 10.5 }}>
        {label}
      </Typography>
      <Box sx={{ mt: 0.25 }}>{children}</Box>
    </Box>
  );
}

export function ProductsCertTab({ order }) {
  const items = order.items ?? [];

  return (
    <Stack spacing={2}>
      {items.map((it) => {
        const diff = it.gold_price_locked != null ? GOLD_SPOT - it.gold_price_locked : null;
        return (
          <SectionCard
            key={it.sku}
            title={it.product_name}
            description={`${it.sku} · Số lượng ${it.qty}`}
            action={
              <Typography sx={{ fontWeight: 600, fontSize: 15 }}>
                {fCurrency(it.total ?? it.price * it.qty)}
              </Typography>
            }
          >
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, md: 3 }}>
                <ImgWire width="100%" height={160} label={it.product_name} />
              </Grid>
              <Grid size={{ xs: 12, md: 9 }}>
                <Stack spacing={1.5}>
                  {it.cert_no && (
                    <MetaBlock label="Giấy chứng nhận">
                      <Stack direction="row" spacing={1} alignItems="center">
                        <Chip
                          variant="outlined" size="small"
                          icon={<DiamondOutlined sx={{ fontSize: 14 }} />}
                          label={it.cert_no}
                        />
                        <Button size="small" color="inherit" startIcon={<FileDownloadOutlined sx={{ fontSize: 14 }} />}>
                          Tải PDF
                        </Button>
                      </Stack>
                    </MetaBlock>
                  )}

                  {it.engraving && (
                    <MetaBlock label="Khắc chữ">
                      <Typography sx={{ fontSize: 14, fontStyle: 'italic' }}>&ldquo;{it.engraving.text}&rdquo;</Typography>
                      <Typography variant="caption" color="text.secondary">Kiểu chữ: {it.engraving.font}</Typography>
                    </MetaBlock>
                  )}

                  {it.warranty_type && (
                    <MetaBlock label="Bảo hành">
                      <Chip
                        variant="outlined" size="small"
                        label={it.warranty_type === 'lifetime' ? 'Trọn đời' : it.warranty_type === '12m' ? '12 tháng' : it.warranty_type}
                      />
                    </MetaBlock>
                  )}

                  {it.gold_price_locked != null && (
                    <MetaBlock label="Khoá giá vàng">
                      <Typography variant="body2">
                        {fCurrency(it.gold_price_locked)}/chỉ · hiện {fCurrency(GOLD_SPOT)}
                        {diff != null && (
                          <Box component="span" sx={{ ml: 1, color: 'text.secondary' }}>
                            ({diff > 0 ? '+' : ''}{fCurrency(diff)})
                          </Box>
                        )}
                      </Typography>
                    </MetaBlock>
                  )}

                  {it.gifts?.length > 0 && (
                    <MetaBlock label="Quà tặng kèm">
                      <Stack direction="row" spacing={0.5} flexWrap="wrap" sx={{ gap: 0.5 }}>
                        {it.gifts.map((g, k) => (
                          <Chip
                            key={k}
                            label={g.name}
                            size="small"
                            variant="outlined"
                            icon={<CardGiftcardOutlined sx={{ fontSize: 14 }} />}
                          />
                        ))}
                      </Stack>
                    </MetaBlock>
                  )}
                </Stack>

                <Divider sx={{ my: 2 }} />

                <Stack direction="row" spacing={1} flexWrap="wrap" sx={{ gap: 1 }}>
                  <Button size="small" variant="outlined" color="inherit" startIcon={<OpenInNewOutlined sx={{ fontSize: 16 }} />}>
                    Xem sản phẩm
                  </Button>
                  <Button size="small" variant="outlined" color="inherit" startIcon={<InventoryOutlined sx={{ fontSize: 16 }} />}>
                    Kiểm kho
                  </Button>
                  <Button size="small" variant="outlined" color="inherit" startIcon={<EditOutlined sx={{ fontSize: 16 }} />}>
                    Sửa khắc chữ
                  </Button>
                  <Button size="small" variant="outlined" color="inherit" startIcon={<CardGiftcardOutlined sx={{ fontSize: 16 }} />}>
                    Sửa quà kèm
                  </Button>
                  <Button size="small" variant="outlined" color="inherit" startIcon={<PrintOutlined sx={{ fontSize: 16 }} />}>
                    In tem sản phẩm
                  </Button>
                </Stack>
              </Grid>
            </Grid>
          </SectionCard>
        );
      })}
    </Stack>
  );
}
