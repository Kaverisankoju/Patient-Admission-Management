import { useEffect, useState } from "react";
import api from "./api";
import "./App.css";

const options = {
  gender: ["Male", "Female", "Other"],
  ward: ["General Ward", "ICU", "Emergency Ward", "Private Ward"],
  department: ["Cardiology", "Neurology", "Orthopedics", "Pediatrics", "General Medicine"],
  doctor: ["Dr. Arun Kumar", "Dr. Priya Sharma", "Dr. Rahul Reddy", "Dr. Sneha Rao", "Dr. Anil Mehta"],
};

const emptyForm = {
  name: "",
  age: "",
  gender: "",
  ward: "",
  department: "",
  doctor: "",
  admission_date: new Date().toLocaleDateString("en-CA"),
  status: "Admitted",
};

function App() {
  const [patients, setPatients] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [ward, setWard] = useState("");
  const [department, setDepartment] = useState("");
  const [doctor, setDoctor] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function loadPatients() {
    try {
      const response = await api.get("/patients/", {
        params: { search, ward, department, doctor },
      });
      setPatients(response.data);
    } catch {
      setError("Unable to load patients. Please check that the backend is running.");
    }
  }

  useEffect(() => {
    loadPatients();
  }, [search, ward, department, doctor]);

  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (!/^[A-Za-z ]+$/.test(form.name.trim())) {
      setError("Name must contain letters and spaces only.");
      return;
    }

    if (form.age === "" || Number(form.age) < 0 || Number(form.age) > 120) {
      setError("Age must be between 0 and 120.");
      return;
    }

    if (!form.gender || !form.ward || !form.department || !form.doctor) {
      setError("Please select all required dropdown fields.");
      return;
    }

    if (!form.admission_date || form.admission_date > new Date().toLocaleDateString("en-CA")) {
      setError("Admission date cannot be in the future.");
      return;
    }

    try {
      setLoading(true);
      const data = { ...form, age: Number(form.age) };

      if (editingId) {
        await api.put(`/patients/${editingId}`, data);
      } else {
        await api.post("/patients/", data);
      }

      setForm(emptyForm);
      setEditingId(null);
      await loadPatients();
    } catch (err) {
      setError(err.response?.data?.detail?.[0]?.msg || err.response?.data?.detail || "Unable to save patient. Please check the details.");
    } finally {
      setLoading(false);
    }
  }

  function editPatient(patient) {
    setForm({
      name: patient.name,
      age: String(patient.age),
      gender: patient.gender,
      ward: patient.ward,
      department: patient.department,
      doctor: patient.doctor,
      admission_date: patient.admission_date,
      status: patient.status,
    });
    setEditingId(patient.id);
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function deletePatient(id) {
    if (!window.confirm("Are you sure you want to delete this patient?")) return;

    try {
      await api.delete(`/patients/${id}`);
      await loadPatients();
    } catch {
      setError("Unable to delete patient.");
    }
  }

  async function dischargePatient(id) {
    try {
      await api.patch(`/patients/${id}/discharge`);
      await loadPatients();
    } catch {
      setError("Unable to update patient status.");
    }
  }

  function cancelEdit() {
    setForm(emptyForm);
    setEditingId(null);
    setError("");
  }

  return (
    <main className="app">
      <header className="header">
        <div>
          <p className="eyebrow">HOSPITAL MANAGEMENT SYSTEM</p>
          <h1>Patient Admission Management</h1>
          <p className="subtitle">Manage patient admissions and hospital records.</p>
        </div>
        <div className="header-icon">?</div>
      </header>

      <section className="stats">
        <div className="stat-card">
          <span>Total Patients</span>
          <strong>{patients.length}</strong>
        </div>
        <div className="stat-card">
          <span>Admitted</span>
          <strong>{patients.filter(p => p.status === "Admitted").length}</strong>
        </div>
        <div className="stat-card">
          <span>Discharged</span>
          <strong>{patients.filter(p => p.status === "Discharged").length}</strong>
        </div>
      </section>

      <section className="panel">
        <h2>{editingId ? "Edit Patient" : "Add New Patient"}</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <label>
              Patient Name *
              <input name="name" value={form.name} onChange={handleChange} placeholder="Enter patient name" required />
            </label>

            <label>
              Age *
              <input name="age" type="number" min="0" max="120" value={form.age} onChange={handleChange} placeholder="Enter age" required />
            </label>

            {Object.entries(options).map(([key, values]) => (
              <label key={key}>
                {key.charAt(0).toUpperCase() + key.slice(1)} *
                <select name={key} value={form[key]} onChange={handleChange} required>
                  <option value="">Select {key}</option>
                  {values.map(value => <option key={value} value={value}>{value}</option>)}
                </select>
              </label>
            ))}

            <label>
              Admission Date *
              <input name="admission_date" type="date" max={new Date().toLocaleDateString("en-CA")} value={form.admission_date} onChange={handleChange} required />
            </label>

            <label>
              Status *
              <select name="status" value={form.status} onChange={handleChange}>
                <option value="Admitted">Admitted</option>
                <option value="Discharged">Discharged</option>
              </select>
            </label>
          </div>

          {error && <p className="error">{String(error)}</p>}

          <div className="form-actions">
            <button className="primary-btn" type="submit" disabled={loading}>
              {loading ? "Saving..." : editingId ? "Update Patient" : "Add Patient"}
            </button>
            {editingId && <button className="secondary-btn" type="button" onClick={cancelEdit}>Cancel</button>}
          </div>
        </form>
      </section>

      <section className="panel">
        <div className="list-heading">
          <div>
            <h2>Patient Records</h2>
            <p className="subtitle">View, search, filter and manage patients.</p>
          </div>
        </div>

        <div className="filters">
          <input placeholder="Search patient name..." value={search} onChange={e => setSearch(e.target.value)} />
          <select value={ward} onChange={e => setWard(e.target.value)}>
            <option value="">All Wards</option>
            {options.ward.map(v => <option key={v}>{v}</option>)}
          </select>
          <select value={department} onChange={e => setDepartment(e.target.value)}>
            <option value="">All Departments</option>
            {options.department.map(v => <option key={v}>{v}</option>)}
          </select>
          <select value={doctor} onChange={e => setDoctor(e.target.value)}>
            <option value="">All Doctors</option>
            {options.doctor.map(v => <option key={v}>{v}</option>)}
          </select>
        </div>

        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Age</th>
                <th>Gender</th>
                <th>Ward</th>
                <th>Department</th>
                <th>Doctor</th>
                <th>Admission Date</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {patients.length === 0 ? (
                <tr><td colSpan="10" className="empty">No patient records found.</td></tr>
              ) : patients.map(patient => (
                <tr key={patient.id}>
                  <td>{patient.id}</td>
                  <td>{patient.name}</td>
                  <td>{patient.age}</td>
                  <td>{patient.gender}</td>
                  <td>{patient.ward}</td>
                  <td>{patient.department}</td>
                  <td>{patient.doctor}</td>
                  <td>{patient.admission_date}</td>
                  <td><span className={`status ${patient.status.toLowerCase()}`}>{patient.status}</span></td>
                  <td>
                    <div className="actions">
                      <button className="edit-btn" onClick={() => editPatient(patient)}>Edit</button>
                      {patient.status === "Admitted" && (
                        <button className="discharge-btn" onClick={() => dischargePatient(patient.id)}>Discharge</button>
                      )}
                      <button className="delete-btn" onClick={() => deletePatient(patient.id)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <footer>Patient Admission Management System</footer>
    </main>
  );
}

export default App;
