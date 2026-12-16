import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Package,
  PackageCheck,
  AlertTriangle,
  XCircle,
  Boxes,
  Clock,
  Truck,
  Wallet,
  TrendingUp,
  Eye,
} from "lucide-react";

import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

import { dashboardAPI } from "../api";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.06, delayChildren: 0.05 },
  },
};

const itemVariants = {
  hidden: { y: 18, opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
    transition: { duration: 0.45, ease: "easeOut" },
  },
};

const PIE_COLORS = [
  "#dc2626",
  "#10b981",
  "#1e5fa5",
  "#8b5cf6",
  "#f97316",
  "#0891b2",
  "#d97706",
];

const StatCard = ({
  icon: Icon,
  label,
  value,
  delay = 0,
  border = "border-blue-500",
}) => (
  <motion.div
    variants={itemVariants}
    whileHover={{
      y: -3,
      boxShadow: "0 12px 24px -8px rgba(10, 37, 64, 0.12)",
    }}
    transition={{ delay }}
    className="relative bg-white rounded-xl border border-slate-200/80 p-4 shadow-[0_1px_4px_rgba(10,37,64,0.04)] overflow-hidden group"
  >
    <div
      className={`absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b ${border
        .replace("border-", "from-")
        .replace("500", "400")} to-transparent`}
    />

    <div className="flex items-start justify-between">
      <div>
        <p className="text-[11px] font-semibold text-slate-500 tracking-wide uppercase">
          {label}
        </p>

        <motion.p
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: delay + 0.2, duration: 0.5 }}
          className="mt-1.5 text-[22px] font-extrabold text-[#1e5fa5] tracking-tight leading-none"
        >
          {typeof value === "number" ? value.toLocaleString("en-IN") : value}
        </motion.p>
      </div>

      <motion.div
        whileHover={{ scale: 1.08, rotate: 5 }}
        whileTap={{ scale: 0.95 }}
        className="w-9 h-9 rounded-lg bg-slate-50 border border-slate-200/70 flex items-center justify-center text-slate-500 group-hover:text-[#1e5fa5] transition-all duration-300"
      >
        <Icon size={16} strokeWidth={2} />
      </motion.div>
    </div>
  </motion.div>
);

const formatCurrency = (value) =>
  `₹${Number(value || 0).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  })}`;

export default function Dashboard() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [chartData, setChartData] = useState([]);
  const [monthlyData, setMonthlyData] = useState([]);
  const [lowStock, setLowStock] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError("");

      const [statsResponse, analyticsResponse] = await Promise.all([
        dashboardAPI.getStats(),
        dashboardAPI.getDashboardAnalytics(),
      ]);

      const statsData = statsResponse.data;
      const analyticsData = analyticsResponse.data;

      if (!statsData?.success) {
        throw new Error(
          statsData?.message || "Unable to load dashboard statistics."
        );
      }

      if (!analyticsData?.success) {
        throw new Error(
          analyticsData?.message || "Unable to load dashboard analytics."
        );
      }

      setStats(statsData.stats || {});

      // Product distribution: actual product counts grouped by category.
      const categories = analyticsData.stockByCategory || [];
      const totalCategoryProducts = categories.reduce(
        (total, item) => total + Number(item.productCount || 0),
        0
      );

      setChartData(
        categories.map((item) => ({
          name: item._id || "Uncategorized",
          count: Number(item.productCount || 0),
          value:
            totalCategoryProducts > 0
              ? Number(
                  (
                    (Number(item.productCount || 0) /
                      totalCategoryProducts) *
                    100
                  ).toFixed(1)
                )
              : 0,
        }))
      );

      // Monthly net stock movement from StockHistory.
      setMonthlyData(analyticsData.monthlyInventoryGrowth || []);

      // Low-stock products from the database.
      setLowStock(
        (analyticsData.lowStockProducts || []).map((product) => {
          const stock = Number(product.currentStock || 0);
          const reorderLevel = Number(product.reorderLevel || 0);

          return {
            id: product._id,
            name: product.name || "Unnamed Product",
            category: product.category || "Uncategorized",
            stock,
            reorderLevel,
            status:
              stock <= 0 || stock <= reorderLevel * 0.5
                ? "Critical"
                : "Low",
          };
        })
      );
    } catch (err) {
      console.error("Failed to fetch dashboard data:", err);

      setError(
        err.response?.data?.message ||
          err.message ||
          "Failed to load dashboard data."
      );
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full py-32">
        <div className="animate-spin rounded-full h-10 w-10 border-4 border-[#1e5fa5] border-t-transparent" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-xl border border-red-200 p-6">
        <div className="flex items-center gap-2 text-red-600 font-bold">
          <AlertTriangle size={18} />
          Dashboard data could not be loaded
        </div>

        <p className="text-sm text-slate-600 mt-2">{error}</p>

        <button
          onClick={fetchDashboardData}
          className="mt-4 px-4 py-2 rounded-lg bg-[#1e5fa5] text-white text-sm font-semibold"
        >
          Retry
        </button>
      </div>
    );
  }

  const totalProducts = Number(stats?.totalProducts || 0);
  const totalStock = chartData.reduce(
    (total, item) => total + item.count,
    0
  );

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-4"
    >
      {/* Stat Cards Row 1 */}
      <motion.div
        variants={itemVariants}
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
      >
        <StatCard
          icon={Package}
          label="Total Products"
          value={stats?.totalProducts || 0}
          delay={0}
        />

        <StatCard
          icon={PackageCheck}
          label="Total Customers"
          value={stats?.totalCustomers || 0}
          delay={0.05}
        />

        <StatCard
          icon={AlertTriangle}
          label="Low Stock Items"
          value={stats?.lowStockProducts || 0}
          delay={0.1}
        />

        <StatCard
          icon={XCircle}
          label="Out of Stock Items"
          value={stats?.outOfStock || 0}
          delay={0.15}
        />
      </motion.div>

      {/* Stat Cards Row 2 */}
      <motion.div
        variants={itemVariants}
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
      >
        <StatCard
          icon={Boxes}
          label="Total Suppliers"
          value={stats?.totalSuppliers || 0}
          delay={0.2}
        />

        <StatCard
          icon={Clock}
          label="Average Order Value"
          value={formatCurrency(stats?.avgOrderValue)}
          delay={0.25}
        />

        <StatCard
          icon={Truck}
          label="Total Orders"
          value={stats?.totalOrders || 0}
          delay={0.3}
        />

        <StatCard
          icon={Wallet}
          label="Revenue"
          value={formatCurrency(stats?.revenue)}
          delay={0.35}
        />
      </motion.div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        {/* Product Distribution */}
        <motion.div
          variants={itemVariants}
          className="lg:col-span-2 bg-white rounded-xl border border-slate-200/80 p-4 shadow-[0_1px_4px_rgba(10,37,64,0.04)] overflow-hidden"
        >
          <div className="mb-3">
            <h3 className="text-[14px] font-extrabold text-slate-900 tracking-tight">
              Product Distribution
            </h3>

            <p className="text-[11px] text-slate-500 font-semibold mt-0.5">
              Products grouped by database category
            </p>
          </div>

          {chartData.length === 0 ? (
            <div className="h-[210px] flex items-center justify-center text-sm text-slate-400">
              No product category data available.
            </div>
          ) : (
            <>
              <div className="flex justify-center">
                <div className="relative w-[160px] h-[160px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={chartData}
                        cx="50%"
                        cy="50%"
                        innerRadius={45}
                        outerRadius={72}
                        paddingAngle={3}
                        dataKey="count"
                        nameKey="name"
                        stroke="none"
                      >
                        {chartData.map((item, index) => (
                          <Cell
                            key={item.name}
                            fill={PIE_COLORS[index % PIE_COLORS.length]}
                          />
                        ))}
                      </Pie>

                      <Tooltip
                        formatter={(value, name) => [
                          `${Number(value).toLocaleString("en-IN")} products`,
                          name,
                        ]}
                      />
                    </PieChart>
                  </ResponsiveContainer>

                  <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                    <span className="text-[10px] font-semibold text-slate-500">
                      Total
                    </span>

                    <span className="text-[18px] font-extrabold text-slate-900 tracking-tight">
                      {totalStock.toLocaleString("en-IN")}
                    </span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 mt-3">
                {chartData.map((item, index) => (
                  <div
                    key={item.name}
                    className="flex items-center justify-between gap-1 min-w-0 px-1 py-1"
                  >
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span
                        className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                        style={{
                          backgroundColor:
                            PIE_COLORS[index % PIE_COLORS.length],
                        }}
                      />

                      <span className="text-[11px] font-semibold text-slate-600 truncate">
                        {item.name}
                      </span>
                    </div>

                    <span className="text-[11px] font-extrabold text-slate-900 flex-shrink-0">
                      {item.value}%
                    </span>
                  </div>
                ))}
              </div>
            </>
          )}
        </motion.div>

        {/* Monthly Inventory Growth */}
        <motion.div
          variants={itemVariants}
          className="lg:col-span-3 bg-white rounded-xl border border-slate-200/80 p-4 shadow-[0_1px_4px_rgba(10,37,64,0.04)]"
        >
          <div className="mb-3">
            <h3 className="text-[14px] font-extrabold text-slate-900 tracking-tight">
              Monthly Inventory Growth
            </h3>

            <p className="text-[11px] text-slate-500 font-semibold mt-0.5">
              Net stock change recorded each month
            </p>
          </div>

          <div className="mb-2 flex items-center gap-2">
            <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wide">
              Total products
            </span>

            <span className="text-[13px] font-extrabold text-slate-900">
              {totalProducts.toLocaleString("en-IN")}
            </span>
          </div>

          <div className="h-[180px]">
            {monthlyData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-sm text-slate-400">
                No stock history available for this year.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={monthlyData}
                  margin={{ top: 5, right: 5, left: -20, bottom: 0 }}
                >
                  <defs>
                    <linearGradient
                      id="growthGrad"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="5%"
                        stopColor="#8b5cf6"
                        stopOpacity={0.55}
                      />
                      <stop
                        offset="95%"
                        stopColor="#a78bfa"
                        stopOpacity={0.08}
                      />
                    </linearGradient>
                  </defs>

                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#e2e8f0"
                    vertical={false}
                  />

                  <XAxis
                    dataKey="month"
                    tick={{
                      fontSize: 10,
                      fill: "#64748b",
                      fontWeight: 600,
                    }}
                    axisLine={false}
                    tickLine={false}
                  />

                  <YAxis
                    tick={{
                      fontSize: 10,
                      fill: "#64748b",
                      fontWeight: 600,
                    }}
                    axisLine={false}
                    tickLine={false}
                  />

                  <Tooltip
                    contentStyle={{
                      borderRadius: 8,
                      border: "1px solid #e2e8f0",
                      fontSize: 11,
                      fontWeight: 600,
                    }}
                    formatter={(value) => [
                      `${Number(value).toLocaleString("en-IN")} units`,
                      "Net stock change",
                    ]}
                  />

                  <Area
                    type="monotone"
                    dataKey="value"
                    stroke="#8b5cf6"
                    strokeWidth={2}
                    fill="url(#growthGrad)"
                    dot={{
                      r: 3,
                      fill: "#ffffff",
                      stroke: "#8b5cf6",
                      strokeWidth: 2,
                    }}
                    activeDot={{
                      r: 5,
                      fill: "#ffffff",
                      stroke: "#8b5cf6",
                      strokeWidth: 2.5,
                    }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </motion.div>
      </div>

      {/* Low Stock Alerts */}
      <motion.div
        variants={itemVariants}
        className="bg-white rounded-xl border border-slate-200/80 shadow-[0_1px_4px_rgba(10,37,64,0.04)] overflow-hidden"
      >
        <div className="px-4 pt-4 pb-3 flex items-center justify-between">
          <h3 className="text-[14px] font-extrabold text-slate-900 tracking-tight">
            Low Stock Alerts
          </h3>

          <span className="text-[11px] font-semibold text-slate-500">
            {lowStock.length} products
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-slate-50/70 border-y border-slate-200/70">
                <th className="px-4 py-2 text-left text-[10px] font-bold text-slate-600 uppercase tracking-wider">
                  Product Name
                </th>

                <th className="px-4 py-2 text-left text-[10px] font-bold text-slate-600 uppercase tracking-wider">
                  Category
                </th>

                <th className="px-4 py-2 text-left text-[10px] font-bold text-slate-600 uppercase tracking-wider">
                  Current Stock
                </th>

                <th className="px-4 py-2 text-left text-[10px] font-bold text-slate-600 uppercase tracking-wider">
                  Reorder Level
                </th>

                <th className="px-4 py-2 text-left text-[10px] font-bold text-slate-600 uppercase tracking-wider">
                  Status
                </th>
              </tr>
            </thead>

            <tbody>
              {lowStock.length === 0 ? (
                <tr>
                  <td
                    colSpan="5"
                    className="px-4 py-8 text-center text-sm text-slate-400"
                  >
                    No low-stock products found.
                  </td>
                </tr>
              ) : (
                lowStock.map((row, index) => {
                  const critical = row.status === "Critical";

                  return (
                    <motion.tr
                      key={row.id || `${row.name}-${index}`}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        delay: 0.1 + index * 0.04,
                        duration: 0.3,
                      }}
                      whileHover={{
                        backgroundColor: "rgba(30, 95, 165, 0.03)",
                      }}
                      className="border-b border-slate-100 last:border-b-0"
                    >
                      <td className="px-4 py-2.5">
                        <span className="text-[12px] font-bold text-slate-800">
                          {row.name}
                        </span>
                      </td>

                      <td className="px-4 py-2.5">
                        <span className="text-[12px] font-semibold text-slate-600">
                          {row.category}
                        </span>
                      </td>

                      <td className="px-4 py-2.5">
                        <span
                          className={`text-[12px] font-extrabold ${
                            critical ? "text-red-600" : "text-slate-700"
                          }`}
                        >
                          {row.stock}
                        </span>
                      </td>

                      <td className="px-4 py-2.5">
                        <span className="text-[12px] font-semibold text-slate-600">
                          {row.reorderLevel}
                        </span>
                      </td>

                      <td className="px-4 py-2.5">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold border ${
                            critical
                              ? "bg-red-50 text-red-700 border-red-200"
                              : "bg-yellow-50 text-yellow-700 border-yellow-200"
                          }`}
                        >
                          <span
                            className={`w-2 h-2 rounded-full ${
                              critical ? "bg-red-500" : "bg-yellow-500"
                            }`}
                          />

                          {row.status}
                        </span>
                      </td>
                    </motion.tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </motion.div>
    </motion.div>
  );
}