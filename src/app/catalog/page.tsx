import Protected from '@/components/Protected';
import Catalog from '@/components/catalog';

export default function CatalogPage() {
  return (
    <Protected>
      <Catalog />
    </Protected>
  );
}


