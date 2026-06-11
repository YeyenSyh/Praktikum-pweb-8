import { useEffect, useState } from "react";
import axios from "axios";
import { Card, Button, Modal, Form, Row, Col, Badge, InputGroup } from "react-bootstrap";
import DataTable from "react-data-table-component";
import { useNavigate } from "react-router-dom";

function Siswa() {
    const api = "http://localhost:5000/api/siswa";
    const [siswa, setSiswa] = useState([]);
    const [search, setSearch] = useState("");
    const [showModal, setShowModal] = useState(false);
    const [isEdit, setIsEdit] = useState(false);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();
    const [form, setForm] = useState({
        id_siswa: "",
        nis: "",
        nama: "",
        jenis_kelamin: "L",
        kelas: "",
        alamat: "",
        no_telp: "",
        status: "A",
        foto: "",
    });

    const loadData = async () => {
        try {
            setLoading(true);
            const token = localStorage.getItem("token");
            const res = await axios.get(api, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setSiswa(res.data);
        } catch (err) {
            console.log(err);
            if (err.response?.status === 401) {
                navigate("/login");
            }
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    // =====================
    // FILTER SEARCH
    // =====================
    const filteredData = siswa.filter((item) =>
        item.nis?.toString().toLowerCase().includes(search.toLowerCase()) ||
        item.nama?.toLowerCase().includes(search.toLowerCase()) ||
        item.kelas?.toLowerCase().includes(search.toLowerCase())
    );

    // =====================
    // FORM CONTROL
    // =====================
    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value,
        });
    };

    const resetForm = () => {
        setForm({
            id_siswa: "",
            nis: "",
            nama: "",
            jenis_kelamin: "L",
            kelas: "",
            alamat: "",
            no_telp: "",
            status: "A",
            foto: "",
        });
        setIsEdit(false);
    };

    // =====================
    // TAMBAH DATA
    // =====================
    const handleAdd = () => {
        resetForm();
        setShowModal(true);
    };

    // =====================
    // EDIT DATA
    // =====================
    const handleEdit = (row) => {
        setForm({
            id_siswa: row.id_siswa,
            nis: row.nis,
            nama: row.nama,
            jenis_kelamin: row.jenis_kelamin,
            kelas: row.kelas,
            alamat: row.alamat,
            no_telp: row.no_telp,
            status: row.status,
            foto: row.foto || "",
        });
        setIsEdit(true);
        setShowModal(true);
    };

    // =====================
    // SIMPAN / UPDATE DATA
    // =====================
    const saveData = async () => {
        try {
            const token = localStorage.getItem("token");
            if (isEdit) {
                await axios.put(`${api}/${form.id_siswa}`, form, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                alert("Data berhasil diupdate");
            } else {
                await axios.post(api, form, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                alert("Data berhasil disimpan");
            }
            await loadData();
            setShowModal(false);
            resetForm();
        } catch (err) {
            console.log(err);
            alert("Gagal menyimpan data");
        }
    };

    // =====================
    // HAPUS DATA
    // =====================
    const deleteData = async (id) => {
        if (!window.confirm("Yakin hapus data ?")) return;
        try {
            const token = localStorage.getItem("token");
            await axios.delete(`${api}/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            await loadData();
            alert("Data berhasil dihapus");
        } catch (err) {
            console.log(err);
        }
    };

    // =====================
    // DATATABLE COLUMNS
    // =====================
    const columns = [
        {
            name: "NIS",
            selector: (row) => row.nis,
            sortable: true,
            width: "120px",
        },
        {
            name: "Nama",
            selector: (row) => row.nama,
            sortable: true,
        },
        {
            name: "Kelas",
            selector: (row) => row.kelas,
            width: "120px",
        },
        {
            name: "Jenis Kelamin",
            cell: (row) => (row.jenis_kelamin === "L" ? "Laki-laki" : "Perempuan"),
            width: "180px",
        },
        {
            name: "Status",
            width: "140px",
            center: true,
            cell: (row) => (
                <Badge
                    bg={row.status === "A" ? "success" : "danger"}
                    pill
                    style={{ padding: "8px 12px" }}
                >
                    {row.status === "A" ? "Aktif" : "Non Aktif"}
                </Badge>
            ),
        },
        {
            name: "Aksi",
            width: "150px",
            center: true,
            cell: (row) => (
                <div className="d-flex gap-2">
                    <Button variant="warning" size="sm" onClick={() => handleEdit(row)}>
                        <i className="bi bi-pencil-square"></i>
                    </Button>
                    <Button variant="danger" size="sm" onClick={() => deleteData(row.id_siswa)}>
                        <i className="bi bi-trash"></i>
                    </Button>
                </div>
            ),
        },
    ];

    return (
        <div style={{ width: '100%' }}>
            {/* HEADER CARD */}
            <Card className="shadow-sm border-0 mb-4">
                <Card.Body>
                    <Row className="align-items-center">
                        <Col>
                            <h4 className="fw-bold mb-0">Data Siswa</h4>
                            <small className="text-muted">Manajemen data siswa perpustakaan</small>
                        </Col>
                        <Col xs="auto">
                            <Button size="sm" onClick={handleAdd}>
                                <i className="bi bi-plus-lg me-1"></i> Tambah
                            </Button>
                        </Col>
                    </Row>
                </Card.Body>
            </Card>

            {/* DATA TABLE CARD */}
            <Card className="shadow-sm border-0">
                <Card.Header className="bg-white">
                    <Row>
                        <Col md={4}>
                            <InputGroup>
                                <InputGroup.Text>🔍</InputGroup.Text>
                                <Form.Control
                                    placeholder="Cari siswa..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                />
                            </InputGroup>
                        </Col>
                    </Row>
                </Card.Header>
                <Card.Body>
                    {loading ? (
                        <div className="text-center py-5">
                            <p>Loading data...</p>
                        </div>
                    ) : (
                        <DataTable
                            columns={columns}
                            data={filteredData}
                            pagination
                            customStyles={{
                                cells: {
                                    style: {
                                        paddingTop: "12px",
                                        paddingBottom: "12px",
                                        alignItems: "center",
                                    },
                                },
                            }}
                        />
                    )}
                </Card.Body>
            </Card>

            {/* MODAL WINDOW */}
            <Modal show={showModal} onHide={() => setShowModal(false)} size="lg" centered>
                <Modal.Header closeButton>
                    <Modal.Title>{isEdit ? "Edit Siswa" : "Tambah Siswa"}</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <Form>
                        <Row>
                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label>NIS</Form.Label>
                                    <Form.Control name="nis" value={form.nis} onChange={handleChange} />
                                </Form.Group>
                            </Col>
                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label>Nama</Form.Label>
                                    <Form.Control name="nama" value={form.nama} onChange={handleChange} />
                                </Form.Group>
                            </Col>
                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label>Kelas</Form.Label>
                                    <Form.Control name="kelas" value={form.kelas} onChange={handleChange} />
                                </Form.Group>
                            </Col>
                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label>No Telp</Form.Label>
                                    <Form.Control name="no_telp" value={form.no_telp} onChange={handleChange} />
                                </Form.Group>
                            </Col>
                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label>Jenis Kelamin</Form.Label>
                                    <Form.Select name="jenis_kelamin" value={form.jenis_kelamin} onChange={handleChange}>
                                        <option value="L">Laki-laki</option>
                                        <option value="P">Perempuan</option>
                                    </Form.Select>
                                </Form.Group>
                            </Col>
                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label>Status</Form.Label>
                                    <Form.Select name="status" value={form.status} onChange={handleChange}>
                                        <option value="A">Aktif</option>
                                        <option value="N">Non Aktif</option>
                                    </Form.Select>
                                </Form.Group>
                            </Col>
                            <Col md={12}>
                                <Form.Group className="mb-3">
                                    <Form.Label>Alamat</Form.Label>
                                    <Form.Control as="textarea" rows={3} name="alamat" value={form.alamat} onChange={handleChange} />
                                </Form.Group>
                            </Col>
                        </Row>
                    </Form>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={() => setShowModal(false)}>Batal</Button>
                    <Button variant="primary" onClick={saveData}>Simpan</Button>
                </Modal.Footer>
            </Modal>
        </div>
    );
}

export default Siswa;
