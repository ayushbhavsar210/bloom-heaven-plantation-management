const Reports = () => {
  const downloadReport = () => {
    alert("Report PDF downloading..."); 
    // Yahan hum jsPDF library add kar sakte hain
  };

  return (
    <div className="text-center p-5 card shadow-sm">
      <h3>Monthly Revenue Report</h3>
      <p className="text-muted">Total Sales this month: ₹ 23,000</p>
      <button onClick={downloadReport} className="btn btn-danger btn-lg">
        📥 Download Report PDF
      </button>
    </div>
  );
};
export default Reports;