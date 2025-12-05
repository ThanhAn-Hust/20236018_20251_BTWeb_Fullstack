import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

function App() {
  const [students, setStudents] = useState([]);
  
  // State cho Form
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [stuClass, setStuClass] = useState("");

  // State để quản lý chế độ Sửa (Lưu ID của học sinh đang sửa)
  const [editingId, setEditingId] = useState(null); 
  const [searchTerm, setSearchTerm] = useState(""); 
  const [sortAsc, setSortAsc] = useState(true); // true: Tăng dần (A-Z), false: Giảm dần (Z-A)

  // 1. Lấy danh sách 
  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = () => {
    axios.get('http://localhost:5000/api/students')
      .then(res => setStudents(res.data))
      .catch(err => console.error("Lỗi fetch:", err));
  }

  const filteredStudents = students.filter(student => 
    student.name.toLowerCase().includes(searchTerm.toLowerCase()) // [cite: 304, 305]
  );

  const sortedStudents = [...filteredStudents].sort((a, b) => { // Copy mảng trước khi sort
    const nameA = a.name.toLowerCase(); // Chuyển về chữ thường để so sánh chính xác
    const nameB = b.name.toLowerCase();

    if (nameA < nameB) return sortAsc ? -1 : 1;
    if (nameA > nameB) return sortAsc ? 1 : -1;
    return 0;
  });

  // 2. Hàm xử lý Submit Form (Tự động chọn Thêm hoặc Sửa)
  const handleSubmit = (e) => {
    e.preventDefault();
    const studentData = { name, age: Number(age), class: stuClass };

    if (editingId) {
      axios.put(`http://localhost:5000/api/students/${editingId}`, studentData) // 
        .then(res => {
          console.log("Đã cập nhật:", res.data);
          
          // Cập nhật danh sách trên giao diện (Thay thế học sinh cũ bằng mới)
          setStudents(students.map(stu => 
            stu._id === editingId ? res.data : stu
          ));

          // Reset Form về chế độ thêm mới
          resetForm();
        })
        .catch(err => console.error("Lỗi khi cập nhật:", err));

    } else {
      // --- NẾU KHÔNG CÓ ID -> GỌI API THÊM  ---
      axios.post('http://localhost:5000/api/students', studentData)
        .then(res => {
          setStudents([...students, res.data]);
          resetForm();
        })
        .catch(err => console.error("Lỗi khi thêm:", err));
    }
  };

  // 3. Hàm chuẩn bị sửa (Khi bấm nút Sửa trên bảng)
  const handleEditClick = (student) => {
    setEditingId(student._id); // Lưu ID đang sửa
    setName(student.name);     // Điền tên lên form
    setAge(student.age);       // Điền tuổi lên form
    setStuClass(student.class);// Điền lớp lên form
  };

  // 4. Hàm Reset Form (Để quay lại chế độ thêm mới)
  const resetForm = () => {
    setName("");
    setAge("");
    setStuClass("");
    setEditingId(null); 
  };

  const handleDelete = (id) => {
    // Hiện thông báo xác nhận 
    if (window.confirm("Bạn có chắc chắn muốn xóa học sinh này không?")) {
      axios.delete(`http://localhost:5000/api/students/${id}`) // 
        .then(res => {
          console.log(res.data.message);
          // Lọc bỏ học sinh vừa xóa khỏi danh sách hiện tại 
          setStudents(prevList => prevList.filter(s => s._id !== id));
          
          // Nếu đang sửa chính học sinh bị xóa thì reset form
          if (editingId === id) {
            resetForm();
          }
        })
        .catch(err => console.error("Lỗi khi xóa:", err));
    }
  };

  return (
    <div className="App" style={{ padding: "20px" }}>
      <h1>Quản Lý Học Sinh</h1>


      <div style={{ marginBottom: "20px", display: "flex", gap: "10px", alignItems: "center" }}>
        <input 
          type="text" 
          placeholder="🔍 Tìm kiếm theo tên..." 
          value={searchTerm} 
          onChange={e => setSearchTerm(e.target.value)} 
          style={{ padding: "8px", width: "300px" }}
        />

        <button 
          onClick={() => setSortAsc(prev => !prev)} // Đảo ngược trạng thái true/false
          style={{ padding: "8px 15px", cursor: "pointer", backgroundColor: "#f0f0f0", border: "1px solid #ccc" }}
        >
          Sắp xếp: <strong>{sortAsc ? "A ➜ Z" : "Z ➜ A"}</strong>
        </button>
      </div>

      <div style={{ marginBottom: "20px", border: "1px solid #ddd", padding: "10px" }}>
        <h3>{editingId ? "Chỉnh Sửa Thông Tin" : "Thêm Học Sinh Mới"}</h3>
        
        <form onSubmit={handleSubmit}>
          <input 
            type="text" placeholder="Họ tên" 
            value={name} onChange={e => setName(e.target.value)} 
            required style={{ marginRight: "10px" }}
          />
          <input 
            type="number" placeholder="Tuổi" 
            value={age} onChange={e => setAge(e.target.value)} 
            required style={{ marginRight: "10px" }}
          />
          <input 
            type="text" placeholder="Lớp" 
            value={stuClass} onChange={e => setStuClass(e.target.value)} 
            required style={{ marginRight: "10px" }}
          />
          
          <button type="submit">
            {editingId ? "Cập nhật" : "Thêm"}
          </button>

          {editingId && (
            <button type="button" onClick={resetForm} style={{ marginLeft: "10px" }}>
              Hủy
            </button>
          )}
        </form>
      </div>

      <table border="1" cellPadding="10" style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr>
            <th style={{ backgroundColor: "#f4f4f4" }}>Họ tên {sortAsc ? "⬇" : "⬆"}</th>
            <th style={{ backgroundColor: "#f4f4f4" }}>Tuổi</th>
            <th style={{ backgroundColor: "#f4f4f4" }}>Lớp</th>
            <th style={{ backgroundColor: "#f4f4f4" }}>Hành động</th>
          </tr>
        </thead>
        <tbody>
          {sortedStudents.length > 0 ? (
            sortedStudents.map((student) => (
              <tr key={student._id}>
                <td>{student.name}</td>
                <td>{student.age}</td>
                <td>{student.class}</td>
                <td>
                  <button onClick={() => handleEditClick(student)} style={{ marginRight: "5px" }}>
                    Sửa
                  </button>
                  <button 
                    onClick={() => handleDelete(student._id)} 
                    style={{ backgroundColor: "#ff4d4d", color: "white", border: "none", padding: "5px 10px", cursor: "pointer" }}
                  >
                    Xóa
                  </button>
                </td>
              </tr>
            ))
          ) : (
             <tr>
              <td colSpan="4" style={{ textAlign: "center" }}>
                {searchTerm ? "Không tìm thấy kết quả phù hợp" : "Chưa có học sinh nào"}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

export default App;