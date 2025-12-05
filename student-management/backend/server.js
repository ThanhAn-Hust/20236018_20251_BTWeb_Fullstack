const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const Student = require('./Student'); 

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json()); // dòng này đọc dữ liệu JSON gửi lên

// Kết nối MongoDB
mongoose.connect('mongodb://localhost:27017/student_db')
    .then(() => console.log("Đã kết nối MongoDB thành công"))
    .catch(err => console.error("Lỗi kết nối MongoDB:", err));

app.get('/api/students', async (req, res) => {
    try {
        const students = await Student.find();
        res.json(students);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/students', async (req, res) => {
    try {
        // req.body chứa dữ liệu gửi từ frontend (name, age, class)
        const newStudent = await Student.create(req.body); //Tạo và lưu vào DB
        res.status(201).json(newStudent); 
    } catch (e) {
        res.status(400).json({ error: e.message });
    }
});

app.put('/api/students/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const updatedStudent = await Student.findByIdAndUpdate(
            id, 
            req.body, 
            { new: true } // Trả về dữ liệu MỚI sau khi sửa
        );

        if (!updatedStudent) {
            return res.status(404).json({ error: "Không tìm thấy học sinh" });
        }
        
        res.json(updatedStudent);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

app.delete('/api/students/:id', async (req, res) => {
    try {
        const { id } = req.params;
        // Tìm và xóa học sinh theo ID
        const deleted = await Student.findByIdAndDelete(id); //

        if (!deleted) {
            return res.status(404).json({ error: "Không tìm thấy học sinh để xóa" }); //
        }
        
        // Trả về ID của học sinh vừa xóa để báo cho Frontend biết
        res.json({ message: "Đã xóa học sinh", id: deleted._id }); //
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.listen(PORT, () => {
    console.log(`Server đang chạy tại http://localhost:${PORT}`);
});