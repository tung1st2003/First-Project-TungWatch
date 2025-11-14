import { useEffect, useState } from "react";
import api from "../Api/Api";
import Sidebar from "../components/Sidebar";
import { toast } from "react-toastify";

const UsersManage = () => {
  const [users, setUsers] = useState([]);
  const [searchName, setSearchName] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [pageNo, setPageNo] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const fetchUsers = async () => {
    try {
      const res = await api.get("/users/search", {
        params: { keyword: searchName, pageNo, pageSize: 10 },
      });
      const data = res.data.data;
      setUsers(data.content || []);
      setTotalPages(data.totalPages || 1);
    } catch (err) {
      console.error(err);
      toast.error("Không thể tải danh sách người dùng!");
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [searchName, pageNo]);

  const handleDelete = async (userId) => {
    if (!window.confirm("Bạn chắc chắn muốn xóa người dùng này?")) return;
    try {
      await api.delete(`/carts/${userId}/clear`);
      await api.delete(`/users/${userId}`);
      toast.success("Xóa thành công!");
      fetchUsers();
    } catch {
      toast.error("Xóa thất bại!");
    }
  };

  const filteredUsers = users.filter(
    (user) => !roleFilter || user.role === roleFilter
  );

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-gradient-to-br from-[#e0f7fa] to-[#f1f8e9] text-gray-900">
      <Sidebar />

      <div className="flex-1 relative p-6 md:p-10">
        <h1 className="text-3xl font-extrabold text-center mb-8 bg-gradient-to-r from-teal-400 to-green-500 bg-clip-text text-transparent">
          Quản lý người dùng
        </h1>

        <div className="flex justify-center mb-6">
          <input
            type="text"
            placeholder="🔍 Nhập tên người dùng cần tìm..."
            value={searchName}
            onChange={(e) => {
              setSearchName(e.target.value);
              setPageNo(0);
            }}
            className="w-full sm:w-2/3 md:w-1/2 bg-white/80 backdrop-blur-md border border-teal-200 
              rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-teal-400 
              placeholder-gray-400 shadow-md transition-all"
          />
        </div>

        <div className="overflow-x-auto bg-white/80 backdrop-blur-md shadow-xl rounded-2xl border border-gray-200">
          <table className="min-w-full text-sm">
            <thead className="bg-gradient-to-r from-teal-400 to-green-400 text-white">
              <tr>
                <th className="py-3 px-4 text-left">Username</th>
                <th className="py-3 px-4 text-left hidden sm:table-cell">
                  Email
                </th>
                <th className="py-3 px-4 text-left hidden md:table-cell">
                  Phone
                </th>
                <th className="py-3 px-4 text-left hidden lg:table-cell">
                  Address
                </th>
                <th className="py-3 px-4 text-left">
                  <select
                    value={roleFilter}
                    onChange={(e) => setRoleFilter(e.target.value)}
                    className="p-1 text-xs sm:text-sm rounded-md bg-white/20 text-gray-600 border  focus:outline-none"
                  >
                    <option value="">Tất cả</option>
                    <option value="ADMIN">ADMIN</option>
                    <option value="USER">USER</option>
                  </select>
                </th>
                <th className="py-3 px-4 text-center">Thao tác</th>
              </tr>
            </thead>

            <tbody>
              {filteredUsers.length > 0 ? (
                filteredUsers.map((user, index) => (
                  <tr
                    key={user.userId}
                    className={`border-b border-gray-100 transition-all hover:bg-teal-50 ${
                      index % 2 === 0 ? "bg-white/70" : "bg-white/90"
                    }`}
                  >
                    <td className="px-4 py-3 font-medium">{user.username}</td>
                    <td className="px-4 py-3 hidden sm:table-cell">
                      {user.email}
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell">
                      {user.phone}
                    </td>
                    <td className="px-4 py-3 hidden lg:table-cell truncate max-w-xs">
                      {user.address}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold shadow-sm ${
                          user.role === "ADMIN"
                            ? "bg-red-100 text-red-600"
                            : "bg-green-100 text-green-600"
                        }`}
                      >
                        {user.role}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <button
                        onClick={() => handleDelete(user.userId)}
                        className="px-3 py-1 bg-gradient-to-r from-red-400 to-red-600 
                          text-white rounded-lg shadow-sm hover:opacity-90 transition"
                      >
                        Xóa
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan="7"
                    className="text-center text-gray-500 py-5 italic"
                  >
                    Không có người dùng nào.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex justify-center items-center gap-4 py-6 flex-wrap">
          <button
            disabled={pageNo === 0}
            onClick={() => setPageNo((prev) => prev - 1)}
            className="px-4 py-2 bg-white/70 hover:bg-white/90 border border-teal-300 
              rounded-lg shadow-sm disabled:opacity-50 transition-all"
          >
            ⬅ Trang trước
          </button>
          <span className="text-gray-700 font-semibold">
            Trang {pageNo + 1} / {totalPages}
          </span>
          <button
            disabled={pageNo + 1 >= totalPages}
            onClick={() => setPageNo((prev) => prev + 1)}
            className="px-4 py-2 bg-white/70 hover:bg-white/90 border border-teal-300 
              rounded-lg shadow-sm disabled:opacity-50 transition-all"
          >
            Trang sau ➡
          </button>
        </div>
      </div>
    </div>
  );
};

export default UsersManage;
