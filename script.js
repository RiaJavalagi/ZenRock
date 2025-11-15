// -------------------- Supabase Client --------------------
const supabaseUrl = 'https://zrtvbxjdgukytdkpnmsb.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpydHZieGpkZ3VreXRka3BubXNiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjMyMTM3MzUsImV4cCI6MjA3ODc4OTczNX0.Z_zjn9XwqHeRXrv8LLQm2Be-QE_JCd7D-CBhe8qhDM8';

const supabase = supabase.createClient(supabaseUrl, supabaseKey);

// -------------------- AUTH --------------------
async function registerUser() {
  const email = document.getElementById("regEmail").value.trim();
  const password = document.getElementById("regPassword").value.trim();
  if (!email || !password) return alert("Fill all fields");

  const { error } = await supabase.auth.signUp({ email, password });
  if (error) return alert(error.message);

  alert("Account created! Check your email.");
  window.location.href = "login.html";
}

async function loginUser() {
  const email = document.getElementById("loginEmail").value.trim();
  const password = document.getElementById("loginPassword").value.trim();
  if (!email || !password) return alert("Fill all fields");

  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return alert(error.message);

  window.location.href = "blog.html";
}

async function logout() {
  await supabase.auth.signOut();
  window.location.href = "index.html";
}

// -------------------- PAGE PROTECTION --------------------
document.addEventListener("DOMContentLoaded", async () => {
  const protectedPages = ["blog.html"];
  const currentPage = window.location.pathname.split("/").pop();

  if (protectedPages.includes(currentPage)) {
    const { data: session } = await supabase.auth.getSession();
    if (!session.session) {
      window.location.href = "login.html";
      return;
    }
  }

  if (document.getElementById("blogList")) fetchBlogs();

  if (document.getElementById("loginForm")) {
    document.getElementById("loginForm").addEventListener("submit", e => {
      e.preventDefault();
      loginUser();
    });
  }

  if (document.getElementById("registerForm")) {
    document.getElementById("registerForm").addEventListener("submit", e => {
      e.preventDefault();
      registerUser();
    });
  }
});

// -------------------- BLOG: FETCH --------------------
async function fetchBlogs() {
  const { data: blogs, error } = await supabase
    .from('blogs')
    .select('*')
    .order('inserted_at', { ascending: false });

  if (error) return console.error(error);

  renderBlogs(blogs);
}

// -------------------- BLOG: ADD (with user_id) --------------------
async function addBlog() {
  const title = document.getElementById("blogTitle").value.trim();
  const content = document.getElementById("blogContent").value.trim();
  if (!title || !content) return alert("Fill all fields");

  const { data: session } = await supabase.auth.getSession();
  const user = session.session.user;

  const { error } = await supabase
    .from("blogs")
    .insert([{ title, content, user_id: user.id }]);

  if (error) return console.error(error);

  document.getElementById("blogTitle").value = "";
  document.getElementById("blogContent").value = "";
  fetchBlogs();
}

// -------------------- BLOG: DELETE --------------------
async function deleteBlog(id) {
  const { error } = await supabase.from('blogs').delete().eq('id', id);
  if (error) return console.error(error);
  fetchBlogs();
}

// -------------------- BLOG: EDIT --------------------
async function editBlog(id) {
  const newTitle = prompt("New title:");
  if (!newTitle) return;
  const newContent = prompt("New content:");
  if (!newContent) return;

  const { error } = await supabase
    .from('blogs')
    .update({ title: newTitle, content: newContent })
    .eq('id', id);

  if (error) return console.error(error);
  fetchBlogs();
}

// -------------------- RENDER BLOGS --------------------
function renderBlogs(blogs) {
  const blogList = document.getElementById("blogList");
  if (!blogList) return;

  blogList.innerHTML = "";

  if (!blogs || blogs.length === 0) {
    blogList.innerHTML = "<p class='center'>No posts yet.</p>";
    return;
  }

  blogs.forEach(blog => {
    const div = document.createElement("div");
    div.className = "blog-item";
    div.innerHTML = `
      <h3>${escapeHtml(blog.title)}</h3>
      <p>${escapeHtml(blog.content)}</p>
      <div class="actions">
        <button onclick="editBlog(${blog.id})">Edit</button>
        <button onclick="deleteBlog(${blog.id})">Delete</button>
      </div>
    `;
    blogList.appendChild(div);
  });
}

// -------------------- HTML ESCAPE --------------------
function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}
