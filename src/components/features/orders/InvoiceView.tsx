"use client";

import { format } from "date-fns";
import type { Order, OrderItem } from "@/types/order";
import Image from "next/image";

import { useRouter } from "next/navigation";

import { Edit, Printer, Download, Store as StoreIcon } from "lucide-react";

interface InvoiceViewProps {
  order: Order;
}

export function InvoiceView({ order }: InvoiceViewProps) {
  const router = useRouter();
  const store = order.store;
  const storeLogo = store?.storeLogo || store?.profileImage;

  return (
    <div className="max-w-xl mx-auto bg-white rounded-xl shadow-sm border border-border p-6 md:p-8 text-foreground">
      {/* Top Header: Badges & Actions */}
      <div className="flex items-center justify-between mb-6">
        {/* Badges */}
        <div className="flex items-center gap-2">
          {order.status === "CONFIRMED" && (
            <div className="px-3 py-1 bg-yellow-50 text-yellow-600 text-[10px] font-bold rounded-full uppercase tracking-widest">
              {order.status}
            </div>
          )}
          {order.paymentStatus === "PAID" && (
            <div className="flex items-center gap-1.5 px-3 py-1 bg-green-50 text-green-600 text-[10px] font-bold rounded-full uppercase tracking-widest">
              <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/></svg>
              {order.paymentStatus}
            </div>
          )}
        </div>

        {/* Action Icons */}
        <div className="flex items-center gap-4 text-slate-700">
          <button 
            onClick={() => router.push(`/admin/stores/${order.storeId}/orders/${order.id}/edit`)}
            className="hover:text-slate-900 transition-colors p-1" 
            title="Edit Order"
          >
            <Edit className="w-[18px] h-[18px]" strokeWidth={2} />
          </button>
          <button onClick={() => window.print()} className="hover:text-slate-900 transition-colors p-1" title="Print Invoice">
            <Printer className="w-[18px] h-[18px]" strokeWidth={2} />
          </button>
          <button onClick={() => window.print()} className="hover:text-slate-900 transition-colors p-1" title="Download Invoice">
            <Download className="w-[18px] h-[18px]" strokeWidth={2} />
          </button>
          {store?.slug && (
            <button 
              onClick={() => router.push(`/${store.slug}`)}
              className="hover:text-slate-900 transition-colors p-1" 
              title="Go to Store"
            >
              <StoreIcon className="w-[18px] h-[18px]" strokeWidth={2} />
            </button>
          )}
        </div>
      </div>

      {/* Store Info */}
      <div className="flex items-center gap-4 mb-8">
        {storeLogo ? (
          <Image
            src={storeLogo}
            alt={store?.name || "Store Logo"}
            width={64}
            height={64}
            className="w-16 h-16 rounded-full object-cover shadow-sm"
          />
        ) : (
          <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center font-bold text-xl text-muted-foreground shadow-sm">
            {store?.name?.charAt(0) || "S"}
          </div>
        )}
        <div>
          <h2 className="text-xl font-bold text-slate-900">{store?.name || "Store"}</h2>
          <p className="text-sm text-slate-600">take.app/{store?.slug || "store"}</p>
          {(store?.phone || order.customerPhone) && (
            <p className="text-sm text-slate-600">{store?.phone || order.customerPhone}</p>
          )}
        </div>
      </div>

      {/* Order Info */}
      <div className="grid grid-cols-[100px_1fr] gap-y-2 mb-8 text-sm">
        <div className="text-slate-500">Invoice No</div>
        <div className="text-slate-900 font-medium">#{order.orderNumber.replace("ORD-", "")}</div>
        <div className="text-slate-500">Order date</div>
        <div className="text-slate-900 font-medium">{format(new Date(order.createdAt), "dd MMM yyyy HH:mm")}</div>
      </div>

      <hr className="border-slate-200 mb-6" />

      {/* Items */}
      <h3 className="font-bold text-slate-900 text-base mb-4">Items</h3>
      <div className="space-y-4 mb-6">
        {order.items?.map((item: OrderItem) => (
          <div key={item.id} className="flex justify-between items-start gap-4 text-sm">
            <div className="flex gap-4">
              <span className="font-medium text-slate-900 mt-0.5">{item.quantity}x</span>
              <div>
                <p className="text-slate-900">{item.productName}</p>
                {item.variantName && (
                  <span className="inline-flex items-center justify-center min-w-[24px] mt-1 px-1.5 py-0.5 border border-slate-300 rounded text-[11px] font-medium text-slate-600">
                    {item.variantName}
                  </span>
                )}
              </div>
            </div>
            <div className="text-slate-900 mt-0.5">
              ৳{Number(item.totalPrice).toFixed(2)}
            </div>
          </div>
        ))}
      </div>

      <hr className="border-slate-100 mb-4" />

      {/* Totals */}
      <div className="space-y-4 text-sm mb-4">
        <div className="flex justify-between text-slate-900">
          <span>Items total ({order.items?.reduce((acc, item) => acc + item.quantity, 0) || 0})</span>
          <span>৳{Number(order.subtotal).toFixed(2)}</span>
        </div>
        
        <hr className="border-slate-100" />
        
        <div className="flex justify-between font-bold text-slate-900">
          <span>Subtotal</span>
          <span>৳{Number(order.subtotal).toFixed(2)}</span>
        </div>
      </div>
      
      <div className="border-t border-dashed border-slate-200 my-4" />

      <div className="flex justify-between text-base font-bold text-slate-900 mb-8">
        <span>Total</span>
        <span>৳{Number(order.total).toFixed(2)}</span>
      </div>

      <hr className="border-slate-200 mb-6" />

      {/* Customer Info */}
      <h3 className="font-bold text-slate-900 text-base mb-4">Order Details</h3>
      <div className="text-sm">
        <div className="text-slate-500 mb-1">Customer</div>
        <div className="text-slate-900">
          {order.customerName} {order.customerPhone && `/ ${order.customerPhone}`}
        </div>
      </div>
    </div>
  );
}
