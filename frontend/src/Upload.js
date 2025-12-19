import axios from "axios";
import { useState } from "react";

export default function Upload() {
  const [image, setImage] = useState(null);
  const [category, setCategory] = useState("Medical");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (!image || !description) {
      alert("Please fill all fields");
      return;
    }

    setLoading(true);
    const form = new FormData();
    form.append("image", image);
    form.append("category", category);
    form.append("description", description);

    try {
      const token = localStorage.getItem("token");
      await axios.post("http://localhost:8000/posts", form, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data"
        }
      });
      alert("Uploaded successfully!");
      setImage(null);
      setCategory("Medical");
      setDescription("");
    } catch (error) {
      alert("Upload failed: " + (error.response?.data?.detail || error.message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: "20px", border: "1px solid #ccc", marginBottom: "20px", borderRadius: "8px" }}>
      <h2>💡 Upload New Idea</h2>
      <input
        type="file"
        onChange={e => setImage(e.target.files[0])}
        style={{ marginBottom: "10px", display: "block" }}
      />
      <select
        value={category}
        onChange={e => setCategory(e.target.value)}
        style={{ marginBottom: "10px", padding: "5px", width: "100%", borderRadius: "4px" }}
      >
        <option>Medical</option>
        <option>Engineering</option>
        <option>Research</option>
      </select>
      <textarea
        placeholder="Enter description..."
        value={description}
        onChange={e => setDescription(e.target.value)}
        style={{ marginBottom: "10px", padding: "5px", width: "100%", height: "100px", borderRadius: "4px" }}
      />
      <button onClick={submit} disabled={loading} style={{ padding: "10px 20px", background: "#282c34", color: "white", border: "none", borderRadius: "4px", cursor: loading ? "not-allowed" : "pointer" }}>
        {loading ? "Uploading..." : "Upload"}
      </button>
    </div>
  );
}
