import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import api from "../Api/Api";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

function HomePage() {
  const [products, setProducts] = useState([]);
  const [keyword, setKeyword] = useState("");
  const [page, setPage] = useState(0);
  const [pageInfo, setPageInfo] = useState({ totalPages: 1 });
  const [openMenu, setOpenMenu] = useState(false);
  const [cartItems, setCartItems] = useState([]);
  const navigate = useNavigate();
  const userId = localStorage.getItem("userId");

  const handleSearch = async () => {
    try {
      const res = await api.get("/products/search", {
        params: { keyword, pageNo: page, pageSize: 8 },
      });
      const data = res.data.data;
      setProducts(data.content);
      setPageInfo(data.page);
    } catch (err) {
      console.log(err);
    }
  };

  const fetchCart = async () => {
    try {
      const res = await api.get(`/carts/${userId}`);
      const cart = res.data.data;
      if (cart && cart.items) {
        setCartItems(cart.items.map((i) => i.product.productId));
      }
    } catch (err) {
      console.log("Lỗi tải giỏ hàng:", err);
    }
  };

  useEffect(() => {
    handleSearch();
  }, [page]);

  useEffect(() => {
    fetchCart();
  }, []);

  const handleAddToCart = async (productId) => {
    if (cartItems.includes(productId)) {
      toast("Sản phẩm này đã có trong giỏ hàng!");
      return;
    }

    try {
      await api.put(`/carts/${userId}`, {
        items: [{ productId, quantity: 1 }],
      });
      toast.success("Thêm giỏ hàng thành công ✅");
      setCartItems((prev) => [...prev, productId]);
    } catch (err) {
      toast.error("Lỗi khi thêm sản phẩm vào giỏ hàng!");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#e0f7fa] to-[#f1f8e9] flex">
      <Sidebar />

      <div className="flex-1 p-8 mt-6 relative">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-extrabold text-teal-600 tracking-wide drop-shadow-sm">
            TungWatch Store
          </h1>

          <div className="relative">
            <button
              onClick={() => setOpenMenu(!openMenu)}
              className="bg-gradient-to-r from-teal-400 to-teal-500 hover:from-teal-500 hover:to-teal-600 text-white font-semibold px-5 py-2.5 rounded-lg shadow-md transition"
            >
              👤 Tài khoản
            </button>

            {openMenu && (
              <div className="absolute right-0 mt-3 w-52 bg-white border border-gray-100 rounded-2xl shadow-lg backdrop-blur-md z-50">
                <button
                  onClick={() => {
                    setOpenMenu(false);
                    navigate("/userInfor");
                  }}
                  className="block w-full text-left px-5 py-3 hover:bg-gray-50 text-gray-700 rounded-t-2xl"
                >
                  Thông tin cá nhân
                </button>
                <button
                  onClick={() => {
                    localStorage.clear();
                    navigate("/");
                  }}
                  className="block w-full text-left px-5 py-3 text-red-500 hover:bg-gray-50 rounded-b-2xl"
                >
                  Đăng xuất
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="flex justify-center mb-8">
          <input
            type="text"
            placeholder="🔍 Nhập tên sản phẩm..."
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            className="w-1/2 bg-white/80 backdrop-blur-md border border-gray-300 px-4 py-3 rounded-l-xl outline-none focus:ring-2 focus:ring-teal-400 shadow-sm"
          />
          <button
            onClick={() => {
              setPage(0);
              handleSearch();
            }}
            className="bg-gradient-to-r from-teal-400 to-teal-500 hover:from-teal-500 hover:to-teal-600 text-white font-semibold px-5 py-3 rounded-r-xl shadow-md transition"
          >
            Tìm kiếm
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {products.map((p) => (
            <div
              key={p.productId}
              className="bg-white/90 backdrop-blur-md border border-gray-100 rounded-2xl shadow-lg hover:shadow-xl transition transform hover:-translate-y-1 p-5"
            >
              <img
                src={`/images/${p.imageUrl}`}
                alt={p.name}
                className="w-full h-56 object-cover rounded-xl mb-4"
              />
              <h2 className="text-lg font-semibold text-gray-800 truncate">
                {p.name}
              </h2>
              <p className="text-gray-600 text-sm line-clamp-2 mb-2">
                {p.description}
              </p>
              <p className="text-teal-600 font-bold text-lg">
                {p.price.toLocaleString()} ₫
              </p>
              <p className="text-sm text-gray-500 mb-3">Tồn kho: {p.stock}</p>

              <button
                onClick={() => handleAddToCart(p.productId)}
                disabled={cartItems.includes(p.productId)}
                className={`w-full py-2.5 rounded-lg font-semibold text-white transition-all shadow-md ${
                  cartItems.includes(p.productId)
                    ? "bg-gray-400 cursor-not-allowed"
                    : "bg-gradient-to-r from-emerald-400 to-emerald-500 hover:from-emerald-500 hover:to-emerald-600"
                }`}
              >
                {cartItems.includes(p.productId)
                  ? "✔ Đã có trong giỏ"
                  : "🛒 Thêm vào giỏ hàng"}
              </button>
            </div>
          ))}
        </div>

        <div className="flex justify-center mt-10 gap-4 items-center">
          <button
            disabled={page === 0}
            onClick={() => setPage(page - 1)}
            className="bg-white border border-gray-300 hover:bg-teal-50 px-4 py-2 rounded-xl shadow-sm disabled:opacity-50 transition"
          >
            ⬅ Trang trước
          </button>

          <span className="text-gray-700 font-medium">
            Trang <span className="text-teal-600">{page + 1}</span> /{" "}
            {pageInfo.totalPages}
          </span>

          <button
            disabled={page + 1 === pageInfo.totalPages}
            onClick={() => setPage(page + 1)}
            className="bg-white border border-gray-300 hover:bg-teal-50 px-4 py-2 rounded-xl shadow-sm disabled:opacity-50 transition"
          >
            Trang sau ➡
          </button>
        </div>
      </div>
    </div>
  );
}

export default HomePage;
