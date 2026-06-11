const db = require("../config/db");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

exports.login = async (req, res) => {
    try {
        const { username, password } = req.body;
        console.log("INPUT USERNAME:", username);
        console.log("INPUT PASSWORD:", password);

        const [rows] = await db.query("SELECT * FROM tb_admin WHERE username=?", [username]);
        console.log("HASIL QUERY:", rows);

        if (rows.length === 0) {
            return res.status(401).json({
                message: "Username tidak ditemukan",
            });
        }

        const user = rows[0];
        console.log("PASSWORD DATABASE:", user.password);

        const validPassword = await bcrypt.compare(password, user.password);
        console.log("HASIL COMPARE:", validPassword);

        if (!validPassword) {
            return res.status(401).json({
                message: "Password salah",
            });
        }

        const token = jwt.sign(
            { id_admin: user.id_admin, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        res.json({
            success: true,
            token: token,
            user: { id_admin: user.id_admin, nama: user.nama, role: user.role }
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server Error" });
    }
};
