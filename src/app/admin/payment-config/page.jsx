import { PaymentConfigHubView } from 'src/views/admin/payment-method/payment-config-hub-view';
import { PermissionGate } from 'src/components/common/can';

export const metadata = { title: 'Cấu hình thanh toán · PNJ Admin' };

export default function Page() {
  return (
    <PermissionGate permissions={['payment.view', 'payment.update']}>
      <PaymentConfigHubView />
    </PermissionGate>
  );
}
