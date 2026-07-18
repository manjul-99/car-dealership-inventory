import React, { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";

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
    <div className="min-h-screen bg-darkBg text-slate-100 flex flex-col">
      {/* Navbar */}
      <header className="bg-cardBg border-b border-borderBg px-6 py-4 flex items-center justify-between shadow-md">
        <div className="flex items-center gap-3">
          <span className="text-2xl font-extrabold bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent">
            Dealership OS
          </span>
          <span className="px-2 py-0.5 rounded text-xs font-semibold uppercase bg-slate-700 text-slate-300">
            v1.0
          </span>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="text-sm font-semibold text-slate-200">
              {user?.full_name}
            </p>
            <p className="text-xs text-slate-400 capitalize">{user?.role}</p>
          </div>
          <button
            onClick={logout}
            className="px-4 py-2 text-sm bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 hover:text-rose-300 border border-rose-500/20 hover:border-rose-500/40 rounded-lg transition"
          >
            Sign Out
          </button>
        </div>
      </header>

      {/* Main Layout */}
      <main className="flex-1 p-6 md:p-8 max-w-7xl mx-auto w-full space-y-8">
        {/* Metrics Grid */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="bg-cardBg border border-borderBg/50 p-6 rounded-2xl shadow-lg relative overflow-hidden">
            <p className="text-sm font-medium text-slate-400">Total Stock</p>
            <p className="text-3xl font-extrabold text-white mt-2">
              {totalVehicles} units
            </p>
            <div className="absolute right-4 bottom-4 text-blue-500/10">
              <svg
                className="w-16 h-16"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4"
                />
              </svg>
            </div>
          </div>

          <div className="bg-cardBg border border-borderBg/50 p-6 rounded-2xl shadow-lg relative overflow-hidden">
            <p className="text-sm font-medium text-slate-400">Inventory Value</p>
            <p className="text-3xl font-extrabold text-white mt-2">
              ${totalValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
            <div className="absolute right-4 bottom-4 text-emerald-500/10">
              <svg
                className="w-16 h-16"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
          </div>

          <div className="bg-cardBg border border-borderBg/50 p-6 rounded-2xl shadow-lg relative overflow-hidden">
            <p className="text-sm font-medium text-slate-400">Out of Stock</p>
            <p className="text-3xl font-extrabold text-rose-400 mt-2">
              {outOfStockCount} models
            </p>
            <div className="absolute right-4 bottom-4 text-rose-500/10">
              <svg
                className="w-16 h-16"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                />
              </svg>
            </div>
          </div>
        </section>

        {/* Action Panel */}
        <section className="flex flex-col sm:flex-row gap-4 items-center justify-between bg-cardBg border border-borderBg/50 p-6 rounded-2xl shadow-lg">
          <h2 className="text-lg font-bold text-white">Vehicle Inventory</h2>
          {isAdmin && (
            <button
              onClick={() => openFormModal()}
              className="px-5 py-2.5 bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white font-semibold rounded-lg shadow-md transition transform active:scale-95 duration-150"
            >
              + Add Vehicle
            </button>
          )}
        </section>

        {/* Filter Section */}
        <section className="bg-cardBg border border-borderBg/50 p-6 rounded-2xl shadow-lg space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">
                Global Search
              </label>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Make, Model, VIN, Color..."
                className="w-full px-3 py-2 bg-darkBg border border-borderBg rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 text-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">
                Make
              </label>
              <input
                type="text"
                value={make}
                onChange={(e) => setMake(e.target.value)}
                placeholder="Toyota..."
                className="w-full px-3 py-2 bg-darkBg border border-borderBg rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 text-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">
                Model
              </label>
              <input
                type="text"
                value={model}
                onChange={(e) => setModel(e.target.value)}
                placeholder="Camry..."
                className="w-full px-3 py-2 bg-darkBg border border-borderBg rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 text-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 bg-darkBg border border-borderBg rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 text-slate-200 text-sm"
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
              <label className="block text-xs font-semibold text-slate-400 mb-1">
                Max Price
              </label>
              <input
                type="number"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                placeholder="50000"
                className="w-full px-3 py-2 bg-darkBg border border-borderBg rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 text-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">
                Status
              </label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full px-3 py-2 bg-darkBg border border-borderBg rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 text-slate-200 text-sm"
              >
                <option value="">All Statuses</option>
                <option value="available">Available</option>
                <option value="reserved">Reserved</option>
                <option value="sold">Sold</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end">
            <button
              onClick={handleResetFilters}
              className="px-4 py-2 text-xs font-medium text-slate-400 hover:text-slate-200 transition"
            >
              Reset Filters
            </button>
          </div>
        </section>

        {/* Cars Grid */}
        <section>
          {loading ? (
            <div className="flex justify-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
            </div>
          ) : cars.length === 0 ? (
            <div className="text-center py-16 px-4 bg-cardBg border border-borderBg/50 rounded-2xl shadow-lg flex flex-col items-center justify-center space-y-4">
              <div className="p-4 bg-slate-800 rounded-full border border-borderBg/30">
                <svg className="w-12 h-12 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="m21 21-6-6m2-5a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-white">No Vehicles Found</h3>
              <p className="text-slate-400 max-w-sm">We couldn't find any vehicles matching your search criteria. Try modifying your filters or clear them to start over.</p>
              <button
                onClick={handleResetFilters}
                className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg text-sm shadow transition"
              >
                Clear Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {cars.map((car) => (
                <div
                  key={car.id}
                  className="bg-cardBg border border-borderBg/50 rounded-2xl shadow-md flex flex-col hover:border-slate-600 transition duration-150 overflow-hidden"
                >
                  {/* Image Placeholder */}
                  <div className="h-40 bg-gradient-to-br from-slate-800 to-slate-900 flex items-center justify-center relative group overflow-hidden border-b border-borderBg/30">
                    <svg
                      className="w-12 h-12 text-slate-600 group-hover:text-blue-500/80 transition duration-300"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="1.5"
                        d="M8.25 18.75a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 0 1-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m3 0h1.125c.621 0 1.129-.504 1.09-1.124l-.847-9.566A2.25 2.25 0 0 0 18.75 6H5.25a2.25 2.25 0 0 0-2.236 2.06l-.848 9.566C2.126 18.246 2.634 18.75 3.256 18.75h.024m16.5 0h-6m-9 0V14.25m6-9h6M12 5.25v2.25m0-2.25v-1.5M9 5.25V4.5m6.75 4.5a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Zm-9 0a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Z"
                      />
                    </svg>
                    <div className="absolute bottom-3 right-3 flex items-center gap-1.5 bg-darkBg/60 backdrop-blur-md px-2 py-0.5 rounded text-xs text-slate-300 border border-borderBg/30">
                      <span
                        className="w-2.5 h-2.5 rounded-full border border-white/20"
                        style={{ backgroundColor: car.color.toLowerCase() }}
                      ></span>
                      <span className="capitalize">{car.color}</span>
                    </div>
                  </div>

                  {/* Card Header styling */}
                  <div className="p-5 flex-1 space-y-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="px-2 py-0.5 text-xs font-medium bg-blue-500/10 text-blue-400 rounded-md">
                          {car.category}
                        </span>
                        <h3 className="text-xl font-bold text-white mt-1">
                          {car.make} {car.model}
                        </h3>
                        <p className="text-xs text-slate-400 mt-0.5">
                          VIN: {car.vin}
                        </p>
                      </div>

                      <span
                        className={`px-2 py-1 rounded text-xs font-semibold capitalize ${
                          car.status === "available" && car.quantity > 0
                            ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                            : car.status === "reserved"
                              ? "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                              : "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                        }`}
                      >
                        {car.quantity === 0 ? "out of stock" : car.status}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-4 text-sm bg-darkBg/30 p-3 rounded-lg border border-borderBg/30">
                      <div>
                        <p className="text-slate-500 text-xs">Year</p>
                        <p className="font-semibold text-slate-300">{car.year}</p>
                      </div>
                      <div>
                        <p className="text-slate-500 text-xs">Color</p>
                        <p className="font-semibold text-slate-300 capitalize">
                          {car.color}
                        </p>
                      </div>
                      <div>
                        <p className="text-slate-500 text-xs">Mileage</p>
                        <p className="font-semibold text-slate-300">
                          {car.mileage.toLocaleString()} mi
                        </p>
                      </div>
                      <div>
                        <p className="text-slate-500 text-xs">Quantity</p>
                        <p className="font-semibold text-slate-300">
                          {car.quantity} left
                        </p>
                      </div>
                    </div>

                    <div className="flex justify-between items-center pt-2">
                      <p className="text-2xl font-black text-white">
                        ${parseFloat(car.price).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </p>
                    </div>
                  </div>

                  {/* Actions footer */}
                  <div className="bg-darkBg/40 border-t border-borderBg/50 p-4 flex gap-3">
                    <button
                      onClick={() => handlePurchase(car.id)}
                      disabled={car.quantity === 0}
                      className="flex-1 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-semibold rounded-lg shadow disabled:opacity-50 text-sm transition"
                    >
                      {car.quantity === 0 ? "Out of Stock" : "Purchase"}
                    </button>

                    {isAdmin && (
                      <div className="flex gap-2">
                        <button
                          onClick={() => {
                            setSelectedCar(car);
                            setRestockQty(1);
                            setIsRestockOpen(true);
                          }}
                          className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 rounded-lg text-sm transition"
                          title="Restock"
                        >
                          Restock
                        </button>
                        <button
                          onClick={() => openFormModal(car)}
                          className="px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm transition"
                          title="Edit"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(car.id)}
                          className="px-3 py-2 bg-rose-900/40 hover:bg-rose-900/70 text-rose-300 border border-rose-900/30 rounded-lg text-sm transition"
                          title="Delete"
                        >
                          Delete
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      {/* Add / Edit Modal */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-cardBg border border-borderBg w-full max-w-2xl rounded-2xl shadow-2xl p-6 relative">
            <h3 className="text-xl font-bold text-white mb-6">
              {selectedCar ? "Edit Vehicle Details" : "Register New Vehicle"}
            </h3>
            <form onSubmit={handleFormSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    VIN (17 chars uppercase)
                  </label>
                  <input
                    type="text"
                    required
                    pattern="^[A-HJ-NPR-Z0-9]{17}$"
                    value={vin}
                    onChange={(e) => setVin(e.target.value.toUpperCase())}
                    placeholder="1HGCR2F8XJA000000"
                    className="w-full px-3 py-2 bg-darkBg border border-borderBg rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Category
                  </label>
                  <select
                    value={carCategory}
                    onChange={(e) => setCarCategory(e.target.value)}
                    className="w-full px-3 py-2 bg-darkBg border border-borderBg rounded-lg text-sm"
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
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Make
                  </label>
                  <input
                    type="text"
                    required
                    value={carMake}
                    onChange={(e) => setCarMake(e.target.value)}
                    placeholder="Honda"
                    className="w-full px-3 py-2 bg-darkBg border border-borderBg rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Model
                  </label>
                  <input
                    type="text"
                    required
                    value={carModel}
                    onChange={(e) => setCarModel(e.target.value)}
                    placeholder="Civic"
                    className="w-full px-3 py-2 bg-darkBg border border-borderBg rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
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
                    className="w-full px-3 py-2 bg-darkBg border border-borderBg rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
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
                    className="w-full px-3 py-2 bg-darkBg border border-borderBg rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Mileage (miles)
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={mileage}
                    onChange={(e) => setMileage(e.target.value)}
                    placeholder="12000"
                    className="w-full px-3 py-2 bg-darkBg border border-borderBg rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Color
                  </label>
                  <input
                    type="text"
                    required
                    value={color}
                    onChange={(e) => setColor(e.target.value)}
                    placeholder="Black"
                    className="w-full px-3 py-2 bg-darkBg border border-borderBg rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Initial Stock Quantity
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    placeholder="1"
                    className="w-full px-3 py-2 bg-darkBg border border-borderBg rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Status
                  </label>
                  <select
                    value={carStatus}
                    onChange={(e) => setCarStatus(e.target.value)}
                    className="w-full px-3 py-2 bg-darkBg border border-borderBg rounded-lg text-sm"
                  >
                    <option value="available">Available</option>
                    <option value="reserved">Reserved</option>
                    <option value="sold">Sold</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-borderBg/50">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="px-4 py-2 text-slate-400 hover:text-slate-200 text-sm font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-semibold transition"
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
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-cardBg border border-borderBg w-full max-w-md rounded-2xl shadow-2xl p-6 relative">
            <h3 className="text-xl font-bold text-white mb-4">
              Restock Vehicle
            </h3>
            <p className="text-sm text-slate-400 mb-6">
              Add inventory units for{" "}
              <span className="font-bold text-white">
                {selectedCar?.make} {selectedCar?.model}
              </span>
              . Current quantity: {selectedCar?.quantity}.
            </p>
            <form onSubmit={handleRestock} className="space-y-6">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Quantity to Add
                </label>
                <input
                  type="number"
                  required
                  min={1}
                  value={restockQty}
                  onChange={(e) => setRestockQty(e.target.value)}
                  placeholder="10"
                  className="w-full px-3 py-2 bg-darkBg border border-borderBg rounded-lg text-sm focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-borderBg/50">
                <button
                  type="button"
                  onClick={() => {
                    setIsRestockOpen(false);
                    setSelectedCar(null);
                  }}
                  className="px-4 py-2 text-slate-400 hover:text-slate-200 text-sm font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm font-semibold transition"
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
          className={`fixed bottom-5 right-5 z-50 px-5 py-3.5 rounded-xl shadow-2xl flex items-center gap-3 border transition duration-300 transform translate-y-0 scale-100 ${
            toast.type === "success"
              ? "bg-emerald-950/90 text-emerald-400 border-emerald-500/30"
              : "bg-rose-950/90 text-rose-400 border-rose-500/30"
          }`}
        >
          <span>
            {toast.type === "success" ? (
              <svg
                className="w-5 h-5 text-emerald-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M9 12l2 2 4-4m6 2a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
                />
              </svg>
            ) : (
              <svg
                className="w-5 h-5 text-rose-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3Z"
                />
              </svg>
            )}
          </span>
          <span className="font-semibold text-sm">{toast.message}</span>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
