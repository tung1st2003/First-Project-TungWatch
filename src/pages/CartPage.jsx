import { useEffect, useState } from "react";
import api from "../Api/Api";
import { useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";

function CartPage() {
  const userId = localStorage.getItem("userId");
  const [cart, setCart] = useState(null);
  const navigate = useNavigate();

  const fetchCart = async () => {
    try {
      const res = await api.get(`/carts/${userId}`);
      console.log("Cart:", res.data.data);
      setCart(res.data.data);
    } catch (err) {
      console.error("Lỗi tải giỏ hàng:", err);
    }
  };

  useEffect(() => {
    fetchCart();
  }, []);

  const handleQuantityChange = async (cartIemId, delta, currentQty) => {
    const newQty = Math.max(1, currentQty + delta);
    try {
      const res = await api.post("/carts/add-cart", {
        cartIemId,
        quantity: newQty,
      });
      console.log("Cập nhật thành công:", res.data);
      setCart((prev) => ({
        ...prev,
        items: prev.items.map((item) =>
          item.itemId === cartIemId ? { ...item, quantity: newQty } : item
        ),
      }));
    } catch (err) {
      console.error(
        "Lỗi cập nhật số lượng:",
        err.response ? err.response.data : err.message
      );
    }
  };

  const handleRemoveItem = async (productId) => {
    try {
      await api.delete(`/carts/${userId}/remove-item/${productId}`);
      setCart((prev) => ({
        ...prev,
        items: prev.items.filter(
          (item) => item.product.productId !== productId
        ),
      }));
    } catch (err) {
      console.error("Lỗi khi xóa sản phẩm:", err);
    }
  };

  const handleClearCart = async () => {
    try {
      await api.delete(`/carts/${userId}/clear`);
      setCart((prev) => ({ ...prev, items: [] }));
    } catch (err) {
      console.error("Lỗi khi xóa toàn bộ giỏ:", err);
    }
  };

  const handleCheckout = () => {
    navigate("/checkout");
  };

  if (!cart || cart.items.length === 0)
    return (
      <div className="min-h-screen bg-gradient-to-b from-[#e0f7fa] to-[#f1f8e9] flex flex-col items-center justify-center text-gray-700">
        <div className="bg-white/80 backdrop-blur-md rounded-2xl shadow-lg p-10 text-center w-[90%] max-w-lg">
          <h2 className="text-2xl font-bold mb-2 text-teal-600">
            Giỏ hàng của bạn đang trống!
          </h2>
          <p className="text-gray-500 mb-6">
            Hãy thêm sản phẩm yêu thích vào giỏ hàng để tiếp tục nhé 💚
          </p>
          <button
            onClick={() => navigate("/homePage")}
            className="bg-gradient-to-r from-teal-400 to-teal-500 hover:from-teal-500 hover:to-teal-600 text-white px-6 py-3 rounded-lg font-semibold shadow-md transition-all"
          >
            ⤶ Quay lại mua hàng
          </button>
        </div>
      </div>
    );

  const total = cart.items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );

  return (
    <div className="flex min-h-screen bg-gradient-to-b from-[#e0f7fa] to-[#f1f8e9]">
      <Sidebar />

      <div className="flex-1 p-8">
        <div className="bg-white/90 backdrop-blur-md rounded-2xl shadow-xl p-8 border border-gray-100 max-w-5xl mx-auto">
          <h2 className="text-3xl font-extrabold text-teal-600 mb-8 text-center drop-shadow-sm">
            🛒 Giỏ hàng của bạn
          </h2>

          <div className="space-y-6">
            {cart.items.map((item) => (
              <div
                key={item.itemId}
                className="flex flex-col sm:flex-row items-center justify-between bg-white rounded-2xl shadow-md p-5 hover:shadow-lg transition-all border border-gray-100"
              >
                <div className="flex items-center gap-4">
                  <img
                    src={`/images/${item.product.imageUrl.trim()}`}
                    alt={item.product.name}
                    className="w-28 h-28 object-cover rounded-xl bg-gray-100"
                  />
                  <div>
                    <h3 className="text-lg font-semibold text-gray-800">
                      {item.product.name}
                    </h3>
                    <p className="text-emerald-600 font-semibold mt-2">
                      {item.product.price.toLocaleString()}₫
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 mt-4 sm:mt-0">
                  <button
                    onClick={() =>
                      handleQuantityChange(item.itemId, -1, item.quantity)
                    }
                    className="px-3 py-1 bg-gray-200 rounded-lg hover:bg-gray-300 text-gray-700 font-bold"
                  >
                    −
                  </button>
                  <span className="w-8 text-center font-medium">
                    {item.quantity}
                  </span>
                  <button
                    onClick={() =>
                      handleQuantityChange(item.itemId, 1, item.quantity)
                    }
                    className="px-3 py-1 bg-gray-200 rounded-lg hover:bg-gray-300 text-gray-700 font-bold"
                  >
                    +
                  </button>

                  <button
                    onClick={() => handleRemoveItem(item.product.productId)}
                    className="ml-2 text-red-600 hover:text-red-800 font-semibold text-lg"
                  >
                    ✕
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-10 bg-white rounded-2xl p-6 shadow-md flex flex-col sm:flex-row justify-between items-center border border-gray-100">
            <p className="text-lg font-semibold text-gray-700">Tổng cộng:</p>
            <h3 className="text-3xl font-bold text-emerald-600 mt-2 sm:mt-0">
              {total.toLocaleString()}₫
            </h3>
          </div>

          <div className="flex flex-col sm:flex-row justify-between gap-4 mt-8">
            <button
              onClick={handleClearCart}
              className="w-full sm:w-auto bg-gradient-to-r from-red-400 to-red-500 hover:from-red-500 hover:to-red-600 text-white px-6 py-3 rounded-lg font-semibold shadow-md transition"
            >
              🗑️ Xóa toàn bộ
            </button>

            <button
              onClick={handleCheckout}
              className="w-full sm:w-auto bg-gradient-to-r from-emerald-400 to-emerald-500 hover:from-emerald-500 hover:to-emerald-600 text-white px-6 py-3 rounded-lg font-semibold shadow-md transition"
            >
              💳 Thanh toán
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CartPage;
