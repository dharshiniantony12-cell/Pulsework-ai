
import { useEffect, useState } from "react";
import axios from "axios";
import "./Users.css";

const Users = () => {

    const [users, setUsers] = useState([]);
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [role, setRole] = useState("member");
    const [editId, setEditId] = useState(null);

    useEffect(() => {
        fetchUsers();
    }, []);

    // GET - Fetch users
    const fetchUsers = () => {

        axios.get("http://localhost:3000/api/users")
            .then((res) => {
                setUsers(res.data);
            })
            .catch((err) => {
                console.log(err);
            });
    };

    // Reset form
    const resetForm = () => {
        setName("");
        setEmail("");
        setPassword("");
        setRole("member");
        setEditId(null);
    };

    // POST and PUT
    const handleSubmit = (e) => {

        e.preventDefault();

        const userData = {
            name,
            email,
            role
        };

        if (!editId) {
            userData.password = password;
        }

        const request = editId
            ? axios.put(
                `http://localhost:3000/api/users/${editId}`,
                userData
            )
            : axios.post(
                "http://localhost:3000/api/users",
                userData
            );

        request
            .then((res) => {
                alert(res.data.message);
                resetForm();
                fetchUsers();
            })
            .catch((err) => {
                alert(
                    err.response?.data?.message ||
                    "Something went wrong"
                );
            });
    };

    // Edit user
    const editUser = (user) => {

        setEditId(user._id);
        setName(user.name);
        setEmail(user.email);
        setRole(user.role);
        setPassword("");
    };

    // Delete user
    const deleteUser = (id) => {

        if (window.confirm("Are you sure you want to delete?")) {

            axios.delete(
                `http://localhost:3000/api/users/${id}`
            )
                .then((res) => {
                    alert(res.data.message);
                    fetchUsers();
                })
                .catch((err) => {
                    console.log(err);
                });
        }
    };

    return (
        <div className="users-container">

            <h1>Users Management</h1>

            <h2>{editId ? "Edit User" : "Add New User"}</h2>

            <form className="user-form" onSubmit={handleSubmit}>

                <input
                    type="text"
                    placeholder="Enter Name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                />

                <input
                    type="email"
                    placeholder="Enter Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                />

                {!editId && (
                    <input
                        type="password"
                        placeholder="Enter Password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        minLength={8}
                        required
                    />
                )}

                <select
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                >
                    <option value="member">Member</option>
                    <option value="admin">Admin</option>
                </select>

                <button type="submit">
                    {editId ? "Update User" : "Add User"}
                </button>

                {editId && (
                    <button type="button" onClick={resetForm}>
                        Cancel
                    </button>
                )}

            </form>

            <h2>Users List ({users.length})</h2>

            <table className="users-table">

                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Role</th>
                        <th>Actions</th>
                    </tr>
                </thead>

                <tbody>

                    {users.length === 0 ? (

                        <tr>
                            <td colSpan="5">No users found</td>
                        </tr>

                    ) : (

                        users.map((user) => (

                            <tr key={user._id}>

                                <td>{user._id}</td>
                                <td>{user.name}</td>
                                <td>{user.email}</td>
                                <td>{user.role}</td>

                                <td>
                                    <button
                                        className="edit-btn"
                                        onClick={() => editUser(user)}
                                    >
                                        Edit
                                    </button>

                                    <button
                                        className="delete-btn"
                                        onClick={() => deleteUser(user._id)}
                                    >
                                        Delete
                                    </button>
                                </td>

                            </tr>

                        ))

                    )}

                </tbody>

            </table>

        </div>
    );
};

export default Users;
