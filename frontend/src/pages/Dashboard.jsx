import React, { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
const getCategoryGradient = (category) => {
  const grads = {
    Sedan: "from-blue-500/10 to-indigo-500/25",
    SUV: "from-emerald-500/10 to-teal-500/25",
    Coupe: "from-rose-500/10 to-pink-500/25",
    Hatchback: "from-violet-500/10 to-purple-500/25",
    Convertible: "from-amber-500/10 to-orange-500/25",
    Truck: "from-fuchsia-500/10 to-purple-500/25",
    Minivan: "from-cyan-500/10 to-blue-500/25",
  };
  return grads[category] || "from-slate-700/10 to-slate-600/25";
};

const Dashboard = () => {
  const { user, logout, isAdmin } = useAuth();
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Filter states
  const [search, setSearch] = useState("");
  const [make, setMake] = useState("");
  const [model, setModel] = useState("");
  const [category, setCategory] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  // Modal states
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isRestockOpen, setIsRestockOpen] = useState(false);
  const [selectedCar, setSelectedCar] = useState(null);

  // Form states
  const [vin, setVin] = useState("");
  const [carMake, setCarMake] = useState("");
  const [carModel, setCarModel] = useState("");
  const [year, setYear] = useState("");
  const [price, setPrice] = useState("");
  const [mileage, setMileage] = useState("");
  const [color, setColor] = useState("");
  const [carCategory, setCarCategory] = useState("Sedan");
  const [quantity, setQuantity] = useState(1);
  const [carStatus, setCarStatus] = useState("available");

  // Restock states
  const [restockQty, setRestockQty] = useState(1);

  // Toast state
  const [toast, setToast] = useState(null);

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 4000);
  };

  // Fetch cars from API
  const fetchCars = async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (make) params.make = make;
      if (model) params.model = model;
      if (category) params.category = category;
      if (maxPrice) params.max_price = parseFloat(maxPrice);
      if (statusFilter) params.status = statusFilter;

      const response = await api.get("/cars/", { params });
      setCars(response.data);
    } catch (err) {
      console.error(err);
      setError("Failed to fetch inventory records.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCars();
  }, [search, make, model, category, maxPrice, statusFilter]);

  const handleResetFilters = () => {
    setSearch("");
    setMake("");
    setModel("");
    setCategory("");
    setMaxPrice("");
    setStatusFilter("");
  };

  // Purchase vehicle
  const handlePurchase = async (carId) => {
    try {
      await api.post(`/cars/${carId}/purchase`);
      showToast("Purchase completed successfully!", "success");
      fetchCars();
    } catch (err) {
      showToast(err.response?.data?.detail || "Purchase failed.", "error");
    }
  };

  // Delete vehicle (Admin only)
  const handleDelete = async (carId) => {
    if (window.confirm("Are you sure you want to delete this vehicle?")) {
      try {
        await api.delete(`/cars/${carId}`);
        showToast("Vehicle record deleted successfully!", "success");
        fetchCars();
      } catch (err) {
        showToast(err.response?.data?.detail || "Deletion failed.", "error");
      }
    }
  };

  // Restock vehicle (Admin only)
  const handleRestock = async (e) => {
    e.preventDefault();
    try {
      await api.post(
        `/cars/${selectedCar.id}/restock?quantity=${parseInt(restockQty)}`
      );
      setIsRestockOpen(false);
      setSelectedCar(null);
      setRestockQty(1);
      showToast("Inventory stock updated successfully!", "success");
      fetchCars();
    } catch (err) {
      showToast(err.response?.data?.detail || "Restock failed.", "error");
    }
  };

  // Open Add/Edit form
  const openFormModal = (car = null) => {
    if (car) {
      setSelectedCar(car);
      setVin(car.vin);
      setCarMake(car.make);
      setCarModel(car.model);
      setYear(car.year.toString());
      setPrice(car.price.toString());
      setMileage(car.mileage.toString());
      setColor(car.color);
      setCarCategory(car.category);
      setQuantity(car.quantity);
      setCarStatus(car.status);
    } else {
      setSelectedCar(null);
      setVin("");
      setCarMake("");
      setCarModel("");
      setYear(new Date().getFullYear().toString());
      setPrice("");
      setMileage("");
      setColor("");
      setCarCategory("Sedan");
      setQuantity(1);
      setCarStatus("available");
    }
    setIsFormOpen(true);
  };

  // Submit Add/Edit form (Admin only)
  const handleFormSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      vin,
      make: carMake,
      model: carModel,
      year: parseInt(year),
      price: parseFloat(price),
      mileage: parseInt(mileage),
      color,
      category: carCategory,
      quantity: parseInt(quantity),
      status: carStatus,
    };

    try {
      if (selectedCar) {
        await api.put(`/cars/${selectedCar.id}`, payload);
        showToast("Vehicle details updated successfully!", "success");
      } else {
        await api.post("/cars/", payload);
        showToast("Vehicle registered successfully!", "success");
      }
      setIsFormOpen(false);
      setSelectedCar(null);
      fetchCars();
    } catch (err) {
      showToast(err.response?.data?.detail || "Failed to save record.", "error");
    }
  };

  // Calculate Metrics
  const totalVehicles = cars.reduce((sum, car) => sum + car.quantity, 0);
  const totalValue = cars.reduce(
    (sum, car) => sum + parseFloat(car.price) * car.quantity,
    0
  );
  const outOfStockCount = cars.filter((car) => car.quantity === 0).length;

  return (
    <div className="min-h-screen bg-[#070b13] text-slate-100 flex flex-col relative overflow-hidden font-sans">
      {/* Ambient background glow elements */}
      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-blue-600/10 rounded-full blur-[130px] pointer-events-none animate-float"></div>
      <div className="absolute bottom-[20%] right-[-10%] w-[600px] h-[600px] bg-indigo-600/10 rounded-full blur-[150px] pointer-events-none animate-float-delayed"></div>
      <div className="absolute top-[40%] left-[20%] w-[400px] h-[400px] bg-violet-600/5 rounded-full blur-[120px] pointer-events-none"></div>

      {/* Navbar */}
      <header className="glass-panel border-b border-slate-800/60 sticky top-0 z-40 px-6 py-4 flex items-center justify-between shadow-lg shadow-black/10">
        <div className="flex items-center gap-3">
          <div className="bg-gradient-to-tr from-blue-600 to-indigo-600 p-2 rounded-xl shadow-lg shadow-blue-500/20">
            <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </div>
          <div className="flex flex-col">
            <span className="text-xl font-black tracking-tight bg-gradient-to-r from-blue-400 via-indigo-400 to-violet-400 bg-clip-text text-transparent">
              Dealership OS
            </span>
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-[-2px]">
              INVENTORY ENGINE v1.0
            </span>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2.5 bg-slate-950/60 border border-slate-900 px-3.5 py-1.5 rounded-2xl">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-500 to-violet-500 flex items-center justify-center font-bold text-white shadow-md text-sm">
              {user?.full_name?.charAt(0) || "U"}
            </div>
            <div className="text-left hidden sm:block">
              <p className="text-xs font-bold text-slate-200">
                {user?.full_name}
              </p>
              <p className="text-[10px] text-indigo-400 font-bold uppercase tracking-wider">{user?.role}</p>
            </div>
          </div>
          <button
            onClick={logout}
            className="px-4 py-2 text-xs font-bold bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 hover:border-rose-500/40 rounded-xl transition cursor-pointer"
          >
            Sign Out
          </button>
        </div>
      </header>

      {/* Main Layout */}
      <main className="flex-1 p-6 md:p-8 max-w-7xl mx-auto w-full space-y-8 z-10">
        {/* Metrics Grid */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="glass-card p-6 rounded-3xl relative overflow-hidden group">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Stock</p>
            <p className="text-3xl font-black text-white mt-2 group-hover:text-indigo-400 transition-colors">
              {totalVehicles} <span className="text-xs font-medium text-slate-500">units</span>
            </p>
            <div className="absolute right-4 bottom-4 text-indigo-500/10 group-hover:text-indigo-500/20 group-hover:scale-110 transition duration-300">
              <svg className="w-16 h-16" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
              </svg>
            </div>
          </div>

          <div className="glass-card p-6 rounded-3xl relative overflow-hidden group">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Inventory Value</p>
            <p className="text-3xl font-black text-emerald-400 mt-2">
              ${totalValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
            <div className="absolute right-4 bottom-4 text-emerald-500/10 group-hover:text-emerald-500/20 group-hover:scale-110 transition duration-300">
              <svg className="w-16 h-16" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>

          <div className="glass-card p-6 rounded-3xl relative overflow-hidden group">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Out of Stock</p>
            <p className="text-3xl font-black text-rose-400 mt-2">
              {outOfStockCount} <span className="text-xs font-medium text-slate-500">models</span>
            </p>
            <div className="absolute right-4 bottom-4 text-rose-500/10 group-hover:text-rose-500/20 group-hover:scale-110 transition duration-300">
              <svg className="w-16 h-16" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
          </div>
        </section>

        {/* Action Panel */}
        <section className="flex flex-col sm:flex-row gap-4 items-center justify-between glass-panel p-6 rounded-3xl border border-slate-800/60 shadow-lg shadow-black/5">
          <div>
            <h2 className="text-lg font-black text-white">Vehicle Inventory</h2>
            <p className="text-xs text-slate-400">Monitor and update vehicle details, availability, and pricing.</p>
          </div>
          {isAdmin && (
            <button
              onClick={() => openFormModal()}
              className="w-full sm:w-auto px-5 py-2.5 bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white font-bold rounded-xl shadow-lg shadow-blue-500/10 hover:shadow-blue-500/20 transition transform active:scale-[0.97] duration-150 flex items-center justify-center gap-1.5 cursor-pointer text-sm"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4" />
              </svg>
              Add Vehicle
            </button>
          )}
        </section>

        {/* Filter Section */}
        <section className="glass-panel p-6 rounded-3xl border border-slate-800/60 space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-800/60">
            <svg className="w-4 h-4 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
            </svg>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-300">Filter Inventory</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1 ml-1">
                Global Search
              </label>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Make, Model, VIN, Color..."
                className="w-full px-3.5 py-2.5 bg-slate-950/60 border border-slate-800/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-slate-200 text-xs transition"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1 ml-1">
                Make
              </label>
              <input
                type="text"
                value={make}
                onChange={(e) => setMake(e.target.value)}
                placeholder="Toyota..."
                className="w-full px-3.5 py-2.5 bg-slate-950/60 border border-slate-800/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-slate-200 text-xs transition"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1 ml-1">
                Model
              </label>
              <input
                type="text"
                value={model}
                onChange={(e) => setModel(e.target.value)}
                placeholder="Camry..."
                className="w-full px-3.5 py-2.5 bg-slate-950/60 border border-slate-800/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-slate-200 text-xs transition"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1 ml-1">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-950/60 border border-slate-800/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-slate-200 text-xs transition"
              >
                <option value="">All Categories</option>
                <option value="Sedan">Sedan</option>
                <option value="SUV">SUV</option>
                <option value="Coupe">Coupe</option>
                <option value="Hatchback">Hatchback</option>
                <option value="Convertible">Convertible</option>
                <option value="Truck">Truck</option>
                <option value="Minivan">Minivan</option>
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1 ml-1">
                Max Price ($)
              </label>
              <input
                type="number"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                placeholder="50000"
                className="w-full px-3.5 py-2.5 bg-slate-950/60 border border-slate-800/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-slate-200 text-xs transition"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1 ml-1">
                Status
              </label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-950/60 border border-slate-800/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-slate-200 text-xs transition"
              >
                <option value="">All Statuses</option>
                <option value="available">Available</option>
                <option value="reserved">Reserved</option>
                <option value="sold">Sold</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end pt-2">
            <button
              onClick={handleResetFilters}
              className="px-4 py-2 text-xs font-bold text-slate-400 hover:text-slate-200 transition cursor-pointer flex items-center gap-1.5"
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
              Reset Filters
            </button>
          </div>
        </section>

        {/* Cars Grid */}
        <section>
          {loading ? (
            <div className="flex justify-center py-20">
              <div className="relative flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-500"></div>
                <div className="absolute w-6 h-6 rounded-full bg-indigo-500/10 animate-ping"></div>
              </div>
            </div>
          ) : cars.length === 0 ? (
            <div className="text-center py-20 px-4 glass-panel border border-slate-800/60 rounded-3xl flex flex-col items-center justify-center space-y-4">
              <div className="p-4 bg-slate-900/80 rounded-2xl border border-slate-800 shadow-xl">
                <svg className="w-12 h-12 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="m21 21-6-6m2-5a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z" />
                </svg>
              </div>
              <h3 className="text-xl font-black text-white">No Vehicles Found</h3>
              <p className="text-slate-400 text-sm max-w-sm">We couldn't find any vehicles matching your search criteria. Try modifying your filters or clear them to start over.</p>
              <button
                onClick={handleResetFilters}
                className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-sm shadow-lg shadow-indigo-500/10 hover:shadow-indigo-500/20 transition cursor-pointer"
              >
                Clear Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {cars.map((car) => {
                const isOutOfStock = car.quantity === 0;
                return (
                  <div
                    key={car.id}
                    className="glass-card rounded-3xl flex flex-col overflow-hidden border border-slate-800/50 group"
                  >
                    {/* Visual Card Header */}
                    <div className="h-44 bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 flex items-center justify-center relative overflow-hidden border-b border-slate-900">
                      {/* Interactive Abstract Mesh Background */}
                      <div className={`absolute inset-0 bg-gradient-to-tr ${getCategoryGradient(car.category)} opacity-30 group-hover:opacity-45 transition duration-300`}></div>
                      
                      {/* Styled glowing blur blob inside image frame */}
                      <div className="absolute w-28 h-28 bg-indigo-500/10 rounded-full blur-2xl group-hover:scale-125 transition duration-500"></div>

                      <svg
                        className="w-16 h-16 text-slate-700/60 group-hover:text-indigo-400/80 group-hover:scale-110 transition duration-300 z-10"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="1.25"
                          d="M8.25 18.75a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 0 1-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m3 0h1.125c.621 0 1.129-.504 1.09-1.124l-.847-9.566A2.25 2.25 0 0 0 18.75 6H5.25a2.25 2.25 0 0 0-2.236 2.06l-.848 9.566C2.126 18.246 2.634 18.75 3.256 18.75h.024m16.5 0h-6m-9 0V14.25m6-9h6M12 5.25v2.25m0-2.25v-1.5M9 5.25V4.5m6.75 4.5a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Zm-9 0a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Z"
                        />
                      </svg>
                      
                      {/* Floating Color Badge */}
                      <div className="absolute bottom-3 right-3 flex items-center gap-1.5 bg-slate-950/80 backdrop-blur-md px-2.5 py-1 rounded-xl text-[10px] font-bold text-slate-300 border border-slate-800">
                        <span
                          className="w-2.5 h-2.5 rounded-full border border-white/20 shadow-inner"
                          style={{ backgroundColor: car.color.toLowerCase() }}
                        ></span>
                        <span className="capitalize">{car.color}</span>
                      </div>
                    </div>

                    {/* Card Content */}
                    <div className="p-5 flex-1 space-y-4 flex flex-col justify-between">
                      <div className="space-y-3">
                        <div className="flex justify-between items-start gap-2">
                          <div className="min-w-0">
                            <span className="px-2 py-0.5 text-[10px] font-bold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded-md">
                              {car.category}
                            </span>
                            <h3 className="text-lg font-black text-white mt-1.5 truncate group-hover:text-indigo-400 transition-colors">
                              {car.make} {car.model}
                            </h3>
                            <p className="text-[10px] font-semibold text-slate-500 tracking-wider mt-0.5 uppercase">
                              VIN: {car.vin}
                            </p>
                          </div>

                          <span
                            className={`px-2.5 py-1 rounded-xl text-[10px] font-bold uppercase tracking-wider border ${
                              car.status === "available" && car.quantity > 0
                                ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                                : car.status === "reserved"
                                  ? "bg-amber-500/10 text-amber-400 border-amber-500/20"
                                  : "bg-rose-500/10 text-rose-400 border-rose-500/20"
                            }`}
                          >
                            {isOutOfStock ? "out of stock" : car.status}
                          </span>
                        </div>

                        {/* Details Grid */}
                        <div className="grid grid-cols-2 gap-2 text-xs bg-slate-950/40 p-3 rounded-2xl border border-slate-900">
                          <div>
                            <p className="text-slate-500 text-[10px] font-bold uppercase tracking-wider">Year</p>
                            <p className="font-semibold text-slate-300">{car.year}</p>
                          </div>
                          <div>
                            <p className="text-slate-500 text-[10px] font-bold uppercase tracking-wider">Color</p>
                            <p className="font-semibold text-slate-300 capitalize truncate">{car.color}</p>
                          </div>
                          <div>
                            <p className="text-slate-500 text-[10px] font-bold uppercase tracking-wider">Mileage</p>
                            <p className="font-semibold text-slate-300">{car.mileage.toLocaleString()} mi</p>
                          </div>
                          <div>
                            <p className="text-slate-500 text-[10px] font-bold uppercase tracking-wider">Quantity</p>
                            <p className={`font-semibold ${car.quantity <= 1 ? "text-amber-400" : "text-slate-300"}`}>
                              {car.quantity} left
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="flex justify-between items-center pt-3 border-t border-slate-900 mt-2">
                        <div>
                          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Price</p>
                          <p className="text-2xl font-black text-white tracking-tight">
                            ${parseFloat(car.price).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Actions footer */}
                    <div className="bg-slate-950/40 border-t border-slate-900 p-4 flex gap-3">
                      <button
                        onClick={() => handlePurchase(car.id)}
                        disabled={isOutOfStock}
                        className="flex-1 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-bold rounded-xl shadow-lg shadow-emerald-500/10 hover:shadow-emerald-500/20 transition transform active:scale-95 duration-150 disabled:opacity-40 disabled:cursor-not-allowed text-xs cursor-pointer flex items-center justify-center gap-1.5"
                      >
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                        </svg>
                        {isOutOfStock ? "Out of Stock" : "Purchase"}
                      </button>

                      {isAdmin && (
                        <div className="flex gap-2">
                          <button
                            onClick={() => {
                              setSelectedCar(car);
                              setRestockQty(1);
                              setIsRestockOpen(true);
                            }}
                            className="px-3 bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800/80 rounded-xl text-xs font-bold transition cursor-pointer flex items-center justify-center"
                            title="Restock"
                          >
                            Restock
                          </button>
                          <button
                            onClick={() => openFormModal(car)}
                            className="px-3 bg-blue-600/10 hover:bg-blue-600/25 text-blue-400 border border-blue-500/20 rounded-xl text-xs font-bold transition cursor-pointer flex items-center justify-center"
                            title="Edit"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDelete(car.id)}
                            className="px-3 bg-rose-600/10 hover:bg-rose-600/25 text-rose-400 border border-rose-500/20 rounded-xl text-xs font-bold transition cursor-pointer flex items-center justify-center"
                            title="Delete"
                          >
                            Delete
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </main>

      {/* Add / Edit Modal */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 bg-[#030712]/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-panel border border-slate-800/80 w-full max-w-2xl rounded-3xl shadow-2xl p-6 relative">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-black text-white">
                {selectedCar ? "Edit Vehicle Details" : "Register New Vehicle"}
              </h3>
              <button
                onClick={() => setIsFormOpen(false)}
                className="text-slate-400 hover:text-white transition"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            <form onSubmit={handleFormSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1 ml-1">
                    VIN (17 chars uppercase)
                  </label>
                  <input
                    type="text"
                    required
                    pattern="^[A-HJ-NPR-Z0-9]{17}$"
                    value={vin}
                    onChange={(e) => setVin(e.target.value.toUpperCase())}
                    placeholder="1HGCR2F8XJA000000"
                    className="w-full px-3.5 py-2.5 bg-slate-950/60 border border-slate-800/80 rounded-xl text-xs text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1 ml-1">
                    Category
                  </label>
                  <select
                    value={carCategory}
                    onChange={(e) => setCarCategory(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-950/60 border border-slate-800/80 rounded-xl text-xs text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  >
                    <option value="Sedan">Sedan</option>
                    <option value="SUV">SUV</option>
                    <option value="Coupe">Coupe</option>
                    <option value="Hatchback">Hatchback</option>
                    <option value="Convertible">Convertible</option>
                    <option value="Truck">Truck</option>
                    <option value="Minivan">Minivan</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1 ml-1">
                    Make
                  </label>
                  <input
                    type="text"
                    required
                    value={carMake}
                    onChange={(e) => setCarMake(e.target.value)}
                    placeholder="Honda"
                    className="w-full px-3.5 py-2.5 bg-slate-950/60 border border-slate-800/80 rounded-xl text-xs text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1 ml-1">
                    Model
                  </label>
                  <input
                    type="text"
                    required
                    value={carModel}
                    onChange={(e) => setCarModel(e.target.value)}
                    placeholder="Civic"
                    className="w-full px-3.5 py-2.5 bg-slate-950/60 border border-slate-800/80 rounded-xl text-xs text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1 ml-1">
                    Year
                  </label>
                  <input
                    type="number"
                    required
                    min={1886}
                    max={new Date().getFullYear() + 2}
                    value={year}
                    onChange={(e) => setYear(e.target.value)}
                    placeholder="2020"
                    className="w-full px-3.5 py-2.5 bg-slate-950/60 border border-slate-800/80 rounded-xl text-xs text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1 ml-1">
                    Price ($)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    min={0}
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="24999.99"
                    className="w-full px-3.5 py-2.5 bg-slate-950/60 border border-slate-800/80 rounded-xl text-xs text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1 ml-1">
                    Mileage (miles)
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={mileage}
                    onChange={(e) => setMileage(e.target.value)}
                    placeholder="12000"
                    className="w-full px-3.5 py-2.5 bg-slate-950/60 border border-slate-800/80 rounded-xl text-xs text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1 ml-1">
                    Color
                  </label>
                  <input
                    type="text"
                    required
                    value={color}
                    onChange={(e) => setColor(e.target.value)}
                    placeholder="Black"
                    className="w-full px-3.5 py-2.5 bg-slate-950/60 border border-slate-800/80 rounded-xl text-xs text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1 ml-1">
                    Initial Stock Quantity
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    placeholder="1"
                    className="w-full px-3.5 py-2.5 bg-slate-950/60 border border-slate-800/80 rounded-xl text-xs text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1 ml-1">
                    Status
                  </label>
                  <select
                    value={carStatus}
                    onChange={(e) => setCarStatus(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-950/60 border border-slate-800/80 rounded-xl text-xs text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  >
                    <option value="available">Available</option>
                    <option value="reserved">Reserved</option>
                    <option value="sold">Sold</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-800/80">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="px-4 py-2 text-slate-400 hover:text-slate-200 text-xs font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white rounded-xl text-xs font-bold cursor-pointer shadow-lg transition"
                >
                  {selectedCar ? "Save Changes" : "Register Vehicle"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Restock Modal */}
      {isRestockOpen && (
        <div className="fixed inset-0 z-50 bg-[#030712]/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-panel border border-slate-800/80 w-full max-w-md rounded-3xl shadow-2xl p-6 relative">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-black text-white">
                Restock Vehicle
              </h3>
              <button
                onClick={() => {
                  setIsRestockOpen(false);
                  setSelectedCar(null);
                }}
                className="text-slate-400 hover:text-white transition"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            <p className="text-xs text-slate-400 mb-6">
              Add inventory units for{" "}
              <span className="font-bold text-white">
                {selectedCar?.make} {selectedCar?.model}
              </span>
              . Current quantity: <span className="font-bold text-indigo-400">{selectedCar?.quantity}</span>.
            </p>
            <form onSubmit={handleRestock} className="space-y-6">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5 ml-1">
                  Quantity to Add
                </label>
                <input
                  type="number"
                  required
                  min={1}
                  value={restockQty}
                  onChange={(e) => setRestockQty(e.target.value)}
                  placeholder="10"
                  className="w-full px-3.5 py-2.5 bg-slate-950/60 border border-slate-800/80 rounded-xl text-xs text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-800/80">
                <button
                  type="button"
                  onClick={() => {
                    setIsRestockOpen(false);
                    setSelectedCar(null);
                  }}
                  className="px-4 py-2 text-slate-400 hover:text-slate-200 text-xs font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white rounded-xl text-xs font-bold cursor-pointer shadow-lg transition"
                >
                  Add Stock
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 px-5 py-3.5 rounded-2xl shadow-2xl flex items-center gap-3 border transition duration-300 transform translate-y-0 scale-100 backdrop-blur-md ${
            toast.type === "success"
              ? "bg-emerald-950/85 text-emerald-400 border-emerald-500/30 shadow-emerald-500/5"
              : "bg-rose-950/85 text-rose-400 border-rose-500/30 shadow-rose-500/5"
          }`}
        >
          <span>
            {toast.type === "success" ? (
              <svg className="w-5 h-5 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 12l2 2 4-4m6 2a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
              </svg>
            ) : (
              <svg className="w-5 h-5 text-rose-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3Z" />
              </svg>
            )}
          </span>
          <span className="font-bold text-xs tracking-wide">{toast.message}</span>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
