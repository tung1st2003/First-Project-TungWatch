import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import api from "../Api/Api";
import { toast } from "react-toastify";

const FILTERS = [
  { label: "Tất cả", value: "ALL" },
  { label: "Chờ xử lý", value: "PENDING" },
  { label: "Đã gửi hàng", value: "SHIPPED" },
  { label: "Đã giao", value: "DELIVERED" },
  { label: "Đã hủy", value: "CANCELED" },
  { label: "Trả hàng", value: "RETURNED" },
];

const STATUS_TEXT = {
  PENDING: "🕓 Chờ xử lý",
  SHIPPED: "🚚 Đã gửi hàng",
  DELIVERED: "✅ Đã giao",
  CANCELED: "❌ Đã hủy",
  RETURNED: "🔄 Đã trả hàng",
};

const STATUS_COLOR = {
  DELIVERED: "bg-green-100 text-green-700",
  CANCELED: "bg-red-100 text-red-700",
  SHIPPED: "bg-blue-100 text-blue-700",
  RETURNED: "bg-orange-100 text-orange-700",
  PENDING: "bg-yellow-100 text-yellow-700",
};

function OrdersUser() {
  const userId = localStorage.getItem("userId");
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("ALL");

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/orders/user/${userId}`);

      if (res.data.code === 200 && Array.isArray(res.data.data)) {
        setOrders(res.data.data);
      } else {
        toast.error("Không tìm thấy đơn hàng!");
      }
    } catch {
      toast.error("Lỗi khi tải đơn hàng!");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (userId) fetchOrders();
  }, [userId]);

  const list =
    filter === "ALL" ? orders : orders.filter((o) => o.status === filter);

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#e0f7fa] to-[#f1f8e9] flex">
      <Sidebar />

      <main className="flex-1 p-8">
        <h1 className="text-3xl font-extrabold text-teal-600 mb-6">
          Đơn hàng của tôi
        </h1>

        <div className="flex flex-wrap gap-3 mb-8">
          {FILTERS.map((f) => (
            <button
              key={f.value}
              onClick={() => setFilter(f.value)}
              className={`px-5 py-2 rounded-full text-sm ${
                filter === f.value
                  ? "bg-teal-500 text-white shadow"
                  : "bg-white border"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {loading ? (
          <p className="text-gray-500 italic">Đang tải đơn hàng...</p>
        ) : list.length === 0 ? (
          <p className="text-gray-600 text-lg mt-20 text-center">
            Không có đơn hàng nào.
          </p>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {list.map((order) => {
              const total = order.orderItems?.reduce(
                (s, i) => s + i.product.price * i.quantity,
                0
              );

              return (
                <div
                  key={order.orderId}
                  className="bg-white border rounded-2xl shadow p-6"
                >
                  <div className="flex justify-between items-center border-b pb-3 mb-4">
                    <div>
                      <p className="font-semibold text-gray-800">
                        Mã đơn hàng:{" "}
                        <span className="text-teal-600">{order.orderId}</span>
                      </p>
                      <p className="text-gray-500 text-sm">
                        Ngày đặt:{" "}
                        {new Date(order.orderDate).toLocaleString("vi-VN")}
                      </p>
                    </div>

                    <span
                      className={`px-4 py-1 rounded-full text-sm font-medium ${
                        STATUS_COLOR[order.status]
                      }`}
                    >
                      {STATUS_TEXT[order.status]}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-5">
                    {order.orderItems.map((item) => (
                      <div
                        key={item.orderItemId}
                        className="border rounded-xl p-3 bg-gray-50"
                      >
                        <img
                          src={`/images/${item.product.imageUrl}`}
                          className="w-24 h-24 mx-auto object-contain"
                        />

                        <p className="text-sm font-semibold text-center mt-2 truncate">
                          {item.product.name}
                        </p>

                        <p className="text-sm text-center text-gray-600">
                          Giá: {item.product.price.toLocaleString("vi-VN")} ₫
                        </p>

                        <p className="text-sm text-center text-gray-600">
                          SL: {item.quantity}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="text-right mt-6">
                    <p className="text-lg font-bold text-teal-700">
                      Tổng tiền:{" "}
                      {total.toLocaleString("vi-VN", {
                        style: "currency",
                        currency: "VND",
                      })}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}

export default OrdersUser;
