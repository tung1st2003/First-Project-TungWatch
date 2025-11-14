import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import api from "../Api/Api";
import { toast } from "react-toastify";

function ProductsManage() {
  const [products, setProducts] = useState([]);
  const [page, setPage] = useState(0);
  const [pageInfo, setPageInfo] = useState({ totalPages: 1 });
  const [editingProduct, setEditingProduct] = useState(null);
  const [addingProduct, setAddingProduct] = useState(false);
  const [searchKeyword, setSearchKeyword] = useState("");
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: 0,
    imageUrl: "",
    stock: 0,
  });

  const fetchProducts = async (keyword = "", pageNo = page) => {
    try {
      const res = await api.get("/products/search", {
        params: { keyword, pageNo, pageSize: 10 },
      });
      const data = res.data.data;
      setProducts(data.content || []);
      setPageInfo(data.page || { totalPages: 1 });
    } catch (err) {
      console.error(err);
      toast.error("Không thể tải danh sách sản phẩm!");
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [page, searchKeyword]);

  const handleDelete = async (productId) => {
    if (!window.confirm("Bạn chắc chắn muốn xóa sản phẩm này?")) return;
    try {
      await api.delete(`/products/${productId}`);
      toast.success("Xóa sản phẩm thành công!");
      fetchProducts();
    } catch (err) {
      console.error(err);
      toast.error("Xóa sản phẩm thất bại!");
    }
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === "price" || name === "stock" ? Number(value) : value,
    }));
  };

  const handleSearchChange = (e) => {
    setSearchKeyword(e.target.value);
    setPage(0);
  };

  const handleSave = async () => {
    try {
      if (editingProduct) {
        await api.post(
          `/products/update/${editingProduct.productId}`,
          formData
        );
        toast.success("Cập nhật sản phẩm thành công!");
      } else if (addingProduct) {
        await api.post("/products", formData);
        toast.success("Thêm sản phẩm thành công!");
      }
      setEditingProduct(null);
      setAddingProduct(false);
      fetchProducts();
    } catch (err) {
      console.error(err);
      toast.error("Lưu sản phẩm thất bại!");
    }
  };

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-gradient-to-br from-[#e0f7fa] to-[#f1f8e9] text-gray-900">
      <Sidebar />

      <div className="flex-1 p-6 md:p-10">
        <h1 className="text-3xl font-extrabold text-center mb-8 bg-gradient-to-r from-teal-400 to-green-500 bg-clip-text text-transparent">
          Quản lý sản phẩm
        </h1>

        <div className="flex justify-center mb-6 gap-4 flex-wrap">
          <input
            type="text"
            placeholder="🔍 Tìm kiếm sản phẩm..."
            value={searchKeyword}
            onChange={handleSearchChange}
            className="w-full sm:w-2/3 md:w-1/2 bg-white/80 backdrop-blur-md border border-teal-200 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-teal-400 placeholder-gray-400 shadow-md transition-all"
          />
          <button
            onClick={() => setAddingProduct(true)}
            className="px-5 py-2 bg-gradient-to-r from-teal-400 to-green-400 text-white rounded-xl shadow-md hover:opacity-90 transition"
          >
            + Thêm sản phẩm
          </button>
        </div>

        {/* Bảng sản phẩm */}
        <div className="overflow-x-auto bg-white/80 backdrop-blur-md shadow-xl rounded-2xl border border-gray-200">
          <table className="min-w-full text-sm">
            <thead className="bg-gradient-to-r from-teal-400 to-green-400 text-white">
              <tr>
                <th className="py-3 px-4 text-left">Tên sản phẩm</th>
                <th className="py-3 px-4 text-left hidden lg:table-cell">
                  Mô tả
                </th>
                <th className="py-3 px-4 text-left">Giá</th>
                <th className="py-3 px-4 text-left hidden md:table-cell">
                  Tồn kho
                </th>
                <th className="py-3 px-4 text-center hidden md:table-cell">
                  Ảnh
                </th>
                <th className="py-3 px-4 text-center">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {products.length > 0 ? (
                products.map((p, index) => (
                  <tr
                    key={p.productId}
                    className={`border-b border-gray-100 hover:bg-teal-50 transition-all ${
                      index % 2 === 0 ? "bg-white/70" : "bg-white/90"
                    }`}
                  >
                    <td className="px-4 py-3 font-medium align-middle">
                      {p.name}
                    </td>
                    <td className="px-4 py-3 hidden lg:table-cell truncate max-w-xs align-middle">
                      {p.description}
                    </td>
                    <td className="px-4 py-3 text-teal-700 font-semibold align-middle">
                      {p.price.toLocaleString()} ₫
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell align-middle">
                      {p.stock}
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell text-center align-middle">
                      <div className="flex justify-center items-center">
                        <img
                          src={`/images/${p.imageUrl}`}
                          alt={p.name}
                          className="w-16 h-16 object-cover rounded-lg border border-gray-200 shadow-sm"
                        />
                      </div>
                    </td>
                    <td className="px-4 py-3 text-center align-middle">
                      <div className="flex justify-center items-center gap-2">
                        <button
                          onClick={() => {
                            setEditingProduct(p);
                            setFormData({
                              name: p.name,
                              description: p.description,
                              price: p.price,
                              imageUrl: p.imageUrl,
                              stock: p.stock,
                            });
                            setAddingProduct(false);
                          }}
                          className="px-3 py-1 bg-yellow-400 text-white rounded-md hover:bg-yellow-500 transition"
                        >
                          Sửa
                        </button>
                        <button
                          onClick={() => handleDelete(p.productId)}
                          className="px-3 py-1 bg-red-500 text-white rounded-md hover:bg-red-600 transition"
                        >
                          Xóa
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan="6"
                    className="text-center text-gray-500 py-5 italic"
                  >
                    Không có sản phẩm nào.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Phân trang */}
        <div className="flex justify-center items-center gap-4 py-6 flex-wrap">
          <button
            disabled={page === 0}
            onClick={() => setPage((prev) => prev - 1)}
            className="px-4 py-2 bg-white/70 hover:bg-white/90 border border-teal-300 rounded-lg shadow-sm disabled:opacity-50 transition-all"
          >
            ⬅ Trang trước
          </button>
          <span className="text-gray-700 font-semibold">
            Trang {page + 1} / {pageInfo.totalPages}
          </span>
          <button
            disabled={page + 1 >= pageInfo.totalPages}
            onClick={() => setPage((prev) => prev + 1)}
            className="px-4 py-2 bg-white/70 hover:bg-white/90 border border-teal-300 rounded-lg shadow-sm disabled:opacity-50 transition-all"
          >
            Trang sau ➡
          </button>
        </div>

        {/* Form thêm / sửa */}
        {(editingProduct || addingProduct) && (
          <div className="bg-white/90 backdrop-blur-md rounded-2xl shadow-xl p-6 mt-6 border border-gray-200 max-w-3xl mx-auto">
            <h2 className="text-xl font-bold text-teal-600 mb-4 text-center">
              {addingProduct ? "Thêm sản phẩm" : "Chỉnh sửa sản phẩm"}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {["name", "description", "price", "stock", "imageUrl"].map(
                (key) => (
                  <div key={key}>
                    <label className="block text-sm font-medium mb-1 text-gray-700 capitalize">
                      {key}
                    </label>
                    <input
                      type={
                        key === "price" || key === "stock" ? "number" : "text"
                      }
                      name={key}
                      value={formData[key]}
                      onChange={handleFormChange}
                      className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-300 outline-none"
                    />
                  </div>
                )
              )}
            </div>
            {formData.imageUrl && (
              <div className="text-center mt-4">
                <img
                  src={`/images/${formData.imageUrl}`}
                  alt="Preview"
                  className="w-24 h-24 object-cover rounded-lg border border-gray-200 shadow-sm mx-auto"
                />
              </div>
            )}
            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => {
                  setAddingProduct(false);
                  setEditingProduct(null);
                }}
                className="px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300 transition"
              >
                Hủy
              </button>
              <button
                onClick={handleSave}
                className="px-4 py-2 bg-gradient-to-r from-teal-400 to-green-400 text-white rounded-lg hover:opacity-90 transition"
              >
                Lưu
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default ProductsManage;
