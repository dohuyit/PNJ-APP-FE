import { StoreListView } from 'src/views/admin/store/store-list-view';
import { PermissionGate } from 'src/components/common/can';

export const metadata = { title: 'Chi nhánh · PNJ Admin' };

export default function Page() {
  return (
    <PermissionGate permissions={['store.view', 'store.create', 'store.update', 'store.delete']}>
      <StoreListView />
    </PermissionGate>
  );
}
