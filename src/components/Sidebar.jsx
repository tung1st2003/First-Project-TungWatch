import { Link, useLocation } from "react-router-dom";
import { useState } from "react";

function Sidebar() {
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const role = localStorage.getItem("role");

  const menuItems = [
    { name: "Trang chủ", path: "/homePage", icon: "images/home-page.png" },
    {
      name: "Giỏ hàng",
      path: "/cartPage",
      icon: "images/sidebar-logo-cart.png",
    },
    {
      name: "Đơn hàng của tôi",
      path: "/ordersUser",
      icon: "images/sidebar-logo-orderUser.png",
    },
  ];

  const adminItems = [
    {
      name: "Bảng điều khiển",
      path: "/dashboard",
      icon: "images/dashboard-logo-dashboard.png",
    },
    {
      name: "Quản lý sản phẩm",
      path: "/productsManage",
      icon: "images/dashboard-logo-product.png",
    },
    {
      name: "Quản lý người dùng",
      path: "/usersManage",
      icon: "images/dashboard-logo-users.png",
    },
    {
      name: "Quản lý đơn hàng",
      path: "/orderManage",
      icon: "images/sidebar-logo-orderManage.png",
    },
  ];

  const visibleMenu =
    role === "ADMIN" ? [...adminItems, ...menuItems] : menuItems;

  return (
    <>
      {!open && (
        <button
          className="md:hidden fixed top-4 left-4 z-50 bg-white/80 backdrop-blur-md border p-2 rounded-lg shadow-md hover:bg-white"
          onClick={() => setOpen(true)}
        >
          ☰
        </button>
      )}

      <div
        className={`fixed md:static top-0 left-0 min-h-screen w-64 
          bg-gradient-to-b from-[#e0f7fa]/90 to-[#f1f8e9]/80 
          backdrop-blur-lg border-r border-gray-200 p-5 flex flex-col 
          transition-transform duration-300 shadow-xl
          ${open ? "translate-x-0" : "-translate-x-full md:translate-x-0"}
          z-40`}
      >
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center">
            <img
              src="images/logo-thanhtung.png"
              alt="Logo"
              className="w-12 h-12 object-contain rounded-full mr-2"
            />
            <h2 className="text-2xl font-extrabold bg-gradient-to-r from-teal-400 to-green-500 bg-clip-text text-transparent">
              TungWatch
            </h2>
          </div>

          <button
            className="md:hidden text-2xl text-gray-500 hover:text-teal-500"
            onClick={() => setOpen(false)}
          >
            ×
          </button>
        </div>

        <nav className="flex flex-col space-y-2">
          {visibleMenu.map((item) => {
            const active = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setOpen(false)}
                className={`flex items-center p-3 rounded-xl font-medium transition-all duration-200
                  ${
                    active
                      ? "bg-teal-100/80 text-teal-600 shadow-inner border border-teal-200"
                      : "hover:bg-white/60 hover:shadow-sm text-gray-700"
                  }`}
              >
                <img
                  src={item.icon}
                  alt={item.name}
                  className="w-6 h-6 mr-3 opacity-80"
                />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {open && (
        <div
          className="fixed inset-0 bg-black bg-opacity-30 md:hidden z-30"
          onClick={() => setOpen(false)}
        ></div>
      )}
    </>
  );
}

export default Sidebar;
