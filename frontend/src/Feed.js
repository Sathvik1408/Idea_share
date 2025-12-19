import axios from "axios";
import { useEffect, useState } from "react";

export default function Feed() {
  const [posts, setPosts] = useState([]);
  const [search, setSearch] = useState("");
  const [expandedPost, setExpandedPost] = useState(null);
  const [contributions, setContributions] = useState({});
  const [ideaForm, setIdeaForm] = useState({});

  useEffect(() => {
    axios
      .get(`http://localhost:8000/posts?search=${search}`)
      .then(res => setPosts(res.data))
      .catch(err => console.error(err));
  }, [search]);

  const loadContributions = async (postId) => {
    try {
      const res = await axios.get(`http://localhost:8000/contributions/${postId}`);
      setContributions(prev => ({ ...prev, [postId]: res.data }));
    } catch (err) {
      console.error("Error loading contributions:", err);
    }
  };

  const togglePost = (postId) => {
    if (expandedPost === postId) {
      setExpandedPost(null);
    } else {
      setExpandedPost(postId);
      loadContributions(postId);
    }
  };

  const submitContribution = async (postId) => {
    const form = ideaForm[postId];
    if (!form || !form.idea || !form.usage || !form.suggestion) {
      alert("Please fill all fields");
      return;
    }

    try {
      const token = localStorage.getItem("token");
      await axios.post(
        "http://localhost:8000/contribute",
        {
          post_id: postId,
          idea: form.idea,
          usage: form.usage,
          suggestion: form.suggestion
        },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      alert("Contribution added!");
      setIdeaForm(prev => ({ ...prev, [postId]: {} }));
      await loadContributions(postId);
    } catch (error) {
      alert("Error: " + (error.response?.data?.detail || error.message));
    }
  };

  return (
    <div style={{ padding: "20px" }}>
      <h2>📋 Feed</h2>
      <input
        placeholder="Search ideas..."
        value={search}
        onChange={e => setSearch(e.target.value)}
        style={{
          marginBottom: "20px",
          padding: "10px",
          width: "100%",
          borderRadius: "4px",
          border: "1px solid #ddd",
          boxSizing: "border-box"
        }}
      />
      {posts.length === 0 ? (
        <p>No posts found</p>
      ) : (
        posts.map(p => (
          <div key={p.id} style={{
            border: "1px solid #ddd",
            padding: "15px",
            marginBottom: "15px",
            borderRadius: "8px",
            cursor: "pointer",
            background: expandedPost === p.id ? "#f9f9f9" : "white"
          }}>
            <div onClick={() => togglePost(p.id)}>
              {p.image && <img src={`http://localhost:8000/${p.image}`} width="200" style={{ marginBottom: "10px", borderRadius: "4px" }} />}
              <p><strong>Category:</strong> {p.category}</p>
              <p><strong>Description:</strong> {p.description}</p>
              <p style={{ fontSize: "12px", color: "#666" }}>By: {p.username}</p>
            </div>

            {expandedPost === p.id && (
              <div style={{ marginTop: "15px", borderTop: "1px solid #ddd", paddingTop: "15px" }}>
                <h4>💬 Contributions</h4>
                {contributions[p.id]?.length > 0 ? (
                  contributions[p.id].map((c, idx) => (
                    <div key={idx} style={{ background: "#f0f0f0", padding: "10px", marginBottom: "10px", borderRadius: "4px" }}>
                      <p><strong>💡 Idea:</strong> {c.idea}</p>
                      <p><strong>🔧 Usage:</strong> {c.usage}</p>
                      <p><strong>✨ Suggestion:</strong> {c.suggestion}</p>
                      <p style={{ fontSize: "12px", color: "#666" }}>By: {c.username}</p>
                    </div>
                  ))
                ) : (
                  <p>No contributions yet</p>
                )}

                <h4 style={{ marginTop: "15px" }}>➕ Add Contribution</h4>
                <textarea
                  placeholder="Your idea..."
                  value={ideaForm[p.id]?.idea || ""}
                  onChange={e => setIdeaForm(prev => ({
                    ...prev,
                    [p.id]: { ...prev[p.id], idea: e.target.value }
                  }))}
                  style={{ width: "100%", padding: "8px", marginBottom: "8px", borderRadius: "4px", border: "1px solid #ddd", boxSizing: "border-box" }}
                />
                <textarea
                  placeholder="How to use it..."
                  value={ideaForm[p.id]?.usage || ""}
                  onChange={e => setIdeaForm(prev => ({
                    ...prev,
                    [p.id]: { ...prev[p.id], usage: e.target.value }
                  }))}
                  style={{ width: "100%", padding: "8px", marginBottom: "8px", borderRadius: "4px", border: "1px solid #ddd", boxSizing: "border-box" }}
                />
                <textarea
                  placeholder="Your suggestion..."
                  value={ideaForm[p.id]?.suggestion || ""}
                  onChange={e => setIdeaForm(prev => ({
                    ...prev,
                    [p.id]: { ...prev[p.id], suggestion: e.target.value }
                  }))}
                  style={{ width: "100%", padding: "8px", marginBottom: "8px", borderRadius: "4px", border: "1px solid #ddd", boxSizing: "border-box" }}
                />
                <button
                  onClick={() => submitContribution(p.id)}
                  style={{
                    padding: "8px 16px",
                    background: "#282c34",
                    color: "white",
                    border: "none",
                    borderRadius: "4px",
                    cursor: "pointer"
                  }}
                >
                  Submit
                </button>
              </div>
            )}
          </div>
        ))
      )}
    </div>
  );
}
