import Documents from './Documents.jsx';

const cfg = {
  title: 'Kirim',
  singular: 'Kirim',
  newLabel: '+ Yangi kirim',
  newTitle: 'Yangi kirim',
  empty: "Hali kirim yo'q",
  listPath: '/purchases',
  partyPath: '/suppliers',
  partyField: 'supplier_id',
  partyNameField: 'name',
  partyNameKey: 'supplier_name',
  partyLabel: 'Yetkazib beruvchi',
  partyRequired: true,
  priceKey: 'purchase_price',
  dateKey: 'purchase_date',
  checkStock: false,
};

export default function Purchases() {
  return <Documents cfg={cfg} />;
}
