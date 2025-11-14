import { useEffect, useState } from "react";
import api from "../Api/Api";
import Sidebar from "../components/Sidebar";
import { toast } from "react-toastify";

function OrderManage() {
  const [orders, setOrders] = useState([]);
  const [pageNo, setPageNo] = useState(0);
  const pageSize = 5;
  const [totalPages, setTotalPages] = useState(0);
  const [statusFilter, setStatusFilter] = useState("ALL");

  const fetchOrders = async () => {
    try {
      const { data } = await api.get("/orders/search", {
        params: { pageNo, pageSize },
      });

      setOrders(data.data.content || []);
      setTotalPages(data.data.page?.totalPages || 1);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [pageNo]);

  const filteredOrders =
    statusFilter === "ALL"
      ? orders
      : orders.filter((o) => o.status?.toUpperCase() === statusFilter);

  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      await api.post(`/orders/${orderId}/status`, { status: newStatus });
      toast.success("Cập nhật trạng thái thành công");
      setOrders((prev) =>
        prev.map((o) =>
          o.orderId === orderId ? { ...o, status: newStatus } : o
        )
      );
    } catch {
      toast.error("Lỗi cập nhật trạng thái");
    }
  };

  const colorMap = {
    DELIVERED: "bg-green-100 text-green-700",
    CANCELED: "bg-red-100 text-red-700",
    SHIPPED: "bg-blue-100 text-blue-700",
    RETURNED: "bg-orange-100 text-orange-700",
    PENDING: "bg-yellow-100 text-yellow-700",
  };

  const statusColor = (s) => colorMap[s] || "bg-gray-100 text-gray-700";

  return (
    <div className="min-h-screen bg-gray-100 flex">
      <Sidebar />

      <main className="flex-1 p-8">
        <h1 className="text-3xl font-extrabold text-gray-800 mb-6">
          Quản lý đơn hàng
        </h1>

        <div className="flex flex-wrap gap-3 mb-8">
          {[
            { label: "Tất cả", value: "ALL" },
            { label: "Chờ xử lý", value: "PENDING" },
            { label: "Đã gửi hàng", value: "SHIPPED" },
            { label: "Đã giao", value: "DELIVERED" },
            { label: "Đã hủy", value: "CANCELED" },
            { label: "Trả hàng", value: "RETURNED" },
          ].map((btn) => (
            <button
              key={btn.value}
              onClick={() => setStatusFilter(btn.value)}
              className={`px-5 py-2 rounded-full font-medium shadow-sm ${
                statusFilter === btn.value
                  ? "bg-teal-500 text-white"
                  : "bg-white border border-gray-200 text-gray-700"
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>

        {filteredOrders.length === 0 ? (
          <div className="text-center mt-20 text-gray-600 text-lg font-medium">
            Không có đơn hàng nào.
          </div>
        ) : (
          <div className="space-y-8">
            {filteredOrders.map((order) => {
              const totalPrice = order.orderItems?.reduce(
                (sum, item) => sum + item.product.price * item.quantity,
                0
              );

              return (
                <div
                  key={order.orderId}
                  className="bg-white border rounded-2xl shadow-lg p-6"
                >
                  <div className="flex justify-between items-center border-b pb-3 mb-4">
                    <div>
                      <p className="font-semibold text-gray-800">
                        Người đặt:{" "}
                        <span className="text-teal-600">
                          {order.user?.username}
                        </span>
                      </p>

                      <p className="text-gray-500 text-sm">
                        Ngày đặt:{" "}
                        {new Date(order.orderDate).toLocaleString("vi-VN")}
                      </p>

                      <p className="text-gray-600">
                        Địa chỉ giao hàng: {order.shippingAddress}
                      </p>

                      <p className="text-gray-600 text-sm">
                        Mã đơn hàng: {order.orderId}
                      </p>
                    </div>

                    <select
                      value={order.status}
                      onChange={(e) =>
                        updateOrderStatus(order.orderId, e.target.value)
                      }
                      className={`px-4 py-1 rounded-full text-sm font-medium border ${statusColor(
                        order.status
                      )}`}
                    >
                      <option value="PENDING">Chờ xử lý</option>
                      <option value="SHIPPED">Đã gửi hàng</option>
                      <option value="DELIVERED">Đã giao</option>
                      <option value="CANCELED">Đã hủy</option>
                      <option value="RETURNED">Trả hàng</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                    {order.orderItems.map((item) => (
                      <div
                        key={item.orderItemId}
                        className="border rounded-xl p-3 bg-gray-50"
                      >
                        <img
                          src={`/images/${item.product.imageUrl.trim()}`}
                          className="w-24 h-24 mx-auto object-contain"
                        />

                        <p className="text-sm font-semibold mt-2 text-center truncate">
                          {item.product.name}
                        </p>

                        <p className="text-sm text-gray-600 text-center">
                          Giá: {item.product.price.toLocaleString("vi-VN")} ₫
                        </p>

                        <p className="text-sm text-gray-600 text-center">
                          SL: {item.quantity}
                        </p>

                        <p className="text-sm font-bold text-teal-700 text-center">
                          {(item.product.price * item.quantity).toLocaleString(
                            "vi-VN"
                          )}{" "}
                          ₫
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="text-right mt-4 border-t pt-3">
                    <span className="text-lg font-bold text-teal-700">
                      Tổng tiền:{" "}
                      {totalPrice.toLocaleString("vi-VN", {
                        style: "currency",
                        currency: "VND",
                      })}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className="flex justify-center items-center gap-4 mt-10">
          <button
            disabled={pageNo === 0}
            onClick={() => setPageNo((p) => p - 1)}
            className="px-4 py-2 bg-white border rounded-lg disabled:opacity-50"
          >
            ← Trang trước
          </button>

          <span className="text-gray-700 font-medium">
            Trang {pageNo + 1} / {totalPages}
          </span>

          <button
            disabled={pageNo >= totalPages - 1}
            onClick={() => setPageNo((p) => p + 1)}
            className="px-4 py-2 bg-white border rounded-lg disabled:opacity-50"
          >
            Trang sau →
          </button>
        </div>
      </main>
    </div>
  );
}

export default OrderManage;
