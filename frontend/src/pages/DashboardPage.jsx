import { useState, useEffect } from "react";
import {
  getAuth,
  getRoadmap,
  updateStudentProfile,
  getStudentProfile,
  uploadResume,
  listResumes,
  getResumeDetail,
  getStudentRecommendations,
  getSkillBenchmark,
  getRoleFit,
} from "../api";

const ROLE_OPTIONS = [
  { key: "full_stack_developer", label: "Full Stack Developer" },
  { key: "backend_developer", label: "Backend Developer" },
  { key: "frontend_developer", label: "Frontend Developer" },
  { key: "data_scientist", label: "Data Scientist" },
  { key: "ml_engineer", label: "ML Engineer" },
];

export default function DashboardPage() {
  const auth = getAuth();

  const [targetRole, setTargetRole] = useState("full_stack_developer");
  const [roadmap, setRoadmap] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const [skillsInput, setSkillsInput] = useState("");
  const [savingSkills, setSavingSkills] = useState(false);

  const [resumeFile, setResumeFile] = useState(null);
  const [uploadingResume, setUploadingResume] = useState(false);
  const [resumes, setResumes] = useState([]);
  const [selectedResumeDetail, setSelectedResumeDetail] = useState(null);

  const [recommendations, setRecommendations] = useState(null);
  const [loadingRecs, setLoadingRecs] = useState(false);

  const [benchmark, setBenchmark] = useState(null);
  const [loadingBenchmark, setLoadingBenchmark] = useState(false);

  const [roleFit, setRoleFit] = useState([]);
  const [loadingRoleFit, setLoadingRoleFit] = useState(false);

  useEffect(() => {
    async function fetchProfileAndResumes() {
      if (!auth.userId) return;

      try {
        const profile = await getStudentProfile(auth.userId);
        if (profile.skills) {
          setSkillsInput(profile.skills);
        }
      } catch (err) {}

      try {
        const resList = await listResumes(auth.userId);
        setResumes(resList);
      } catch (err) {}
    }

    fetchProfileAndResumes();
  }, [auth.userId]);

  async function handleGenerateRoadmap() {
    setError("");
    setRoadmap(null);
    if (!auth.userId) {
      setError("Please log in first.");
      return;
    }
    try {
      setLoading(true);
      const data = await getRoadmap(auth.userId, targetRole);
      setRoadmap(data);
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to fetch roadmap");
    } finally {
      setLoading(false);
    }
  }

  async function handleSaveSkills() {
    setError("");
    if (!auth.userId) {
      setError("Please log in first.");
      return;
    }
    try {
      setSavingSkills(true);
      await updateStudentProfile(auth.userId, { skills: skillsInput });
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to save skills");
    } finally {
      setSavingSkills(false);
    }
  }

  async function handleUploadResume() {
    setError("");
    if (!auth.userId) {
      setError("Please log in first.");
      return;
    }
    if (!resumeFile) {
      setError("Please choose a resume file first.");
      return;
    }
    try {
      setUploadingResume(true);
      await uploadResume(auth.userId, resumeFile);
      const resList = await listResumes(auth.userId);
      setResumes(resList);
      setSelectedResumeDetail(null);
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to upload resume");
    } finally {
      setUploadingResume(false);
    }
  }

  async function handleViewResumeDetail(resumeId) {
    setError("");
    try {
      const detail = await getResumeDetail(resumeId);
      setSelectedResumeDetail(detail);
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to fetch resume detail");
    }
  }

  async function handleLoadRecommendations() {
    setError("");
    if (!auth.userId) {
      setError("Please log in first.");
      return;
    }
    try {
      setLoadingRecs(true);
      const data = await getStudentRecommendations(auth.userId);
      setRecommendations(data);
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to load recommendations");
    } finally {
      setLoadingRecs(false);
    }
  }

  async function handleLoadBenchmark() {
    setError("");
    if (!auth.userId) {
      setError("Please log in first.");
      return;
    }
    try {
      setLoadingBenchmark(true);
      const data = await getSkillBenchmark(auth.userId);
      setBenchmark(data);
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to load benchmark");
    } finally {
      setLoadingBenchmark(false);
    }
  }

  async function handleLoadRoleFit() {
    setError("");
    if (!auth.userId) {
      setError("Please log in first.");
      return;
    }
    try {
      setLoadingRoleFit(true);
      const data = await getRoleFit(auth.userId);
      setRoleFit(data);
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to load role suitability");
    } finally {
      setLoadingRoleFit(false);
    }
  }

  return (
    <div className="max-w-6xl mx-auto p-6">
      {/* DASHBOARD HEADER - LinkedIn Style */}
      <div className="flex justify-between items-start mb-10">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Student Dashboard
          </h1>
          <p className="text-gray-600 mt-2">
            Welcome back! Track your skills, resumes, and career progress.
          </p>
        </div>

        <div className="flex items-center gap-4">
          <span className="px-4 py-2 text-sm font-medium rounded-full bg-blue-100 text-blue-800">
            Student Role
          </span>
        </div>
      </div>

      {/* MY SKILLS */}
      <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
        <h2 className="text-xl font-semibold text-gray-800 mb-5">My Skills</h2>
        <textarea
          rows={4}
          className="w-full border border-gray-300 rounded-lg p-4 focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none text-gray-700"
          value={skillsInput}
          onChange={(e) => setSkillsInput(e.target.value)}
          placeholder="e.g. React, Node.js, Python, AWS, Docker..."
        />
        <button
          onClick={handleSaveSkills}
          disabled={savingSkills}
          className="mt-4 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium disabled:opacity-70 disabled:cursor-not-allowed transition"
        >
          {savingSkills ? "Saving..." : "Save Skills"}
        </button>
      </div>

      {/* MY RESUMES */}
      <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
        <h2 className="text-xl font-semibold text-gray-800 mb-5">My Resumes</h2>

        <div className="flex items-center gap-4 mb-6">
          <input
            type="file"
            accept=".pdf,.docx"
            onChange={(e) => setResumeFile(e.target.files?.[0] || null)}
            className="file:mr-4 file:py-2.5 file:px-5 file:rounded-lg file:border-0 file:bg-gray-100 file:text-gray-700 hover:file:bg-gray-200"
          />
          <button
            onClick={handleUploadResume}
            disabled={uploadingResume}
            className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg font-medium disabled:opacity-70 disabled:cursor-not-allowed transition"
          >
            {uploadingResume ? "Uploading..." : "Upload Resume"}
          </button>
        </div>

        {resumes.length > 0 && (
          <div className="space-y-3">
            {resumes.map((r) => (
              <div
                key={r.id}
                className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition"
              >
                <span className="font-medium text-gray-800 truncate max-w-lg">
                  {r.original_filename}
                </span>
                <button
                  onClick={() => handleViewResumeDetail(r.id)}
                  className="text-blue-600 hover:underline font-medium"
                >
                  View Details →
                </button>
              </div>
            ))}
          </div>
        )}

        {selectedResumeDetail && (
          <div className="mt-6 p-5 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="font-medium mb-2">
              <strong>Detected Skills:</strong>{" "}
              {selectedResumeDetail.skills?.join(", ") || "None detected"}
            </p>
            <p className="font-medium mb-4">
              <strong>ATS Score:</strong>{" "}
              <span className="text-lg text-blue-700">
                {selectedResumeDetail.ats_score ?? "N/A"}
              </span>
            </p>
            <pre className="text-sm bg-white p-4 rounded border overflow-auto max-h-60">
              {selectedResumeDetail.parsed_text_preview || "No preview available"}
            </pre>
          </div>
        )}
      </div>

      {/* CAREER ROADMAP */}
      <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
        <h2 className="text-xl font-semibold text-gray-800 mb-5">Career Roadmap</h2>

        <div className="flex flex-wrap items-center gap-4 mb-6">
          <select
            value={targetRole}
            onChange={(e) => setTargetRole(e.target.value)}
            className="border border-gray-300 rounded-lg px-5 py-3 focus:ring-2 focus:ring-blue-500 text-gray-700"
          >
            {ROLE_OPTIONS.map((r) => (
              <option key={r.key} value={r.key}>
                {r.label}
              </option>
            ))}
          </select>

          <button
            onClick={handleGenerateRoadmap}
            disabled={loading}
            className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-lg font-medium disabled:opacity-70 disabled:cursor-not-allowed transition"
          >
            {loading ? "Generating Roadmap..." : "Generate Roadmap"}
          </button>
        </div>

        {roadmap && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                <p className="font-semibold text-green-800">Current Skills</p>
                <p className="mt-2">{roadmap.current_skills?.join(", ") || "None listed"}</p>
              </div>
              <div className="p-4 bg-orange-50 border border-orange-200 rounded-lg">
                <p className="font-semibold text-orange-800">Missing Skills</p>
                <p className="mt-2">{roadmap.missing_skills?.join(", ") || "None 🎉"}</p>
              </div>
            </div>

            {["30_days", "60_days", "90_days"].map((period) => (
              <div key={period}>
                <h3 className="font-semibold text-lg text-gray-800 capitalize mb-3">
                  {period.replace("_", " ")} Plan
                </h3>
                <ul className="list-disc list-inside space-y-2 text-gray-700 bg-gray-50 p-5 rounded-lg">
                  {roadmap.roadmap[period].map((task, i) => (
                    <li key={i} className="leading-relaxed">{task}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* RECOMMENDED NEXT STEPS */}
      <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
        <h2 className="text-xl font-semibold text-gray-800 mb-5">Recommended Next Steps</h2>

        <button
          onClick={handleLoadRecommendations}
          disabled={loadingRecs}
          className="bg-purple-600 hover:bg-purple-700 text-white px-8 py-3 rounded-lg font-medium disabled:opacity-70 disabled:cursor-not-allowed transition"
        >
          {loadingRecs ? "Loading Recommendations..." : "Show Recommendations"}
        </button>

        {recommendations && (
          <div className="mt-6 space-y-6">
            <p className="font-medium text-lg">
              <strong>Missing Skills:</strong>{" "}
              {recommendations.missing_skills?.join(", ") || "You're all caught up! 🎉"}
            </p>

            <div>
              <h3 className="font-semibold text-gray-800 mb-3">Recommended Projects</h3>
              <ul className="list-disc list-inside space-y-2 bg-gray-50 p-5 rounded-lg">
                {recommendations.recommended_projects.map((p, i) => (
                  <li key={i} className="leading-relaxed">{p}</li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="font-semibold text-gray-800 mb-3">Recommended Certifications</h3>
              <ul className="list-disc list-inside space-y-2 bg-gray-50 p-5 rounded-lg">
                {recommendations.recommended_certifications.map((c, i) => (
                  <li key={i} className="leading-relaxed">{c}</li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>

      {/* SKILL BENCHMARK */}
      <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
        <h2 className="text-xl font-semibold text-gray-800 mb-5">Skill Benchmark vs Ideal Candidate</h2>

        <button
          onClick={handleLoadBenchmark}
          disabled={loadingBenchmark}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-3 rounded-lg font-medium disabled:opacity-70 disabled:cursor-not-allowed transition"
        >
          {loadingBenchmark ? "Analyzing..." : "Check Your Readiness"}
        </button>

        {benchmark && (
          <div className="mt-6 p-6 bg-gradient-to-r from-indigo-50 to-blue-50 rounded-xl border border-indigo-200">
            <p className="text-2xl font-bold text-indigo-800 mb-4">
              Readiness Score: {benchmark.readiness_percentage}%{" "}
              {benchmark.readiness_percentage >= 75 ? "✅ Strong" : "⚠️ Needs Work"}
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <p className="font-semibold text-gray-800">Matched Skills</p>
                <p className="mt-2 text-green-700">{benchmark.matched_skills.join(", ")}</p>
              </div>
              <div>
                <p className="font-semibold text-gray-800">Missing Skills</p>
                <p className="mt-2 text-orange-700">{benchmark.missing_skills.join(", ")}</p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ROLE SUITABILITY ANALYSIS */}
      <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
        <h2 className="text-xl font-semibold text-gray-800 mb-5">Role Suitability Analysis</h2>

        <button
          onClick={handleLoadRoleFit}
          disabled={loadingRoleFit}
          className="bg-teal-600 hover:bg-teal-700 text-white px-8 py-3 rounded-lg font-medium disabled:opacity-70 disabled:cursor-not-allowed transition"
        >
          {loadingRoleFit ? "Analyzing Roles..." : "Check Suitable Roles"}
        </button>

        {roleFit.length > 0 && (
          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {roleFit.map((r) => (
              <div
                key={r.role}
                className="p-5 bg-gradient-to-br from-teal-50 to-cyan-50 border border-teal-200 rounded-xl hover:shadow-md transition"
              >
                <h3 className="font-bold text-lg capitalize mb-3">
                  {r.role.replaceAll("_", " ")}
                </h3>
                <p className="text-2xl font-bold text-teal-700 mb-4">
                  {r.match_percentage}%
                </p>
                <div className="text-sm space-y-2">
                  <p>
                    <strong>Matched:</strong>{" "}
                    <span className="text-green-700">
                      {r.matched_skills.join(", ") || "None"}
                    </span>
                  </p>
                  <p>
                    <strong>Missing:</strong>{" "}
                    <span className="text-orange-700">
                      {r.missing_skills.join(", ") || "None"}
                    </span>
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ERROR MESSAGE */}
      {error && (
        <div className="mt-8 p-5 bg-red-50 border border-red-300 rounded-lg text-red-700 font-medium text-center">
          {error}
        </div>
      )}

      {/* LOGOUT SECTION */}
      <div className="mt-16 border-t pt-6 flex justify-end">
        <button
          onClick={() => {
            localStorage.removeItem("auth");
            window.location.href = "/login";
          }}
          className="text-red-600 hover:text-red-700 font-medium"
        >
          Logout
        </button>
      </div>
    </div>
  );
}