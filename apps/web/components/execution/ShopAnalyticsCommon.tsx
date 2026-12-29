"use client";

import React from "react";
import { TrendingUp, ShoppingCart, User, CreditCard } from "lucide-react";

interface ShopAnalyticsCommonProps {
  customers: number;
  orders: number;
  revenue: number;
  conversion: number;
}

export function ShopAnalyticsCommon({
  customers,
  orders,
  revenue,
  conversion,
}: ShopAnalyticsCommonProps) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4" aria-label="Shop summary metrics">
      <div className="card">
        <div className="flex items-center gap-3">
          <div className="icon" data-theme="blue"><User className="h-4 w-4" /></div>
          <div className="stat">
            <div className="value">{customers.toLocaleString()}</div>
            <div className="label">Customers</div>
          </div>
        </div>
      </div>
      <div className="card">
        <div className="flex items-center gap-3">
          <div className="icon" data-theme="cyan"><ShoppingCart className="h-4 w-4" /></div>
          <div className="stat">
            <div className="value">{orders.toLocaleString()}</div>
            <div className="label">Orders</div>
          </div>
        </div>
      </div>
      <div className="card">
        <div className="flex items-center gap-3">
          <div className="icon" data-theme="teal"><CreditCard className="h-4 w-4" /></div>
          <div className="stat">
            <div className="value">${revenue.toLocaleString()}</div>
            <div className="label">Revenue</div>
          </div>
        </div>
      </div>
      <div className="card">
        <div className="flex items-center gap-3">
          <div className="icon" data-theme="aqua"><TrendingUp className="h-4 w-4" /></div>
          <div className="stat">
            <div className="value">{conversion.toFixed(1)}%</div>
            <div className="label">Conversion</div>
          </div>
        </div>
      </div>
    </div>
  );
}
