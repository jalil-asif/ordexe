import { DataTable } from "@/components/features/orders/payment/PaymentTable";
import { columns } from "@/components/features/orders/payment/Columns";

const Payments = () => {
  return (
    <div className="container mx-auto py-10">
      <DataTable columns={columns} data={[]} />
    </div>
  );
};

export default Payments;
