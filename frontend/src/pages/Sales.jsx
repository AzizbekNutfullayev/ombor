import Documents from './Documents.jsx';

const cfg = {
  title: 'Sotuv',
  singular: 'Sotuv',
  newLabel: '+ Yangi sotuv',
  newTitle: 'Yangi sotuv',
  empty: "Hali sotuv yo'q",
  listPath: '/sales',
  partyPath: '/customers',
  partyField: 'customer_id',
  partyNameField: 'full_name', // mijozlar ro'yxatidagi nom maydoni
  partyNameKey: 'customer_name', // sotuvlar ro'yxatidagi nom maydoni
  partyLabel: 'Mijoz',
  partyRequired: false,
  priceKey: 'sale_price',
  dateKey: 'sale_date',
  checkStock: true,
};

export default function Sales() {
  return <Documents cfg={cfg} />;
}
