# Admin Order Detail — Redesign (Split-Rail + Tabs)

- **Date:** 2026-12-02
- **Scope:** `src/app/admin/order/[id]/page.jsx` + `src/views/admin/order/order-detail-pipeline-view.jsx`
- **Status:** Approved for implementation planning
- **Out of scope:** list/kanban/hub views, print layouts, product/collection/product-line detail (future specs)

## Goal

Thay trang chi tiết đơn hiện tại (one-scroll, 3 card dọc) bằng khung **split-pane: rail trái sticky + tab phải**, với pipeline stepper ngang sticky trên cùng và drawer nhật ký bên phải. Mục tiêu:

1. CS/ops xử lý 1 đơn trong 30-60s mà không mất context trạng thái.
2. Đưa dữ liệu cross-module vào ngay trong trang detail (customer 360, cert/BH trang sức, kho vận, promo, hậu mãi) thay vì phải mở 5 tab.
3. Nhìn chuyên nghiệp, đặc sắc — phân card rõ domain, màu & iconography nhất quán với codebase hiện có.

## Non-goals

- Không đổi shape backend; field mới sẽ mock tại `src/mock-data/orders.js` + ghi TODO.
- Không đổi list/kanban/hub view (`order-list-view.jsx`, `order-kanban-view.jsx`, `order-hub-view.jsx`).
- Không đổi print phiếu / hóa đơn PDF.
- Không rework mobile — redesign này tối ưu ≥ 1200px, breakpoint nhỏ chỉ fallback gọn.

## Layout

```
┌───────────────────────────────────────────────────────────────┐
│  Breadcrumb · #ORD-20412    [In phiếu][Hoàn tiền][▼ actions] │  PageHeader (giữ)
├───────────────────────────────────────────────────────────────┤
│  ●━━━●━━━●━━━●━━━○━━━○   PipelineStepper (sticky top, ngang) │
├────────────┬──────────────────────────────────────────────────┤
│   RAIL     │ [Tổng quan][SP & Cert][Khách 360][Giao nhận][$]  │
│   280px    │                                                  │
│   sticky   │        Tab body (scroll)                         │
│            │                                                  │
└────────────┴──────────────────────────────────────────────────┘
                                   [💬 FAB] → Drawer Nhật ký (400px)
```

- Container: `DashboardContent disablePadding` giữ nguyên.
- Tái dùng `PipelineStepper` sẵn có trong `order-detail-pipeline-view.jsx`; thêm prop `sticky` (position sticky top: 64px hoặc chiều cao PageHeader).
- Rail dùng `SectionCard` pattern của `src/views/admin/_shared/section-card.jsx`.
- Tab dùng MUI `Tabs` + `TabPanel` pattern đã có trong `product-form.jsx` (xem `product-form-tabs-config.js` để thống nhất style).

### Breakpoint

| Width | Behavior |
|-------|----------|
| ≥ 1200px | Rail 280px sticky trái + tab phải. |
| 768-1199px | Rail collapse thành accordion row trên cùng (gọn 1 line, click mở). Tab full width. |
| < 768px | Tab thành swipeable horizontal scroll. Rail stacked. |

## Rail trái (sticky, 280px)

Thứ tự từ trên xuống, mỗi block cách 12-16px:

1. **Order header**
   - `#ORD-20412` mono 16px.
   - Caption: `02/12 · Online` (ngày tạo · channel).

2. **Status chips** (hàng ngang, wrap)
   - Payment status chip (màu theo `payment.status`).
   - Fulfillment flag chip (PNJ Fast / COD / pickup).

3. **Grand total**
   - Label "Grand total" nhỏ.
   - Số: `fCurrency(grand_total)` size 22, `warning.dark`, tabular-nums.
   - Sub: `3 SP · 2 quà`.

4. **Customer mini**
   - Avatar 32 + tên + tier chip (GOLD/PLATINUM/DIAMOND).
   - SĐT (click → copy).
   - 2 icon button: 📞 gọi · 💬 chat.

5. **Actions** (full width, stacked)
   - **Chuyển trạng thái** — `variant="contained" color="warning"` — mở popover chọn next state hợp lệ.
   - **Hoàn tiền** — `variant="outlined" color="error"` — mở FormDrawer (pattern `FormDrawer` sẵn có) chọn items + lý do + method.
   - **In phiếu** — `variant="outlined"`.
   - **⋯ Thêm** — menu: Gọi khách · Tạo return · Copy link đơn.

Permission: nút "Hoàn tiền" ẩn nếu role không có `order.refund` (dùng guard hiện có — xem `src/auth/*`).

## Tabs (5 tab, thứ tự quan trọng từ trái sang)

### Tab 1 — Tổng quan (default)

Grid 2 cột, 4 card ~160px cao:

| Card | Nội dung | Data source |
|------|----------|-------------|
| `KpiStrip` | 4 KPI: Tổng · SLA giao (countdown) · LTV khách · Loyalty earned | Tái dùng `KpiCard` từ `_shared/kpi-card.jsx` |
| `ItemsSnapshot` | Thumb grid 3 item đầu + "Xem tất cả" → chuyển tab SP | `order.items[0..2]` |
| `DeliveryTracker` | Progress bar theo stage + ETA + tracking link | `order.fulfillment.tracking_events` |
| `RecentActivity` | 3 event mới nhất, click → mở Drawer Nhật ký | `order.status_history[0..2]` |

### Tab 2 — Sản phẩm & Cert

Mỗi item 1 card full-width:

```
[thumb 96x96] Nhẫn KC 1ct              SL 1   8.900.000₫
              SKU GN00000123           Size 54
              ──────────────────────────────────
              CERT: GIA #2341234567 [xem PDF]
              KHẮC: "AN ♥ 2027" font Script
              BH: Trọn đời · bắt đầu khi giao
              GOLD LOCK: 8.900k/chỉ · hiện 9.020k (+120k)
              QUÀ KÈM: Hộp đỏ + thiệp
```

- Section nào không có data (không cert, không khắc, v.v.) → **ẩn hẳn**, không render placeholder.
- Tất cả tiền tệ: `fCurrency` từ `src/utils/format-number` (per memory `feedback_utils_formatters.md`).

### Tab 3 — Khách 360

- **Header card**: avatar lớn 64 + tên + tier chip + ngày join + button "Xem profile đầy đủ" → `adminPaths.customer.detail(id)`.
- **Grid 2x2**:
  - `LTVCard` — tổng chi tiêu · số đơn · AOV.
  - `RecentOrders` — 5 đơn gần nhất (mini row: #, ngày, tổng, status), click → đổi trang.
  - `LoyaltyThisOrder` — earned/burned trong đơn này + link `admin/loyalty-transaction?order=<id>`.
  - `ReviewsWritten` — review KH đã viết (sao, nội dung ngắn), link `admin/review?customer=<id>`.

### Tab 4 — Giao nhận

- `AddressCard` — địa chỉ giao hoặc pickup store (nâng cấp layout hiện có).
- `FulfillmentSource` — kho xuất (`source_store_id`) + inventory movement log 3 dòng gần nhất + link `admin/inventory/movements?order=<id>`.
- `TrackingCard` — vendor, tracking no, timeline giao. Nếu không có API vendor → hiện snapshot DB.
- `ShippingLabelCard` — nút "In label" + barcode preview.

### Tab 5 — Tài chính & Hậu mãi

Divider ngang chia 2 sub-section rõ ràng.

**Tài chính** (sub-section trên):
- `PaymentBreakdown` — subtotal, discount, ship, tax → total. Giữ bảng hiện tại nhưng dùng grid 2 cột cân đối.
- `PaymentTransactions` — list tx (gateway, amount, status, ref id) — link `admin/payment-transaction?order=<id>`.
- `InstallmentPlan` (render nếu có) — kỳ, đã trả / còn lại.
- `CouponsApplied` — chip list; mỗi chip tooltip hiện nguồn (coupon code / promotion rule).
- `EInvoice` — status (đã xuất/chưa), link PDF, nút "Xuất lại".

**Hậu mãi** (sub-section dưới):
- `ReturnRequests` — list request của đơn này (status, items, refund amount), link `admin/return-request?order=<id>`.
- `OrderReview` — review KH viết cho đơn này nếu có.
- `NotificationLog` — 5 noti gần nhất gửi KH về đơn này.

## Drawer Nhật ký (floating)

- Trigger: FAB 💬 cố định bottom-right, badge số event chưa đọc.
- Width 400px, slide từ phải (dùng MUI `Drawer anchor="right"`).
- 2 tab trong drawer:
  - **Trạng thái** — `status_history` màu theo stage (tái dùng `STAGES` constant hiện có).
  - **Ghi chú nội bộ** — CS chat với nhau, @mention admin.
- Input dưới cùng: textarea + nút gửi. Enter = gửi, Shift+Enter = xuống dòng.
- Badge reset khi user scroll đến event cuối (lưu `lastReadAt` vào localStorage per order).

## Data contract

### Field mới cần ở order payload

| Field | Nguồn | Fallback |
|-------|-------|----------|
| `items[].cert_no` | Backend (chưa có) | Mock trong `src/mock-data/orders.js` + TODO backend |
| `items[].engraving` | Backend (chưa có) | Mock + TODO |
| `items[].warranty_type` | Backend (chưa có) | Mock + TODO |
| `items[].gold_price_locked` | Backend (chưa có) | Mock + TODO |
| `items[].gifts[]` | Backend (đã có partial) | Dùng nếu có |
| `fulfillment.source_store_id` | Backend (chưa có) | Mock + TODO |
| `fulfillment.tracking_events[]` | Backend (chưa có) | Mock + TODO |
| `ltv_at_order` | Snapshot khi tạo đơn | Tính từ `useGetOrderList().filter(buyer_id)` nếu chưa có |
| `sla_deadline` | Backend (chưa có) | Mặc định `created_at + 48h` |

### Hook cần tạo mới (hoặc derive từ hook list hiện có)

- `useGetCustomerById(id)` — có thể filter từ `useGetCustomerList` nếu chưa có hook riêng.
- `useGetOrdersByCustomer(customerId)` — filter `useGetOrderList`.
- `useGetLoyaltyByOrder(orderId)` — filter `useGetLoyaltyTransactionList`.
- `useGetReviewsByCustomer(customerId)` — filter `useGetReviewList`.
- `useGetReturnsByOrder(orderId)` — filter `useGetReturnRequestList`.
- `useGetNotificationsByOrder(orderId)` — filter `useGetNotificationLogList`.
- `useGetInventoryMovementsByOrder(orderId)` — filter `useGetInventoryMovementList`.

Mỗi hook filter này nếu hook list chưa có thì tạm return `[]` + TODO comment; không block UI.

## States

- **Loading**: `DetailSkeleton` đã có (`src/components/common/skeletons`); set `tabCount: 5, leftSections: 4, rightSections: 3`.
- **Empty tab** (chưa có return/review/noti): empty state với icon + 1 dòng text, KHÔNG card placeholder trống.
- **Error**: `toast.error` + inline retry button.
- **Permission denied**: nút "Hoàn tiền" ẩn khi role thiếu `order.refund`.

## Component inventory

### Tái dùng (đã có trong codebase)

- `DashboardContent` — `src/layouts/dashboard`
- `PageHeader` — `src/components/common/page-header`
- `PipelineStepper` — `order-detail-pipeline-view.jsx` (extract, thêm `sticky` prop)
- `KpiCard` — `src/views/admin/_shared/kpi-card.jsx`
- `SectionCard` — `src/views/admin/_shared/section-card.jsx`
- `DetailSkeleton` — `src/components/common/skeletons`
- `FormDrawer` — `src/components/common/form-drawer` (dùng cho Hoàn tiền form)
- `StatusBadge` — `src/components/common/status-badge`
- `ImgWire` — `src/views/admin/_shared/img-wire`
- Motion primitives — `src/views/admin/_shared/motion`

### Component mới cần tạo

Đặt dưới `src/views/admin/order/detail/`:

- `order-detail-split-view.jsx` — top-level, thay `OrderDetailPipelineView`.
- `rail/order-rail.jsx` — rail trái.
- `rail/refund-form-drawer.jsx` — form hoàn tiền.
- `rail/transition-status-popover.jsx` — popover chuyển trạng thái.
- `tabs/overview-tab.jsx`
- `tabs/products-cert-tab.jsx`
- `tabs/customer-360-tab.jsx`
- `tabs/fulfillment-tab.jsx`
- `tabs/finance-aftersale-tab.jsx`
- `activity-drawer/activity-drawer.jsx` — nhật ký + chat nội bộ.
- `cards/*` — các sub-card có thể tái dùng cross-tab (LTVCard, TrackingCard, PaymentBreakdown, …).

### Format utils (bắt buộc — per memory)

Mọi tiền/ngày phải import từ:
- `src/utils/format-number` (`fCurrency`, `fNumber`, `fPercent`)
- `src/utils/format-time` (`fDate`, `fDateTime`, `fToNow`)

Không inline `toLocaleString`, `Intl.*`, `dayjs(...).format(...)` trong view.

### MUI theme

Theo memory `feedback_no_mui_core.md`: style qua `sx` prop trên từng MUI element. Không override theme core, không thêm ThemeProvider lồng.

## Routing

Không đổi route:
- `src/app/admin/order/[id]/page.jsx` giữ nguyên, chỉ đổi import:
  ```jsx
  import { OrderDetailSplitView } from 'src/views/admin/order/detail/order-detail-split-view';
  export default function Page({ params }) { return <OrderDetailSplitView id={params.id} />; }
  ```

File cũ `order-detail-pipeline-view.jsx` giữ lại cho đến khi migration xong, rồi xoá trong plan cleanup.

## Future work (spec sau, không thuộc plan này)

1. Áp cùng pattern split-rail + tab cho `admin/product/[id]/edit` thay 8 tab dọc trong `product-form.jsx`.
2. Thiết kế **detail page thật** cho collection (`admin/collection/[id]`) — hiện chỉ có drawer.
3. Thiết kế **detail page thật** cho product-line (`admin/product-line/[id]`) — hiện chỉ có drawer.
4. Áp pattern cho `admin/customer/[id]` (đã có page nhưng có thể nâng cấp).

## Open risks

- Hook `useGetCustomerById` và các filter hook cross-module có thể chưa tồn tại — plan cần kiểm & stub.
- Permission guard `order.refund` phải xác nhận tên role thật ở `src/auth/*`.
- Field backend chưa có (cert, khắc, gold lock, tracking events) — mock-data giai đoạn đầu, cần ticket backend follow-up.
- `PipelineStepper sticky` trên trình duyệt Safari có thể cần `-webkit-sticky` fallback.
