import { useEffect, useState } from "react";
import axios from "axios";
import { Button, Modal, Form, Row, Col, InputGroup, Container, Card } from "react-bootstrap";
import DataTable from "react-data-table-component";
import { FaPlus, FaPencil, FaTrash } from "react-icons/fa6";

export default function Buku() {
    const api = "http://localhost:5000/api/buku";
    const [buku, setBuku] = useState([]);
    const [search, setSearch] = useState("");
    const [showModal, setShowModal] = useState(false);
    const [isEdit, setIsEdit] = useState(false);

    const [form, setForm] = useState({
        id_buku: "",
        isbn: "",
        judul: "",
        pengarang: "",
        penerbit: "",
        tahun_terbit: "",
        jumlah_buku_tersedia: 0,
        jumlah_buku_dipinjam: 0,
        id_rak: "",
        id_kategori: "",
        qr: "",
        cover: ""
    });

    // =====================
    // LOAD DATA BUKU
    // =====================
    const loadData = async () => {
        try {
            const token = localStorage.getItem("token");
            const res = await axios.get(api, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setBuku(res.data);
        } catch (err) {
            console.error("Gagal memuat data buku", err);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    // =====================
    // FILTER SEARCH
    // =====================
    const filteredData = buku.filter((item) =>
        item.judul?.toLowerCase().includes(search.toLowerCase()) ||
        item.isbn?.toLowerCase().includes(search.toLowerCase()) ||
        item.pengarang?.toLowerCase().includes(search.toLowerCase())
    );

    // =====================
    // HANDLING FORM
    // =====================
    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value,
        });
    };

    const resetForm = () => {
        setForm({
            id_buku: "",
            isbn: "",
            judul: "",
            pengarang: "",
            penerbit: "",
            tahun_terbit: "",
            jumlah_buku_tersedia: 0,
            jumlah_buku_dipinjam: 0,
            id_rak: "",
            id_kategori: "",
            qr: "",
            cover: ""
        });
        setIsEdit(false);
    };

    const handleAdd = () => {
        resetForm();
        setShowModal(true);
    };

    const handleEdit = (row) => {
        setForm({ ...row });
        setIsEdit(true);
        setShowModal(true);
    };

    // =====================
    // SIMPAN DATA (POST / PUT)
    // =====================
    const saveData = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem("token");
            if (isEdit) {
                await axios.put(`${api}/${form.id_buku}`, form, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                alert("Data buku berhasil diupdate");
            } else {
                await axios.post(api, form, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                alert("Data buku berhasil disimpan");
            }
            await loadData();
            setShowModal(false);
            resetForm();
        } catch (err) {
            console.error(err);
            alert("Gagal menyimpan data buku");
        }
    };

    // =====================
    // HAPUS DATA (DELETE)
    // =====================
    const deleteData = async (id) => {
        if (!window.confirm("Yakin ingin menghapus data buku ini?")) return;
        try {
            const token = localStorage.getItem("token");
            await axios.delete(`${api}/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            await loadData();
            alert("Data buku berhasil dihapus");
        } catch (err) {
            console.error(err);
            alert("Gagal menghapus data");
        }
    };

    // =====================
    // DATATABLE COLUMNS
    // =====================
    const columns = [
        { name: "ID Buku", selector: (row) => row.id_buku, sortable: true, width: "110px" },
        { name: "ISBN", selector: (row) => row.isbn, width: "130px" },
        { name: "Judul Buku", selector: (row) => row.judul, sortable: true, wrap: true },
        { name: "Pengarang", selector: (row) => row.pengarang },
        { name: "Tersedia", selector: (row) => row.jumlah_buku_tersedia, width: "100px", center: true },
        { name: "Dipinjam", selector: (row) => row.jumlah_buku_dipinjam, width: "100px", center: true },
        { name: "Rak", selector: (row) => row.nama_rak || row.id_rak, width: "100px" },
        {
            name: "Aksi",
            width: "130px",
            center: true,
            cell: (row) => (
                <div className="d-flex gap-2">
                    <Button
                        size="sm"
                        variant="warning"
                        onClick={() => handleEdit(row)}
                    >
                        <FaPencil /> Edit
                    </Button>
                    <Button
                        size="sm"
                        variant="danger"
                        onClick={() => deleteData(row.id_buku)}
                    >
                        <FaTrash /> Hapus
                    </Button>
                </div>
            ),
        },
    ];

    return (
        <Container fluid className="py-4">
            {/* HEADER */}
            <Card className="mb-4">
                <Card.Body>
                    <div className="d-flex justify-content-between align-items-center">
                        <div>
                            <h2 className="mb-0">Data Buku</h2>
                            <small className="text-muted">Manajemen koleksi buku perpustakaan</small>
                        </div>
                        <Button
                            variant="primary"
                            onClick={handleAdd}
                        >
                            <FaPlus /> Tambah Buku
                        </Button>
                    </div>
                </Card.Body>
            </Card>

            {/* TABLE */}
            <Card>
                <Card.Body>
                    <div className="mb-3">
                        <InputGroup>
                            <InputGroup.Text>🔍</InputGroup.Text>
                            <Form.Control
                                placeholder="Cari berdasarkan judul, ISBN, atau pengarang..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </InputGroup>
                    </div>
                    <DataTable
                        columns={columns}
                        data={filteredData}
                        pagination
                        highlightOnHover
                        striped
                    />
                </Card.Body>
            </Card>

            {/* MODAL FORM TAMBAH / EDIT */}
            <Modal show={showModal} onHide={() => setShowModal(false)} size="lg">
                <Modal.Header closeButton>
                    <Modal.Title>{isEdit ? "Edit Data Buku" : "Tambah Buku Baru"}</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <Form onSubmit={saveData}>
                        <Row>
                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label>Kode / ID Buku</Form.Label>
                                    <Form.Control
                                        type="text"
                                        name="id_buku"
                                        value={form.id_buku}
                                        onChange={handleChange}
                                        disabled={isEdit}
                                        required
                                    />
                                </Form.Group>
                            </Col>
                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label>ISBN</Form.Label>
                                    <Form.Control
                                        type="text"
                                        name="isbn"
                                        value={form.isbn}
                                        onChange={handleChange}
                                    />
                                </Form.Group>
                            </Col>
                        </Row>

                        <Form.Group className="mb-3">
                            <Form.Label>Judul Buku</Form.Label>
                            <Form.Control
                                type="text"
                                name="judul"
                                value={form.judul}
                                onChange={handleChange}
                                required
                            />
                        </Form.Group>

                        <Row>
                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label>Pengarang</Form.Label>
                                    <Form.Control
                                        type="text"
                                        name="pengarang"
                                        value={form.pengarang}
                                        onChange={handleChange}
                                    />
                                </Form.Group>
                            </Col>
                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label>Penerbit</Form.Label>
                                    <Form.Control
                                        type="text"
                                        name="penerbit"
                                        value={form.penerbit}
                                        onChange={handleChange}
                                    />
                                </Form.Group>
                            </Col>
                        </Row>

                        <Row>
                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label>Tahun Terbit</Form.Label>
                                    <Form.Control
                                        type="number"
                                        name="tahun_terbit"
                                        value={form.tahun_terbit}
                                        onChange={handleChange}
                                    />
                                </Form.Group>
                            </Col>
                            <Col md={3}>
                                <Form.Group className="mb-3">
                                    <Form.Label>Jumlah Tersedia</Form.Label>
                                    <Form.Control
                                        type="number"
                                        name="jumlah_buku_tersedia"
                                        value={form.jumlah_buku_tersedia}
                                        onChange={handleChange}
                                    />
                                </Form.Group>
                            </Col>
                            <Col md={3}>
                                <Form.Group className="mb-3">
                                    <Form.Label>Jumlah Dipinjam</Form.Label>
                                    <Form.Control
                                        type="number"
                                        name="jumlah_buku_dipinjam"
                                        value={form.jumlah_buku_dipinjam}
                                        onChange={handleChange}
                                    />
                                </Form.Group>
                            </Col>
                        </Row>

                        <Row>
                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label>ID Rak</Form.Label>
                                    <Form.Control
                                        type="text"
                                        name="id_rak"
                                        value={form.id_rak}
                                        onChange={handleChange}
                                    />
                                </Form.Group>
                            </Col>
                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label>ID Kategori</Form.Label>
                                    <Form.Control
                                        type="text"
                                        name="id_kategori"
                                        value={form.id_kategori}
                                        onChange={handleChange}
                                    />
                                </Form.Group>
                            </Col>
                        </Row>

                        <Row>
                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label>QR Code String</Form.Label>
                                    <Form.Control
                                        type="text"
                                        name="qr"
                                        value={form.qr}
                                        onChange={handleChange}
                                    />
                                </Form.Group>
                            </Col>
                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label>Nama File Cover (.jpg)</Form.Label>
                                    <Form.Control
                                        type="text"
                                        name="cover"
                                        value={form.cover}
                                        onChange={handleChange}
                                    />
                                </Form.Group>
                            </Col>
                        </Row>
                    </Form>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={() => setShowModal(false)}>
                        Batal
                    </Button>
                    <Button variant="primary" onClick={saveData}>
                        Simpan Data
                    </Button>
                </Modal.Footer>
            </Modal>
        </Container>
    );
}
