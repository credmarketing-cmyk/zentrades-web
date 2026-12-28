import DesignPage from '@/components/DesignPage';
import InventoryManagement from '@/components/redesign/InventoryManagement';

export default function Page() {
  return <DesignPage path="/features/inventory-management" vertical="/" Design={InventoryManagement} />;
}
