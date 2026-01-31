const AdminDashboard = () => {
  const stats = [
    { label: "Total Courses", value: 3 },
    { label: "Total Trainers", value: 2 },
    { label: "Total Trainees", value: 3 },
    { label: "Pending Admissions", value: 1 },
    { label: "Total Revenue", value: "₹ 23000" }
  ];

  return (
    <div className="row g-3">
      {stats.map((item, index) => (
        <div className="col-md-4" key={index}>
          <div className="card shadow-sm border-0 text-white bg-dark">
            <div className="card-body text-center">
              <h6 className="text-uppercase small text-secondary">{item.label}</h6>
              <h2 className="fw-bold">{item.value}</h2>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};
export default AdminDashboard;