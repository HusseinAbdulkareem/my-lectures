import { useEffect, useMemo, useState } from "react";

const INITIAL_DOCTORS = [
  { id: 1, name: "د. أحمد سالم", email: "ahmed.salem@example.com", phone: "0791000001", specialization: "الرياضيات", status: "نشط" },
  { id: 2, name: "د. منى طارق", email: "mona.tarek@example.com", phone: "0791000002", specialization: "الفيزياء", status: "نشط" },
  { id: 3, name: "د. كريم عادل", email: "karim.adel@example.com", phone: "0791000003", specialization: "الكيمياء", status: "إجازة" },
  { id: 4, name: "د. هبة نبيل", email: "heba.nabil@example.com", phone: "0791000004", specialization: "الأحياء", status: "نشط" },
  { id: 5, name: "د. سامي وليد", email: "sami.walid@example.com", phone: "0791000005", specialization: "البرمجة", status: "غير نشط" },
];

const PAGE_SIZE = 5;

export function useDoctors() {
  const [doctors, setDoctors] = useState(INITIAL_DOCTORS);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [specialization, setSpecialization] = useState("الكل");
  const [status, setStatus] = useState("الكل");
  const [page, setPage] = useState(1);

  const [showAddModal, setShowAddModal] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 500);
    return () => clearTimeout(timer);
  }, []);

  const filteredDoctors = useMemo(() => {
    return doctors.filter((doctor) => {
      const matchesSearch =
        doctor.name.includes(search) || doctor.email.includes(search);
      const matchesSpecialization =
        specialization === "الكل" || doctor.specialization === specialization;
      const matchesStatus = status === "الكل" || doctor.status === status;
      return matchesSearch && matchesSpecialization && matchesStatus;
    });
  }, [doctors, search, specialization, status]);

  const totalPages = Math.max(1, Math.ceil(filteredDoctors.length / PAGE_SIZE));
  const paginatedDoctors = filteredDoctors.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const changeSearch = (value) => {
    setSearch(value);
    setPage(1);
  };
  const changeSpecialization = (value) => {
    setSpecialization(value);
    setPage(1);
  };
  const changeStatus = (value) => {
    setStatus(value);
    setPage(1);
  };

  const addDoctor = (form) => {
    setDoctors((prev) => [{ id: Date.now(), status: "نشط", ...form }, ...prev]);
    setShowAddModal(false);
  };

  const updateDoctor = (form) => {
    setDoctors((prev) =>
      prev.map((d) => (d.id === editTarget.id ? { ...d, ...form } : d)),
    );
    setEditTarget(null);
  };

  const confirmDelete = (doctor) => setDeleteTarget(doctor);
  const cancelDelete = () => setDeleteTarget(null);
  const deleteDoctor = () => {
    setDoctors((prev) => prev.filter((d) => d.id !== deleteTarget.id));
    setDeleteTarget(null);
  };

  return {
    doctors: paginatedDoctors,
    totalCount: filteredDoctors.length,
    isLoading,
    search,
    setSearch: changeSearch,
    specialization,
    setSpecialization: changeSpecialization,
    status,
    setStatus: changeStatus,
    page,
    totalPages,
    setPage,
    showAddModal,
    setShowAddModal,
    addDoctor,
    editTarget,
    setEditTarget,
    updateDoctor,
    deleteTarget,
    confirmDelete,
    cancelDelete,
    deleteDoctor,
  };
}
